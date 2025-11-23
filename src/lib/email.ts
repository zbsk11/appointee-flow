import { supabase } from "@/integrations/supabase/client";

export async function sendVerificationEmail(email: string, code: string) {
  try {
    const { error } = await supabase.functions.invoke('send-verification-code', {
      body: { email, code }
    });

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error sending verification email:', error);
    return false;
  }
}

export function generateVerificationCode(): string {
  return Math.random().toString().substring(2, 8);
}
