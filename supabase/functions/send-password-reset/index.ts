import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PasswordResetRequest {
  email: string;
  code: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, code }: PasswordResetRequest = await req.json();

    console.log(`Sending password reset code to: ${email}`);

    const emailResponse = await resend.emails.send({
      from: "Reservet <onboarding@resend.dev>",
      to: [email],
      subject: "Reset Your Password - Verification Code",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
              .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center; }
              .header h1 { color: #ffffff; margin: 0; font-size: 28px; font-weight: 600; }
              .content { padding: 40px 30px; }
              .code-container { background-color: #f8f9fa; border: 2px dashed #667eea; border-radius: 8px; padding: 24px; margin: 30px 0; text-align: center; }
              .code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px; font-family: 'Courier New', monospace; }
              .message { color: #333333; line-height: 1.6; font-size: 16px; margin-bottom: 20px; }
              .warning { color: #666666; font-size: 14px; margin-top: 30px; padding-top: 30px; border-top: 1px solid #e5e5e5; }
              .footer { background-color: #f8f9fa; padding: 20px 30px; text-align: center; color: #666666; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🔒 Password Reset</h1>
              </div>
              <div class="content">
                <p class="message">Hi there,</p>
                <p class="message">We received a request to reset your password for your Reservet Business account. Use the verification code below to proceed:</p>
                
                <div class="code-container">
                  <div class="code">${code}</div>
                </div>
                
                <p class="message">This code will expire in <strong>10 minutes</strong>.</p>
                <p class="message">If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
                
                <p class="warning">
                  <strong>Security tip:</strong> Never share this code with anyone. Reservet will never ask you for your verification code via phone or email.
                </p>
              </div>
              <div class="footer">
                <p>© ${new Date().getFullYear()} Reservet. All rights reserved.</p>
                <p>This is an automated email, please do not reply.</p>
              </div>
            </div>
          </body>
        </html>
      `,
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
