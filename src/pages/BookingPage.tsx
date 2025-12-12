import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { BookingServices } from '@/components/booking/BookingServices';
import { BookingAddons } from '@/components/booking/BookingAddons';
import { BookingDateTime } from '@/components/booking/BookingDateTime';
import { BookingCustomer } from '@/components/booking/BookingCustomer';
import { BookingProgress } from '@/components/booking/BookingProgress';
import { BookingSummary } from '@/components/booking/BookingSummary';
import { getBusinessDetail } from '@/lib/supabase-queries';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

export interface BookingData {
  businessId: string;
  selectedServices: Array<{
    id: string;
    name: string;
    price: number;
    duration_min: number;
  }>;
  selectedAddons: Array<{
    id: string;
    name: string;
    price: number;
    duration_min?: number;
  }>;
  selectedDateTime: Date | null;
  smartPricing?: {
    modifier: number;
    type: 'percentage' | 'fixed';
  };
  customerDetails: {
    name: string;
    email: string;
    phone: string;
  };
  emailVerified: boolean;
}

const BookingPage = () => {
  const { businessId, serviceId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [showConflictDialog, setShowConflictDialog] = useState(false);
  
  console.log('BookingPage mounted with businessId:', businessId);
  
  const [bookingData, setBookingData] = useState<BookingData>({
    businessId: businessId || '',
    selectedServices: [],
    selectedAddons: [],
    selectedDateTime: null,
    customerDetails: {
      name: '',
      email: '',
      phone: '',
    },
    emailVerified: false,
  });

  const steps = [
    { id: 1, title: 'Services', subtitle: 'Choose your services' },
    { id: 2, title: 'Add-ons', subtitle: 'Optional extras' },
    { id: 3, title: 'Time', subtitle: 'Pick date & time' },
    { id: 4, title: 'Confirm', subtitle: 'Your details' },
  ];

  useEffect(() => {
    const loadBusiness = async () => {
      if (!businessId) return;
      
      try {
        const businessData = await getBusinessDetail(businessId);
        setBusiness(businessData);
        
        // Load pre-selected service from URL parameter
        if (serviceId) {
          const { data: serviceData } = await supabase
            .from('services')
            .select('*')
            .eq('id', serviceId)
            .eq('business_id', businessId)
            .single();
          
          if (serviceData) {
            setBookingData(prev => ({
              ...prev,
              selectedServices: [{
                id: serviceData.id,
                name: serviceData.name,
                price: serviceData.price,
                duration_min: serviceData.duration_min,
              }]
            }));
          }
        }
      } catch (error) {
        console.error('Error loading business:', error);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    loadBusiness();
  }, [businessId, navigate, searchParams]);

  useEffect(() => {
    const handleGoToTimeSelection = () => {
      setCurrentStep(3); // Go back to time selection step
      // Clear the selected time to force user to pick a new one
      setBookingData(prev => ({ ...prev, selectedDateTime: null }));
    };

    const handleForceBackToTimeSelection = () => {
      // Force back to step 3 from any step
      setCurrentStep(3);
      // Clear the selected time to force user to pick a new one
      setBookingData(prev => ({ ...prev, selectedDateTime: null }));
    };

    const handleShowConflictDialog = () => {
      setShowConflictDialog(true);
      handleForceBackToTimeSelection();
    };

    window.addEventListener('goToTimeSelection', handleGoToTimeSelection);
    window.addEventListener('forceBackToTimeSelection', handleForceBackToTimeSelection);
    window.addEventListener('showBookingConflict', handleShowConflictDialog);
    
    return () => {
      window.removeEventListener('goToTimeSelection', handleGoToTimeSelection);
      window.removeEventListener('forceBackToTimeSelection', handleForceBackToTimeSelection);
      window.removeEventListener('showBookingConflict', handleShowConflictDialog);
    };
  }, []);

  const updateBookingData = (updates: Partial<BookingData>) => {
    setBookingData(prev => ({ ...prev, ...updates }));
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigate(`/business/${businessId}`);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return bookingData.selectedServices.length > 0;
      case 2:
        return true; // Add-ons are optional
      case 3:
        return bookingData.selectedDateTime !== null;
      case 4:
        return bookingData.emailVerified;
      default:
        return false;
    }
  };

  const isStepAccessible = (stepId: number) => {
    if (stepId === 1) return true;
    if (stepId === 2) return bookingData.selectedServices.length > 0;
    if (stepId === 3) return bookingData.selectedServices.length > 0;
    if (stepId === 4) return bookingData.selectedServices.length > 0 && bookingData.selectedDateTime !== null;
    return false;
  };

  const isStepComplete = (stepId: number) => {
    if (stepId === 1) return bookingData.selectedServices.length > 0;
    if (stepId === 2) return true; // Add-ons are optional, always complete
    if (stepId === 3) return bookingData.selectedDateTime !== null;
    if (stepId === 4) return bookingData.emailVerified;
    return false;
  };

  const handleStepClick = (stepId: number) => {
    if (isStepAccessible(stepId) && stepId <= currentStep) {
      setCurrentStep(stepId);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white relative">

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50 pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            {!bookingComplete && (
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back</span>
              </button>
            )}
            
            {/* Interactive Step Navigation */}
            {!bookingComplete && (
              <div className="flex items-center gap-2 sm:gap-4 bg-muted/30 px-4 py-2 rounded-full">{/* ... keep existing code */}
              {steps.map((step, index) => {
                const isActive = currentStep === step.id;
                const isComplete = isStepComplete(step.id);
                const isAccessible = isStepAccessible(step.id);
                const canClick = isAccessible && step.id <= currentStep;

                return (
                  <div key={step.id} className="flex items-center">
                    {index > 0 && (
                      <div className={`hidden sm:block w-8 h-0.5 mx-2 transition-all duration-300 ${
                        isComplete ? 'bg-primary' : 'bg-muted'
                      }`} />
                    )}
                    <button
                      onClick={() => handleStepClick(step.id)}
                      disabled={!canClick}
                      className={`group flex items-center gap-2 transition-all duration-300 ${
                        canClick ? 'cursor-pointer' : 'cursor-not-allowed'
                      }`}
                    >
                      <div className={`relative flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-all duration-300 ${
                        isActive 
                          ? 'bg-primary text-primary-foreground scale-110' 
                          : isComplete
                            ? 'bg-primary/20 text-primary'
                            : isAccessible
                              ? 'bg-muted text-muted-foreground group-hover:bg-muted-foreground/10'
                              : 'bg-muted/50 text-muted-foreground/50'
                      }`}>
                        {step.id}
                      </div>
                      <span className={`hidden md:block text-sm font-medium transition-colors duration-300 ${
                        isActive 
                          ? 'text-foreground' 
                          : isAccessible
                            ? 'text-muted-foreground group-hover:text-foreground'
                            : 'text-muted-foreground/50'
                      }`}>
                        {step.title}
                      </span>
                    </button>
                  </div>
                );
              })}
              </div>
            )}
          </div>
          
          {/* Animated Progress Bar */}
          {!bookingComplete && (
            <div className="w-full bg-muted/50 h-1 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-primary via-primary to-primary/80 h-full rounded-full transition-all duration-700 ease-out relative"
                style={{ width: `${(currentStep / steps.length) * 100}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-32 lg:pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Main Content with animation */}
          <div className="lg:col-span-3 bg-white">
            <div key={currentStep} className="animate-fade-in">
              {currentStep === 1 && (
                <BookingServices
                  business={business}
                  selectedServices={bookingData.selectedServices}
                  onServicesChange={(services) => updateBookingData({ selectedServices: services })}
                />
              )}
              {currentStep === 2 && (
                <BookingAddons
                  business={business}
                  selectedServices={bookingData.selectedServices}
                  selectedAddons={bookingData.selectedAddons}
                  onAddonsChange={(addons) => updateBookingData({ selectedAddons: addons })}
                />
              )}
              {currentStep === 3 && (
                <BookingDateTime
                  business={business}
                  selectedServices={bookingData.selectedServices}
                  selectedDateTime={bookingData.selectedDateTime}
                  onDateTimeChange={(dateTime, smartPricing) => updateBookingData({ selectedDateTime: dateTime, smartPricing })}
                />
              )}
              {currentStep === 4 && (
                <BookingCustomer
                  business={business}
                  bookingData={bookingData}
                  onUpdateCustomer={(customer) => updateBookingData({ customerDetails: customer })}
                  onEmailVerified={() => updateBookingData({ emailVerified: true })}
                  onBookingComplete={() => {
                    setBookingComplete(true);
                  }}
                />
              )}
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-2">
            <BookingSummary 
              business={business} 
              bookingData={bookingData}
              onNext={handleNext}
              canProceed={canProceed()}
              currentStep={currentStep}
              bookingComplete={bookingComplete}
            />
          </div>
        </div>
      </div>

      {/* Slot Conflict Dialog */}
      <Dialog open={showConflictDialog} onOpenChange={setShowConflictDialog}>
        <DialogContent className="sm:max-w-md p-0 gap-0 rounded-2xl overflow-hidden mx-4 sm:mx-0">
          {/* Header with business logo */}
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 p-6 pb-4">
            <div className="flex items-center gap-3 mb-4">
              {business?.logo_url ? (
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-white shadow-sm">
                  <img 
                    src={business.logo_url} 
                    alt={business.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-semibold text-lg">
                    {business?.name?.charAt(0) || 'B'}
                  </span>
                </div>
              )}
              <div>
                <h3 className="font-semibold text-foreground">{business?.name}</h3>
                <p className="text-sm text-muted-foreground">Booking Conflict</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <span className="font-medium">Time Slot No Longer Available</span>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 pt-4">
            <div className="mb-6">
              <p className="text-foreground mb-3">
                {bookingData.selectedDateTime ? (
                  <>
                    <span className="font-medium">
                      {format(new Date(bookingData.selectedDateTime), 'EEEE, do MMMM')} at {format(new Date(bookingData.selectedDateTime), 'h:mm a')}
                    </span>
                    {' '}has been booked by another customer.
                  </>
                ) : (
                  'The time slot you selected has been booked by another customer.'
                )}
              </p>
              <p className="text-sm text-muted-foreground">
                Please select a different time slot to continue with your booking.
              </p>
            </div>

            <div className="space-y-3">
              <Button 
                onClick={() => {
                  setShowConflictDialog(false);
                }}
                className="w-full rounded-xl h-12 font-medium"
              >
                Choose New Time
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowConflictDialog(false);
                  window.location.reload();
                }}
                className="w-full rounded-xl h-12 font-medium"
              >
                Cancel Booking
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookingPage;