import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";
import { SlugInput } from "@/components/enrollment/reusable/SlugInput";

const schema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters").max(60, "Business name must be less than 60 characters"),
  slug: z.string().min(1, "Booking URL is required").regex(/^[a-z0-9-]+$/, "Only lowercase letters, numbers, and hyphens allowed"),
  primaryCategory: z.string().min(1, "Primary category is required"),
  additionalCategories: z.array(z.string()).max(3, "Maximum 3 additional categories"),
  country: z.string().min(1, "Country is required"),
  currency: z.string().min(1, "Currency is required"),
  timezone: z.string().min(1, "Timezone is required"),
});

type FormData = z.infer<typeof schema>;

const CATEGORIES = [
  "Hair Salon", "Beauty Salon", "Nail Salon", "Spa", "Massage Therapy",
  "Barbershop", "Eyebrow Threading", "Tattoo Studio", "Wellness Center",
  "Medical Spa", "Skincare Clinic", "Fitness Training", "Other"
];

const COUNTRIES = [
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
];

const CURRENCIES = [
  { code: "GBP", symbol: "£" },
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "CAD", symbol: "C$" },
];

const TIMEZONES = [
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
  "America/Toronto",
  "Australia/Sydney",
];

export function StepBusinessBasics() {
  const { data, updateData, saveProgress } = useEnrollment();
  const navigate = useNavigate();
  
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      businessName: data.businessName,
      slug: data.slug,
      primaryCategory: data.categories[0] || "",
      additionalCategories: data.categories.slice(1),
      country: data.country,
      currency: data.currency,
      timezone: data.timezone,
    },
  });

  const watchedName = form.watch("businessName");
  
  // Auto-generate slug from business name
  useEffect(() => {
    if (watchedName && !form.getValues("slug")) {
      const suggestedSlug = watchedName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
      form.setValue("slug", suggestedSlug);
    }
  }, [watchedName, form]);

  const onSubmit = (formData: FormData) => {
    const categories = [formData.primaryCategory, ...formData.additionalCategories].filter(Boolean);
    
    updateData({
      businessName: formData.businessName,
      slug: formData.slug,
      categories,
      country: formData.country,
      currency: formData.currency,
      timezone: formData.timezone,
    });
    
    saveProgress();
    navigate("/enroll/delivery");
  };

  const addCategory = (category: string) => {
    const current = form.getValues("additionalCategories");
    if (!current.includes(category) && current.length < 3) {
      form.setValue("additionalCategories", [...current, category]);
    }
  };

  const removeCategory = (category: string) => {
    const current = form.getValues("additionalCategories");
    form.setValue("additionalCategories", current.filter(c => c !== category));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Let's start with the basics</h2>
        <p className="text-muted-foreground">
          Tell us about your business to create your booking page.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="businessName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Business Name *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter your business name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Booking URL *</FormLabel>
                <FormControl>
                  <SlugInput value={field.value} onChange={field.onChange} />
                </FormControl>
                <FormDescription>
                  This will be your booking page URL: reservet.com/{field.value}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="primaryCategory"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Primary Category *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your main service category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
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
            name="additionalCategories"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Additional Categories (Optional)</FormLabel>
                <div className="space-y-2">
                  {field.value.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {field.value.map((category) => (
                        <Badge key={category} variant="secondary" className="pr-1">
                          {category}
                          <button
                            type="button"
                            onClick={() => removeCategory(category)}
                            className="ml-1 hover:text-destructive"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  <Select onValueChange={addCategory}>
                    <SelectTrigger className={field.value.length >= 3 ? "opacity-50 cursor-not-allowed" : ""}>
                      <SelectValue placeholder={
                        field.value.length >= 3 
                          ? "Maximum 3 categories selected" 
                          : "Add another category"
                      } />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.filter(cat => 
                        cat !== form.getValues("primaryCategory") && 
                        !field.value.includes(cat)
                      ).map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <FormDescription>
                  Choose up to 3 additional categories that describe your services
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {COUNTRIES.map((country) => (
                        <SelectItem key={country.code} value={country.code}>
                          {country.name}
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
              name="currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currency *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.symbol} {currency.code}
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
              name="timezone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Timezone *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {tz}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" className="bg-black text-white hover:bg-black/90 rounded-full px-8">
              Continue
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}