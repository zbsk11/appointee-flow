import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface VerifyCodeRequest {
  email: string;
  code: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email: rawEmail, code }: VerifyCodeRequest = await req.json();
    
    // Normalize email to lowercase to prevent case-sensitivity issues
    const email = rawEmail.toLowerCase().trim();

    console.log("Verification attempt for email:", email, "with code:", code);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Find valid verification attempt
    const { data: verification, error: fetchError } = await supabase
      .from("verification_attempts")
      .select("*")
      .eq("email", email)
      .eq("code", code)
      .eq("verified", false)
      .gte("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (fetchError || !verification) {
      console.error("Verification not found or expired:", fetchError);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Invalid or expired verification code" 
        }),
        {
          status: 400,
          headers: { 
            "Content-Type": "application/json", 
            ...corsHeaders 
          },
        }
      );
    }

    console.log("Valid verification found:", verification.id);

    // Mark verification as used
    const { error: updateError } = await supabase
      .from("verification_attempts")
      .update({ verified: true })
      .eq("id", verification.id);

    if (updateError) {
      console.error("Failed to mark verification as used:", updateError);
      throw new Error("Verification update failed");
    }

    const businessData = verification.business_data;
    console.log("Creating business account for:", businessData.email);

    // Check if user already exists first
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existingUser = existingUsers.users.find(user => user.email === businessData.email);

    let authUser;
    if (existingUser) {
      console.log("User already exists:", existingUser.id);
      // Just confirm email for existing users - don't touch password
      const { data: updatedUser, error: updateError } = await supabase.auth.admin.updateUserById(
        existingUser.id,
        {
          email_confirm: true, // Confirm email for existing users
          user_metadata: {
            ...existingUser.user_metadata,
            full_name: businessData.businessName,
          }
        }
      );

      if (updateError) {
        console.error("Failed to update existing user:", updateError);
        throw new Error(`Failed to update user account: ${updateError.message}`);
      }

      authUser = { user: updatedUser.user };
      console.log("Existing user email confirmed:", authUser.user.id);
    } else {
      // Create new user account - this shouldn't happen in normal flow
      // as user should be created in StepContactBooking with their password
      const { data: newUser, error: authError } = await supabase.auth.admin.createUser({
        email: businessData.email,
        password: businessData.password || "TemporaryPassword123!", // Use provided password or temp
        email_confirm: true,
        user_metadata: {
          full_name: businessData.businessName,
        }
      });

      if (authError) {
        console.error("Failed to create user:", authError);
        throw new Error(`Failed to create user account: ${authError.message}`);
      }

      authUser = newUser;
      console.log("New user created successfully:", authUser.user.id);
    }

    // Check if business already exists for this user
    const { data: existingBusiness } = await supabase
      .from("businesses")
      .select("id")
      .eq("user_id", authUser.user.id)
      .eq("email", businessData.email)
      .single();

    if (existingBusiness) {
      console.log("Business already exists:", existingBusiness.id);
      // Return success with existing business data
      return new Response(
        JSON.stringify({ 
          success: true, 
          businessData: {
            ...businessData,
            businessId: existingBusiness.id,
            userId: authUser.user.id
          },
          message: "Account verified successfully" 
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        }
      );
    }

    // Create business record
    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .insert({
        name: businessData.businessName,
        slug: businessData.slug,
        description: businessData.description || "",
        phone: businessData.phone,
        email: businessData.email,
        website: businessData.website || "",
        instagram: businessData.instagram || "",
        tiktok: businessData.tiktok || "",
        line1: businessData.address?.line1 || "",
        line2: businessData.address?.line2 || "",
        city: businessData.address?.city || "",
        postcode: businessData.address?.postcode || "",
        country: businessData.address?.country || "GB",
        booking_notice_min: 60,
        booking_slot_min: 15,
        cancel_deadline_min: 0,
        reschedule_deadline_min: 0,
        deposit_required: false,
        verified: true,
        user_id: authUser.user.id
      })
      .select()
      .single();

    if (businessError) {
      console.error("Failed to create business:", businessError);
      throw new Error(`Failed to create business: ${businessError.message}`);
    }

    console.log("Business created successfully:", business.id);

    // Create business member (owner)
    const { error: memberError } = await supabase
      .from("business_members")
      .insert({
        business_id: business.id,
        user_id: authUser.user.id,
        role: "owner",
        accepted_at: new Date().toISOString()
      });

    if (memberError) {
      console.error("Failed to create business member:", memberError);
      throw new Error(`Failed to create business member: ${memberError.message}`);
    }

    // Create opening hours
    if (businessData.openingHours && businessData.openingHours.length > 0) {
      const openingHoursData = businessData.openingHours
        .filter((hour: any) => hour.isOpen)
        .map((hour: any) => ({
          business_id: business.id,
          weekday: hour.day,
          start_time: hour.openTime,
          end_time: hour.closeTime
        }));

      if (openingHoursData.length > 0) {
        const { error: hoursError } = await supabase
          .from("provider_opening_hours")
          .insert(openingHoursData);

        if (hoursError) {
          console.error("Failed to create opening hours:", hoursError);
          // Don't throw error for opening hours, as it's not critical
        }
      }
    }

    // Create service categories
    if (businessData.categories && businessData.categories.length > 0) {
      const categoriesData = businessData.categories.map((category: string) => ({
        business_id: business.id,
        name: category
      }));

      const { error: categoriesError } = await supabase
        .from("service_categories")
        .insert(categoriesData);

      if (categoriesError) {
        console.error("Failed to create service categories:", categoriesError);
        // Don't throw error for categories, as it's not critical
      }
    }

    console.log("Business enrollment completed successfully");

    // Return success with business data
    return new Response(
      JSON.stringify({ 
        success: true, 
        businessData: {
          ...businessData,
          businessId: business.id,
          userId: authUser.user.id
        },
        message: "Business account created successfully" 
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in verify-email-code function:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || "Verification failed" 
      }),
      {
        status: 500,
        headers: { 
          "Content-Type": "application/json", 
          ...corsHeaders 
        },
      }
    );
  }
};

serve(handler);