import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CreateAppointmentRequest {
  email: string;
  fullName: string;
  phone: string;
  businessId: string;
  serviceId: string;
  staffId: string;
  startAt: string;
  endAt: string;
  selectedAddons: Array<{
    id: string;
    name: string;
    price: number;
    duration_min: number;
  }>;
  totalPrice: number;
  notesCustomer?: string;
  marketingOptIn: boolean;
  verificationCode: string;
  paymentIntentId?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      email,
      fullName,
      phone,
      businessId,
      serviceId,
      staffId,
      startAt,
      endAt,
      selectedAddons,
      totalPrice,
      notesCustomer,
      marketingOptIn,
      verificationCode,
      paymentIntentId,
    }: CreateAppointmentRequest = await req.json();

    console.log("Creating appointment for:", email);

    // Initialize Supabase client with service role (bypasses RLS)
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. VALIDATE EMAIL VERIFICATION
    const { data: verificationData, error: verificationError } = await supabase
      .from("booking_verifications")
      .select("*")
      .eq("email", email)
      .eq("code", verificationCode)
      .eq("verified", true)
      .single();

    if (verificationError || !verificationData) {
      console.error("Email verification failed:", verificationError);
      return new Response(
        JSON.stringify({ error: "Email not verified. Please verify your email first." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Email verified successfully");

    // 2. FIND OR CREATE CUSTOMER
    let customerId: string;
    const { data: existingCustomer } = await supabase
      .from("customers")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existingCustomer) {
      customerId = existingCustomer.id;
      console.log("Found existing customer:", customerId);
    } else {
      const { data: newCustomer, error: customerError } = await supabase
        .from("customers")
        .insert({
          email,
          full_name: fullName,
          phone,
          marketing_opt_in: marketingOptIn,
        })
        .select("id")
        .single();

      if (customerError || !newCustomer) {
        console.error("Failed to create customer:", customerError);
        return new Response(
          JSON.stringify({ error: "Failed to create customer record" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      customerId = newCustomer.id;
      console.log("Created new customer:", customerId);
    }

    // 3. VALIDATE BUSINESS EXISTS AND GET PAYMENT SETTINGS
    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("payment_method, deposit_required, deposit_amount, user_id, name")
      .eq("id", businessId)
      .single();

    if (businessError || !business) {
      console.error("Business not found:", businessError);
      return new Response(
        JSON.stringify({ error: "Business not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get service name for notification
    const { data: service } = await supabase
      .from("services")
      .select("name")
      .eq("id", serviceId)
      .single();

    // 4. CREATE APPOINTMENT (using service role, bypasses RLS)
    // Status is 'confirmed' if payment succeeded, otherwise 'pending'
    const appointmentStatus = paymentIntentId ? 'confirmed' : 'pending';
    
    const { data: appointment, error: appointmentError } = await supabase
      .from("appointments")
      .insert({
        business_id: businessId,
        customer_id: customerId,
        service_id: serviceId,
        staff_id: staffId,
        start_at: startAt,
        end_at: endAt,
        total_price: totalPrice,
        deposit_amount: business.deposit_required ? business.deposit_amount : 0,
        notes_customer: notesCustomer,
        status: appointmentStatus,
        source: "online",
      })
      .select()
      .single();

    if (appointmentError || !appointment) {
      console.error("Failed to create appointment:", appointmentError);
      
      // Handle duplicate appointment error
      if (appointmentError?.code === '23505') {
        return new Response(
          JSON.stringify({ 
            error: "This time slot is no longer available. Please select a different time.",
            code: "SLOT_UNAVAILABLE"
          }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Failed to create appointment" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Created appointment:", appointment.id, "with status:", appointmentStatus);

    // 5. CREATE PAYMENT RECORD IF PAYMENT WAS MADE
    if (paymentIntentId) {
      const requiresPayment =
        business.payment_method === "full_payment" ||
        business.payment_method === "deposit";

      if (requiresPayment) {
        const paymentKind: 'deposit' | 'full' = business.payment_method === 'deposit' ? 'deposit' : 'full';
        const chargeAmount = business.payment_method === 'deposit' 
          ? Math.max(Math.round((business.deposit_amount || 10) * 100), 1000) / 100
          : totalPrice;
        const platformFeeAmount = Math.round(chargeAmount * 0.01 * 100) / 100;

        const { error: paymentError } = await supabase
          .from('payments')
          .insert({
            business_id: businessId,
            appointment_id: appointment.id,
            kind: paymentKind,
            amount: chargeAmount,
            platform_fee_amount: platformFeeAmount,
            net_amount_to_business: chargeAmount - platformFeeAmount,
            currency: 'GBP',
            status: 'succeeded',
            stripe_payment_intent: paymentIntentId,
          });

        if (paymentError) {
          console.error('Failed to create payment record:', paymentError);
        } else {
          console.log('Payment record created for appointment:', appointment.id);
        }
      }
    }

    // 6. ADD APPOINTMENT ADDONS
    if (selectedAddons && selectedAddons.length > 0) {
      const addonInserts = selectedAddons.map((addon) => ({
        appointment_id: appointment.id,
        addon_id: addon.id,
        price: addon.price,
        duration_min: addon.duration_min,
      }));

      const { error: addonsError } = await supabase
        .from("appointment_addons")
        .insert(addonInserts);

      if (addonsError) {
        console.error("Failed to add appointment addons:", addonsError);
        // Don't fail the entire appointment, just log the error
      } else {
        console.log("Added appointment addons");
      }
    }

    // 7. CREATE NOTIFICATION FOR BUSINESS OWNER
    const appointmentDate = new Date(startAt);
    const formattedDate = appointmentDate.toLocaleDateString('en-GB', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const { error: notificationError } = await supabase
      .from("notifications")
      .insert({
        user_id: business.user_id,
        business_id: businessId,
        type: "new_booking",
        title: "New Booking",
        message: `${fullName} booked ${service?.name || 'a service'} for ${formattedDate}`,
        metadata: {
          appointment_id: appointment.id,
          customer_name: fullName,
          service_name: service?.name,
          start_at: startAt,
        }
      });

    if (notificationError) {
      console.error("Failed to create notification:", notificationError);
    } else {
      console.log("Created notification for new booking");
    }

    // 8. DETERMINE IF PAYMENT IS REQUIRED
    const requiresPayment =
      business.payment_method === "full_payment" ||
      business.payment_method === "deposit";

    console.log("Appointment created successfully. Status:", appointmentStatus);

    return new Response(
      JSON.stringify({
        success: true,
        appointmentId: appointment.id,
        requiresPayment,
        business,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in create-appointment function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
