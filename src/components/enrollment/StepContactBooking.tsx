import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Phone, Mail } from "lucide-react";
import { useEnrollment } from "@/contexts/EnrollmentContext";

const schema = z.object({
  phone: z.string().min(1, "Phone number is required").regex(/^\+?[\d\s\-\(\)]+$/, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email"),
});

type FormData = z.infer<typeof schema>;

export function StepContactBooking() {
  const { data, updateData, saveProgress } = useEnrollment();
  const navigate = useNavigate();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      phone: data.phone,
      email: data.email,
    },
  });

  const onSubmit = (formData: FormData) => {
    updateData({
      phone: formData.phone,
      email: formData.email,
    });
    
    saveProgress();
    navigate("/enroll/review");
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-2">Contact Details</h2>
        <p className="text-muted-foreground">
          Provide your contact information so clients can reach you for bookings and inquiries.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-6">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Phone className="h-4 w-4" />
                    Public Phone Number *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="+44 20 1234 5678" 
                      className="bg-white border-gray-200"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    This number will be visible to clients for booking inquiries
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Mail className="h-4 w-4" />
                    Public Email Address *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="bookings@yourbusiness.com" 
                      type="email" 
                      className="bg-white border-gray-200"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    This email will receive booking confirmations and customer inquiries
                  </FormDescription>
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