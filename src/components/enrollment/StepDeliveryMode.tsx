import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { MapPin, Car, Video } from "lucide-react";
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
    <div className="space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold mb-2">How do you deliver your services?</h2>
        <p className="text-sm md:text-base text-muted-foreground">
          Choose all delivery methods that apply to your business. You can always add more later.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-6">
          <FormField
            control={form.control}
            name="deliveryModes"
            render={() => (
              <FormItem>
                <div className="grid gap-3 md:gap-4">
                  {DELIVERY_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = watchedModes.includes(option.value);
                    
                    return (
                      <Card
                        key={option.value}
                        className={`p-4 md:p-6 cursor-pointer transition-all border-2 ${
                          isSelected
                            ? "border-black bg-black/5"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                        onClick={() => toggleMode(option.value)}
                      >
                        <div className="flex items-start space-x-3 md:space-x-4">
                          <div className={`p-2 md:p-3 rounded-lg ${
                            isSelected ? "bg-black text-white" : "bg-gray-100 text-gray-600"
                          }`}>
                            <Icon className="h-5 w-5 md:h-6 md:w-6" />
                          </div>
                          <div className="flex-1 space-y-0.5 md:space-y-1">
                            <h3 className="font-semibold text-base md:text-lg">{option.title}</h3>
                            <p className="text-sm md:text-base text-muted-foreground">{option.subtitle}</p>
                            <p className="text-xs md:text-sm text-muted-foreground">{option.description}</p>
                          </div>
                          <div className={`w-5 h-5 md:w-6 md:h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            isSelected 
                              ? "border-black bg-black" 
                              : "border-gray-300"
                          }`}>
                            {isSelected && (
                              <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-white rounded-full" />
                            )}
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