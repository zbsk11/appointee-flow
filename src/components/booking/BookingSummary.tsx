import React from 'react';
import { format } from 'date-fns';
import { Clock, MapPin, Star } from 'lucide-react';
import { BookingData } from '../../pages/BookingPage';

interface BookingSummaryProps {
  business: any;
  bookingData: BookingData;
}

export const BookingSummary = ({ business, bookingData }: BookingSummaryProps) => {
  const totalPrice = bookingData.selectedServices.reduce((sum, service) => sum + service.price, 0);
  const totalDuration = bookingData.selectedServices.reduce((sum, service) => sum + service.duration_min, 0);

  return (
    <div className="bg-card border border-border rounded-xl p-6 sticky top-20">
      {/* Hardcoded business image for now */}
      <div className="w-full h-32 bg-gradient-to-r from-slate-100 to-slate-200 rounded-lg mb-4 overflow-hidden">
        <img 
          src="/placeholder-business.png" 
          alt="Business"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="mb-4">
        <h3 className="font-bold text-xl mb-1">{business?.name || 'ADAM Grooming Atelier'} - Canary Wharf</h3>
        <p className="text-sm text-muted-foreground mb-2">Jubilee Station</p>
        <div className="flex items-center gap-1 text-sm">
          <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
          <span className="font-medium">4.9</span>
          <span className="text-muted-foreground">(158)</span>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Unit 1, Underground Station, Western Concourse
        </p>
      </div>

      <div className="border-t border-border pt-4">
        {bookingData.selectedServices.length > 0 ? (
          <>
            {bookingData.selectedServices.map(service => (
              <div key={service.id} className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <p className="font-medium">{service.name}</p>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{service.duration_min} mins with any professional</span>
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
            </div>

            {/* Continue Button */}
            <button className="w-full mt-4 bg-foreground text-background py-3 rounded-full font-medium hover:scale-105 transition-transform">
              Continue
            </button>
          </>
        ) : (
          <p className="text-muted-foreground text-center py-4">
            No services selected
          </p>
        )}
      </div>

      {bookingData.selectedDateTime && (
        <div className="mt-6 p-4 bg-primary/5 rounded-lg">
          <p className="font-medium">Selected Time</p>
          <p className="text-sm text-muted-foreground">
            {format(bookingData.selectedDateTime, 'EEEE, MMMM d, yyyy')}
          </p>
          <p className="text-sm text-muted-foreground">
            {format(bookingData.selectedDateTime, 'h:mm a')}
          </p>
        </div>
      )}
    </div>
  );
};