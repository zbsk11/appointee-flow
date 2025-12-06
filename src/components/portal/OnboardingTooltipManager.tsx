import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useOnboarding } from '@/hooks/useOnboarding';
import { supabase } from '@/integrations/supabase/client';
import OnboardingTooltip from './OnboardingTooltip';

interface TooltipConfig {
  id: string;
  targetSelector: string;
  message: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

interface StepTooltipConfig {
  stepId: string;
  route: string;
  tooltips: TooltipConfig[];
}

const TOOLTIP_CONFIGS: StepTooltipConfig[] = [
  {
    stepId: 'profile-images',
    route: '/portal/profile',
    tooltips: [
      {
        id: 'logo-upload',
        targetSelector: '[data-onboarding="logo-upload"]',
        message: 'Upload your logo here',
        position: 'right',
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
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());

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

  // Check which profile items are already completed - with real-time updates
  useEffect(() => {
    const checkCompletedItems = async () => {
      if (currentStep?.id !== 'profile-images') return;

      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Get business data
        const { data: business } = await supabase
          .from('businesses')
          .select('id, logo_url, cover_image_url')
          .eq('user_id', user.id)
          .single();

        if (!business) return;

        const completed = new Set<string>();

        // Check if logo exists
        if (business.logo_url) {
          completed.add('logo-upload');
        }

        // Check if cover image exists
        if (business.cover_image_url) {
          completed.add('cover-upload');
        }

        setCompletedItems(completed);
      } catch (error) {
        console.error('Error checking completed items:', error);
      }
    };

    checkCompletedItems();

    // Poll for changes to detect uploads in real-time
    const interval = setInterval(checkCompletedItems, 1000);

    return () => clearInterval(interval);
  }, [currentStep?.id, location.pathname]);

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

  // Filter out tooltips for items that are already completed
  const activeTooltips = config.tooltips.filter(
    tooltip => !completedItems.has(tooltip.id) && !dismissedTooltips.has(tooltip.id)
  );

  return (
    <>
      {activeTooltips.map(tooltip => (
        <OnboardingTooltip
          key={tooltip.id}
          targetSelector={tooltip.targetSelector}
          message={tooltip.message}
          position={tooltip.position}
          show={true}
          onDismiss={() => handleDismiss(tooltip.id)}
        />
      ))}
    </>
  );
}
