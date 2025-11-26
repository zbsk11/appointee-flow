import { useParams, Navigate } from "react-router-dom";
import { EnrollmentProvider } from "@/contexts/EnrollmentContext";
import { EnrollmentLayout } from "@/components/enrollment/EnrollmentLayout";
import { StepBusinessBasics } from "@/components/enrollment/StepBusinessBasics";
import { StepDeliveryMode } from "@/components/enrollment/StepDeliveryMode";
import { StepLocation } from "@/components/enrollment/StepLocation";
import { StepOpeningHours } from "@/components/enrollment/StepOpeningHours";
import { StepContactBooking } from "@/components/enrollment/StepContactBooking";
import { StepReviewConfirm } from "@/components/enrollment/StepReviewConfirm";
import { AnimatedGradientBackground } from "@/components/AnimatedGradientBackground";

const STEPS = [
  { key: "basics", component: StepBusinessBasics, title: "Basics", shortTitle: "Basics" },
  { key: "delivery", component: StepDeliveryMode, title: "Delivery", shortTitle: "Delivery" },
  { key: "location", component: StepLocation, title: "Location", shortTitle: "Location" },
  { key: "hours", component: StepOpeningHours, title: "Hours", shortTitle: "Hours" },
  { key: "contact", component: StepContactBooking, title: "Contact", shortTitle: "Contact" },
  { key: "review", component: StepReviewConfirm, title: "Review", shortTitle: "Review" },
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
      <div className="min-h-screen font-poppins relative">
        {/* Animated gradient background */}
        <AnimatedGradientBackground />
        
        <div className="relative z-10">
          <EnrollmentLayout
            currentStep={currentStepIndex}
            totalSteps={STEPS.length}
            stepTitle={currentStep.title}
            steps={STEPS}
          >
            <StepComponent />
          </EnrollmentLayout>
        </div>
      </div>
    </EnrollmentProvider>
  );
}