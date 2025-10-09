import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BookingServices } from '@/components/booking/BookingServices';
import { BookingAddons } from '@/components/booking/BookingAddons';
import { BookingDateTime } from '@/components/booking/BookingDateTime';
import { BookingCustomer } from '@/components/booking/BookingCustomer';
import { BookingProgress } from '@/components/booking/BookingProgress';
import { BookingSummary } from '@/components/booking/BookingSummary';
import { getBusinessDetail } from '@/lib/supabase-queries';
import { supabase } from '@/integrations/supabase/client';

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
  customerDetails: {
    name: string;
    email: string;
    phone: string;
  };
  emailVerified: boolean;
}

const BookingPage = () => {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bookingComplete, setBookingComplete] = useState(false);
  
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
        
        // Check if there's a pre-selected service
        const serviceId = searchParams.get('serviceId');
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
      <div className="min-h-screen page-gradient flex items-center justify-center">
        <div className="glass-card p-8">
          <div className="animate-pulse">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-gradient relative overflow-hidden">
      {/* Animated background splashes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-96 h-96 rounded-full bg-gradient-to-r from-primary/8 to-primary/4 blur-3xl animate-pulse top-20 -left-48 animation-delay-0"></div>
        <div className="absolute w-80 h-80 rounded-full bg-gradient-to-l from-primary/10 to-primary/5 blur-3xl animate-pulse top-1/2 -right-40 animation-delay-1000"></div>
        <div className="absolute w-64 h-64 rounded-full bg-gradient-to-tr from-primary/6 to-primary/3 blur-3xl animate-pulse bottom-20 left-1/3 animation-delay-2000"></div>
        <div className="absolute w-72 h-72 rounded-full bg-gradient-to-bl from-primary/5 to-primary/2 blur-3xl animate-pulse top-1/3 left-1/4 animation-delay-3000"></div>
        <div className="absolute w-88 h-88 rounded-full bg-gradient-to-tr from-primary/4 to-primary/8 blur-3xl animate-pulse bottom-1/3 right-1/4 animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50">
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Main Content with animation */}
          <div className="lg:col-span-3">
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
                  onDateTimeChange={(dateTime) => updateBookingData({ selectedDateTime: dateTime })}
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
    </div>
  );
};

export default BookingPage;