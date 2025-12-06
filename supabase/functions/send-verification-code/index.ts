import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend@4.0.0";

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

    const { email, code } = await req.json();

    if (!email || !code) {
      throw new Error('Email and verification code are required');
    }

    // Send verification email
    const { error: emailError } = await resend.emails.send({
      from: 'Reservet <no-reply@reservet.co.uk>',
      to: [email],
      subject: 'Verify your email address',
      html: `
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
              <td style="padding: 40px 40px 20px 40px;">
                <table role="presentation" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="display: flex; align-items: center; gap: 8px;">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="24" height="24" rx="6" fill="#2563eb"/>
                        <path d="M7 12L10 15L17 8" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      <span style="font-size: 22px; font-weight: 700; color: #2563eb; letter-spacing: -0.5px;">Reservet</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            
            <!-- Main Content -->
            <tr>
              <td style="padding: 20px 40px;">
                <h1 style="margin: 0 0 24px 0; font-size: 28px; font-weight: 700; color: #1a1a1a; line-height: 1.3;">
                  Verify your email address
                </h1>
                <p style="margin: 0 0 24px 0; font-size: 16px; color: #666666; line-height: 1.6;">
                  Thanks for signing up! Please use the verification code below to complete your registration.
                </p>
                
                <!-- Verification Code -->
                <p style="margin: 0 0 8px 0; font-size: 14px; color: #666666;">
                  Your verification code is:
                </p>
                <p style="margin: 0 0 24px 0; font-size: 32px; font-weight: 700; color: #2563eb; letter-spacing: 4px; font-family: 'Courier New', monospace;">
                  ${code}
                </p>
                
                <p style="margin: 0 0 24px 0; font-size: 14px; color: #999999;">
                  This code will expire in 10 minutes.
                </p>
                
                <p style="margin: 0; font-size: 14px; color: #666666; line-height: 1.6;">
                  If you didn't create an account with Reservet, you can safely ignore this email.
                </p>
              </td>
            </tr>
            
            <!-- Divider -->
            <tr>
              <td style="padding: 20px 40px;">
                <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 0;">
              </td>
            </tr>
            
            <!-- Footer -->
            <tr>
              <td style="padding: 20px 40px 40px 40px;">
                <p style="margin: 0 0 8px 0; font-size: 12px; color: #999999;">
                  This message was sent to ${email}.
                </p>
                <p style="margin: 0; font-size: 12px; color: #999999;">
                  © ${new Date().getFullYear()} Reservet. All rights reserved.
                </p>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    });

    if (emailError) {
      console.error('Error sending verification email:', emailError);
      throw emailError;
    }

    console.log('Verification email sent successfully to:', email);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in send-verification-code:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
