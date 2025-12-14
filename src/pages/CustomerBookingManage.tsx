import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { format, isPast, differenceInMinutes } from "date-fns";
import { 
  Calendar, Clock, Check, X, Loader2, ArrowLeft, MapPin, 
  Star, RefreshCw, AlertCircle, CalendarClock, CheckCircle2,
  Ban, MessageSquare, PartyPopper
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BookingDateTime } from "@/components/booking/BookingDateTime";

interface BookingDetails {
  id: string;
  start_at: string;
  end_at: string;
  total_price: number;
  status: string;
  customer: {
    id: string;
    full_name: string;
    email: string;
  };
  service: {
    id: string;
    name: string;
    duration_min: number;
    price: number;
  };
  business: {
    id: string;
    name: string;
    slug: string | null;
    email: string | null;
    booking_slot_min: number;
    booking_notice_min: number | null;
    reschedule_deadline_hours: number | null;
    reschedule_deadline_minutes: number | null;
    cancel_deadline_hours: number | null;
    cancel_deadline_minutes: number | null;
    line1: string | null;
    city: string | null;
    postcode: string | null;
  };
}

interface PendingChange {
  id: string;
  proposed_start: string;
  proposed_end: string;
  original_start: string | null;
  original_end: string | null;
  requested_by: string;
  approved_by_customer: boolean | null;
  approved_by_business: boolean | null;
}

type ViewMode = 'details' | 'reschedule' | 'review' | 'pending-reschedule' | 'review-submitted';

export default function CustomerBookingManage() {
  const { appointmentId, changeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Track if user came from a reschedule approval link
  const isRescheduleApprovalFlow = !!changeId;
  
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [pendingChange, setPendingChange] = useState<PendingChange | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('details');
  const [previousViewMode, setPreviousViewMode] = useState<ViewMode>('details');
  
  // Reschedule state
  const [selectedDateTime, setSelectedDateTime] = useState<Date | null>(null);
  const [smartPricing, setSmartPricing] = useState<any>(null);
  
  // Review state
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [existingReview, setExistingReview] = useState(false);

  // Load booking data
  const loadBookingData = useCallback(async () => {
    try {
      // If we have a changeId, we're viewing a reschedule request
      if (changeId) {
        const { data: changeRecord, error: changeError } = await supabase
          .from('appointment_changes')
          .select('*')
          .eq('id', changeId)
          .maybeSingle();

        if (changeError) {
          console.error("Error loading reschedule details:", changeError);
          setError("Unable to load reschedule request. It may have expired or been processed.");
          setLoading(false);
          return;
        }
        
        if (!changeRecord) {
          setError("Reschedule request not found");
          setLoading(false);
          return;
        }

        // Check if already processed - redirect to booking review page instead of showing error
        if (changeRecord.approved_by_customer === true || changeRecord.approved_by_customer === false) {
          // Redirect to the booking review page
          navigate(`/booking/${changeRecord.appointment_id}`, { replace: true });
          return;
        }

        setPendingChange(changeRecord as PendingChange);
        
        // Now fetch the appointment
        const { data: appointmentData, error: appointmentError } = await supabase
          .from('appointments')
          .select(`
            id, start_at, end_at, total_price, status,
            customers!inner(id, full_name, email),
            services!inner(id, name, duration_min, price),
            businesses!inner(id, name, slug, email, booking_slot_min, booking_notice_min, 
              reschedule_deadline_hours, reschedule_deadline_minutes,
              cancel_deadline_hours, cancel_deadline_minutes,
              line1, city, postcode)
          `)
          .eq('id', changeRecord.appointment_id)
          .maybeSingle();

        if (appointmentError) {
          console.error("Error loading booking:", appointmentError);
          setError("Unable to load booking. It may have been cancelled or expired.");
          setLoading(false);
          return;
        }
        if (!appointmentData) {
          setError("Appointment not found");
          setLoading(false);
          return;
        }

        setBooking({
          id: appointmentData.id,
          start_at: appointmentData.start_at,
          end_at: appointmentData.end_at,
          total_price: appointmentData.total_price,
          status: appointmentData.status,
          customer: appointmentData.customers as any,
          service: appointmentData.services as any,
          business: appointmentData.businesses as any,
        });
        setViewMode('pending-reschedule');
      } else if (appointmentId) {
        // Direct appointment view
        const { data: appointmentData, error: appointmentError } = await supabase
          .from('appointments')
          .select(`
            id, start_at, end_at, total_price, status,
            customers!inner(id, full_name, email),
            services!inner(id, name, duration_min, price),
            businesses!inner(id, name, slug, email, booking_slot_min, booking_notice_min,
              reschedule_deadline_hours, reschedule_deadline_minutes,
              cancel_deadline_hours, cancel_deadline_minutes,
              line1, city, postcode)
          `)
          .eq('id', appointmentId)
          .maybeSingle();

        if (appointmentError) {
          console.error("Error loading booking:", appointmentError);
          setError("Unable to load booking. It may have been cancelled or expired.");
          setLoading(false);
          return;
        }
        if (!appointmentData) {
          setError("Booking not found");
          setLoading(false);
          return;
        }

        setBooking({
          id: appointmentData.id,
          start_at: appointmentData.start_at,
          end_at: appointmentData.end_at,
          total_price: appointmentData.total_price,
          status: appointmentData.status,
          customer: appointmentData.customers as any,
          service: appointmentData.services as any,
          business: appointmentData.businesses as any,
        });

        // Check if user has already reviewed
        const { data: reviews } = await supabase
          .from('reviews')
          .select('id')
          .eq('business_id', appointmentData.businesses.id)
          .eq('email', appointmentData.customers.email)
          .limit(1);

        if (reviews && reviews.length > 0) {
          setExistingReview(true);
        }
      } else {
        setError("Invalid booking link");
      }
    } catch (err) {
      console.error("Error loading booking:", err);
      setError("Failed to load booking details");
    } finally {
      setLoading(false);
    }
  }, [appointmentId, changeId]);

  useEffect(() => {
    loadBookingData();
    
    // Set up real-time subscription for booking updates
    const channel = supabase
      .channel('booking-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: appointmentId ? `id=eq.${appointmentId}` : undefined
        },
        () => {
          loadBookingData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadBookingData, appointmentId]);

  // Calculate deadlines
  const getDeadlineMinutes = (hours: number | null, minutes: number | null) => {
    return ((hours || 0) * 60) + (minutes || 0);
  };

  const canReschedule = () => {
    if (!booking) return false;
    if (booking.status === 'cancelled' || booking.status === 'completed' || booking.status === 'no_show') return false;
    
    const deadlineMinutes = getDeadlineMinutes(
      booking.business.reschedule_deadline_hours,
      booking.business.reschedule_deadline_minutes
    );
    
    if (deadlineMinutes === 0) return true; // No deadline set
    
    const minutesUntilBooking = differenceInMinutes(new Date(booking.start_at), new Date());
    return minutesUntilBooking > deadlineMinutes;
  };

  const canCancel = () => {
    if (!booking) return false;
    if (booking.status === 'cancelled' || booking.status === 'completed' || booking.status === 'no_show') return false;
    
    const deadlineMinutes = getDeadlineMinutes(
      booking.business.cancel_deadline_hours,
      booking.business.cancel_deadline_minutes
    );
    
    if (deadlineMinutes === 0) return true; // No deadline set
    
    const minutesUntilBooking = differenceInMinutes(new Date(booking.start_at), new Date());
    return minutesUntilBooking > deadlineMinutes;
  };

  const canReview = () => {
    if (!booking) return false;
    if (existingReview) return false;
    if (booking.status !== 'confirmed' && booking.status !== 'completed') return false;
    return isPast(new Date(booking.end_at));
  };

  const isBookingPast = () => {
    if (!booking) return false;
    return isPast(new Date(booking.end_at));
  };

  const isBookingUpcoming = () => {
    if (!booking) return false;
    return !isPast(new Date(booking.start_at));
  };

  // Handle back navigation
  const handleBack = () => {
    if (viewMode === 'reschedule') {
      // When in reschedule view, go back to where we came from
      setViewMode(previousViewMode);
      setSelectedDateTime(null);
    } else if (viewMode === 'review') {
      setViewMode('details');
    } else if (viewMode === 'pending-reschedule') {
      // From reschedule approval, back should go home since there's nothing else to do
      navigate('/');
    } else if (viewMode === 'review-submitted') {
      navigate('/');
    } else {
      // From details view, go home
      navigate('/');
    }
  };

  // Get header title
  const getHeaderTitle = () => {
    if (viewMode === 'reschedule') return 'Select New Time';
    if (viewMode === 'review') return 'Leave a Review';
    if (viewMode === 'review-submitted') return 'Thank You';
    if (viewMode === 'pending-reschedule') return 'Reschedule Request';
    return 'Your Booking';
  };

  // Get back button label
  const getBackLabel = () => {
    if (viewMode === 'reschedule' || viewMode === 'review') return 'Back';
    return 'Home';
  };

  // Handle reschedule approval (for business-initiated reschedules)
  const handleApproveReschedule = async (useAlternative = false) => {
    if (!pendingChange || !booking) return;
    
    setProcessing(true);
    try {
      const finalStart = useAlternative && selectedDateTime
        ? selectedDateTime.toISOString()
        : pendingChange.proposed_start;
      
      const finalEnd = useAlternative && selectedDateTime
        ? new Date(selectedDateTime.getTime() + booking.service.duration_min * 60000).toISOString()
        : pendingChange.proposed_end;

      // Update appointment times and confirm
      const { error: updateError } = await supabase
        .from('appointments')
        .update({
          start_at: finalStart,
          end_at: finalEnd,
          status: 'confirmed'
        })
        .eq('id', booking.id);

      if (updateError) throw updateError;

      // Mark change as approved
      const { error: changeError } = await supabase
        .from('appointment_changes')
        .update({ approved_by_customer: true })
        .eq('id', pendingChange.id);

      if (changeError) throw changeError;

      // Send confirmation email
      try {
        await supabase.functions.invoke('send-booking-approved', {
          body: {
            email: booking.customer.email,
            customerName: booking.customer.full_name,
            businessName: booking.business.name,
            businessSlug: booking.business.slug,
            serviceName: booking.service.name,
            dateTime: finalStart,
            totalPrice: booking.total_price,
            address: [booking.business.line1, booking.business.city, booking.business.postcode].filter(Boolean).join(', '),
            appointmentId: booking.id
          }
        });
      } catch (e) {
        console.error('Error sending confirmation email:', e);
      }

      toast.success("Reschedule approved! Your booking is confirmed.");
      setPendingChange(null);
      // Navigate to the booking details page
      navigate(`/booking/${booking.id}`);
    } catch (err) {
      console.error("Error approving reschedule:", err);
      toast.error("Failed to approve reschedule");
    } finally {
      setProcessing(false);
    }
  };

  const handleCancelFromReschedule = async () => {
    if (!pendingChange || !booking) return;
    
    setProcessing(true);
    try {
      // Cancel the booking completely using edge function to bypass RLS
      const { data, error } = await supabase.functions.invoke('cancel-booking', {
        body: { appointmentId: booking.id, reason: 'Customer declined reschedule and cancelled booking' }
      });

      if (error) throw error;

      // Mark change as declined
      const { error: changeError } = await supabase
        .from('appointment_changes')
        .update({ approved_by_customer: false })
        .eq('id', pendingChange.id);

      if (changeError) throw changeError;

      // Send cancellation email to customer
      try {
        await supabase.functions.invoke('send-booking-cancellation', {
          body: {
            email: booking.customer.email,
            customerName: booking.customer.full_name,
            businessName: booking.business.name,
            serviceName: booking.service.name,
            dateTime: booking.start_at,
            cancelledBy: 'customer',
            reason: 'Customer declined reschedule and cancelled booking'
          }
        });
      } catch (e) {
        console.error('Error sending cancellation email to customer:', e);
      }

      // Send notification email to business owner
      if (booking.business.email) {
        try {
          await supabase.functions.invoke('send-booking-cancellation', {
            body: {
              email: booking.business.email,
              customerName: booking.business.name,
              businessName: booking.customer.full_name,
              serviceName: booking.service.name,
              dateTime: booking.start_at,
              cancelledBy: 'customer',
              reason: 'Customer cancelled booking'
            }
          });
        } catch (e) {
          console.error('Error sending cancellation email to business:', e);
        }
      }

      toast.success("Booking cancelled successfully");
      setPendingChange(null);
      // Update local state to show cancelled booking details
      setBooking({ ...booking, status: 'cancelled' });
      setViewMode('details');
      // Navigate to ensure URL is correct
      navigate(`/booking/${booking.id}`, { replace: true });
    } catch (err) {
      console.error("Error cancelling booking:", err);
      toast.error("Failed to cancel booking");
    } finally {
      setProcessing(false);
    }
  };

  // Handle customer-initiated reschedule
  const handleSubmitReschedule = async () => {
    if (!booking || !selectedDateTime) return;
    
    setProcessing(true);
    try {
      const newEndAt = new Date(selectedDateTime.getTime() + booking.service.duration_min * 60000);

      // Create change request - store original time
      const { error: changeError } = await supabase
        .from('appointment_changes')
        .insert({
          appointment_id: booking.id,
          request_type: 'reschedule',
          requested_by: 'customer',
          proposed_start: selectedDateTime.toISOString(),
          proposed_end: newEndAt.toISOString(),
          original_start: booking.start_at,
          original_end: booking.end_at,
          approved_by_customer: true,
          approved_by_business: null
        });

      if (changeError) throw changeError;

      // Update appointment to pending
      const { error: updateError } = await supabase
        .from('appointments')
        .update({
          start_at: selectedDateTime.toISOString(),
          end_at: newEndAt.toISOString(),
          status: 'pending'
        })
        .eq('id', booking.id);

      if (updateError) throw updateError;

      toast.success("Reschedule request submitted! The business will confirm your new time.");
      setViewMode('details');
      setSelectedDateTime(null);
      loadBookingData();
    } catch (err) {
      console.error("Error submitting reschedule:", err);
      toast.error("Failed to submit reschedule request");
    } finally {
      setProcessing(false);
    }
  };

  // Handle cancel
  const handleCancel = async () => {
    if (!booking) return;
    
    setProcessing(true);
    try {
      // Use edge function to bypass RLS
      const { data, error } = await supabase.functions.invoke('cancel-booking', {
        body: { appointmentId: booking.id }
      });

      if (error) throw error;

      // Send cancellation email to customer
      try {
        await supabase.functions.invoke('send-booking-cancellation', {
          body: {
            email: booking.customer.email,
            customerName: booking.customer.full_name,
            businessName: booking.business.name,
            serviceName: booking.service.name,
            dateTime: booking.start_at,
            cancelledBy: 'customer'
          }
        });
      } catch (e) {
        console.error('Error sending cancellation email to customer:', e);
      }

      // Send cancellation email to business owner
      if (booking.business.email) {
        try {
          await supabase.functions.invoke('send-booking-cancellation', {
            body: {
              email: booking.business.email,
              customerName: booking.business.name,
              businessName: booking.customer.full_name,
              serviceName: booking.service.name,
              dateTime: booking.start_at,
              cancelledBy: 'customer',
              reason: 'Customer cancelled booking'
            }
          });
        } catch (e) {
          console.error('Error sending cancellation email to business:', e);
        }
      }

      toast.success("Booking cancelled");
      // Update local state to show cancelled booking details
      setBooking({ ...booking, status: 'cancelled' });
      setViewMode('details');
    } catch (err) {
      console.error("Error cancelling booking:", err);
      toast.error("Failed to cancel booking");
    } finally {
      setProcessing(false);
    }
  };

  // Handle review submission
  const handleSubmitReview = async () => {
    if (!booking || rating === 0) return;
    
    setProcessing(true);
    try {
      const { error } = await supabase
        .from('reviews')
        .insert({
          business_id: booking.business.id,
          customer_id: booking.customer.id,
          email: booking.customer.email,
          full_name: booking.customer.full_name,
          rating,
          review_text: reviewText || null,
          approved: false
        });

      if (error) throw error;

      setExistingReview(true);
      setViewMode('review-submitted');
    } catch (err) {
      console.error("Error submitting review:", err);
      toast.error("Failed to submit review");
    } finally {
      setProcessing(false);
    }
  };

  // Loading state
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

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle className="text-center text-destructive flex items-center justify-center gap-2">
              <AlertCircle className="w-6 h-6" />
              Unable to Load Booking
            </CardTitle>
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

  if (!booking) return null;

  const address = [booking.business.line1, booking.business.city, booking.business.postcode]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>{getBackLabel()}</span>
            </button>
            <h1 className="text-lg font-semibold">
              {getHeaderTitle()}
            </h1>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Review Submitted Thank You */}
        {viewMode === 'review-submitted' && (
          <Card className="border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20">
            <CardContent className="p-8 text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center">
                <PartyPopper className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-2xl font-semibold text-green-800 dark:text-green-200">
                Thank You!
              </h2>
              <p className="text-muted-foreground">
                Your review has been submitted and is pending approval. Your feedback helps others make informed decisions.
              </p>
              <Button onClick={() => navigate('/')} className="mt-4">
                Return Home
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Status Banner for Pending Reschedule View */}
        {viewMode === 'pending-reschedule' && (
          <div className="rounded-xl p-4 flex items-center gap-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
            <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <div>
              <p className="font-semibold text-amber-800 dark:text-amber-200">
                Awaiting Confirmation
              </p>
              <p className="text-sm text-muted-foreground">
                Please approve or decline the proposed reschedule.
              </p>
            </div>
          </div>
        )}

        {/* Status Banner for Details View */}
        {viewMode === 'details' && (
          <div className={`rounded-xl p-4 flex items-center gap-3 ${
            booking.status === 'confirmed' ? 'bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800' :
            booking.status === 'pending' ? 'bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800' :
            booking.status === 'cancelled' ? 'bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800' :
            booking.status === 'completed' ? 'bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800' :
            'bg-muted border'
          }`}>
            {booking.status === 'confirmed' ? (
              <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0" />
            ) : booking.status === 'pending' ? (
              <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            ) : booking.status === 'cancelled' ? (
              <Ban className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0" />
            ) : booking.status === 'completed' ? (
              <CheckCircle2 className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0" />
            ) : (
              <Calendar className="w-6 h-6 text-muted-foreground flex-shrink-0" />
            )}
            <div>
              <p className={`font-semibold ${
                booking.status === 'confirmed' ? 'text-green-800 dark:text-green-200' :
                booking.status === 'pending' ? 'text-amber-800 dark:text-amber-200' :
                booking.status === 'cancelled' ? 'text-red-800 dark:text-red-200' :
                booking.status === 'completed' ? 'text-blue-800 dark:text-blue-200' :
                'text-foreground'
              }`}>
                {booking.status === 'confirmed' ? 'Confirmed' :
                 booking.status === 'pending' ? 'Awaiting Confirmation' :
                 booking.status === 'cancelled' ? 'Booking Cancelled' :
                 booking.status === 'completed' ? 'Completed' :
                 booking.status}
              </p>
              <p className="text-sm text-muted-foreground">
                {booking.status === 'pending' && 'The business will confirm your booking shortly.'}
                {booking.status === 'confirmed' && isBookingUpcoming() && 'See you soon!'}
                {booking.status === 'confirmed' && isBookingPast() && 'We hope you had a great experience!'}
                {booking.status === 'completed' && 'We hope you enjoyed your visit!'}
                {booking.status === 'cancelled' && 'This booking has been cancelled.'}
              </p>
            </div>
          </div>
        )}

        {/* Pending Reschedule View */}
        {viewMode === 'pending-reschedule' && pendingChange && (
          <Card>
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-14 h-14 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center mb-3">
                <CalendarClock className="w-7 h-7 text-amber-600 dark:text-amber-400" />
              </div>
              <CardTitle className="text-xl">Reschedule Request</CardTitle>
              <p className="text-muted-foreground">
                {booking.business.name} has requested to reschedule your booking
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Service Info */}
              <div className="bg-muted/50 rounded-xl p-4">
                <p className="font-semibold text-lg">{booking.service.name}</p>
                <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {booking.service.duration_min} min
                  </span>
                  <span>•</span>
                  <span className="font-medium text-foreground">£{booking.total_price}</span>
                </div>
              </div>

              {/* Previous Time */}
              <div>
                <Label className="text-sm text-muted-foreground mb-2 block">Previous Time</Label>
                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <p className="font-medium line-through text-muted-foreground">
                    {format(new Date(pendingChange.original_start || booking.start_at), "EEEE, MMMM d, yyyy")}
                  </p>
                  <p className="text-sm line-through text-muted-foreground">
                    {format(new Date(pendingChange.original_start || booking.start_at), "h:mm a")} - {format(new Date(pendingChange.original_end || booking.end_at), "h:mm a")}
                  </p>
                </div>
              </div>

              {/* Proposed New Time */}
              <div>
                <Label className="text-sm text-primary mb-2 block font-medium">Proposed New Time</Label>
                <div className="bg-primary/5 border-2 border-primary rounded-lg p-4">
                  <p className="font-semibold text-lg">
                    {format(new Date(pendingChange.proposed_start), "EEEE, MMMM d, yyyy")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(pendingChange.proposed_start), "h:mm a")} - {format(new Date(pendingChange.proposed_end), "h:mm a")}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Action Buttons */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={handleCancelFromReschedule}
                    disabled={processing}
                    variant="outline"
                    className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                  >
                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4 mr-2" />}
                    Cancel Booking
                  </Button>
                  <Button
                    onClick={() => handleApproveReschedule(false)}
                    disabled={processing}
                    className="bg-primary"
                  >
                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
                    Approve
                  </Button>
                </div>
                <Button
                  onClick={() => {
                    setPreviousViewMode('pending-reschedule');
                    setViewMode('reschedule');
                  }}
                  variant="outline"
                  className="w-full"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Choose Different Time
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Booking Details View */}
        {viewMode === 'details' && (
          <>
            {/* Booking Card */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Service</p>
                  <p className="font-semibold text-lg">{booking.service.name}</p>
                  <p className="text-sm text-muted-foreground">{booking.service.duration_min} minutes</p>
                </div>

                <Separator />

                <div className="grid gap-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">{format(new Date(booking.start_at), "EEEE, MMMM d, yyyy")}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(booking.start_at), "h:mm a")} - {format(new Date(booking.end_at), "h:mm a")}
                      </p>
                    </div>
                  </div>

                  {address && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium">{booking.business.name}</p>
                        <p className="text-sm text-muted-foreground">{address}</p>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Total</span>
                  <span className="text-xl font-bold text-primary">£{booking.total_price}</span>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons - Only show for upcoming, non-cancelled, non-completed bookings */}
            {!isBookingPast() && booking.status !== 'cancelled' && booking.status !== 'completed' && (
              <div className="space-y-3">
                <Button
                  onClick={() => {
                    setPreviousViewMode('details');
                    setViewMode('reschedule');
                  }}
                  variant="outline"
                  className="w-full"
                  size="lg"
                  disabled={!canReschedule()}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reschedule Booking
                </Button>

                <Button
                  onClick={handleCancel}
                  disabled={processing || !canCancel()}
                  variant="outline"
                  className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                  size="lg"
                >
                  {processing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <X className="w-4 h-4 mr-2" />}
                  Cancel Booking
                </Button>

                {(!canReschedule() || !canCancel()) && (
                  <div className="bg-muted rounded-lg p-4 text-center">
                    <p className="text-sm text-muted-foreground">
                      {!canReschedule() && !canCancel() 
                        ? `The deadline to reschedule or cancel has passed. Please contact ${booking.business.name} directly.`
                        : !canReschedule() 
                          ? `The reschedule deadline has passed.`
                          : `The cancellation deadline has passed.`
                      }
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Greyed out buttons for completed bookings */}
            {(isBookingPast() || booking.status === 'completed') && booking.status !== 'cancelled' && (
              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full opacity-50 cursor-not-allowed"
                  size="lg"
                  disabled
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reschedule Booking
                </Button>

                <Button
                  variant="outline"
                  className="w-full opacity-50 cursor-not-allowed border-muted text-muted-foreground"
                  size="lg"
                  disabled
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel Booking
                </Button>
              </div>
            )}

            {/* Book New Appointment button for cancelled bookings */}
            {booking.status === 'cancelled' && (
              <Button
                onClick={() => navigate(`/${booking.business.slug || booking.business.id}`)}
                className="w-full"
                size="lg"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Book a New Appointment
              </Button>
            )}

            {/* Review Section */}
            {isBookingPast() && (booking.status === 'confirmed' || booking.status === 'completed') && (
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-6 text-center">
                  {canReview() ? (
                    <>
                      <MessageSquare className="w-10 h-10 text-primary mx-auto mb-3" />
                      <h3 className="font-semibold text-lg mb-2">How was your experience?</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Share your feedback with {booking.business.name}
                      </p>
                      <Button onClick={() => setViewMode('review')}>
                        <Star className="w-4 h-4 mr-2" />
                        Leave a Review
                      </Button>
                    </>
                  ) : existingReview ? (
                    <>
                      <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
                      <h3 className="font-semibold text-lg mb-2">Thank you for your review!</h3>
                      <p className="text-sm text-muted-foreground">
                        Your feedback helps others make informed decisions.
                      </p>
                    </>
                  ) : null}
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Reschedule View */}
        {viewMode === 'reschedule' && (
          <Card>
            <CardHeader>
              <CardTitle>Select New Date & Time</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm font-medium">{booking.service.name}</p>
                <p className="text-xs text-muted-foreground">{booking.service.duration_min} minutes • £{booking.service.price}</p>
              </div>

              <BookingDateTime
                business={{
                  id: booking.business.id,
                  name: booking.business.name,
                  booking_slot_min: booking.business.booking_slot_min,
                  booking_notice_min: booking.business.booking_notice_min || 60,
                }}
                selectedServices={[{
                  id: booking.service.id,
                  name: booking.service.name,
                  price: booking.service.price,
                  duration_min: booking.service.duration_min,
                }]}
                selectedDateTime={selectedDateTime}
                onDateTimeChange={(dt, pricing) => {
                  setSelectedDateTime(dt);
                  setSmartPricing(pricing);
                }}
              />

              {selectedDateTime && (
                <div className="space-y-4">
                  <div className="bg-primary/5 border-2 border-primary rounded-lg p-4">
                    <Label className="text-xs text-primary uppercase tracking-wide mb-2 block">New Time</Label>
                    <p className="font-semibold">{format(selectedDateTime, "EEEE, MMMM d, yyyy")}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(selectedDateTime, "h:mm a")} - {format(new Date(selectedDateTime.getTime() + booking.service.duration_min * 60000), "h:mm a")}
                    </p>
                  </div>

                  <Button
                    onClick={previousViewMode === 'pending-reschedule' && pendingChange ? () => handleApproveReschedule(true) : handleSubmitReschedule}
                    disabled={processing}
                    className="w-full"
                    size="lg"
                  >
                    {processing ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <Check className="w-4 h-4 mr-2" />
                    )}
                    {previousViewMode === 'pending-reschedule' && pendingChange ? 'Confirm Alternative Time' : 'Request Reschedule'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Review View */}
        {viewMode === 'review' && (
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Leave a Review</CardTitle>
              <p className="text-muted-foreground">How was your experience with {booking.business.name}?</p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Star Rating */}
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-10 h-10 ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground/30'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-center text-sm text-muted-foreground">
                {rating === 0 ? 'Tap to rate' :
                 rating === 1 ? 'Poor' :
                 rating === 2 ? 'Fair' :
                 rating === 3 ? 'Good' :
                 rating === 4 ? 'Very Good' :
                 'Excellent!'}
              </p>

              {/* Review Text */}
              <div className="space-y-2">
                <Label>Your Review (optional)</Label>
                <Textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your experience..."
                  rows={4}
                />
              </div>

              <Button
                onClick={handleSubmitReview}
                disabled={processing || rating === 0}
                className="w-full"
                size="lg"
              >
                {processing ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Submit Review
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
