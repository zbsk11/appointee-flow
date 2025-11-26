import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";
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
    <div className="space-y-4 md:space-y-10 pb-20">
      {/* Header */}
      <div className="text-center space-y-2 md:space-y-4">
        <div className="w-10 h-10 md:w-16 md:h-16 bg-brand-primary rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-2 md:mb-4">
          <Clock className="h-5 w-5 md:h-8 md:w-8 text-white" />
        </div>
        <h1 className="text-lg md:text-4xl lg:text-5xl font-bold text-foreground">
          When are you available?
        </h1>
        <p className="text-xs md:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
          Set your regular business hours. You can always adjust these later.
        </p>
      </div>

      <Form {...form}>
        <form id="enrollment-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-8">
          <OpeningHoursGrid
            value={form.watch("openingHours") as OpeningHour[]}
            onChange={(hours) => form.setValue("openingHours", hours as any)}
            error={form.formState.errors.openingHours?.message}
          />
        </form>
      </Form>
    </div>
  );
}
