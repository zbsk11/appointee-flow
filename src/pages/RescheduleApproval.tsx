import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Calendar, Clock, Check, X, Loader2, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BookingDateTime } from "@/components/booking/BookingDateTime";

interface RescheduleDetails {
  appointment: {
    id: string;
    customers: {
      full_name: string;
    };
    services: {
      id: string;
      name: string;
      duration_min: number;
    };
    businesses: {
      id: string;
      name: string;
      booking_slot_min: number;
      booking_notice_min: number;
    };
    total_price: number;
  };
  oldStartTime: string;
  oldEndTime: string;
  newStartTime: string;
  newEndTime: string;
}

export default function RescheduleApproval() {
  const { changeId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [details, setDetails] = useState<RescheduleDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAlternative, setShowAlternative] = useState(false);
  const [alternativeDateTime, setAlternativeDateTime] = useState<Date | null>(null);
  const [alternativeSmartPricing, setAlternativeSmartPricing] = useState<any>(null);

  useEffect(() => {
    loadRescheduleDetails();
  }, [changeId]);

  const loadRescheduleDetails = async () => {
    try {
      if (!changeId) {
        setError("Invalid reschedule link");
        setLoading(false);
        return;
      }

      // Fetch the appointment change record
      const { data: changeRecord, error: changeError } = await supabase
        .from('appointment_changes')
        .select(`
          id,
          appointment_id,
          proposed_start,
          proposed_end,
          approved_by_customer,
          appointments (
            id,
            start_at,
            end_at,
            total_price,
            customers (
              full_name
            ),
            services (
              id,
              name,
              duration_min
            ),
            businesses (
              id,
              name,
              booking_slot_min,
              booking_notice_min
            )
          )
        `)
        .eq('id', changeId)
        .single();

      if (changeError) throw changeError;

      if (!changeRecord || !changeRecord.appointments) {
        setError("Reschedule request not found");
        setLoading(false);
        return;
      }

      // Check if already approved
      if (changeRecord.approved_by_customer === true) {
        setError("This reschedule has already been approved");
        setLoading(false);
        return;
      }

      if (changeRecord.approved_by_customer === false) {
        setError("This reschedule has already been declined");
        setLoading(false);
        return;
      }

      const appointment = changeRecord.appointments as any;

      setDetails({
        appointment: {
          id: appointment.id,
          customers: appointment.customers,
          services: appointment.services,
          businesses: appointment.businesses,
          total_price: appointment.total_price,
        },
        oldStartTime: appointment.start_at,
        oldEndTime: appointment.end_at,
        newStartTime: changeRecord.proposed_start,
        newEndTime: changeRecord.proposed_end,
      });
    } catch (error) {
      console.error("Error loading reschedule details:", error);
      setError("Failed to load reschedule details");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (useAlternative: boolean = false) => {
    if (!changeId || !details) return;

    setProcessing(true);
    try {
      const finalStartTime = useAlternative && alternativeDateTime 
        ? alternativeDateTime.toISOString()
        : details.newStartTime;
      
      const finalEndTime = useAlternative && alternativeDateTime
        ? new Date(alternativeDateTime.getTime() + details.appointment.services.duration_min * 60000).toISOString()
        : details.newEndTime;

      // Update the appointment with the final times
      const { error: appointmentError } = await supabase
        .from('appointments')
        .update({
          start_at: finalStartTime,
          end_at: finalEndTime,
        })
        .eq('id', details.appointment.id);

      if (appointmentError) throw appointmentError;

      // Update the appointment change to approved
      const { error: updateError } = await supabase
        .from('appointment_changes')
        .update({ approved_by_customer: true })
        .eq('id', changeId);

      if (updateError) throw updateError;

      // Send confirmation email
      try {
        await supabase.functions.invoke('send-booking-confirmation', {
          body: {
            email: '', // Will be fetched in the edge function
            appointmentId: details.appointment.id
          }
        });
      } catch (emailError) {
        console.error('Error sending confirmation email:', emailError);
      }

      toast.success("Reschedule approved! You'll receive a confirmation email.");
      setTimeout(() => navigate('/'), 2000);
    } catch (error) {
      console.error("Error approving reschedule:", error);
      toast.error("Failed to approve reschedule");
    } finally {
      setProcessing(false);
    }
  };

  const handleDecline = async () => {
    if (!changeId || !details) return;

    setProcessing(true);
    try {
      // Update the appointment change to declined and revert appointment times
      const { error: revertError } = await supabase
        .from('appointments')
        .update({ 
          start_at: details.oldStartTime,
          end_at: details.oldEndTime
        })
        .eq('id', details.appointment.id);

      if (revertError) throw revertError;

      const { error: updateError } = await supabase
        .from('appointment_changes')
        .update({ approved_by_customer: false })
        .eq('id', changeId);

      if (updateError) throw updateError;

      toast.success("Reschedule declined. The original booking time has been restored.");
      setTimeout(() => navigate('/'), 2000);
    } catch (error) {
      console.error("Error declining reschedule:", error);
      toast.error("Failed to decline reschedule");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardContent className="flex items-center justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle className="text-center text-destructive">Unable to Load Request</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">{error}</p>
            <Button onClick={() => navigate('/')} variant="outline">
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!details) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back</span>
            </button>
            <h1 className="text-lg font-semibold">Reschedule Approval</h1>
            <div className="w-20" /> {/* Spacer for centering */}
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-32 lg:pb-6">
        <Card className="shadow-lg border-card-border">{showAlternative ? (
          // Alternative time selection view
          <>
            <CardHeader className="space-y-2 pb-4">
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  onClick={() => setShowAlternative(false)}
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Request
                </Button>
              </div>
              <CardTitle className="text-2xl">Choose Alternative Time</CardTitle>
              <p className="text-muted-foreground">
                Select a different time slot that works better for you
              </p>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-2">{details.appointment.services.name}</h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{details.appointment.services.duration_min} minutes</span>
                  </div>
                  <span>•</span>
                  <span className="font-semibold text-foreground">£{details.appointment.total_price}</span>
                </div>
              </div>

              <BookingDateTime
                business={{
                  id: details.appointment.businesses.id,
                  name: details.appointment.businesses.name,
                  booking_slot_min: details.appointment.businesses.booking_slot_min,
                  booking_notice_min: details.appointment.businesses.booking_notice_min,
                }}
                selectedServices={[{
                  id: details.appointment.services.id,
                  name: details.appointment.services.name,
                  price: details.appointment.total_price,
                  duration_min: details.appointment.services.duration_min,
                }]}
                selectedDateTime={alternativeDateTime}
                onDateTimeChange={(dateTime, smartPricing) => {
                  setAlternativeDateTime(dateTime);
                  setAlternativeSmartPricing(smartPricing);
                }}
              />

              {alternativeDateTime && (
                <div className="space-y-4">
                  <Separator />
                  <div className="bg-primary/5 border-2 border-primary rounded-lg p-4">
                    <h4 className="font-semibold text-primary mb-2">Your Selected Time</h4>
                    <p className="font-semibold text-lg">
                      {format(alternativeDateTime, "EEEE, MMMM d, yyyy")}
                    </p>
                    <p className="text-sm font-medium text-muted-foreground">
                      {format(alternativeDateTime, "h:mm a")} - {format(new Date(alternativeDateTime.getTime() + details.appointment.services.duration_min * 60000), "h:mm a")}
                    </p>
                  </div>

                  <Button
                    onClick={() => handleApprove(true)}
                    disabled={processing}
                    className="w-full bg-primary hover:bg-primary/90"
                    size="lg"
                  >
                    {processing ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4 mr-2" />
                    )}
                    Confirm Alternative Time
                  </Button>
                </div>
              )}
            </CardContent>
          </>
        ) : (
          // Original reschedule approval view
          <>
        <CardHeader className="text-center space-y-2 pb-4">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-2">
            <Calendar className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Reschedule Request</CardTitle>
          <p className="text-muted-foreground">
            {details.appointment.businesses.name} has requested to reschedule your booking
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Service Info */}
          <div className="bg-muted/50 rounded-lg p-4">
            <h3 className="font-semibold text-lg mb-2">{details.appointment.services.name}</h3>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{details.appointment.services.duration_min} minutes</span>
              </div>
              <span>•</span>
              <span className="font-semibold text-foreground">£{details.appointment.total_price}</span>
            </div>
          </div>

          <Separator />

          {/* Previous Booking Time */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-muted-foreground">Previous Time</h4>
              <Badge variant="outline" className="text-destructive border-destructive">
                Cancelled
              </Badge>
            </div>
            <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4 space-y-2">
              <p className="font-medium line-through text-muted-foreground">
                {format(new Date(details.oldStartTime), "EEEE, MMMM d, yyyy")}
              </p>
              <p className="text-sm line-through text-muted-foreground">
                {format(new Date(details.oldStartTime), "h:mm a")} - {format(new Date(details.oldEndTime), "h:mm a")}
              </p>
            </div>
          </div>

          {/* New Proposed Time */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-primary">Proposed New Time</h4>
              <Badge className="bg-primary">
                Pending Approval
              </Badge>
            </div>
            <div className="bg-primary/5 border-2 border-primary rounded-lg p-4 space-y-2">
              <p className="font-semibold text-lg">
                {format(new Date(details.newStartTime), "EEEE, MMMM d, yyyy")}
              </p>
              <p className="text-sm font-medium text-muted-foreground">
                {format(new Date(details.newStartTime), "h:mm a")} - {format(new Date(details.newEndTime), "h:mm a")}
              </p>
            </div>
          </div>

          <Separator />

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
              <p className="text-sm text-amber-900 dark:text-amber-100">
                ⚠️ <strong>Action Required:</strong> Please approve or decline this reschedule request, or choose a different time that works better for you.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                onClick={handleDecline}
                disabled={processing}
                variant="outline"
                className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                size="lg"
              >
                {processing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <X className="w-4 h-4 mr-2" />
                )}
                Decline
              </Button>
              <Button
                onClick={() => handleApprove(false)}
                disabled={processing}
                className="w-full bg-primary hover:bg-primary/90"
                size="lg"
              >
                {processing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                Approve This Time
              </Button>
            </div>

            <Separator />

            <Button
              onClick={() => setShowAlternative(true)}
              variant="outline"
              className="w-full"
              size="lg"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Choose Different Time
            </Button>
          </div>
        </CardContent>
        </>
        )}
      </Card>
      </div>
    </div>
  );
}
