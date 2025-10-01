import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend@4.0.0";
import { format } from "npm:date-fns@3.0.0";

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

    const { 
      email, 
      customerName,
      businessName, 
      serviceName, 
      dateTime, 
      totalPrice,
      depositAmount,
      address 
    } = await req.json();

    if (!email) {
      throw new Error('Email is required');
    }

    const formattedDate = format(new Date(dateTime), 'EEEE, MMMM d, yyyy');
    const formattedTime = format(new Date(dateTime), 'h:mm a');

    // Send confirmation email
    const { error: emailError } = await resend.emails.send({
      from: 'Reservet <bookings@resend.dev>',
      to: [email],
      subject: `Booking Confirmed - ${businessName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">Booking Confirmed!</h1>
          </div>
          
          <div style="padding: 30px; background: #f9fafb;">
            <p style="font-size: 16px; color: #333;">Hi ${customerName},</p>
            <p style="color: #666;">Your appointment has been confirmed. We look forward to seeing you!</p>
            
            <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0; border: 1px solid #e5e7eb;">
              <h2 style="margin-top: 0; color: #333;">Appointment Details</h2>
              
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; color: #666;">Business:</td>
                  <td style="padding: 10px 0; text-align: right; font-weight: bold;">${businessName}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666;">Service:</td>
                  <td style="padding: 10px 0; text-align: right; font-weight: bold;">${serviceName}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666;">Date:</td>
                  <td style="padding: 10px 0; text-align: right; font-weight: bold;">${formattedDate}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666;">Time:</td>
                  <td style="padding: 10px 0; text-align: right; font-weight: bold;">${formattedTime}</td>
                </tr>
                ${address ? `
                <tr>
                  <td style="padding: 10px 0; color: #666;">Location:</td>
                  <td style="padding: 10px 0; text-align: right;">${address}</td>
                </tr>
                ` : ''}
                <tr style="border-top: 2px solid #e5e7eb;">
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Total:</td>
                  <td style="padding: 10px 0; text-align: right; font-size: 18px; font-weight: bold; color: #667eea;">£${totalPrice.toFixed(2)}</td>
                </tr>
                ${depositAmount ? `
                <tr>
                  <td style="padding: 10px 0; color: #16a34a;">Deposit Paid:</td>
                  <td style="padding: 10px 0; text-align: right; color: #16a34a; font-weight: bold;">£${depositAmount.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666;">Remaining Balance:</td>
                  <td style="padding: 10px 0; text-align: right; font-weight: bold;">£${(totalPrice - depositAmount).toFixed(2)}</td>
                </tr>
                ` : ''}
              </table>
            </div>
            
            ${depositAmount ? `
            <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #065f46;">
                ✓ Your deposit of £${depositAmount.toFixed(2)} has been paid. 
                Please bring the remaining balance of £${(totalPrice - depositAmount).toFixed(2)} with you.
              </p>
            </div>
            ` : ''}
            
            <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 8px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #92400e;">
                <strong>Important:</strong> Please arrive 5 minutes early for your appointment.
              </p>
            </div>
            
            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              Need to reschedule or cancel? Please contact ${businessName} directly.
            </p>
          </div>
          
          <div style="background: #1f2937; padding: 20px; text-align: center;">
            <p style="color: #9ca3af; margin: 0; font-size: 12px;">
              This email was sent by Reservet on behalf of ${businessName}
            </p>
          </div>
        </div>
      `,
    });

    if (emailError) {
      console.error('Error sending confirmation email:', emailError);
      throw emailError;
    }

    console.log('Confirmation email sent successfully to:', email);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in send-booking-confirmation:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
