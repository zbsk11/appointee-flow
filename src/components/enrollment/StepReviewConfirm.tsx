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
import { MapPin, Clock, Phone, Mail, Calendar, AlertCircle } from "lucide-react";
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

    // Update data first
    updateData({
      agreeToTerms: formData.agreeToTerms,
      acquisitionSource: formData.acquisitionSource,
    });

    try {
      // Send verification email instead of directly submitting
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
      // Update with verified data
      updateData(businessData);
      
      // Automatically sign in the user with the default password
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: businessData.email || data.email,
        password: "password" // Default password set during account creation
      });

      if (signInError) {
        console.error("Auto sign-in failed:", signInError);
        setError("Account created but sign-in failed. Please try signing in manually.");
        setIsSubmitting(false);
        setShowVerification(false);
        return;
      }
      
      // Successfully signed in, redirect to loading page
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

  // Show email verification screen if needed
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
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Review and confirm</h2>
        <p className="text-muted-foreground">
          Please review your business details before we create your account.
        </p>
      </div>

      {/* Business Summary */}
      <Card className="p-6 space-y-4">
        <div>
          <h3 className="font-semibold text-lg">{data.businessName}</h3>
          <p className="text-sm text-muted-foreground">reservet.com/{data.slug}</p>
        </div>

        <div className="grid gap-4">
          <div className="flex items-start space-x-3">
            <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Categories</p>
              <p className="text-sm text-muted-foreground">
                {data.categories.join(", ") || "None selected"}
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Service Delivery</p>
              <p className="text-sm text-muted-foreground">
                {data.deliveryModes.join(", ") || "Not specified"}
              </p>
              {data.address && (
                <p className="text-sm text-muted-foreground mt-1">
                  {data.address.line1}, {data.address.city}, {data.address.postcode}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Opening Hours</p>
              <p className="text-sm text-muted-foreground">
                {formatOpeningHours()}
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Contact</p>
              <p className="text-sm text-muted-foreground">{data.phone}</p>
              <p className="text-sm text-muted-foreground">{data.email}</p>
            </div>
          </div>
        </div>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="acquisitionSource"
            render={({ field }) => (
              <FormItem>
                <FormLabel>How did you hear about Reservet? (Optional)</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an option" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {ACQUISITION_SOURCES.map((source) => (
                      <SelectItem key={source} value={source}>
                        {source}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="agreeToTerms"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="text-sm">
                    I agree to the Terms of Service and Privacy Policy *
                  </FormLabel>
                  <p className="text-xs text-muted-foreground">
                    By enrolling, you agree to our terms and conditions and privacy policy.
                  </p>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end">
            <Button 
              type="submit" 
              className="bg-black text-white hover:bg-black/90 rounded-full px-8"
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