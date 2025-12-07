import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Phone, Mail, Lock, Eye, EyeOff, MessageSquare, AlertCircle } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";
import { sendVerificationEmail, generateVerificationCode } from "@/lib/email";
import { useState, useEffect } from "react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PhoneInput } from "@/components/ui/phone-input";
import { getDefaultsForCountry } from "@/lib/region-config";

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
  const [emailExists, setEmailExists] = useState(false);
  
  // Get default phone code based on country
  const defaults = getDefaultsForCountry(data.country);
  const [phoneCountryCode, setPhoneCountryCode] = useState(defaults.phoneCode);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      phone: data.phone.replace(/^\+\d+/, ''), // Strip existing country code
      email: data.email,
      verificationCode: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "email") {
        setIsEmailVerified(false);
        setVerificationCode(null);
        setEmailExists(false);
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
    setEmailExists(false);

    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase().trim();
    
    // Check if email already exists in businesses table
    const { data: existingBusiness } = await supabase
      .from("businesses")
      .select("id")
      .ilike("email", normalizedEmail)
      .maybeSingle();

    if (existingBusiness) {
      setEmailExists(true);
      setIsVerifying(false);
      return;
    }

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
      // Normalize email to lowercase
      const normalizedEmail = formData.email.toLowerCase().trim();
      
      // Sign up with email confirmation disabled - we use our own 4-digit verification
      const { error: authError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/business/sign-in`,
          data: {
            email_confirmed: true, // Mark as confirmed since we did our own verification
          }
        }
      });

      if (authError) throw authError;

      // Store phone with country code prefix
      const fullPhone = `${phoneCountryCode}${formData.phone.replace(/^0+/, '')}`;

      updateData({
        phone: fullPhone,
        email: normalizedEmail,
        password: formData.password,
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
    <div className="space-y-4 md:space-y-10 pb-20">
      {/* Header */}
      <div className="text-center space-y-2 md:space-y-4">
        <div className="w-10 h-10 md:w-16 md:h-16 bg-brand-primary rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-2 md:mb-4">
          <MessageSquare className="h-5 w-5 md:h-8 md:w-8 text-white" />
        </div>
        <h1 className="text-lg md:text-4xl lg:text-5xl font-bold text-foreground">
          Contact Details
        </h1>
        <p className="text-xs md:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
          Provide your contact information so clients can reach you.
        </p>
      </div>

      <Form {...form}>
        <form id="enrollment-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-6">
          <Card className="p-4 md:p-8 rounded-xl md:rounded-2xl border-2 border-border/50 bg-background">
            <div className="space-y-4 md:space-y-6">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5 md:gap-2 text-xs md:text-base font-medium">
                      <Phone className="h-3 w-3 md:h-4 md:w-4 text-brand-primary" />
                      Public Phone Number *
                    </FormLabel>
                    <FormControl>
                      <PhoneInput
                        value={field.value}
                        onChange={field.onChange}
                        countryCode={phoneCountryCode}
                        onCountryCodeChange={setPhoneCountryCode}
                        placeholder="7123456789"
                        className="h-10 md:h-14 border-2 border-border/50 focus-within:border-brand-primary rounded-lg md:rounded-xl"
                      />
                    </FormControl>
                    <FormDescription className="text-[10px] md:text-sm">
                      This number will be visible to clients
                    </FormDescription>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5 md:gap-2 text-xs md:text-base font-medium">
                      <Mail className="h-3 w-3 md:h-4 md:w-4 text-brand-primary" />
                      Public Email Address *
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="bookings@yourbusiness.com" 
                        type="email" 
                        className="h-10 md:h-14 text-sm md:text-base bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription className="text-[10px] md:text-sm">
                      This email will receive booking confirmations
                    </FormDescription>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>
          </Card>

          {/* Email Already Exists Alert */}
          {emailExists && (
            <Alert variant="destructive" className="rounded-xl md:rounded-2xl border-2">
              <AlertCircle className="h-4 w-4 md:h-5 md:w-5" />
              <AlertTitle className="text-sm md:text-base">Email Already Registered</AlertTitle>
              <AlertDescription className="mt-1 md:mt-2">
                <p className="mb-2 md:mb-3 text-xs md:text-sm">This email is already associated with an existing business account.</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/business/sign-in")}
                  className="rounded-full border-2 h-8 md:h-10 text-xs md:text-sm"
                >
                  Go to Login
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* Verification Code */}
          {verificationCode && !isEmailVerified && (
            <Card className="p-4 md:p-6 rounded-xl md:rounded-2xl border-2 border-brand-primary/30 bg-brand-primary/5">
              <FormField
                control={form.control}
                name="verificationCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-base font-medium">Verification Code</FormLabel>
                    <div className="flex gap-2 md:gap-3">
                      <FormControl>
                        <Input
                          placeholder="Enter 6-digit code"
                          maxLength={6}
                          className="h-10 md:h-14 text-sm md:text-base bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl"
                          {...field}
                        />
                      </FormControl>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleVerifyCode}
                        className="h-10 md:h-14 px-4 md:px-6 rounded-lg md:rounded-xl border-2 text-xs md:text-sm"
                      >
                        Verify
                      </Button>
                    </div>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </Card>
          )}

          {/* Password Fields */}
          {isEmailVerified && (
            <Card className="p-4 md:p-8 rounded-xl md:rounded-2xl border-2 border-border/50 bg-background">
              <div className="space-y-4 md:space-y-6">
                <div className="flex items-center gap-1.5 md:gap-2 mb-1 md:mb-2">
                  <Lock className="h-4 w-4 md:h-5 md:w-5 text-brand-primary" />
                  <h3 className="font-semibold text-sm md:text-base text-foreground">Create Your Password</h3>
                </div>
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs md:text-base font-medium">Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            className="h-10 md:h-14 text-sm md:text-base bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl pr-10 md:pr-12"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4 md:h-5 md:w-5" /> : <Eye className="h-4 w-4 md:h-5 md:w-5" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormDescription className="text-[10px] md:text-sm">
                        8+ chars with uppercase, lowercase, number & special char
                      </FormDescription>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs md:text-base font-medium">Confirm Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            className="h-10 md:h-14 text-sm md:text-base bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl pr-10 md:pr-12"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4 md:h-5 md:w-5" /> : <Eye className="h-4 w-4 md:h-5 md:w-5" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>
            </Card>
          )}

          {!verificationCode && !isEmailVerified && (
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={handleSendVerificationCode}
                disabled={isVerifying || !form.getValues("email") || form.getFieldState("email").invalid}
                className="h-10 md:h-12 px-6 md:px-8 rounded-full border-2 text-xs md:text-sm"
              >
                {isVerifying ? "Sending..." : "Send Verification Code"}
              </Button>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
