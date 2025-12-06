import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useOnboarding } from '@/hooks/useOnboarding';
import OnboardingTooltip from './OnboardingTooltip';

interface TooltipConfig {
  stepId: string;
  route: string;
  tooltips: {
    id: string;
    targetSelector: string;
    message: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
  }[];
}

const TOOLTIP_CONFIGS: TooltipConfig[] = [
  {
    stepId: 'profile-images',
    route: '/portal/profile',
    tooltips: [
      {
        id: 'logo-upload',
        targetSelector: '[data-onboarding="logo-upload"]',
        message: 'Upload your logo here',
        position: 'bottom',
      },
      {
        id: 'cover-upload',
        targetSelector: '[data-onboarding="cover-upload"]',
        message: 'Add a cover image for your booking page',
        position: 'bottom',
      },
    ],
  },
  {
    stepId: 'first-service',
    route: '/portal/services',
    tooltips: [
      {
        id: 'add-service',
        targetSelector: '[data-onboarding="add-service"]',
        message: 'Create a new service',
        position: 'bottom',
      },
    ],
  },
  {
    stepId: 'opening-hours',
    route: '/portal/timings',
    tooltips: [
      {
        id: 'confirm-hours',
        targetSelector: '[data-onboarding="confirm-hours"]',
        message: 'Confirm your opening hours are correct',
        position: 'top',
      },
    ],
  },
  {
    stepId: 'booking-settings',
    route: '/portal/settings',
    tooltips: [
      {
        id: 'confirm-settings',
        targetSelector: '[data-onboarding="confirm-settings"]',
        message: 'Review and confirm your booking settings',
        position: 'top',
      },
    ],
  },
  {
    stepId: 'copy-link',
    route: '/portal/dashboard',
    tooltips: [
      {
        id: 'copy-link',
        targetSelector: '[data-onboarding="copy-link"]',
        message: 'Copy your booking link to share with customers',
        position: 'bottom',
      },
    ],
  },
];

export default function OnboardingTooltipManager() {
  const location = useLocation();
  const { steps, currentStepIndex, isOnboardingComplete, isLoading } = useOnboarding();
  const [dismissedTooltips, setDismissedTooltips] = useState<Set<string>>(new Set());
  const [isReady, setIsReady] = useState(false);

  const currentStep = steps[currentStepIndex];

  // Delay tooltip rendering to allow page to fully load
  useEffect(() => {
    setIsReady(false);
    const timer = setTimeout(() => setIsReady(true), 500);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  // Reset dismissed tooltips when step changes
  useEffect(() => {
    setDismissedTooltips(new Set());
  }, [currentStepIndex]);

  if (isLoading || isOnboardingComplete || !currentStep || !isReady) {
    return null;
  }

  // Find config for current step
  const config = TOOLTIP_CONFIGS.find(
    c => c.stepId === currentStep.id && c.route === location.pathname
  );

  if (!config || currentStep.isComplete) {
    return null;
  }

  const handleDismiss = (tooltipId: string) => {
    setDismissedTooltips(prev => new Set([...prev, tooltipId]));
  };

  return (
    <>
      {config.tooltips.map(tooltip => (
        <OnboardingTooltip
          key={tooltip.id}
          targetSelector={tooltip.targetSelector}
          message={tooltip.message}
          position={tooltip.position}
          show={!dismissedTooltips.has(tooltip.id)}
          onDismiss={() => handleDismiss(tooltip.id)}
        />
      ))}
    </>
  );
}
