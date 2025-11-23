import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Phone, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";
import { sendVerificationEmail, generateVerificationCode } from "@/lib/email";
import { useState, useEffect } from "react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const passwordSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const schema = z.object({
  phone: z.string().min(1, "Phone number is required").regex(/^\+?[\d\s\-\(\)]+$/, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email"),
  verificationCode: z.string().length(6, "Verification code must be 6 digits").optional(),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type FormData = z.infer<typeof schema>;

export function StepContactBooking() {
  const { data, updateData, saveProgress } = useEnrollment();
  const navigate = useNavigate();
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verificationCode, setVerificationCode] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      phone: data.phone,
      email: data.email,
      verificationCode: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Reset verification when email changes
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "email") {
        setIsEmailVerified(false);
        setVerificationCode(null);
      }
    });
    return () => subscription.unsubscribe();
  }, [form.watch]);

  const handleSendVerificationCode = async () => {
    const email = form.getValues("email");
    if (!email || form.getFieldState("email").invalid) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    const code = generateVerificationCode();
    const success = await sendVerificationEmail(email, code);
    
    if (success) {
      setVerificationCode(code);
      toast({
        title: "Verification code sent",
        description: "Please check your email for the verification code",
      });
    } else {
      toast({
        title: "Failed to send code",
        description: "Please try again later",
        variant: "destructive",
      });
    }
    setIsVerifying(false);
  };

  const handleVerifyCode = () => {
    const submittedCode = form.getValues("verificationCode");
    if (submittedCode === verificationCode) {
      setIsEmailVerified(true);
      toast({
        title: "Email verified",
        description: "You can now create your password",
      });
    } else {
      toast({
        title: "Invalid code",
        description: "Please check the code and try again",
        variant: "destructive",
      });
    }
  };

  const onSubmit = async (formData: FormData) => {
    if (!isEmailVerified) {
      toast({
        title: "Email not verified",
        description: "Please verify your email before continuing",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Create auth user with email and password
      const { error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) throw authError;

      // Update enrollment data
      updateData({
        phone: formData.phone,
        email: formData.email,
      });
      
      saveProgress();
      navigate("/enroll/review");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-2">Contact Details</h2>
        <p className="text-muted-foreground">
          Provide your contact information so clients can reach you for bookings and inquiries.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-6">
            {/* Email and Phone Fields */}
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Phone className="h-4 w-4" />
                    Public Phone Number *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="+44 20 1234 5678" 
                      className="bg-white border-gray-200"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    This number will be visible to clients for booking inquiries
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Mail className="h-4 w-4" />
                    Public Email Address *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="bookings@yourbusiness.com" 
                      type="email" 
                      className="bg-white border-gray-200"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    This email will receive booking confirmations and customer inquiries
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Verification Code */}
          {verificationCode && !isEmailVerified && (
            <FormField
              control={form.control}
              name="verificationCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Verification Code</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input
                        placeholder="Enter 6-digit code"
                        maxLength={6}
                        className="bg-white border-gray-200"
                        {...field}
                      />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleVerifyCode}
                      className="shrink-0"
                    >
                      Verify
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Password Fields - Only show after email verification */}
          {isEmailVerified && (
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm font-medium mb-2">
                      <Lock className="h-4 w-4" />
                      Password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          className="bg-white border-gray-200 pr-10"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormDescription>
                      Password must be at least 8 characters and include uppercase, lowercase, number, and special character
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm font-medium mb-2">
                      <Lock className="h-4 w-4" />
                      Confirm Password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showConfirmPassword ? "text" : "password"}
                          className="bg-white border-gray-200 pr-10"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}

          <div className="flex justify-between items-center">
            {!verificationCode && !isEmailVerified && (
              <Button
                type="button"
                variant="outline"
                onClick={handleSendVerificationCode}
                disabled={isVerifying || !form.getValues("email") || form.getFieldState("email").invalid}
              >
                {isVerifying ? "Sending..." : "Send Verification Code"}
              </Button>
            )}
            <Button 
              type="submit" 
              className="bg-black text-white hover:bg-black/90 rounded-full px-8"
              disabled={isSubmitting || !isEmailVerified}
            >
              {isSubmitting ? "Creating Account..." : "Continue"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}