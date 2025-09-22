import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BookingServices } from '@/components/booking/BookingServices';
import { BookingDateTime } from '@/components/booking/BookingDateTime';
import { BookingCustomer } from '@/components/booking/BookingCustomer';
import { BookingProgress } from '@/components/booking/BookingProgress';
import { BookingSummary } from '@/components/booking/BookingSummary';
import { getBusinessDetail } from '@/lib/supabase-queries';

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
      } catch (error) {
        console.error('Error loading business:', error);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    loadBusiness();
  }, [businessId, navigate]);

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
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b border-white/10 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back</span>
            </button>
            
            <BookingProgress steps={steps} currentStep={currentStep} />
            
            <div className="w-16" /> {/* Spacer */}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="glass-card p-6">
              {currentStep === 1 && (
                <BookingServices
                  business={business}
                  selectedServices={bookingData.selectedServices}
                  onServicesChange={(services) => updateBookingData({ selectedServices: services })}
                />
              )}
              {currentStep === 2 && (
                <div className="text-center py-8">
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
            </div>

            {/* Continue Button */}
            {currentStep !== 2 && (
              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className={`btn-primary ${!canProceed() ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {currentStep === steps.length ? 'Complete Booking' : 'Continue'}
                </button>
              </div>
            )}
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <BookingSummary business={business} bookingData={bookingData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;