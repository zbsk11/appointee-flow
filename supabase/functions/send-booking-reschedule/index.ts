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
      oldDateTime,
      newDateTime,
      changeId
    } = await req.json();

    console.log('Sending reschedule email to:', email);

    const formattedOldDate = format(new Date(oldDateTime), 'EEEE, MMMM d, yyyy');
    const formattedOldTime = format(new Date(oldDateTime), 'h:mm a');
    const formattedNewDate = format(new Date(newDateTime), 'EEEE, MMMM d, yyyy');
    const formattedNewTime = format(new Date(newDateTime), 'h:mm a');
    
    // Use the app's frontend URL for the approval link
    const appUrl = Deno.env.get('APP_URL') || 'https://ucmbfzvvhpvffvpnjwxv.supabase.co';
    const approvalUrl = `${appUrl}/reschedule-approve/${changeId}`;

    const { error: emailError } = await resend.emails.send({
      from: 'Reservet <bookings@resend.dev>',
      to: [email],
      subject: `Booking Rescheduled - ${businessName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px;">Booking Reschedule Request</h1>
          </div>
          
          <div style="padding: 30px; background-color: #f9fafb;">
            <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">
              Dear ${customerName},
            </p>
            
            <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">
              <strong>${businessName}</strong> has requested to reschedule your booking to a new date and time.
            </p>

            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #92400e; font-weight: 600;">
                ⚠️ Action Required: This reschedule requires your confirmation
              </p>
            </div>

            <div style="background-color: white; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #f59e0b;">
              <h2 style="margin-top: 0; color: #1f2937; font-size: 18px;">Previous Booking</h2>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Date:</td>
                  <td style="padding: 8px 0; color: #1f2937; text-align: right; text-decoration: line-through;">${formattedOldDate}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Time:</td>
                  <td style="padding: 8px 0; color: #1f2937; text-align: right; text-decoration: line-through;">${formattedOldTime}</td>
                </tr>
              </table>
            </div>

            <div style="background-color: white; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #10b981;">
              <h2 style="margin-top: 0; color: #1f2937; font-size: 18px;">Proposed New Time</h2>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Service:</td>
                  <td style="padding: 8px 0; color: #1f2937; text-align: right;">${serviceName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">New Date:</td>
                  <td style="padding: 8px 0; color: #10b981; text-align: right; font-weight: 600;">${formattedNewDate}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">New Time:</td>
                  <td style="padding: 8px 0; color: #10b981; text-align: right; font-weight: 600;">${formattedNewTime}</td>
                </tr>
              </table>
            </div>

            <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">
              <strong>To confirm this reschedule:</strong> Click the button below to approve the new time. Your booking will remain pending until confirmation.
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${approvalUrl}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                Approve Reschedule
              </a>
            </div>

            <p style="font-size: 14px; color: #6b7280; margin-top: 20px; text-align: center;">
              Or copy and paste this link in your browser:<br>
              <a href="${approvalUrl}" style="color: #667eea; word-break: break-all;">${approvalUrl}</a>
            </p>

            <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
              If you cannot make the new time, you can decline the reschedule using the same link above.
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
      console.error('Error sending reschedule email:', emailError);
      throw emailError;
    }

    console.log('Reschedule email sent successfully to:', email);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in send-booking-reschedule:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
