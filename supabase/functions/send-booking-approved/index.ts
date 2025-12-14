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
      businessSlug,
      serviceName, 
      dateTime, 
      totalPrice,
      depositAmount,
      address,
      appointmentId
    } = await req.json();

    if (!email) {
      throw new Error('Email is required');
    }

    console.log('Sending booking approved email to:', email, 'for appointment:', appointmentId);

    const formattedDate = format(new Date(dateTime), 'EEEE, MMMM d, yyyy');
    const formattedTime = format(new Date(dateTime), 'h:mm a');
    const dateForSubject = format(new Date(dateTime), 'MMM d');
    
    // Build manage booking URL
    const baseUrl = 'https://reservet.co.uk';
    const manageBookingUrl = `${baseUrl}/booking/${appointmentId}`;

    const subject = `Booking Confirmed for ${dateForSubject} - ${businessName}`;

    const emailContent = `
    <tr>
      <td style="padding: 40px 40px 24px 40px;">
        <div style="margin-bottom: 16px;">
          <span style="display: inline-block; background-color: #dcfce7; color: #166534; padding: 6px 16px; border-radius: 16px; font-size: 14px; font-weight: 600;">✓ Confirmed</span>
        </div>
        <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #111827; line-height: 1.3;">
          Your booking is confirmed!
        </h1>
        <p style="margin: 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
          Hi ${customerName}, great news! <strong>${businessName}</strong> has confirmed your booking. We look forward to seeing you!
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
            ${depositAmount && depositAmount > 0 ? `
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #166534;">Deposit paid</td>
              <td style="padding: 4px 0; font-size: 13px; color: #166534; font-weight: 600; text-align: right;">£${depositAmount.toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #6b7280;">Remaining balance</td>
              <td style="padding: 4px 0; font-size: 13px; color: #111827; font-weight: 500; text-align: right;">£${(totalPrice - depositAmount).toFixed(2)}</td>
            </tr>
            ` : ''}
          </table>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 24px 40px;">
        <div style="background-color: #dcfce7; border-radius: 6px; padding: 12px 16px;">
          <p style="margin: 0; font-size: 13px; color: #166534; line-height: 1.5;">
            ✓ Your appointment has been confirmed by <strong>${businessName}</strong>. Please arrive 5 minutes early.
          </p>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 24px 40px; text-align: center;">
        <a href="${manageBookingUrl}" style="display: inline-block; background-color: #2563eb; color: #ffffff; padding: 14px 28px; border-radius: 8px; font-size: 14px; font-weight: 600; text-decoration: none;">
          View or Manage Booking
        </a>
        <p style="margin: 12px 0 0 0; font-size: 12px; color: #6b7280;">
          Reschedule, cancel, or leave a review after your appointment
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 40px 40px;">
        <p style="margin: 0; font-size: 14px; color: #6b7280; line-height: 1.6; text-align: center;">
          Questions? Contact <strong style="color: #111827;">${businessName}</strong> directly.
        </p>
      </td>
    </tr>
    `;

    const { error: emailError } = await resend.emails.send({
      from: 'Reservet <bookings@reservet.co.uk>',
      to: [email],
      subject: subject,
      html: getEmailTemplate(emailContent),
    });

    if (emailError) {
      console.error('Error sending booking approved email:', emailError);
      throw emailError;
    }

    console.log('Booking approved email sent successfully to:', email);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in send-booking-approved:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
