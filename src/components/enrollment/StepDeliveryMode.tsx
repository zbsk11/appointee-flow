import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { MapPin, Car, Video, Truck } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useEnrollment } from "@/contexts/EnrollmentContext";

const schema = z.object({
  deliveryModes: z.array(z.string()).min(1, "Please select at least one delivery mode"),
});

type FormData = z.infer<typeof schema>;

const DELIVERY_OPTIONS = [
  {
    value: "physical",
    title: "Physical Location",
    subtitle: "Clients visit your business location",
    icon: MapPin,
    description: "Perfect for salons, spas, clinics, and shops with a fixed location.",
  },
  {
    value: "mobile",
    title: "Mobile Service",
    subtitle: "You visit clients at their location",
    icon: Car,
    description: "Great for home visits, mobile beauty services, and freelance work.",
  },
  {
    value: "virtual",
    title: "Virtual/Online",
    subtitle: "Services delivered remotely",
    icon: Video,
    description: "Ideal for consultations, coaching, and digital services.",
  },
];

export function StepDeliveryMode() {
  const { data, updateData, saveProgress } = useEnrollment();
  const navigate = useNavigate();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      deliveryModes: data.deliveryModes,
    },
  });

  const watchedModes = form.watch("deliveryModes");

  const toggleMode = (mode: string) => {
    const current = form.getValues("deliveryModes");
    const updated = current.includes(mode)
      ? current.filter(m => m !== mode)
      : [...current, mode];
    form.setValue("deliveryModes", updated);
  };

  const onSubmit = (formData: FormData) => {
    updateData({ deliveryModes: formData.deliveryModes });
    saveProgress();
    
    // Skip location step if no physical/mobile services
    const needsLocation = formData.deliveryModes.some(mode => 
      mode === "physical" || mode === "mobile"
    );
    
    navigate(needsLocation ? "/enroll/location" : "/enroll/hours");
  };

  return (
    <div className="space-y-8 md:space-y-12">
      {/* Header */}
      <div className="text-center space-y-3 md:space-y-4">
        <div className="w-14 h-14 md:w-16 md:h-16 bg-brand-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Truck className="h-7 w-7 md:h-8 md:w-8 text-white" />
        </div>
        <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-foreground">
          How do you deliver your services?
        </h1>
        <p className="text-sm md:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto">
          Choose all delivery methods that apply to your business. You can always add more later.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 md:space-y-8">
          <FormField
            control={form.control}
            name="deliveryModes"
            render={() => (
              <FormItem>
                <div className="grid gap-4 md:gap-5">
                  {DELIVERY_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = watchedModes.includes(option.value);
                    
                    return (
                      <Card
                        key={option.value}
                        className={`p-5 md:p-6 cursor-pointer transition-all duration-200 border-2 rounded-2xl ${
                          isSelected
                            ? "border-brand-primary bg-brand-primary/5 shadow-lg"
                            : "border-border/50 hover:border-brand-primary/50 bg-background"
                        }`}
                        onClick={() => toggleMode(option.value)}
                      >
                        <div className="flex items-start space-x-4">
                          <div className={`p-3 md:p-4 rounded-xl flex-shrink-0 ${
                            isSelected ? "bg-brand-primary text-white" : "bg-muted text-muted-foreground"
                          }`}>
                            <Icon className="h-6 w-6 md:h-7 md:w-7" />
                          </div>
                          <div className="flex-1 space-y-1">
                            <h3 className="font-semibold text-base md:text-lg text-foreground">{option.title}</h3>
                            <p className="text-sm md:text-base text-muted-foreground">{option.subtitle}</p>
                            <p className="text-xs md:text-sm text-muted-foreground/80">{option.description}</p>
                          </div>
                          <div className={`w-6 h-6 md:w-7 md:h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-1 ${
                            isSelected 
                              ? "border-brand-primary bg-brand-primary" 
                              : "border-border"
                          }`}>
                            {isSelected && (
                              <div className="w-2 h-2 md:w-2.5 md:h-2.5 bg-white rounded-full" />
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
                <FormMessage className="text-center mt-4" />
              </FormItem>
            )}
          />

          <div className="flex justify-center pt-4 md:pt-6">
            <Button 
              type="submit" 
              className="bg-brand-primary text-white hover:bg-brand-primary/90 rounded-full px-10 md:px-14 h-12 md:h-14 text-base md:text-lg font-medium shadow-lg hover:shadow-xl transition-all w-full md:w-auto"
            >
              Continue
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}