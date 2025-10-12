import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SubmitReviewRequest {
  businessId: string;
  email: string;
  fullName: string;
  rating: number;
  reviewText?: string;
  verificationCode: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { businessId, email, fullName, rating, reviewText, verificationCode }: SubmitReviewRequest = await req.json();

    // Verify the email verification code
    const { data: verification, error: verificationError } = await supabaseClient
      .from("booking_verifications")
      .select("*")
      .eq("email", email)
      .eq("code", verificationCode)
      .eq("verified", false)
      .gt("expires_at", new Date().toISOString())
      .single();

    if (verificationError || !verification) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired verification code" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check if user is an existing customer of this business
    const { data: customer, error: customerError } = await supabaseClient
      .from("customers")
      .select("id")
      .eq("email", email)
      .single();

    if (customerError || !customer) {
      return new Response(
        JSON.stringify({ error: "Only existing customers can leave reviews" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check if customer has had an appointment with this business
    const { data: appointment, error: appointmentError } = await supabaseClient
      .from("appointments")
      .select("id")
      .eq("customer_id", customer.id)
      .eq("business_id", businessId)
      .in("status", ["confirmed", "completed"])
      .limit(1)
      .single();

    if (appointmentError || !appointment) {
      return new Response(
        JSON.stringify({ error: "You must have a completed booking to leave a review" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check if customer has already reviewed this business
    const { data: existingReview } = await supabaseClient
      .from("reviews")
      .select("id")
      .eq("customer_id", customer.id)
      .eq("business_id", businessId)
      .single();

    if (existingReview) {
      return new Response(
        JSON.stringify({ error: "You have already reviewed this business" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Mark verification as used
    await supabaseClient
      .from("booking_verifications")
      .update({ verified: true })
      .eq("id", verification.id);

    // Create the review
    const { data: review, error: reviewError } = await supabaseClient
      .from("reviews")
      .insert({
        business_id: businessId,
        customer_id: customer.id,
        email,
        full_name: fullName,
        rating,
        review_text: reviewText,
        approved: false, // Reviews need approval
      })
      .select()
      .single();

    if (reviewError) {
      console.error("Error creating review:", reviewError);
      return new Response(
        JSON.stringify({ error: "Failed to submit review" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Review submitted successfully. It will be visible after approval.",
        review 
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in submit-review function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
