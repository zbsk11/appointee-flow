import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  detailedInfo: string;
  route: string;
  isComplete: boolean;
  dbField?: string; // Maps to onboarding_status column
}

interface OnboardingStatus {
  onboarding_completed: boolean;
  completed_at: string | null;
  profile_images_confirmed: boolean;
  opening_hours_confirmed: boolean;
  booking_settings_confirmed: boolean;
  booking_link_copied: boolean;
}

interface OnboardingContextType {
  steps: OnboardingStep[];
  currentStepIndex: number;
  isOnboardingComplete: boolean;
  isLoading: boolean;
  refreshStatus: () => Promise<void>;
  markStepComplete: (stepId: string) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  showCompletionModal: boolean;
  setShowCompletionModal: (show: boolean) => void;
}

const OnboardingContext = createContext<OnboardingContextType | null>(null);

const STEP_DEFINITIONS: Omit<OnboardingStep, 'isComplete'>[] = [
  {
    id: 'profile-images',
    title: 'Set Up Your Profile',
    description: 'Upload your logo, cover image, and at least one business image',
    detailedInfo: 'Your profile images help customers recognize and trust your business. A professional logo and appealing images can significantly increase bookings.',
    route: '/portal/profile',
    dbField: 'profile_images_confirmed',
  },
  {
    id: 'first-service',
    title: 'Add Your First Service',
    description: 'Create at least one service that customers can book',
    detailedInfo: 'Services are what customers book. Add details like name, duration, and price to help customers choose the right service.',
    route: '/portal/services',
  },
  {
    id: 'opening-hours',
    title: 'Confirm Opening Hours',
    description: 'Review and confirm your weekly availability',
    detailedInfo: 'Your opening hours determine when customers can book. Make sure they reflect your actual working schedule.',
    route: '/portal/timings',
    dbField: 'opening_hours_confirmed',
  },
  {
    id: 'booking-settings',
    title: 'Review Booking Settings',
    description: 'Confirm booking notice, time slots, and cancellation policies',
    detailedInfo: 'These settings control how customers book with you. Set appropriate notice periods and cancellation policies.',
    route: '/portal/settings',
    dbField: 'booking_settings_confirmed',
  },
  {
    id: 'copy-link',
    title: 'Share Your Booking Link',
    description: 'Copy your unique booking link to share with customers',
    detailedInfo: 'Your booking link is how customers find and book with you. Share it on social media, your website, or directly with clients.',
    route: '/portal/dashboard',
    dbField: 'booking_link_copied',
  },
];

export function OnboardingProvider({ children, businessId }: { children: React.ReactNode; businessId: string | null }) {
  const [steps, setSteps] = useState<OnboardingStep[]>(
    STEP_DEFINITIONS.map(s => ({ ...s, isComplete: false }))
  );
  const [isLoading, setIsLoading] = useState(true);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);

  const currentStepIndex = steps.findIndex(step => !step.isComplete);
  const isOnboardingComplete = onboardingStatus?.onboarding_completed || false;

  // Fetch onboarding status and derive step completion
  const refreshStatus = useCallback(async () => {
    if (!businessId) {
      setIsLoading(false);
      return;
    }

    try {
      // Fetch onboarding status
      const { data: status, error: statusError } = await supabase
        .from('onboarding_status')
        .select('*')
        .eq('business_id', businessId)
        .single();

      if (statusError && statusError.code !== 'PGRST116') {
        console.error('Error fetching onboarding status:', statusError);
      }

      // If no status exists, create one
      if (!status) {
        const { data: newStatus } = await supabase
          .from('onboarding_status')
          .insert({ business_id: businessId })
          .select()
          .single();
        
        if (newStatus) {
          setOnboardingStatus(newStatus as OnboardingStatus);
        }
      } else {
        setOnboardingStatus(status as OnboardingStatus);
      }

      // Check data-derived completion status
      const [businessData, imagesData, servicesData, hoursData] = await Promise.all([
        supabase.from('businesses').select('logo_url, cover_image_url').eq('id', businessId).single(),
        supabase.from('business_images').select('id').eq('business_id', businessId),
        supabase.from('services').select('id').eq('business_id', businessId).eq('active', true),
        supabase.from('provider_opening_hours').select('id').eq('business_id', businessId),
      ]);

      const hasProfileImages = !!(
        businessData.data?.logo_url &&
        businessData.data?.cover_image_url &&
        imagesData.data &&
        imagesData.data.length > 0
      );
      const hasServices = !!(servicesData.data && servicesData.data.length > 0);
      const hasOpeningHours = !!(hoursData.data && hoursData.data.length > 0);

      // Update steps based on both DB flags and data checks
      const currentStatus = status as OnboardingStatus | null;
      setSteps(prev => prev.map(step => {
        let isComplete = false;

        switch (step.id) {
          case 'profile-images':
            // Complete if images exist AND user confirmed
            isComplete = hasProfileImages && (currentStatus?.profile_images_confirmed || false);
            break;
          case 'first-service':
            // Complete if at least one service exists
            isComplete = hasServices;
            break;
          case 'opening-hours':
            // Complete if hours exist AND user confirmed
            isComplete = hasOpeningHours && (currentStatus?.opening_hours_confirmed || false);
            break;
          case 'booking-settings':
            // Complete if user confirmed
            isComplete = currentStatus?.booking_settings_confirmed || false;
            break;
          case 'copy-link':
            // Complete if user copied link
            isComplete = currentStatus?.booking_link_copied || false;
            break;
        }

        return { ...step, isComplete };
      }));
    } catch (error) {
      console.error('Error in refreshStatus:', error);
    } finally {
      setIsLoading(false);
    }
  }, [businessId]);

  // Load status on mount and when businessId changes
  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  // Mark a step as complete
  const markStepComplete = useCallback(async (stepId: string) => {
    if (!businessId) return;

    const step = STEP_DEFINITIONS.find(s => s.id === stepId);
    if (!step?.dbField) {
      // For steps without dbField (like first-service), just refresh
      await refreshStatus();
      return;
    }

    try {
      const { error } = await supabase
        .from('onboarding_status')
        .update({ [step.dbField]: true })
        .eq('business_id', businessId);

      if (error) throw error;

      // Refresh to get updated status
      await refreshStatus();

      // Check if all steps are now complete
      const { data: updatedStatus } = await supabase
        .from('onboarding_status')
        .select('*')
        .eq('business_id', businessId)
        .single();

      if (updatedStatus) {
        const allComplete = 
          updatedStatus.profile_images_confirmed &&
          updatedStatus.opening_hours_confirmed &&
          updatedStatus.booking_settings_confirmed &&
          updatedStatus.booking_link_copied;

        // Also check data-derived steps
        const { data: services } = await supabase
          .from('services')
          .select('id')
          .eq('business_id', businessId)
          .eq('active', true);

        if (allComplete && services && services.length > 0 && !updatedStatus.onboarding_completed) {
          // All steps complete, show modal
          setShowCompletionModal(true);
        }
      }
    } catch (error) {
      console.error('Error marking step complete:', error);
    }
  }, [businessId, refreshStatus]);

  // Complete entire onboarding
  const completeOnboarding = useCallback(async () => {
    if (!businessId) return;

    try {
      await supabase
        .from('onboarding_status')
        .update({ 
          onboarding_completed: true,
          completed_at: new Date().toISOString()
        })
        .eq('business_id', businessId);

      setOnboardingStatus(prev => prev ? { ...prev, onboarding_completed: true } : null);
      setShowCompletionModal(false);
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  }, [businessId]);

  return (
    <OnboardingContext.Provider value={{
      steps,
      currentStepIndex: currentStepIndex === -1 ? steps.length : currentStepIndex,
      isOnboardingComplete,
      isLoading,
      refreshStatus,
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
