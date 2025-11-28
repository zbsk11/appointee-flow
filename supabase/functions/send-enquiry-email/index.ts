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

interface EnquiryEmailRequest {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  message: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, phone, businessName, message }: EnquiryEmailRequest = await req.json();

    console.log("Sending enquiry email for:", { name, email, businessName });

    // Save to database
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

    // Send notification email to you (replace with your email)
    const emailResponse = await resend.emails.send({
      from: "Reservet Enquiries <onboarding@resend.dev>",
      to: ["zbedits1@gmail.com"], // Replace with your actual email
      replyTo: email,
      subject: `New Enquiry from ${name} - ${businessName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626; border-bottom: 2px solid #dc2626; padding-bottom: 10px;">
            New Business Enquiry
          </h2>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 10px 0;"><strong>Name:</strong> ${name}</p>
            <p style="margin: 10px 0;"><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
            <p style="margin: 10px 0;"><strong>Phone:</strong> <a href="tel:${phone}">${phone}</a></p>
            <p style="margin: 10px 0;"><strong>Business:</strong> ${businessName}</p>
          </div>
          
          <div style="margin: 20px 0;">
            <h3 style="color: #374151;">Message:</h3>
            <p style="background-color: #ffffff; border-left: 4px solid #dc2626; padding: 15px; line-height: 1.6;">
              ${message}
            </p>
          </div>
          
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
          
          <p style="color: #6b7280; font-size: 14px; text-align: center;">
            This is an automated enquiry notification from Reservet
          </p>
        </div>
      `,
    });

    console.log("Enquiry email sent successfully:", emailResponse);

    // Send confirmation email to customer
    await resend.emails.send({
      from: "Reservet <onboarding@resend.dev>",
      to: [email],
      subject: "We received your enquiry!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626;">Thank you for your enquiry, ${name}!</h2>
          
          <p style="line-height: 1.6; color: #374151;">
            We've received your enquiry about booking management solutions for <strong>${businessName}</strong>.
          </p>
          
          <p style="line-height: 1.6; color: #374151;">
            Our team will review your requirements and get back to you within 24 hours to discuss how Reservet can help streamline your booking operations.
          </p>
          
          <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #374151;">
              <strong>What happens next?</strong><br/>
              We'll call you on <strong>${phone}</strong> to understand your specific needs and demonstrate how Reservet can benefit your business.
            </p>
          </div>
          
          <p style="line-height: 1.6; color: #374151;">
            Best regards,<br/>
            <strong>The Reservet Team</strong>
          </p>
          
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
          
          <p style="color: #6b7280; font-size: 12px; text-align: center;">
            If you have any urgent questions, feel free to reply to this email.
          </p>
        </div>
      `,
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
