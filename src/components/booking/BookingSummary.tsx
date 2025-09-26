import React from 'react';
import { format } from 'date-fns';
import { Clock, MapPin, Star } from 'lucide-react';
import { BookingData } from '../../pages/BookingPage';
import businessPlaceholder from '@/assets/business-placeholder.png';

interface BookingSummaryProps {
  business: any;
  bookingData: BookingData;
  onNext: () => void;
  canProceed: boolean;
  currentStep: number;
}

export const BookingSummary = ({ business, bookingData, onNext, canProceed, currentStep }: BookingSummaryProps) => {
  const totalPrice = bookingData.selectedServices.reduce((sum, service) => sum + service.price, 0);
  const totalDuration = bookingData.selectedServices.reduce((sum, service) => sum + service.duration_min, 0);

  return (
    <div className="sticky top-[72px] h-fit">
      <div className="bg-card/60 backdrop-blur-lg border border-white/20 rounded-xl overflow-hidden shadow-lg">
        {/* Business Image */}
        <div className="aspect-video bg-muted">
          <img 
            src={businessPlaceholder} 
            alt="Business" 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="p-6">
          <h3 className="text-xl font-bold mb-4">Booking Summary</h3>
          
          {/* Business Info */}
          {business && (
            <div className="mb-6">
              <h4 className="font-semibold mb-2">{business.name}</h4>
              <p className="text-sm text-muted-foreground">
                {business.line1 && `${business.line1}, `}
                {business.city && `${business.city}, `}
                {business.postcode}
              </p>
            </div>
          )}
          {/* Services List */}
          <div className="border-t border-border pt-4">
            {bookingData.selectedServices.length > 0 ? (
              <>
                {bookingData.selectedServices.map(service => (
                  <div key={service.id} className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <p className="font-medium">{service.name}</p>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{service.duration_min} mins</span>
                      </div>
                    </div>
                    <span className="font-semibold ml-4">£{service.price}</span>
                  </div>
                ))}
                
                <div className="border-t border-border pt-4 mt-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total</span>
                    <span>£{totalPrice}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                    <Clock className="w-3 h-3" />
                    <span>{totalDuration} mins total</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No services selected
              </p>
            )}
          </div>

          {/* Selected Date/Time */}
          {bookingData.selectedDateTime && (
            <div className="mt-6 p-4 bg-primary/10 backdrop-blur-sm rounded-lg border border-white/20">
              <p className="font-medium">Selected Time</p>
              <p className="text-sm text-muted-foreground">
                {format(bookingData.selectedDateTime, 'EEEE, MMMM d, yyyy')}
              </p>
              <p className="text-sm text-muted-foreground">
                {format(bookingData.selectedDateTime, 'h:mm a')}
              </p>
            </div>
          )}

          <button 
            onClick={onNext}
            disabled={!canProceed}
            className="w-full bg-foreground text-background py-3 rounded-lg font-medium hover:bg-foreground/90 transition-colors mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};