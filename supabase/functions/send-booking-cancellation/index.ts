import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend@4.0.0";
import { format } from "npm:date-fns@3.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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
      reason,
      cancelledBy
    } = await req.json();

    console.log('Sending cancellation email to:', email);

    const formattedDate = format(new Date(dateTime), 'EEEE, MMMM d, yyyy');
    const formattedTime = format(new Date(dateTime), 'h:mm a');
    const dateForSubject = format(new Date(dateTime), 'MMM d');

    const emailContent = `
    <tr>
      <td style="padding: 40px 40px 24px 40px;">
        <div style="margin-bottom: 16px;">
          <span style="display: inline-block; background-color: #fee2e2; color: #991b1b; padding: 4px 12px; border-radius: 16px; font-size: 13px; font-weight: 500;">Cancelled</span>
        </div>
        <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #111827; line-height: 1.3;">
          Booking cancelled
        </h1>
        <p style="margin: 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
          Hi ${customerName}, your booking with <strong>${businessName}</strong> has been cancelled.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 32px 40px;">
        <div style="background-color: #f9fafb; border-radius: 8px; padding: 24px; border-left: 3px solid #ef4444;">
          <p style="margin: 0 0 16px 0; font-size: 14px; font-weight: 600; color: #111827;">Cancelled booking details</p>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Service</td>
              <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right;">${serviceName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Date</td>
              <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right; border-top: 1px solid #e5e7eb;">${formattedDate}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Time</td>
              <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right; border-top: 1px solid #e5e7eb;">${formattedTime}</td>
            </tr>
            ${reason ? `
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Reason</td>
              <td style="padding: 8px 0; font-size: 14px; color: #111827; text-align: right; border-top: 1px solid #e5e7eb;">${reason}</td>
            </tr>
            ` : ''}
          </table>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 40px 40px;">
        <p style="margin: 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
          If you have any questions, please contact <strong style="color: #111827;">${businessName}</strong> directly.
        </p>
      </td>
    </tr>
    `;

    const { error: emailError } = await resend.emails.send({
      from: 'Reservet <bookings@reservet.co.uk>',
      to: [email],
      subject: `Booking Cancelled (${dateForSubject}) - ${businessName}`,
      html: getEmailTemplate(emailContent),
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
