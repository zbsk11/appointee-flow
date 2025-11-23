import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useEnrollment } from "@/contexts/EnrollmentContext";
import { OpeningHoursGrid } from "@/components/enrollment/reusable/OpeningHoursGrid";

interface OpeningHour {
  day: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

const schema = z.object({
  openingHours: z.array(z.object({
    day: z.number(),
    isOpen: z.boolean(),
    openTime: z.string(),
    closeTime: z.string(),
  })).refine(
    (hours) => hours.some(h => h.isOpen),
    "Please set at least one day as open"
  ),
});

type FormData = z.infer<typeof schema>;

export function StepOpeningHours() {
  const { data, updateData, saveProgress } = useEnrollment();
  const navigate = useNavigate();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      openingHours: data.openingHours,
    },
  });

  const onSubmit = (formData: FormData) => {
    updateData({ openingHours: formData.openingHours as OpeningHour[] });
    saveProgress();
    navigate("/enroll/contact");
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold mb-2">When are you available?</h2>
        <p className="text-sm sm:text-base text-muted-foreground">
          Set your regular business hours. You can always adjust these later and add special hours for holidays.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
          <OpeningHoursGrid
            value={form.watch("openingHours") as OpeningHour[]}
            onChange={(hours) => form.setValue("openingHours", hours as any)}
            error={form.formState.errors.openingHours?.message}
          />

          <div className="flex justify-end px-2 sm:px-0">
            <Button type="submit" className="bg-black text-white hover:bg-black/90 rounded-full px-8">
              Continue
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}