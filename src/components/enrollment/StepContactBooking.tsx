import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEnrollment } from "@/contexts/EnrollmentContext";

const schema = z.object({
  phone: z.string().min(1, "Phone number is required").regex(/^\+?[\d\s\-\(\)]+$/, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email"),
  leadTimeMinutes: z.number().min(0, "Lead time must be at least 0 minutes"),
  cancelWindowMinutes: z.number().min(0, "Cancellation window must be at least 0 minutes"),
});

type FormData = z.infer<typeof schema>;

const LEAD_TIME_OPTIONS = [
  { value: 30, label: "30 minutes" },
  { value: 60, label: "1 hour" },
  { value: 180, label: "3 hours" },
  { value: 1440, label: "24 hours" },
  { value: 4320, label: "3 days" },
];

const CANCEL_WINDOW_OPTIONS = [
  { value: 0, label: "Anytime" },
  { value: 120, label: "2 hours" },
  { value: 1440, label: "24 hours" },
  { value: 2880, label: "48 hours" },
  { value: 10080, label: "1 week" },
];

export function StepContactBooking() {
  const { data, updateData, saveProgress } = useEnrollment();
  const navigate = useNavigate();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      phone: data.phone,
      email: data.email,
      leadTimeMinutes: data.leadTimeMinutes,
      cancelWindowMinutes: data.cancelWindowMinutes,
    },
  });

  const onSubmit = (formData: FormData) => {
    updateData({
      phone: formData.phone,
      email: formData.email,
      leadTimeMinutes: formData.leadTimeMinutes,
      cancelWindowMinutes: formData.cancelWindowMinutes,
    });
    
    saveProgress();
    navigate("/enroll/review");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Contact details & booking settings</h2>
        <p className="text-muted-foreground">
          These settings help manage your bookings and ensure smooth communication with clients.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Information</h3>
            
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Public Phone Number *</FormLabel>
                  <FormControl>
                    <Input placeholder="+44 20 1234 5678" {...field} />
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
                  <FormLabel>Public Email Address *</FormLabel>
                  <FormControl>
                    <Input placeholder="bookings@yourbusiness.com" type="email" {...field} />
                  </FormControl>
                  <FormDescription>
                    This email will receive booking confirmations and customer inquiries
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-lg font-semibold">Booking Rules</h3>
            
            <FormField
              control={form.control}
              name="leadTimeMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Minimum Lead Time *</FormLabel>
                  <Select 
                    onValueChange={(value) => field.onChange(parseInt(value))} 
                    defaultValue={field.value.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {LEAD_TIME_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value.toString()}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    How far in advance must clients book?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="cancelWindowMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cancellation Window *</FormLabel>
                  <Select 
                    onValueChange={(value) => field.onChange(parseInt(value))} 
                    defaultValue={field.value.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CANCEL_WINDOW_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value.toString()}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    How far in advance can clients cancel without penalty?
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