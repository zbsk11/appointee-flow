import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { appointmentId, reason } = await req.json();

    if (!appointmentId) {
      return new Response(
        JSON.stringify({ error: 'appointmentId is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create admin client to bypass RLS
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Update the appointment status to cancelled
    const { data: appointment, error: updateError } = await supabaseAdmin
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', appointmentId)
      .select(`
        *,
        customers(id, full_name, email, phone),
        services(id, name, price, duration_min),
        businesses:business_id(id, name, slug, email, user_id)
      `)
      .single();

    if (updateError) {
      console.error('Error updating appointment:', updateError);
      return new Response(
        JSON.stringify({ error: updateError.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Appointment cancelled successfully:', appointmentId);

    // Get the business owner's user_id from business_members
    const { data: businessMember } = await supabaseAdmin
      .from('business_members')
      .select('user_id')
      .eq('business_id', appointment.business_id)
      .eq('role', 'owner')
      .single();

    // Create a notification for the business owner
    if (businessMember?.user_id) {
      const customerName = appointment.customers?.full_name || 'Customer';
      const serviceName = appointment.services?.name || 'Service';
      const appointmentDate = new Date(appointment.start_at).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });

      const { error: notificationError } = await supabaseAdmin
        .from('notifications')
        .insert({
          user_id: businessMember.user_id,
          business_id: appointment.business_id,
          type: 'booking_cancelled',
          title: 'Booking Cancelled',
          message: `${customerName} cancelled their ${serviceName} appointment on ${appointmentDate}`,
          metadata: {
            appointment_id: appointmentId,
            customer_name: customerName,
            service_name: serviceName,
            reason: reason || null
          }
        });

      if (notificationError) {
        console.error('Error creating notification:', notificationError);
      } else {
        console.log('Notification created for business owner');
      }
    }

    return new Response(
      JSON.stringify({ success: true, appointment }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in cancel-booking:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
