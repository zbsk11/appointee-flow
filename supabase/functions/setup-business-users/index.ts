import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SetupUsersRequest {
  emailMappings: {
    businessId: string;
    email: string;
  }[];
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { emailMappings }: SetupUsersRequest = await req.json();
    
    const results = [];
    const defaultPassword = "TempPassword123!"; // Users will change this via forgot password

    for (const mapping of emailMappings) {
      const { businessId, email } = mapping;

      // Get the business details
      const { data: business, error: businessError } = await supabaseAdmin
        .from("businesses")
        .select("*")
        .eq("id", businessId)
        .single();

      if (businessError || !business) {
        results.push({
          businessId,
          email,
          success: false,
          error: "Business not found",
        });
        continue;
      }

      // Create or update user in auth
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: defaultPassword,
        email_confirm: true,
        user_metadata: {
          needs_password_change: true,
          business_name: business.name,
        },
      });

      if (authError) {
        // User might already exist, try to get them
        const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers();
        
        if (listError) {
          results.push({
            businessId,
            email,
            success: false,
            error: authError.message,
          });
          continue;
        }

        const existingUser = users.find(u => u.email === email);
        
        if (existingUser) {
          // Update business to use this user_id
          await supabaseAdmin
            .from("businesses")
            .update({ 
              user_id: existingUser.id,
              email: email 
            })
            .eq("id", businessId);

          // Update or insert business_members
          await supabaseAdmin
            .from("business_members")
            .upsert({
              business_id: businessId,
              user_id: existingUser.id,
              role: "owner",
              accepted_at: new Date().toISOString(),
            }, {
              onConflict: "business_id,user_id"
            });

          results.push({
            businessId,
            email,
            success: true,
            userId: existingUser.id,
            message: "Linked to existing user",
          });
        } else {
          results.push({
            businessId,
            email,
            success: false,
            error: authError.message,
          });
        }
        continue;
      }

      // Update business with new user_id and email
      await supabaseAdmin
        .from("businesses")
        .update({ 
          user_id: authUser.user.id,
          email: email 
        })
        .eq("id", businessId);

      // Update business_members
      await supabaseAdmin
        .from("business_members")
        .upsert({
          business_id: businessId,
          user_id: authUser.user.id,
          role: "owner",
          accepted_at: new Date().toISOString(),
        }, {
          onConflict: "business_id,user_id"
        });

      results.push({
        businessId,
        email,
        success: true,
        userId: authUser.user.id,
        message: "User created successfully",
      });
    }

    return new Response(
      JSON.stringify({ 
        results,
        defaultPassword,
        note: "Users should change their password via 'Forgot Password' on first login"
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in setup-business-users:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
