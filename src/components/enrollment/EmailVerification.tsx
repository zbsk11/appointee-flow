import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mail, ArrowLeft, AlertCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";

const schema = z.object({
  code: z.string().min(4, "Verification code must be 4 digits").max(4, "Verification code must be 4 digits").regex(/^\d{4}$/, "Verification code must contain only numbers"),
});

type FormData = z.infer<typeof schema>;

interface EmailVerificationProps {
  email: string;
  onVerified: (businessData: any) => void;
  onBack: () => void;
  businessData: any;
}

const RESEND_COOLDOWN_SECONDS = 60;

export function EmailVerification({ email, onVerified, onBack, businessData }: EmailVerificationProps) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState(RESEND_COOLDOWN_SECONDS);
  const [canResend, setCanResend] = useState(false);

  // Countdown timer for resend button
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => {
        setResendCountdown(resendCountdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendCountdown]);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: "",
    },
  });

  const onSubmit = async (formData: FormData) => {
    setIsVerifying(true);
    setError(null);

    try {
      // Normalize email to lowercase for consistency
      const normalizedEmail = email.toLowerCase().trim();
      
      const { data, error } = await supabase.functions.invoke('verify-email-code', {
        body: {
          email: normalizedEmail,
          code: formData.code,
        },
      });

      if (error) throw error;

      if (data.success) {
        onVerified(data.businessData);
      } else {
        setError(data.error || "Verification failed");
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setError(err.message || "Failed to verify code. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    setIsResending(true);
    setError(null);
    setSuccessMessage(null);

    try {
      // Normalize email to lowercase for consistency
      const normalizedEmail = email.toLowerCase().trim();
      
      const { data, error } = await supabase.functions.invoke('send-verification-email', {
        body: {
          email: normalizedEmail,
          businessData,
        },
      });

      if (error) throw error;

      if (data.success) {
        setSuccessMessage("Verification code sent! Please check your email.");
        form.reset();
        // Reset countdown
        setResendCountdown(RESEND_COOLDOWN_SECONDS);
        setCanResend(false);
      } else {
        setError(data.error || "Failed to resend code");
      }
    } catch (err: any) {
      console.error('Resend error:', err);
      setError(err.message || "Failed to resend code. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="p-2 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold">Verify your email</h2>
          <p className="text-muted-foreground">
            We've sent a 4-digit verification code to your email address.
          </p>
        </div>
      </div>

      <Card className="p-6 space-y-6">
        <div className="flex items-center space-x-3 text-sm text-muted-foreground">
          <Mail className="h-4 w-4" />
          <span>{email}</span>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {successMessage && (
          <Alert className="border-green-200 bg-green-50">
            <AlertCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-700">{successMessage}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-medium">Enter Verification Code</FormLabel>
                  <FormControl>
                    <Input 
                      {...field}
                      placeholder="1234" 
                      className="h-14 text-center text-2xl font-mono tracking-widest bg-white border-2 border-gray-200 focus:border-black transition-colors shadow-sm"
                      maxLength={4}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <Button 
                type="submit" 
                className="w-full bg-black text-white hover:bg-black/90 rounded-full h-12 text-lg font-medium"
                disabled={isVerifying}
              >
                {isVerifying ? "Verifying..." : "Verify Code"}
              </Button>

              {/* Resend section with countdown */}
              <div className="text-center space-y-2">
                {canResend ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleResendCode}
                    disabled={isResending}
                    className="text-sm text-primary hover:text-primary/80"
                  >
                    <RefreshCw className={`h-3 w-3 mr-2 ${isResending ? 'animate-spin' : ''}`} />
                    {isResending ? "Sending..." : "Resend verification code"}
                  </Button>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Resend code in <span className="font-medium">{resendCountdown}s</span>
                  </p>
                )}
              </div>
            </div>
          </form>
        </Form>

        {/* Spam folder notice */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Can't find the email?</span>
          </p>
          <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
            <li>Check your spam or junk folder</li>
            <li>Make sure {email} is spelled correctly</li>
            <li>The email may take a few minutes to arrive</li>
          </ul>
        </div>

        <div className="text-xs text-muted-foreground text-center">
          The verification code will expire in 10 minutes.
        </div>
      </Card>
    </div>
  );
}