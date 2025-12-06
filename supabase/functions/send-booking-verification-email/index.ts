import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { Resend } from "npm:resend@4.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LOGO_URL = 'https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/logo.svg';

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
        <img src="${LOGO_URL}" alt="Reservet" style="height: 32px; width: auto;" />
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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendApiKey = Deno.env.get('RESEND_API_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseKey);
    const resend = new Resend(resendApiKey);

    const { email, businessName } = await req.json();

    if (!email) {
      throw new Error('Email is required');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const { error: insertError } = await supabase
      .from('booking_verifications')
      .insert({
        email,
        code,
        expires_at: expiresAt.toISOString(),
        verified: false,
      });

    if (insertError) {
      console.error('Error storing verification:', insertError);
      throw insertError;
    }

    const emailContent = `
    <tr>
      <td style="padding: 40px 40px 24px 40px;">
        <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #111827; line-height: 1.3;">
          Verify your email
        </h1>
        <p style="margin: 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
          You're booking an appointment with <strong>${businessName || 'a business on Reservet'}</strong>.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 32px 40px;">
        <div style="background-color: #f3f4f6; border-radius: 8px; padding: 24px; text-align: center;">
          <p style="margin: 0 0 8px 0; font-size: 13px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">
            Verification code
          </p>
          <p style="margin: 0; font-size: 32px; font-weight: 700; color: #2563eb; letter-spacing: 6px; font-family: 'SF Mono', Monaco, 'Courier New', monospace;">
            ${code}
          </p>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 40px 40px;">
        <p style="margin: 0 0 16px 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
          This code will expire in <strong style="color: #111827;">10 minutes</strong>.
        </p>
        <p style="margin: 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
          If you didn't request this code, you can safely ignore this email.
        </p>
      </td>
    </tr>
    `;

    const { error: emailError } = await resend.emails.send({
      from: 'Reservet <verify@reservet.co.uk>',
      to: [email],
      subject: `Your verification code for ${businessName || 'Reservet'}`,
      html: getEmailTemplate(emailContent),
    });

    if (emailError) {
      console.error('Error sending email:', emailError);
      throw emailError;
    }

    console.log('Verification email sent successfully to:', email);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in send-booking-verification-email:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
