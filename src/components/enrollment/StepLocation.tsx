import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";

const schema = z.object({
  line1: z.string().min(1, "Street address is required"),
  line2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  postcode: z.string().min(1, "Postcode is required"),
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

  const onSubmit = (formData: FormData) => {
    updateData({
      address: {
        line1: formData.line1,
        line2: formData.line2,
        city: formData.city,
        postcode: formData.postcode,
        country: formData.country,
        // In a real implementation, you'd use Google Places API or similar
        // to get lat/lng coordinates
        lat: 51.5074, // London default
        lng: -0.1278,
      },
    });
    
    saveProgress();
    navigate("/enroll/hours");
  };

  const handleAddressChange = () => {
    // Simulate showing a map after address is entered
    const hasAddress = form.getValues("line1") && form.getValues("city");
    setIsMapVisible(Boolean(hasAddress));
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold mb-2">Where is your business located?</h2>
        <p className="text-sm md:text-base text-muted-foreground">
          This address will be shown to clients and used for booking directions.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-6">
          <div className="space-y-3 md:space-y-4">
            <FormField
              control={form.control}
              name="line1"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm md:text-base">Street Address *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="123 High Street" 
                      {...field} 
                      className="h-11 md:h-auto"
                      onChange={(e) => {
                        field.onChange(e);
                        handleAddressChange();
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="line2"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm md:text-base">Apartment, suite, etc. (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Suite 200" {...field} className="h-11 md:h-auto" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm md:text-base">City *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="London" 
                        {...field} 
                        className="h-11 md:h-auto"
                        onChange={(e) => {
                          field.onChange(e);
                          handleAddressChange();
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="postcode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm md:text-base">Postcode *</FormLabel>
                    <FormControl>
                      <Input placeholder="SW1A 1AA" {...field} className="h-11 md:h-auto" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm md:text-base">Country *</FormLabel>
                  <FormControl>
                    <Input placeholder="United Kingdom" {...field} className="h-11 md:h-auto" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {isMapVisible && (
            <Card className="p-6 bg-gray-50">
              <div className="flex items-center space-x-3 mb-4">
                <MapPin className="h-5 w-5 text-gray-600" />
                <h3 className="font-medium">Address Preview</h3>
              </div>
              <div className="bg-gray-200 rounded-lg h-48 flex items-center justify-center mb-4">
                <div className="text-center text-gray-500">
                  <MapPin className="h-8 w-8 mx-auto mb-2" />
                  <p>Map preview would appear here</p>
                  <p className="text-sm">Showing: {form.watch("line1")}, {form.watch("city")}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                In a real implementation, you could drag the pin to fine-tune your exact location.
              </p>
            </Card>
          )}

          <div className="flex justify-end">
            <Button type="submit" className="bg-black text-white hover:bg-black/90 rounded-full px-6 md:px-8 h-11 md:h-auto w-full md:w-auto">
              Continue
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}