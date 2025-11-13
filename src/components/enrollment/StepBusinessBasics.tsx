import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Scissors, HandHeart, Sparkles, Eye, PaintBucket, Building, Globe, Clock, PoundSterling } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";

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
      primaryCategory: data.categories[0] || "",
      country: data.country,
      currency: data.currency,
      timezone: data.timezone,
    },
  });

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
    <div className="space-y-8 md:space-y-16 py-2 md:py-4">
      {/* Header Section */}
      <div className="text-center space-y-2 md:space-y-4">
        <h1 className="text-2xl md:text-4xl font-bold text-foreground">Let's get your business started</h1>
        <p className="text-sm md:text-lg text-muted-foreground max-w-2xl mx-auto">
          Tell us about your business so we can create the perfect booking experience for your clients.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 md:space-y-16">
          {/* Business Name Section */}
          <div className="space-y-4 md:space-y-8">
            <div className="flex items-center space-x-2 md:space-x-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-black rounded-lg flex items-center justify-center">
                <Building className="h-4 w-4 md:h-5 md:w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg md:text-2xl font-semibold">Business Details</h2>
                <p className="text-xs md:text-base text-muted-foreground">What should we call your business?</p>
              </div>
            </div>
            
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm md:text-lg font-medium">Business Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter your business name" 
                      {...field} 
                      className="h-11 md:h-14 text-base md:text-lg px-4 md:px-6 bg-white border-2 border-gray-200 focus:border-black transition-colors shadow-sm"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Category Selection Section */}
          <div className="space-y-4 md:space-y-8">
            <div className="flex items-center space-x-2 md:space-x-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-black rounded-lg flex items-center justify-center">
                <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg md:text-2xl font-semibold">Business Category</h2>
                <p className="text-xs md:text-base text-muted-foreground">What type of services do you provide?</p>
              </div>
            </div>

            <FormField
              control={form.control}
              name="primaryCategory"
              render={({ field }) => (
                <FormItem>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                    {CATEGORIES.map((category) => {
                      const Icon = category.icon;
                      const isSelected = watchedCategory === category.value;
                      
                      return (
                        <Card
                          key={category.value}
                          className={`p-4 md:p-6 cursor-pointer transition-all border-2 hover:shadow-lg ${
                            isSelected
                              ? "border-black bg-black text-white shadow-lg"
                              : "border-gray-200 hover:border-gray-300 bg-white"
                          }`}
                          onClick={() => field.onChange(category.value)}
                        >
                          <div className="text-center space-y-2 md:space-y-4">
                            <div className={`w-10 h-10 md:w-14 md:h-14 mx-auto rounded-lg flex items-center justify-center ${
                              isSelected ? "bg-white/20" : "bg-gray-100"
                            }`}>
                              <Icon className={`h-5 w-5 md:h-7 md:w-7 ${
                                isSelected ? "text-white" : "text-gray-600"
                              }`} />
                            </div>
                            <div>
                              <h3 className="font-semibold text-base md:text-xl">{category.label}</h3>
                              <p className={`text-xs md:text-sm mt-1 ${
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
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Location Settings Section */}
          <div className="space-y-4 md:space-y-8">
            <div className="flex items-center space-x-2 md:space-x-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-black rounded-lg flex items-center justify-center">
                <Globe className="h-4 w-4 md:h-5 md:w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg md:text-2xl font-semibold">Regional Settings</h2>
                <p className="text-xs md:text-base text-muted-foreground">Configure your preferences</p>
              </div>
            </div>

            <div className="grid gap-4 md:gap-8 md:grid-cols-3">
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm md:text-lg font-medium">Country *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 md:h-14 bg-white border-2 border-gray-200 focus:border-black text-base md:text-lg shadow-sm">
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COUNTRIES.map((country) => (
                          <SelectItem key={country.code} value={country.code} className="text-base md:text-lg">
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
                    <FormLabel className="text-sm md:text-lg font-medium">Currency *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 md:h-14 bg-white border-2 border-gray-200 focus:border-black text-base md:text-lg shadow-sm">
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CURRENCIES.map((currency) => (
                          <SelectItem key={currency.code} value={currency.code} className="text-base md:text-lg">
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
                    <FormLabel className="text-sm md:text-lg font-medium">Timezone *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 md:h-14 bg-white border-2 border-gray-200 focus:border-black text-base md:text-lg shadow-sm">
                          <SelectValue placeholder="Select timezone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TIMEZONES.map((tz) => (
                          <SelectItem key={tz} value={tz} className="text-base md:text-lg">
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
          </div>

          {/* Continue Button */}
          <div className="flex justify-center pt-4 md:pt-8">
            <Button 
              type="submit" 
              className="bg-black text-white hover:bg-black/90 rounded-full px-8 md:px-12 h-11 md:h-14 text-base md:text-lg font-medium shadow-lg hover:shadow-xl transition-all w-full md:w-auto"
            >
              Continue
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}