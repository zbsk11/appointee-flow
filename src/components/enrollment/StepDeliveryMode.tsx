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
  deliveryMode: z.string().min(1, "Please select a delivery mode"),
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
      deliveryMode: data.deliveryModes[0] || "",
    },
  });

  const watchedMode = form.watch("deliveryMode");

  const selectMode = (mode: string) => {
    form.setValue("deliveryMode", mode);
  };

  const onSubmit = (formData: FormData) => {
    updateData({ deliveryModes: [formData.deliveryMode] });
    saveProgress();
    
    // Skip location step if no physical/mobile services
    const needsLocation = formData.deliveryMode === "physical" || formData.deliveryMode === "mobile";
    
    navigate(needsLocation ? "/enroll/location" : "/enroll/hours");
  };

  return (
    <div className="space-y-4 md:space-y-10 pb-20">
      {/* Header */}
      <div className="text-center space-y-2 md:space-y-4">
        <div className="w-10 h-10 md:w-16 md:h-16 bg-brand-primary rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-2 md:mb-4">
          <Truck className="h-5 w-5 md:h-8 md:w-8 text-white" />
        </div>
        <h1 className="text-lg md:text-4xl lg:text-5xl font-bold text-foreground">
          How do you deliver your services?
        </h1>
        <p className="text-xs md:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
          Select the way you provide services to your clients.
        </p>
      </div>

      <Form {...form}>
        <form id="enrollment-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-8">
          <FormField
            control={form.control}
            name="deliveryMode"
            render={() => (
              <FormItem>
                <div className="grid gap-3 md:gap-4">
                  {DELIVERY_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = watchedMode === option.value;
                    
                    return (
                      <Card
                        key={option.value}
                        className={`p-4 md:p-6 cursor-pointer transition-all duration-200 border-2 rounded-xl md:rounded-2xl hover:shadow-md ${
                          isSelected
                            ? "border-brand-primary bg-brand-primary/5 shadow-lg"
                            : "border-border/50 hover:border-brand-primary/50 bg-background"
                        }`}
                        onClick={() => selectMode(option.value)}
                      >
                        <div className="flex items-start space-x-3 md:space-x-4">
                          <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center flex-shrink-0 ${
                            isSelected ? "bg-brand-primary" : "bg-muted"
                          }`}>
                            <Icon className={`h-5 w-5 md:h-7 md:w-7 ${
                              isSelected ? "text-white" : "text-muted-foreground"
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm md:text-lg text-foreground">{option.title}</h3>
                            <p className="text-[10px] md:text-sm text-muted-foreground mt-0.5">{option.subtitle}</p>
                            <p className="text-[10px] md:text-sm text-muted-foreground mt-1 md:mt-2 hidden md:block">{option.description}</p>
                          </div>
                          <div className={`w-5 h-5 md:w-6 md:h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            isSelected 
                              ? "border-brand-primary bg-brand-primary" 
                              : "border-border"
                          }`}>
                            {isSelected && (
                              <div className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-white" />
                            )}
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
        </form>
      </Form>
    </div>
  );
}