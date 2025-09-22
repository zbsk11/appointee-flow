import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BookingServices } from '@/components/booking/BookingServices';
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
  
  console.log('BookingPage mounted with businessId:', businessId);
  
  const [bookingData, setBookingData] = useState<BookingData>({
    businessId: businessId || '',
    selectedServices: [],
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
    { id: 2, title: 'Professional', subtitle: 'Select staff member' },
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
        return true; // For now, skip professional selection
      case 3:
        return bookingData.selectedDateTime !== null;
      case 4:
        return bookingData.emailVerified;
      default:
        return false;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5 flex items-center justify-center">
        <div className="glass-card p-8">
          <div className="animate-pulse">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-background relative overflow-hidden">
      {/* Animated background splashes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-96 h-96 rounded-full bg-gradient-to-r from-primary/8 to-primary/4 blur-3xl animate-pulse top-20 -left-48 animation-delay-0"></div>
        <div className="absolute w-80 h-80 rounded-full bg-gradient-to-l from-primary/10 to-primary/5 blur-3xl animate-pulse top-1/2 -right-40 animation-delay-1000"></div>
        <div className="absolute w-64 h-64 rounded-full bg-gradient-to-tr from-primary/6 to-primary/3 blur-3xl animate-pulse bottom-20 left-1/3 animation-delay-2000"></div>
        <div className="absolute w-72 h-72 rounded-full bg-gradient-to-bl from-primary/5 to-primary/2 blur-3xl animate-pulse top-1/3 left-1/4 animation-delay-3000"></div>
        <div className="absolute w-88 h-88 rounded-full bg-gradient-to-tr from-primary/4 to-primary/8 blur-3xl animate-pulse bottom-1/3 right-1/4 animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back</span>
            </button>
            
            {/* Breadcrumb Navigation */}
            <div className="text-sm text-muted-foreground">
              Services &gt; Professional &gt; Time &gt; Confirm
            </div>
            
            <div className="w-16" /> {/* Spacer */}
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-muted h-1">
            <div 
              className="bg-primary h-1 transition-all duration-500 ease-out"
              style={{ width: `${(currentStep / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {currentStep === 1 && (
              <BookingServices
                business={business}
                selectedServices={bookingData.selectedServices}
                onServicesChange={(services) => updateBookingData({ selectedServices: services })}
              />
            )}
            {currentStep === 2 && (
              <div className="text-center py-8 bg-card border border-border rounded-xl p-6">
                <h2 className="text-2xl font-bold mb-4">Professional Selection</h2>
                <p className="text-muted-foreground mb-8">Skip for now - automatically assign best available</p>
                <button 
                  onClick={handleNext}
                  className="btn-primary"
                >
                  Continue with Auto Assignment
                </button>
              </div>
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
                bookingData={bookingData}
                onUpdateCustomer={(customer) => updateBookingData({ customerDetails: customer })}
                onEmailVerified={() => updateBookingData({ emailVerified: true })}
              />
            )}

            {/* Continue Button */}
            {currentStep !== 2 && currentStep === 1 && (
              <div className="mt-6 flex justify-center">
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className={`px-8 py-3 bg-foreground text-background rounded-full font-medium transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
                >
                  Continue
                </button>
              </div>
            )}
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-2">
            <BookingSummary business={business} bookingData={bookingData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;