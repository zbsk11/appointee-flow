import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const LOGO_URL = 'https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/logo.svg';

interface PasswordResetRequest {
  email: string;
  code: string;
}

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

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, code }: PasswordResetRequest = await req.json();

    console.log(`Sending password reset code to: ${email}`);

    const emailContent = `
    <tr>
      <td style="padding: 40px 40px 24px 40px;">
        <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #111827; line-height: 1.3;">
          Reset your password
        </h1>
        <p style="margin: 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
          We received a request to reset your password. Enter this code to continue.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 32px 40px;">
        <div style="background-color: #f3f4f6; border-radius: 8px; padding: 24px; text-align: center;">
          <p style="margin: 0 0 8px 0; font-size: 13px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">
            Reset code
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
        <p style="margin: 0 0 24px 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
          If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
        </p>
        <div style="background-color: #fef3c7; border-radius: 6px; padding: 12px 16px;">
          <p style="margin: 0; font-size: 13px; color: #92400e; line-height: 1.5;">
            <strong>Security tip:</strong> Never share this code with anyone. Reservet will never ask you for your verification code.
          </p>
        </div>
      </td>
    </tr>
    `;

    const emailResponse = await resend.emails.send({
      from: "Reservet <no-reply@reservet.co.uk>",
      to: [email],
      subject: "Reset your password",
      html: getEmailTemplate(emailContent),
    });

    console.log("Password reset email sent successfully:", emailResponse);

    return new Response(
      JSON.stringify({ success: true, message: "Verification code sent" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error sending password reset email:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || "Failed to send verification code" 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
