import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { Resend } from "npm:resend@4.0.0";
import { format } from "npm:date-fns@3.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const getEmailTemplate = (content: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto;">
    <!-- Logo Header -->
    <tr>
      <td style="padding: 40px 40px 32px 40px; border-bottom: 1px solid #e5e7eb;">
        <span style="font-size: 24px; font-weight: 700; color: #2563eb; letter-spacing: -0.5px;">Reservet</span>
      </td>
    </tr>
    
    <!-- Main Content -->
    ${content}
    
    <!-- Footer -->
    <tr>
      <td style="padding: 32px 40px; border-top: 1px solid #e5e7eb;">
        <p style="margin: 0 0 8px 0; font-size: 12px; color: #6b7280; line-height: 1.5;">
          This email was sent by Reservet. If you have questions, visit our help center.
        </p>
        <p style="margin: 0; font-size: 12px; color: #9ca3af;">
          © ${new Date().getFullYear()} Reservet Ltd. All rights reserved.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
`;

interface CreatePortalBookingRequest {
  businessId: string;
  customerId: string;
  serviceId: string;
  staffId: string;
  startAt: string;
  endAt: string;
  totalPrice: number;
  customerEmail: string;
  customerName: string;
  businessName: string;
  serviceName: string;
  address: string;
}

serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      businessId,
      customerId,
      serviceId,
      staffId,
      startAt,
      endAt,
      totalPrice,
      customerEmail,
      customerName,
      businessName,
      serviceName,
      address,
    }: CreatePortalBookingRequest = await req.json();

    console.log("Creating portal booking for:", customerEmail);

    // Initialize Supabase client with service role (bypasses RLS)
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get business user_id for notification
    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("user_id, name")
      .eq("id", businessId)
      .single();

    if (businessError || !business) {
      console.error("Business not found:", businessError);
      return new Response(
        JSON.stringify({ error: "Business not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create the appointment with 'confirmed' status (portal bookings are auto-confirmed)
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
        deposit_amount: 0,
        notes_customer: null,
        status: "confirmed", // Portal bookings are auto-confirmed
        source: "portal",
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

    console.log("Created appointment:", appointment.id, "with confirmed status");

    // Create notification for business owner
    const appointmentDate = new Date(startAt);
    const formattedNotifDate = appointmentDate.toLocaleDateString('en-GB', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    await supabase
      .from("notifications")
      .insert({
        user_id: business.user_id,
        business_id: businessId,
        type: "new_booking",
        title: "New Booking",
        message: `${customerName} booked ${serviceName} for ${formattedNotifDate}`,
        metadata: {
          appointment_id: appointment.id,
          customer_name: customerName,
          service_name: serviceName,
          start_at: startAt,
        }
      });

    // Send confirmation email to customer
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (resendApiKey) {
      try {
        const resend = new Resend(resendApiKey);
        
        const formattedDate = format(new Date(startAt), 'EEEE, MMMM d, yyyy');
        const formattedTime = format(new Date(startAt), 'h:mm a');
        
        const emailContent = `
        <tr>
          <td style="padding: 40px 40px 24px 40px;">
            <div style="margin-bottom: 16px;">
              <span style="display: inline-block; background-color: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 16px; font-size: 13px; font-weight: 500;">Confirmed</span>
            </div>
            <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #111827; line-height: 1.3;">
              Booking confirmed
            </h1>
            <p style="margin: 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
              Hi ${customerName}, your appointment with <strong>${businessName}</strong> has been confirmed. We look forward to seeing you!
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px 40px;">
            <div style="background-color: #f9fafb; border-radius: 8px; padding: 24px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Business</td>
                  <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right;">${businessName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Service</td>
                  <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right; border-top: 1px solid #e5e7eb;">${serviceName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Date</td>
                  <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right; border-top: 1px solid #e5e7eb;">${formattedDate}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Time</td>
                  <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right; border-top: 1px solid #e5e7eb;">${formattedTime}</td>
                </tr>
                ${address ? `
                <tr>
                  <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Location</td>
                  <td style="padding: 8px 0; font-size: 14px; color: #111827; text-align: right; border-top: 1px solid #e5e7eb;">${address}</td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 12px 0 0 0; font-size: 16px; color: #111827; font-weight: 600; border-top: 1px solid #e5e7eb;">Total</td>
                  <td style="padding: 12px 0 0 0; font-size: 18px; color: #2563eb; font-weight: 700; text-align: right; border-top: 1px solid #e5e7eb;">£${totalPrice.toFixed(2)}</td>
                </tr>
              </table>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 24px 40px;">
            <div style="background-color: #dcfce7; border-radius: 6px; padding: 12px 16px;">
              <p style="margin: 0; font-size: 13px; color: #166534; line-height: 1.5;">
                This booking was created by <strong>${businessName}</strong>. Payment will be collected at the venue.
              </p>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 40px 40px;">
            <p style="margin: 0 0 8px 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
              Please arrive 5 minutes early for your appointment.
            </p>
            <p style="margin: 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
              Need to reschedule or cancel? Contact <strong style="color: #111827;">${businessName}</strong> directly.
            </p>
          </td>
        </tr>
        `;

        await resend.emails.send({
          from: 'Reservet <bookings@reservet.co.uk>',
          to: [customerEmail],
          subject: `Booking Confirmed - ${businessName}`,
          html: getEmailTemplate(emailContent),
        });

        console.log('Confirmation email sent to:', customerEmail);
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
        // Don't fail the booking if email fails
      }
    } else {
      console.log('RESEND_API_KEY not configured, skipping email');
    }

    return new Response(
      JSON.stringify({
        success: true,
        appointmentId: appointment.id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in create-portal-booking function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
