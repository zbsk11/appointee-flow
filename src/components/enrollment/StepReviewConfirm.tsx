import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MapPin, Clock, Phone, Mail, Calendar, AlertCircle, CheckCircle, Sparkles } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";
import { supabase } from "@/integrations/supabase/client";
import { EmailVerification } from "./EmailVerification";

const schema = z.object({
  agreeToTerms: z.boolean().refine(val => val === true, "You must agree to the terms and conditions"),
  acquisitionSource: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const ACQUISITION_SOURCES = [
  "Google Search",
  "Social Media",
  "Friend/Colleague Referral",
  "Industry Event",
  "Advertisement",
  "Other",
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function StepReviewConfirm() {
  const { data, updateData, submitEnrollment, isLoading } = useEnrollment();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      agreeToTerms: data.agreeToTerms,
      acquisitionSource: data.acquisitionSource,
    },
  });

  const onSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    setError(null);

    updateData({
      agreeToTerms: formData.agreeToTerms,
      acquisitionSource: formData.acquisitionSource,
    });

    try {
      const { data: emailData, error: emailError } = await supabase.functions.invoke('send-verification-email', {
        body: {
          email: data.email,
          businessData: {
            ...data,
            agreeToTerms: formData.agreeToTerms,
            acquisitionSource: formData.acquisitionSource,
          },
        },
      });

      if (emailError) throw emailError;

      if (emailData.success) {
        setShowVerification(true);
      } else {
        throw new Error(emailData.error || "Failed to send verification email");
      }
    } catch (err: any) {
      console.error('Email sending error:', err);
      setError(err.message || "Failed to send verification email. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailVerified = async (businessData: any) => {
    setIsSubmitting(true);
    
    try {
      updateData(businessData);
      
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: businessData.email || data.email,
        password: "password"
      });

      if (signInError) {
        console.error("Auto sign-in failed:", signInError);
        setError("Account created but sign-in failed. Please try signing in manually.");
        setIsSubmitting(false);
        setShowVerification(false);
        return;
      }
      
      window.location.href = "/portal/loading";
    } catch (error: any) {
      console.error("Error during account setup:", error);
      setError("Failed to complete account setup. Please try again.");
      setIsSubmitting(false);
      setShowVerification(false);
    }
  };

  const handleBackToReview = () => {
    setShowVerification(false);
    setError(null);
  };

  const formatOpeningHours = () => {
    const openDays = data.openingHours.filter(h => h.isOpen);
    if (openDays.length === 0) return "No hours set";
    
    return openDays.map(h => 
      `${DAYS[h.day]}: ${h.openTime} - ${h.closeTime}`
    ).join(", ");
  };

  if (showVerification) {
    return (
      <EmailVerification
        email={data.email}
        onVerified={handleEmailVerified}
        onBack={handleBackToReview}
        businessData={{
          ...data,
          agreeToTerms: form.getValues("agreeToTerms"),
          acquisitionSource: form.getValues("acquisitionSource"),
        }}
      />
    );
  }

  return (
    <div className="space-y-4 md:space-y-12 pb-24 md:pb-0">
      {/* Header */}
      <div className="text-center space-y-2 md:space-y-4">
        <div className="w-10 h-10 md:w-16 md:h-16 bg-brand-primary rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-2 md:mb-4">
          <CheckCircle className="h-5 w-5 md:h-8 md:w-8 text-white" />
        </div>
        <h1 className="text-lg md:text-4xl lg:text-5xl font-bold text-foreground">
          Review and confirm
        </h1>
        <p className="text-xs md:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
          Please review your business details before we create your account.
        </p>
      </div>

      {/* Business Summary */}
      <Card className="p-4 md:p-8 rounded-xl md:rounded-2xl border-2 border-border/50 bg-background">
        <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-brand-primary/10 rounded-lg md:rounded-xl flex items-center justify-center">
            <Sparkles className="h-5 w-5 md:h-6 md:w-6 text-brand-primary" />
          </div>
          <div>
            <h3 className="font-bold text-base md:text-xl text-foreground">{data.businessName}</h3>
            <p className="text-xs md:text-sm text-muted-foreground">reservet.com/{data.slug}</p>
          </div>
        </div>

        <div className="grid gap-4 md:gap-6">
          <div className="flex items-start space-x-3 md:space-x-4">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-muted rounded-lg md:rounded-xl flex items-center justify-center flex-shrink-0">
              <Calendar className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-sm md:text-base text-foreground">Categories</p>
              <p className="text-xs md:text-sm text-muted-foreground">
                {data.categories.join(", ") || "None selected"}
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 md:space-x-4">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-muted rounded-lg md:rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-sm md:text-base text-foreground">Service Delivery</p>
              <p className="text-xs md:text-sm text-muted-foreground">
                {data.deliveryModes.join(", ") || "Not specified"}
              </p>
              {data.address && (
                <p className="text-xs md:text-sm text-muted-foreground mt-1">
                  {data.address.line1}, {data.address.city}, {data.address.postcode}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-start space-x-3 md:space-x-4">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-muted rounded-lg md:rounded-xl flex items-center justify-center flex-shrink-0">
              <Clock className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-sm md:text-base text-foreground">Opening Hours</p>
              <p className="text-xs md:text-sm text-muted-foreground">
                {formatOpeningHours()}
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 md:space-x-4">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-muted rounded-lg md:rounded-xl flex items-center justify-center flex-shrink-0">
              <Phone className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-sm md:text-base text-foreground">Contact</p>
              <p className="text-xs md:text-sm text-muted-foreground">{data.phone}</p>
              <p className="text-xs md:text-sm text-muted-foreground">{data.email}</p>
            </div>
          </div>
        </div>
      </Card>

      {error && (
        <Alert variant="destructive" className="rounded-lg md:rounded-xl">
          <AlertCircle className="h-3 w-3 md:h-4 md:w-4" />
          <AlertDescription className="text-xs md:text-sm">{error}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form id="enrollment-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-8">
          <Card className="p-4 md:p-6 rounded-xl md:rounded-2xl border-2 border-border/50 bg-background">
            <FormField
              control={form.control}
              name="acquisitionSource"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs md:text-base font-medium">How did you hear about Reservet? (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-10 md:h-14 bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl text-sm md:text-base">
                        <SelectValue placeholder="Select an option" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ACQUISITION_SOURCES.map((source) => (
                        <SelectItem key={source} value={source} className="text-sm md:text-base">
                          {source}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
          </Card>

          <FormField
            control={form.control}
            name="agreeToTerms"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 md:space-x-4 space-y-0 p-4 md:p-6 rounded-xl md:rounded-2xl border-2 border-border/50 bg-background">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="mt-0.5 md:mt-1"
                  />
                </FormControl>
                <div className="space-y-0.5 md:space-y-1 leading-none">
                  <FormLabel className="text-xs md:text-base font-medium">
                    I agree to the Terms of Service and Privacy Policy *
                  </FormLabel>
                  <p className="text-[10px] md:text-sm text-muted-foreground">
                    By enrolling, you agree to our terms and conditions and privacy policy.
                  </p>
                </div>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          {/* Desktop Continue Button */}
          <div className="hidden md:flex justify-center pt-4 md:pt-6">
            <Button 
              type="submit" 
              className="bg-brand-primary text-white hover:bg-brand-primary/90 rounded-full px-10 md:px-14 h-12 md:h-14 text-base md:text-lg font-medium shadow-lg hover:shadow-xl transition-all w-full md:w-auto"
              disabled={isSubmitting || isLoading}
            >
              {isSubmitting || isLoading ? "Creating Account..." : "Create My Business Account"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
