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
      .select("payment_method, deposit_required, deposit_amount")
      .eq("id", businessId)
      .single();

    if (businessError || !business) {
      console.error("Business not found:", businessError);
      return new Response(
        JSON.stringify({ error: "Business not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 4. CREATE APPOINTMENT (using service role, bypasses RLS)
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
        status: "pending",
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

    console.log("Created appointment:", appointment.id);

    // 5. ADD APPOINTMENT ADDONS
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

    // 6. DETERMINE IF PAYMENT IS REQUIRED
    const requiresPayment =
      business.payment_method === "full_payment" ||
      business.payment_method === "deposit";

    console.log("Appointment created successfully. Requires payment:", requiresPayment);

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
