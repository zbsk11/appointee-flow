import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Scissors, HandHeart, Sparkles, Eye, PaintBucket, Building, Globe } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";
import { SUPPORTED_COUNTRIES, SUPPORTED_CURRENCIES, SUPPORTED_TIMEZONES, getDefaultsForCountry } from "@/lib/region-config";

const schema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters").max(60, "Business name must be less than 60 characters"),
  primaryCategory: z.string().min(1, "Please select your business category"),
  country: z.string().min(1, "Country is required"),
  currency: z.string().min(1, "Currency is required"),
  timezone: z.string().min(1, "Timezone is required"),
});

type FormData = z.infer<typeof schema>;

const CATEGORIES = [
  { value: "barber", label: "Barber", icon: Scissors, description: "Men's grooming & haircuts" },
  { value: "nails", label: "Nails", icon: HandHeart, description: "Manicures & nail art" },
  { value: "hair", label: "Hair", icon: Sparkles, description: "Hair styling & treatments" },
  { value: "lashes", label: "Lashes", icon: Eye, description: "Lash extensions & treatments" },
  { value: "beauty", label: "Beauty", icon: PaintBucket, description: "General beauty services" },
];

export function StepBusinessBasics() {
  const { data, updateData, saveProgress } = useEnrollment();
  const navigate = useNavigate();
  
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      businessName: data.businessName,
      primaryCategory: data.categories[0] || "",
      country: data.country,
      currency: data.currency,
      timezone: data.timezone,
    },
  });

  const watchedCountry = form.watch("country");

  // Auto-update currency and timezone when country changes
  const handleCountryChange = (countryCode: string) => {
    form.setValue("country", countryCode);
    const defaults = getDefaultsForCountry(countryCode);
    form.setValue("currency", defaults.currency);
    form.setValue("timezone", defaults.timezone);
  };

  const onSubmit = (formData: FormData) => {
    const categories = [formData.primaryCategory].filter(Boolean);
    
    updateData({
      businessName: formData.businessName,
      slug: formData.businessName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim(),
      categories,
      country: formData.country,
      currency: formData.currency,
      timezone: formData.timezone,
    });
    
    saveProgress();
    navigate("/enroll/delivery");
  };

  const watchedCategory = form.watch("primaryCategory");

  return (
    <div className="space-y-6 md:space-y-10 pb-20">
      {/* Header Section */}
      <div className="text-center space-y-2 md:space-y-4">
        <h1 className="text-xl md:text-4xl lg:text-5xl font-bold text-foreground">
          Let's get your business started
        </h1>
        <p className="text-xs md:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto">
          Tell us about your business so we can create the perfect booking experience for your clients.
        </p>
      </div>

      <Form {...form}>
        <form id="enrollment-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 md:space-y-10">
          {/* Business Name Section */}
          <div className="space-y-3 md:space-y-6">
            <div className="flex items-center space-x-2 md:space-x-3">
              <Building className="h-5 w-5 md:h-7 md:w-7 text-foreground" />
              <div>
                <h2 className="text-base md:text-xl lg:text-2xl font-semibold text-foreground">Business Details</h2>
                <p className="text-[10px] md:text-sm text-muted-foreground">What should we call your business?</p>
              </div>
            </div>
            
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs md:text-base font-medium">Business Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter your business name" 
                      {...field} 
                      className="h-10 md:h-14 text-sm md:text-lg px-3 md:px-5 bg-background border-2 border-border/50 focus:border-brand-primary transition-colors rounded-lg md:rounded-xl"
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
          </div>

          {/* Category Selection Section */}
          <div className="space-y-3 md:space-y-6">
            <div className="flex items-center space-x-2 md:space-x-3">
              <Sparkles className="h-5 w-5 md:h-7 md:w-7 text-foreground" />
              <div>
                <h2 className="text-base md:text-xl lg:text-2xl font-semibold text-foreground">Business Category</h2>
                <p className="text-[10px] md:text-sm text-muted-foreground">What type of services do you provide?</p>
              </div>
            </div>

            <FormField
              control={form.control}
              name="primaryCategory"
              render={({ field }) => (
                <FormItem>
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-2 md:gap-4">
                    {CATEGORIES.map((category) => {
                      const Icon = category.icon;
                      const isSelected = watchedCategory === category.value;
                      
                      return (
                        <Card
                          key={category.value}
                          className={`p-2 md:p-5 cursor-pointer transition-all duration-200 border-2 rounded-lg md:rounded-xl hover:shadow-md ${
                            isSelected
                              ? "border-brand-primary bg-brand-primary text-white shadow-lg"
                              : "border-border/50 hover:border-brand-primary/50 bg-background"
                          }`}
                          onClick={() => field.onChange(category.value)}
                        >
                          <div className="text-center space-y-1 md:space-y-3">
                            <div className="w-8 h-8 md:w-14 md:h-14 mx-auto flex items-center justify-center">
                              <Icon className={`h-4 w-4 md:h-7 md:w-7 ${
                                isSelected ? "text-white" : "text-foreground"
                              }`} />
                            </div>
                            <div>
                              <h3 className="font-semibold text-[10px] md:text-base">{category.label}</h3>
                              <p className={`hidden md:block text-xs mt-0.5 ${
                                isSelected ? "text-white/80" : "text-muted-foreground"
                              }`}>
                                {category.description}
                              </p>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
          </div>

          {/* Location Settings Section */}
          <div className="space-y-3 md:space-y-6">
            <div className="flex items-center space-x-2 md:space-x-3">
              <Globe className="h-5 w-5 md:h-7 md:w-7 text-foreground" />
              <div>
                <h2 className="text-base md:text-xl lg:text-2xl font-semibold text-foreground">Regional Settings</h2>
                <p className="text-[10px] md:text-sm text-muted-foreground">Configure your location and currency preferences</p>
              </div>
            </div>

            <div className="grid gap-3 md:gap-6 md:grid-cols-3">
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-base font-medium">Country *</FormLabel>
                    <Select onValueChange={handleCountryChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-10 md:h-14 bg-background border-2 border-border/50 focus:border-brand-primary text-sm md:text-base rounded-lg md:rounded-xl">
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {SUPPORTED_COUNTRIES.map((country) => (
                          <SelectItem key={country.code} value={country.code} className="text-sm md:text-base">
                            {country.code === "GB" ? "🇬🇧" : "🇦🇪"} {country.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-base font-medium">Currency *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-10 md:h-14 bg-background border-2 border-border/50 focus:border-brand-primary text-sm md:text-base rounded-lg md:rounded-xl">
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {SUPPORTED_CURRENCIES.map((currency) => (
                          <SelectItem key={currency.code} value={currency.code} className="text-sm md:text-base">
                            {currency.symbol} {currency.code} - {currency.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-base font-medium">Timezone *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-10 md:h-14 bg-background border-2 border-border/50 focus:border-brand-primary text-sm md:text-base rounded-lg md:rounded-xl">
                          <SelectValue placeholder="Select timezone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {SUPPORTED_TIMEZONES.map((tz) => (
                          <SelectItem key={tz.value} value={tz.value} className="text-sm md:text-base">
                            {tz.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
