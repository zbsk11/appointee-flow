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
      totalPrice,
      depositAmount,
      address,
      businessLogoUrl
    } = await req.json();

    if (!email) {
      throw new Error('Email is required');
    }

    const formattedDate = format(new Date(dateTime), 'EEEE, MMMM d, yyyy');
    const formattedTime = format(new Date(dateTime), 'h:mm a');
    const isPaidBooking = depositAmount && depositAmount > 0;

    // Email subject based on payment status
    const subject = isPaidBooking 
      ? `Booking Confirmed - ${businessName}`
      : `Booking Request Received - ${businessName}`;

    // Header text and color based on payment status
    const headerText = isPaidBooking ? 'Booking Confirmed!' : 'Booking Request Received';
    const statusBadge = isPaidBooking
      ? '<div style="display: inline-block; background: #10b981; color: white; padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: 600; margin-bottom: 20px;">✓ Confirmed</div>'
      : '<div style="display: inline-block; background: #3b82f6; color: white; padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: 600; margin-bottom: 20px;">⏱ Pending Confirmation</div>';

    // Status message based on payment
    const statusMessage = isPaidBooking
      ? `<p style="color: #4b5563; font-size: 15px; line-height: 1.6;">Your appointment has been confirmed and ${depositAmount ? 'your deposit has been processed' : 'payment has been completed'}. We look forward to seeing you!</p>`
      : `<p style="color: #4b5563; font-size: 15px; line-height: 1.6;">Your booking request has been submitted to <strong>${businessName}</strong>. The business will review and confirm your appointment shortly. You'll receive another email once your booking is confirmed.</p>`;

    // Send confirmation email with Reservet branding
    const { error: emailError } = await resend.emails.send({
      from: 'Reservet <bookings@resend.dev>',
      to: [email],
      subject: subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background-color: #f9fafb;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white;">
            
            <!-- Header with Reservet Branding -->
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
              <div style="background: white; width: 60px; height: 60px; border-radius: 12px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                <span style="font-size: 32px; font-weight: 700; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">R</span>
              </div>
              <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">Reservet</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0 0; font-size: 14px; font-weight: 500;">Your Booking Platform</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 40px 30px; background: #ffffff;">
              
              <!-- Status Badge -->
              <div style="text-align: center; margin-bottom: 30px;">
                ${statusBadge}
                <h2 style="margin: 16px 0 8px 0; color: #111827; font-size: 24px; font-weight: 700;">${headerText}</h2>
              </div>
              
              <p style="font-size: 16px; color: #111827; margin-bottom: 8px; font-weight: 600;">Hi ${customerName},</p>
              ${statusMessage}
              
              <!-- Appointment Details Card -->
              <div style="background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%); border-radius: 12px; padding: 24px; margin: 30px 0; border: 1px solid #e5e7eb;">
                <h3 style="margin: 0 0 20px 0; color: #111827; font-size: 18px; font-weight: 700;">Appointment Details</h3>
                
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 12px 0; color: #6b7280; font-size: 14px; font-weight: 500; border-bottom: 1px solid #e5e7eb;">Business</td>
                    <td style="padding: 12px 0; text-align: right; font-weight: 600; color: #111827; font-size: 14px; border-bottom: 1px solid #e5e7eb;">${businessName}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; color: #6b7280; font-size: 14px; font-weight: 500; border-bottom: 1px solid #e5e7eb;">Service</td>
                    <td style="padding: 12px 0; text-align: right; font-weight: 600; color: #111827; font-size: 14px; border-bottom: 1px solid #e5e7eb;">${serviceName}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; color: #6b7280; font-size: 14px; font-weight: 500; border-bottom: 1px solid #e5e7eb;">Date</td>
                    <td style="padding: 12px 0; text-align: right; font-weight: 600; color: #111827; font-size: 14px; border-bottom: 1px solid #e5e7eb;">${formattedDate}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; color: #6b7280; font-size: 14px; font-weight: 500; border-bottom: 1px solid #e5e7eb;">Time</td>
                    <td style="padding: 12px 0; text-align: right; font-weight: 600; color: #111827; font-size: 14px; border-bottom: 1px solid #e5e7eb;">${formattedTime}</td>
                  </tr>
                  ${address ? `
                  <tr>
                    <td style="padding: 12px 0; color: #6b7280; font-size: 14px; font-weight: 500; border-bottom: 1px solid #e5e7eb;">Location</td>
                    <td style="padding: 12px 0; text-align: right; color: #111827; font-size: 14px; border-bottom: 1px solid #e5e7eb;">${address}</td>
                  </tr>
                  ` : ''}
                  <tr>
                    <td style="padding: 16px 0 0 0; color: #111827; font-size: 16px; font-weight: 700;">Total</td>
                    <td style="padding: 16px 0 0 0; text-align: right; font-size: 20px; font-weight: 700; color: #667eea;">£${totalPrice.toFixed(2)}</td>
                  </tr>
                  ${depositAmount ? `
                  <tr>
                    <td style="padding: 8px 0; color: #10b981; font-size: 14px; font-weight: 600;">Deposit Paid</td>
                    <td style="padding: 8px 0; text-align: right; color: #10b981; font-weight: 700; font-size: 14px;">£${depositAmount.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0 0 0; color: #6b7280; font-size: 14px; font-weight: 500;">Remaining Balance</td>
                    <td style="padding: 8px 0 0 0; text-align: right; font-weight: 600; color: #111827; font-size: 14px;">£${(totalPrice - depositAmount).toFixed(2)}</td>
                  </tr>
                  ` : ''}
                </table>
              </div>
              
              ${depositAmount ? `
              <!-- Deposit Info -->
              <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 16px; margin: 20px 0;">
                <p style="margin: 0; color: #065f46; font-size: 14px; line-height: 1.6;">
                  ✓ Your deposit of <strong>£${depositAmount.toFixed(2)}</strong> has been processed successfully. 
                  Please bring the remaining balance of <strong>£${(totalPrice - depositAmount).toFixed(2)}</strong> with you.
                </p>
              </div>
              ` : ''}
              
              ${!isPaidBooking ? `
              <!-- Pending Info -->
              <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; margin: 20px 0;">
                <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.6;">
                  ℹ️ This booking is pending confirmation from <strong>${businessName}</strong>. You'll receive an email notification once your appointment is confirmed.
                </p>
              </div>
              ` : ''}
              
              <!-- Important Notice -->
              <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 8px; padding: 16px; margin: 20px 0;">
                <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                  <strong>Important:</strong> Please arrive 5 minutes early for your appointment.
                </p>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; margin-top: 30px; line-height: 1.6;">
                Need to reschedule or cancel? Please contact <strong>${businessName}</strong> directly.
              </p>
            </div>
            
            <!-- Footer -->
            <div style="background: #111827; padding: 30px; text-align: center;">
              <div style="margin-bottom: 16px;">
                <span style="font-size: 20px; font-weight: 700; color: white; letter-spacing: -0.5px;">Reservet</span>
              </div>
              <p style="color: #9ca3af; margin: 0; font-size: 12px; line-height: 1.6;">
                This email was sent by Reservet on behalf of ${businessName}
              </p>
              <p style="color: #6b7280; margin: 8px 0 0 0; font-size: 11px;">
                © ${new Date().getFullYear()} Reservet. All rights reserved.
              </p>
            </div>
            
          </div>
        </body>
        </html>
      `,
    });

    if (emailError) {
      console.error('Error sending confirmation email:', emailError);
      throw emailError;
    }

    console.log('Confirmation email sent successfully to:', email);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in send-booking-confirmation:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});