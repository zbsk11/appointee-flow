import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend@4.0.0";
import { format } from "npm:date-fns@3.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get('RESEND_API_KEY')!;
    const resend = new Resend(resendApiKey);

    const { 
      email, 
      customerName,
      businessName,
      serviceName,
      dateTime,
      reason
    } = await req.json();

    console.log('Sending cancellation email to:', email);

    const formattedDate = format(new Date(dateTime), 'EEEE, MMMM d, yyyy');
    const formattedTime = format(new Date(dateTime), 'h:mm a');

    const { error: emailError } = await resend.emails.send({
      from: 'Reservet <bookings@resend.dev>',
      to: [email],
      subject: `Booking Cancelled - ${businessName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px;">Booking Cancelled</h1>
          </div>
          
          <div style="padding: 30px; background-color: #f9fafb;">
            <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">
              Dear ${customerName},
            </p>
            
            <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">
              Your booking with <strong>${businessName}</strong> has been cancelled.
            </p>

            <div style="background-color: white; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #ef4444;">
              <h2 style="margin-top: 0; color: #1f2937; font-size: 18px;">Cancelled Booking Details</h2>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Service:</td>
                  <td style="padding: 8px 0; color: #1f2937; text-align: right;">${serviceName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Date:</td>
                  <td style="padding: 8px 0; color: #1f2937; text-align: right;">${formattedDate}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Time:</td>
                  <td style="padding: 8px 0; color: #1f2937; text-align: right;">${formattedTime}</td>
                </tr>
                ${reason ? `
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Reason:</td>
                  <td style="padding: 8px 0; color: #1f2937; text-align: right;">${reason}</td>
                </tr>
                ` : ''}
              </table>
            </div>

            <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">
              If you have any questions, please don't hesitate to contact us.
            </p>

            <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
              Best regards,<br>
              <strong style="color: #1f2937;">${businessName}</strong>
            </p>
          </div>

          <div style="background-color: #1f2937; padding: 20px; text-align: center;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              This is an automated message from Reservet
            </p>
          </div>
        </div>
      `,
    });

    if (emailError) {
      console.error('Error sending cancellation email:', emailError);
      throw emailError;
    }

    console.log('Cancellation email sent successfully to:', email);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in send-booking-cancellation:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
