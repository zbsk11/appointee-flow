import { useParams, Navigate } from "react-router-dom";
import { EnrollmentProvider } from "@/contexts/EnrollmentContext";
import { EnrollmentLayout } from "@/components/enrollment/EnrollmentLayout";
import { StepBusinessBasics } from "@/components/enrollment/StepBusinessBasics";
import { StepLocationSettings } from "@/components/enrollment/StepLocationSettings";
import { StepDeliveryMode } from "@/components/enrollment/StepDeliveryMode";
import { StepLocation } from "@/components/enrollment/StepLocation";
import { StepOpeningHours } from "@/components/enrollment/StepOpeningHours";
import { StepContactBooking } from "@/components/enrollment/StepContactBooking";
import { StepReviewConfirm } from "@/components/enrollment/StepReviewConfirm";

const STEPS = [
  { key: "basics", component: StepBusinessBasics, title: "Business Basics" },
  { key: "location-settings", component: StepLocationSettings, title: "Location Settings" },
  { key: "delivery", component: StepDeliveryMode, title: "Delivery Mode" },
  { key: "location", component: StepLocation, title: "Location" },
  { key: "hours", component: StepOpeningHours, title: "Opening Hours" },
  { key: "contact", component: StepContactBooking, title: "Contact & Booking" },
  { key: "review", component: StepReviewConfirm, title: "Review & Confirm" },
];

export default function BusinessEnrollment() {
  const { step } = useParams<{ step: string }>();
  
  const currentStepIndex = STEPS.findIndex(s => s.key === step);
  const currentStep = STEPS[currentStepIndex];
  
  if (!currentStep) {
    return <Navigate to="/enroll/basics" replace />;
  }
  
  const StepComponent = currentStep.component;
  
  return (
    <EnrollmentProvider>
      <div className="min-h-screen bg-gradient-to-b from-[#f5f8ff] to-white">
        <EnrollmentLayout
          currentStep={currentStepIndex}
          totalSteps={STEPS.length}
          stepTitle={currentStep.title}
          steps={STEPS}
        >
          <StepComponent />
        </EnrollmentLayout>
      </div>
    </EnrollmentProvider>
  );
}