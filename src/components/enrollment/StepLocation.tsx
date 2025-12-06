import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Navigation } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";
import { SUPPORTED_COUNTRIES, getCountryByCode, getDefaultCoordinates } from "@/lib/region-config";

const schema = z.object({
  line1: z.string().min(1, "Street address is required"),
  line2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  postcode: z.string().min(1, "Postcode/P.O. Box is required"),
  country: z.string().min(1, "Country is required"),
});

type FormData = z.infer<typeof schema>;

export function StepLocation() {
  const { data, updateData, saveProgress } = useEnrollment();
  const navigate = useNavigate();
  const [isMapVisible, setIsMapVisible] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      line1: data.address?.line1 || "",
      line2: data.address?.line2 || "",
      city: data.address?.city || "",
      postcode: data.address?.postcode || "",
      country: data.address?.country || data.country,
    },
  });

  const watchedCountry = form.watch("country");
  const countryConfig = getCountryByCode(watchedCountry);

  const onSubmit = (formData: FormData) => {
    const coords = getDefaultCoordinates(formData.country);
    
    updateData({
      address: {
        line1: formData.line1,
        line2: formData.line2,
        city: formData.city,
        postcode: formData.postcode,
        country: formData.country,
        lat: coords.lat,
        lng: coords.lng,
      },
    });
    
    saveProgress();
    navigate("/enroll/hours");
  };

  const handleAddressChange = () => {
    const hasAddress = form.getValues("line1") && form.getValues("city");
    setIsMapVisible(Boolean(hasAddress));
  };

  return (
    <div className="space-y-4 md:space-y-10 pb-20">
      {/* Header */}
      <div className="text-center space-y-2 md:space-y-4">
        <div className="w-10 h-10 md:w-16 md:h-16 bg-brand-primary rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-2 md:mb-4">
          <Navigation className="h-5 w-5 md:h-8 md:w-8 text-white" />
        </div>
        <h1 className="text-lg md:text-4xl lg:text-5xl font-bold text-foreground">
          Where is your business located?
        </h1>
        <p className="text-xs md:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
          This address will be shown to clients and used for booking directions.
        </p>
      </div>

      <Form {...form}>
        <form id="enrollment-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-8">
          <Card className="p-4 md:p-8 rounded-xl md:rounded-2xl border-2 border-border/50 bg-background">
            <div className="space-y-3 md:space-y-5">
              {/* Country Selection */}
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-base font-medium">Country *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                name="line1"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-base font-medium">Street Address *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={watchedCountry === "AE" ? "Sheikh Zayed Road" : "123 High Street"} 
                        {...field} 
                        className="h-10 md:h-14 text-sm md:text-base bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl"
                        onChange={(e) => {
                          field.onChange(e);
                          handleAddressChange();
                        }}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="line2"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs md:text-base font-medium">
                      {watchedCountry === "AE" ? "Building / Floor (optional)" : "Apartment, suite, etc. (optional)"}
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={watchedCountry === "AE" ? "Tower B, Floor 5" : "Suite 200"} 
                        {...field} 
                        className="h-10 md:h-14 text-sm md:text-base bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl" 
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3 md:gap-5">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs md:text-base font-medium">
                        {watchedCountry === "AE" ? "Emirate / City *" : "City *"}
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={watchedCountry === "AE" ? "Dubai" : "London"} 
                          {...field} 
                          className="h-10 md:h-14 text-sm md:text-base bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl"
                          onChange={(e) => {
                            field.onChange(e);
                            handleAddressChange();
                          }}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="postcode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs md:text-base font-medium">{countryConfig.postalLabel} *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={countryConfig.postalPlaceholder} 
                          {...field} 
                          className="h-10 md:h-14 text-sm md:text-base bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl" 
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </Card>

          {isMapVisible && (
            <Card className="p-4 md:p-6 bg-muted/30 rounded-xl md:rounded-2xl border-2 border-border/30">
              <div className="flex items-center space-x-2 md:space-x-3 mb-3 md:mb-4">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-brand-primary/10 rounded-lg md:rounded-xl flex items-center justify-center">
                  <MapPin className="h-4 w-4 md:h-5 md:w-5 text-brand-primary" />
                </div>
                <h3 className="font-semibold text-sm md:text-base text-foreground">Address Preview</h3>
              </div>
              <div className="bg-muted rounded-lg md:rounded-xl h-32 md:h-48 flex items-center justify-center mb-3 md:mb-4">
                <div className="text-center text-muted-foreground">
                  <MapPin className="h-6 w-6 md:h-8 md:w-8 mx-auto mb-2 text-brand-primary" />
                  <p className="font-medium text-sm md:text-base">Map preview</p>
                  <p className="text-xs md:text-sm">{form.watch("line1")}, {form.watch("city")}</p>
                </div>
              </div>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                You can fine-tune your exact location after enrollment in your dashboard.
              </p>
            </Card>
          )}
        </form>
      </Form>
    </div>
  );
}
