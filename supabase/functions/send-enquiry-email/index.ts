import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const LOGO_URL = 'https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/logo.svg';

interface EnquiryEmailRequest {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  message: string;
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
    const { name, email, phone, businessName, message }: EnquiryEmailRequest = await req.json();

    console.log("Sending enquiry email for:", { name, email, businessName });

    const { error: dbError } = await supabase
      .from("landing_page_enquiries")
      .insert({
        name,
        email,
        phone,
        business_name: businessName,
        message,
        user_type: "professional",
        status: "new"
      });

    if (dbError) {
      console.error("Error saving enquiry to database:", dbError);
      throw new Error("Failed to save enquiry");
    }

    console.log("Enquiry saved to database successfully");

    // Send notification email to admin
    const adminEmailContent = `
    <tr>
      <td style="padding: 40px 40px 24px 40px;">
        <div style="margin-bottom: 16px;">
          <span style="display: inline-block; background-color: #dbeafe; color: #1e40af; padding: 4px 12px; border-radius: 16px; font-size: 13px; font-weight: 500;">New enquiry</span>
        </div>
        <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #111827; line-height: 1.3;">
          New business enquiry
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 32px 40px;">
        <div style="background-color: #f9fafb; border-radius: 8px; padding: 24px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Name</td>
              <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Email</td>
              <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right;"><a href="mailto:${email}" style="color: #2563eb;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Phone</td>
              <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right;"><a href="tel:${phone}" style="color: #2563eb;">${phone}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; color: #6b7280; border-top: 1px solid #e5e7eb;">Business</td>
              <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 500; text-align: right;">${businessName}</td>
            </tr>
          </table>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 40px 40px;">
        <p style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600; color: #111827;">Message:</p>
        <div style="background-color: #f9fafb; border-left: 3px solid #2563eb; padding: 16px; border-radius: 4px;">
          <p style="margin: 0; font-size: 14px; color: #4b5563; line-height: 1.6;">${message}</p>
        </div>
      </td>
    </tr>
    `;

    const emailResponse = await resend.emails.send({
      from: "Reservet <enquiries@reservet.co.uk>",
      to: ["zbedits1@gmail.com"],
      replyTo: email,
      subject: `New Enquiry from ${name} - ${businessName}`,
      html: getEmailTemplate(adminEmailContent),
    });

    console.log("Enquiry email sent successfully:", emailResponse);

    // Send confirmation email to customer
    const customerEmailContent = `
    <tr>
      <td style="padding: 40px 40px 24px 40px;">
        <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #111827; line-height: 1.3;">
          Thanks for your enquiry, ${name}!
        </h1>
        <p style="margin: 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
          We've received your enquiry about booking management solutions for <strong>${businessName}</strong>.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 32px 40px;">
        <p style="margin: 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
          Our team will review your requirements and get back to you within 24 hours to discuss how Reservet can help streamline your booking operations.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 40px 40px 40px;">
        <div style="background-color: #dbeafe; border-radius: 6px; padding: 16px;">
          <p style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600; color: #1e40af;">What happens next?</p>
          <p style="margin: 0; font-size: 14px; color: #1e40af; line-height: 1.5;">
            We'll call you on <strong>${phone}</strong> to understand your specific needs and demonstrate how Reservet can benefit your business.
          </p>
        </div>
      </td>
    </tr>
    `;

    await resend.emails.send({
      from: "Reservet <hello@reservet.co.uk>",
      to: [email],
      subject: "We received your enquiry!",
      html: getEmailTemplate(customerEmailContent),
    });

    console.log("Confirmation email sent to customer");

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-enquiry-email function:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
