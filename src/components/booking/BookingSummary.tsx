import React from 'react';
import { format } from 'date-fns';
import { Clock, MapPin, Star, TrendingUp, TrendingDown, CheckCircle2 } from 'lucide-react';
import { BookingData } from '../../pages/BookingPage';
import businessPlaceholder from '@/assets/business-placeholder.png';

interface BookingSummaryProps {
  business: any;
  bookingData: BookingData;
  onNext: () => void;
  canProceed: boolean;
  currentStep: number;
  bookingComplete: boolean;
}

export const BookingSummary = ({ business, bookingData, onNext, canProceed, currentStep, bookingComplete }: BookingSummaryProps) => {
  const servicesTotal = bookingData.selectedServices.reduce((sum, service) => sum + Number(service.price), 0);
  const addonsTotal = (bookingData.selectedAddons || []).reduce((sum, addon) => sum + Number(addon.price || 0), 0);
  
  // Calculate smart pricing adjustment
  let smartPricingAdjustment = 0;
  if (bookingData.smartPricing) {
    const subtotal = servicesTotal + addonsTotal;
    if (bookingData.smartPricing.type === 'percentage') {
      smartPricingAdjustment = (subtotal * bookingData.smartPricing.modifier) / 100;
    } else {
      smartPricingAdjustment = bookingData.smartPricing.modifier;
    }
  }
  
  const totalPrice = servicesTotal + addonsTotal + smartPricingAdjustment;
  const servicesDuration = bookingData.selectedServices.reduce((sum, service) => sum + Number(service.duration_min || 0), 0);
  const addonsDuration = (bookingData.selectedAddons || []).reduce((sum, addon) => sum + Number(addon.duration_min || 0), 0);
  const totalDuration = servicesDuration + addonsDuration;

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block sticky top-[72px] h-fit">
        <div className={`bg-white border border-border rounded-xl overflow-hidden shadow-lg transition-all duration-500 ${bookingComplete ? 'animate-scale-in' : ''}`}>
        {bookingComplete ? (
          <div className="p-8 text-center animate-fade-in">
            {business?.deposit_required ? (
              <>
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4 animate-scale-in">
                  <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Booking Confirmed!</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Your booking with <span className="font-semibold">{business?.name}</span> has been confirmed.
                </p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mx-auto mb-4 animate-scale-in">
                  <Clock className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Booking Submitted!</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Your booking request with <span className="font-semibold">{business?.name}</span> is pending confirmation.
                </p>
                <p className="text-xs text-muted-foreground">
                  You'll receive an email once the business confirms your booking.
                </p>
              </>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              Thank you for choosing Reservet for your booking needs.
            </p>
          </div>
        ) : (
          <>
            {/* Business Header */}
            {business && (
              <div className="border-b border-border p-6 bg-muted/50">
                <h3 className="text-xl font-bold text-foreground mb-2">{business.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {business.line1 && `${business.line1}, `}
                  {business.city && `${business.city}, `}
                  {business.postcode}
                </p>
              </div>
            )}
            
            <div className="p-6">
              <h4 className="text-lg font-semibold text-foreground mb-4">Booking Summary</h4>
              {/* Services List */}
              <div className="space-y-4">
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
                    {/* Add-ons List */}
                    {bookingData.selectedAddons && bookingData.selectedAddons.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-semibold text-foreground mb-2">Add-ons</p>
                        {bookingData.selectedAddons.map(addon => (
                          <div key={addon.id} className="flex justify-between items-start mb-2 pl-4">
                            <div className="flex-1">
                              <p className="text-sm">{addon.name}</p>
                              {addon.duration_min ? (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Clock className="w-3 h-3" />
                                  <span>{addon.duration_min} mins</span>
                                </div>
                              ) : null}
                            </div>
                            <span className="text-sm font-medium ml-4">£{addon.price}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="border-t border-border pt-4 mt-4 space-y-2">
                      {bookingData.smartPricing && (
                        <div className={`flex justify-between items-center text-sm ${smartPricingAdjustment >= 0 ? 'text-orange-600' : 'text-green-600'}`}>
                          <div className="flex items-center gap-2">
                            {smartPricingAdjustment >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                            <span>Smart Pricing</span>
                          </div>
                          <span className="font-semibold">
                            {smartPricingAdjustment >= 0 ? '+' : ''}£{Math.abs(smartPricingAdjustment).toFixed(2)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between items-center text-lg font-bold">
                        <span>Total</span>
                        <span>£{totalPrice.toFixed(2)}</span>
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

              {currentStep < 4 && (
                <button 
                  onClick={onNext}
                  disabled={!canProceed}
                  className="w-full bg-foreground text-background py-3 rounded-lg font-medium hover:bg-foreground/90 transition-colors mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              )}
            </div>
          </>
        )}
        </div>
      </div>

      {/* Mobile Sticky Footer */}
      {!bookingComplete && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-border shadow-lg z-50">
          <div className="px-4 py-6 space-y-3">
            {/* Summary Info */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <div>
                  <span className="font-semibold">{bookingData.selectedServices.length + (bookingData.selectedAddons?.length || 0)} item{bookingData.selectedServices.length + (bookingData.selectedAddons?.length || 0) !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{totalDuration} mins</span>
                </div>
              </div>
              <div className="text-lg font-bold">
                £{totalPrice.toFixed(2)}
              </div>
            </div>

            {/* Continue Button */}
            <button 
              onClick={onNext}
              disabled={!canProceed}
              className="w-full bg-foreground text-background py-3 rounded-lg font-medium hover:bg-foreground/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </>
  );
};