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
      oldDateTime,
      newDateTime,
      changeId
    } = await req.json();

    console.log('Sending reschedule email to:', email);

    const formattedOldDate = format(new Date(oldDateTime), 'EEEE, MMMM d, yyyy');
    const formattedOldTime = format(new Date(oldDateTime), 'h:mm a');
    const formattedNewDate = format(new Date(newDateTime), 'EEEE, MMMM d, yyyy');
    const formattedNewTime = format(new Date(newDateTime), 'h:mm a');
    const newDateForSubject = format(new Date(newDateTime), 'MMM d');
    
    const appUrl = Deno.env.get('APP_URL') || 'https://reservet.co.uk';
    const approvalUrl = `${appUrl}/reschedule-approve/${changeId}`;

    const emailContent = `
    <tr>
      <td style="padding: 40px 40px 24px 40px;">
        <div style="margin-bottom: 16px;">
          <span style="display: inline-block; background-color: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 16px; font-size: 13px; font-weight: 500;">Action required</span>
        </div>
        <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #111827; line-height: 1.3;">
          Reschedule request
        </h1>
        <p style="margin: 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
          Hi ${customerName}, <strong>${businessName}</strong> has requested to reschedule your booking.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 24px 40px;">
        <div style="background-color: #f9fafb; border-radius: 8px; padding: 24px; border-left: 3px solid #9ca3af;">
          <p style="margin: 0 0 16px 0; font-size: 14px; font-weight: 600; color: #6b7280;">Previous booking</p>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Date</td>
              <td style="padding: 8px 0; font-size: 14px; color: #9ca3af; font-weight: 500; text-align: right; text-decoration: line-through;">${formattedOldDate}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Time</td>
              <td style="padding: 8px 0; font-size: 14px; color: #9ca3af; font-weight: 500; text-align: right; border-top: 1px solid #e5e7eb; text-decoration: line-through;">${formattedOldTime}</td>
            </tr>
          </table>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 32px 40px;">
        <div style="background-color: #f0fdf4; border-radius: 8px; padding: 24px; border-left: 3px solid #22c55e;">
          <p style="margin: 0 0 16px 0; font-size: 14px; font-weight: 600; color: #166534;">Proposed new time</p>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Service</td>
              <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right;">${serviceName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #dcfce7;">Date</td>
              <td style="padding: 8px 0; font-size: 14px; color: #166534; font-weight: 600; text-align: right; border-top: 1px solid #dcfce7;">${formattedNewDate}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #dcfce7;">Time</td>
              <td style="padding: 8px 0; font-size: 14px; color: #166534; font-weight: 600; text-align: right; border-top: 1px solid #dcfce7;">${formattedNewTime}</td>
            </tr>
          </table>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 32px 40px; text-align: center;">
        <a href="${approvalUrl}" style="display: inline-block; background-color: #2563eb; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px;">
          Review reschedule request
        </a>
        <p style="margin: 16px 0 0 0; font-size: 13px; color: #6b7280;">
          Or copy this link: <a href="${approvalUrl}" style="color: #2563eb;">${approvalUrl}</a>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 40px 40px;">
        <p style="margin: 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
          If you cannot make the new time, you can decline the reschedule using the link above.
        </p>
      </td>
    </tr>
    `;

    const { error: emailError } = await resend.emails.send({
      from: 'Reservet <bookings@reservet.co.uk>',
      to: [email],
      subject: `Reschedule Request for ${newDateForSubject} - ${businessName}`,
      html: getEmailTemplate(emailContent),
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
