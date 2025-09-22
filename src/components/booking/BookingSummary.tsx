import React from 'react';
import { MapPin, Star, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { formatAddress } from '@/lib/supabase-queries';

interface BookingSummaryProps {
  business: any;
  bookingData: any;
}

export const BookingSummary = ({ business, bookingData }: BookingSummaryProps) => {
  if (!business) return null;

  const totalPrice = bookingData.selectedServices.reduce(
    (sum: number, service: any) => sum + service.price, 
    0
  );
  
  const totalDuration = bookingData.selectedServices.reduce(
    (sum: number, service: any) => sum + service.duration_min, 
    0
  );

  return (
    <div className="glass-card p-6 sticky top-24">
      {/* Business Info */}
      <div className="flex items-start gap-4 mb-6">
        <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden flex-shrink-0">
          {business.logo_url ? (
            <img 
              src={business.logo_url} 
              alt={business.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
              <span className="text-primary font-bold text-lg">
                {business.name?.charAt(0) || '?'}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-lg truncate">{business.name}</h3>
          {business.avg_rating > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <Star className="h-4 w-4 fill-primary text-primary" />
              <span className="text-sm font-medium">{business.avg_rating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">
                ({business.reviews_count} reviews)
              </span>
            </div>
          )}
          
          <div className="flex items-start gap-1 mt-2">
            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <span className="text-sm text-muted-foreground">
              {formatAddress({
                line1: business.line1,
                line2: business.line2,
                city: business.city,
                postcode: business.postcode,
                country: business.country,
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Selected Services */}
      {bookingData.selectedServices.length > 0 && (
        <div className="mb-6">
          <h4 className="font-semibold mb-3">Selected Services</h4>
          <div className="space-y-3">
            {bookingData.selectedServices.map((service: any) => (
              <div key={service.id} className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium">{service.name}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{service.duration_min} mins</span>
                  </div>
                </div>
                <span className="font-semibold">£{service.price}</span>
              </div>
            ))}
          </div>
          
          {bookingData.selectedServices.length > 1 && (
            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Total duration</span>
                <span>{totalDuration} mins</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Selected Date & Time */}
      {bookingData.selectedDateTime && (
        <div className="mb-6">
          <h4 className="font-semibold mb-3">Appointment Time</h4>
          <div className="glass-card p-4">
            <div className="flex items-center gap-2 text-primary">
              <Calendar className="h-4 w-4" />
              <span className="font-medium">
                {format(bookingData.selectedDateTime, 'EEEE, MMMM do \'at\' HH:mm')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Customer Details */}
      {bookingData.customerDetails.name && (
        <div className="mb-6">
          <h4 className="font-semibold mb-3">Customer Details</h4>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-muted-foreground">Name: </span>
              <span>{bookingData.customerDetails.name}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Email: </span>
              <span>{bookingData.customerDetails.email}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Phone: </span>
              <span>{bookingData.customerDetails.phone}</span>
            </div>
          </div>
        </div>
      )}

      {/* Price Breakdown */}
      {bookingData.selectedServices.length > 0 && (
        <div className="border-t border-border pt-6">
          <div className="flex justify-between items-center text-lg font-semibold">
            <span>Total</span>
            <span>£{totalPrice}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Payment required upon arrival
          </p>
        </div>
      )}
    </div>
  );
};