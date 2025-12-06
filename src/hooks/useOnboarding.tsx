import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  detailedInfo: string;
  route: string;
  isComplete: boolean;
}

interface OnboardingContextType {
  steps: OnboardingStep[];
  currentStepIndex: number;
  isOnboardingComplete: boolean;
  isLoading: boolean;
  checkStepCompletion: (businessId: string) => Promise<void>;
  markStepComplete: (stepId: string) => void;
  completeOnboarding: () => void;
  showCompletionModal: boolean;
  setShowCompletionModal: (show: boolean) => void;
}

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({ children, businessId }: { children: React.ReactNode; businessId: string | null }) {
  const [steps, setSteps] = useState<OnboardingStep[]>([
    {
      id: 'profile-images',
      title: 'Set Up Your Profile',
      description: 'Upload your logo, cover image, and at least one business image',
      detailedInfo: 'Your profile images help customers recognize and trust your business. A professional logo and appealing images can significantly increase bookings.',
      route: '/portal/profile',
      isComplete: false,
    },
    {
      id: 'first-service',
      title: 'Add Your First Service',
      description: 'Create at least one service that customers can book',
      detailedInfo: 'Services are what customers book. Add details like name, duration, and price to help customers choose the right service for them.',
      route: '/portal/services',
      isComplete: false,
    },
    {
      id: 'opening-hours',
      title: 'Confirm Opening Hours',
      description: 'Review and confirm your weekly availability',
      detailedInfo: 'Your opening hours determine when customers can book appointments. Make sure they reflect your actual working schedule.',
      route: '/portal/timings',
      isComplete: false,
    },
    {
      id: 'booking-settings',
      title: 'Review Booking Settings',
      description: 'Confirm your booking notice, time slots, and cancellation policies',
      detailedInfo: 'These settings control how customers book with you. Set appropriate notice periods and cancellation policies to manage your schedule effectively.',
      route: '/portal/settings',
      isComplete: false,
    },
    {
      id: 'copy-link',
      title: 'Share Your Booking Link',
      description: 'Copy your unique booking link to share with customers',
      detailedInfo: 'Your booking link is how customers find and book with you. Share it on social media, your website, or directly with clients.',
      route: '/portal/dashboard',
      isComplete: false,
    },
  ]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  const currentStepIndex = steps.findIndex(step => !step.isComplete);
  const isOnboardingComplete = steps.every(step => step.isComplete);

  // Load saved onboarding state
  useEffect(() => {
    if (!businessId) return;
    
    const savedState = localStorage.getItem(`onboarding_${businessId}`);
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        if (parsed.completedSteps) {
          setSteps(prev => prev.map(step => ({
            ...step,
            isComplete: parsed.completedSteps.includes(step.id)
          })));
        }
        if (parsed.isOnboardingComplete) {
          setSteps(prev => prev.map(step => ({ ...step, isComplete: true })));
        }
      } catch (e) {
        console.error('Error parsing onboarding state:', e);
      }
    }
    setIsLoading(false);
  }, [businessId]);

  // Save state whenever steps change
  useEffect(() => {
    if (!businessId || isLoading) return;
    
    const completedSteps = steps.filter(s => s.isComplete).map(s => s.id);
    const allComplete = steps.every(s => s.isComplete);
    localStorage.setItem(`onboarding_${businessId}`, JSON.stringify({
      completedSteps,
      isOnboardingComplete: allComplete
    }));
  }, [steps, businessId, isLoading]);

  const checkStepCompletion = async (businessId: string) => {
    try {
      // Check profile images
      const { data: business } = await supabase
        .from('businesses')
        .select('logo_url, cover_image_url')
        .eq('id', businessId)
        .single();

      const { data: images } = await supabase
        .from('business_images')
        .select('id')
        .eq('business_id', businessId);

      const hasProfileImages = !!(business?.logo_url && business?.cover_image_url && images && images.length > 0);

      // Check services
      const { data: services } = await supabase
        .from('services')
        .select('id')
        .eq('business_id', businessId)
        .eq('active', true);

      const hasServices = services && services.length > 0;

      // Check opening hours
      const { data: hours } = await supabase
        .from('provider_opening_hours')
        .select('id')
        .eq('business_id', businessId);

      const hasOpeningHours = hours && hours.length > 0;

      setSteps(prev => prev.map(step => {
        switch (step.id) {
          case 'profile-images':
            return { ...step, isComplete: step.isComplete || hasProfileImages };
          case 'first-service':
            return { ...step, isComplete: step.isComplete || hasServices };
          case 'opening-hours':
            return { ...step, isComplete: step.isComplete || hasOpeningHours };
          default:
            return step;
        }
      }));
    } catch (error) {
      console.error('Error checking step completion:', error);
    }
  };

  const markStepComplete = (stepId: string) => {
    setSteps(prev => {
      const updated = prev.map(step => 
        step.id === stepId ? { ...step, isComplete: true } : step
      );
      
      // Check if all steps are now complete
      const allComplete = updated.every(s => s.isComplete);
      if (allComplete) {
        setShowCompletionModal(true);
      }
      
      return updated;
    });
  };

  const completeOnboarding = () => {
    setSteps(prev => prev.map(step => ({ ...step, isComplete: true })));
    setShowCompletionModal(false);
  };

  return (
    <OnboardingContext.Provider value={{
      steps,
      currentStepIndex,
      isOnboardingComplete,
      isLoading,
      checkStepCompletion,
      markStepComplete,
      completeOnboarding,
      showCompletionModal,
      setShowCompletionModal,
    }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
