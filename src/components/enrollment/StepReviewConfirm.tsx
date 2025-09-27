import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { MapPin, Clock, Phone, Mail, Calendar } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";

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

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      agreeToTerms: data.agreeToTerms,
      acquisitionSource: data.acquisitionSource,
    },
  });

  const onSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    updateData({
      agreeToTerms: formData.agreeToTerms,
      acquisitionSource: formData.acquisitionSource,
    });

    const success = await submitEnrollment();
    if (!success) {
      setIsSubmitting(false);
    }
  };

  const formatOpeningHours = () => {
    const openDays = data.openingHours.filter(h => h.isOpen);
    if (openDays.length === 0) return "No hours set";
    
    return openDays.map(h => 
      `${DAYS[h.day]}: ${h.openTime} - ${h.closeTime}`
    ).join(", ");
  };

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