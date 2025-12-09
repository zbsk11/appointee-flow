import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Check, Edit, Phone, Clock } from "lucide-react";
import { format, parseISO } from "date-fns";

interface BookingDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: {
    id: string;
    start_at: string;
    end_at: string;
    status: string;
    total_price: number;
    deposit_amount?: number;
    notes_customer?: string;
    notes_internal?: string;
    source?: string;
    created_at?: string;
    customers?: {
      full_name?: string;
      email?: string;
      phone?: string | null;
    };
    services?: {
      name?: string;
      duration_min?: number;
    };
    payments?: Array<{
      status: string;
      kind: string;
    }>;
  } | null;
  onApprove?: (bookingId: string) => Promise<void>;
  onReschedule?: () => void;
  onContact?: (phone: string | null | undefined) => void;
  canReschedule?: boolean;
}

export function BookingDetailsDialog({
  open,
  onOpenChange,
  booking,
  onApprove,
  onReschedule,
  onContact,
  canReschedule = true,
}: BookingDetailsDialogProps) {
  if (!booking) return null;

  const hasFullPayment = booking.payments?.some(p => p.status === 'succeeded' && p.kind === 'full');
  const hasDepositPayment = booking.payments?.some(p => p.status === 'succeeded' && p.kind === 'deposit');
  const hasPayment = hasFullPayment || hasDepositPayment;

  const getStatusLabel = () => {
    if (hasFullPayment) return "Paid in Full";
    if (hasDepositPayment) return "Deposit Paid";
    if (booking.status === "pending") return "Pending";
    if (booking.status === "confirmed") return "Confirmed";
    if (booking.status === "completed") return "Completed";
    if (booking.status === "cancelled") return "Cancelled";
    return booking.status;
  };

  const getDialogHeaderColor = () => {
    if (hasFullPayment) return "bg-emerald-50 dark:bg-emerald-950 border-b border-emerald-200 dark:border-emerald-800";
    if (hasDepositPayment) return "bg-blue-50 dark:bg-blue-950 border-b border-blue-200 dark:border-blue-800";
    if (booking.status === "pending") return "bg-amber-50 dark:bg-amber-950 border-b border-amber-200 dark:border-amber-800";
    if (booking.status === "confirmed") return "bg-purple-50 dark:bg-purple-950 border-b border-purple-200 dark:border-purple-800";
    if (booking.status === "completed") return "bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800";
    if (booking.status === "cancelled") return "bg-red-50 dark:bg-red-950 border-b border-red-200 dark:border-red-800";
    return "bg-muted/30 border-b";
  };

  const getStatusBadgeColor = () => {
    if (hasPayment) return "bg-emerald-500 hover:bg-emerald-600";
    if (booking.status === "confirmed") return "bg-purple-500 hover:bg-purple-600";
    if (booking.status === "pending") return "bg-amber-500 hover:bg-amber-600";
    if (booking.status === "completed") return "bg-slate-500 hover:bg-slate-600";
    if (booking.status === "cancelled") return "bg-red-500 hover:bg-red-600";
    return "bg-slate-500 hover:bg-slate-600";
  };

  const isPast = parseISO(booking.start_at) <= new Date();
  const isPending = booking.status === 'pending';
  const canShowApprove = isPending && !hasPayment && !isPast && onApprove;
  const canShowReschedule = canReschedule && !hasPayment && 
    (isPending || (booking.status === 'confirmed' && !isPast)) && onReschedule;

  const handleApprove = async () => {
    if (onApprove) {
      await onApprove(booking.id);
      onOpenChange(false);
    }
  };

  const handleContact = () => {
    if (onContact) {
      onContact(booking.customers?.phone);
    } else if (booking.customers?.phone) {
      window.location.href = `tel:${booking.customers.phone}`;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden [&>button]:hidden lg:[&>button]:flex">
        {/* Color-coded header */}
        <div className={cn("p-3 lg:p-5", getDialogHeaderColor())}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center space-x-2.5 lg:space-x-3 min-w-0">
              <Avatar className="w-10 h-10 lg:w-12 lg:h-12 ring-2 ring-background shadow-md flex-shrink-0">
                <AvatarImage src="" />
                <AvatarFallback className="bg-background text-foreground font-bold text-sm lg:text-base">
                  {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h3 className="font-bold text-sm lg:text-base truncate">
                  {booking.customers?.full_name || 'Unknown Customer'}
                </h3>
                <p className="text-[11px] lg:text-xs text-muted-foreground truncate">
                  {booking.customers?.email}
                </p>
                {booking.customers?.phone && (
                  <p className="text-[11px] lg:text-xs text-muted-foreground">
                    {booking.customers.phone}
                  </p>
                )}
              </div>
            </div>
            <Badge className={cn(
              "font-semibold text-[10px] lg:text-xs px-1.5 lg:px-2 py-0.5 flex-shrink-0 text-white",
              getStatusBadgeColor()
            )}>
              {getStatusLabel()}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-3 lg:p-5 space-y-3 lg:space-y-4">
          <div className="space-y-3">
            <div>
              <Label className="text-muted-foreground text-[10px] lg:text-xs uppercase tracking-wide">Service</Label>
              <p className="font-bold text-base lg:text-lg mt-0.5">
                {booking.services?.name || 'Unknown Service'}
              </p>
            </div>

            {/* Mobile: Stack rows, Desktop: Grid */}
            <div className="space-y-2 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3 p-2.5 lg:p-3 bg-muted/30 rounded-lg">
              <div>
                <Label className="text-muted-foreground text-[10px] lg:text-xs uppercase tracking-wide">Date & Time</Label>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <div className="p-1.5 bg-primary/10 rounded-md">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-xs lg:text-sm">
                      {format(parseISO(booking.start_at), "EEEE, MMM d")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(parseISO(booking.start_at), "h:mm a")} - {format(parseISO(booking.end_at), "h:mm a")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t lg:border-t-0 pt-2 lg:pt-0">
                <Label className="text-muted-foreground text-[10px] lg:text-xs uppercase tracking-wide">Duration & Price</Label>
                <div className="mt-1.5 flex items-center justify-between lg:block">
                  <p className="font-semibold text-xs lg:text-sm">
                    {booking.services?.duration_min || 0} minutes
                  </p>
                  <p className="font-bold text-lg lg:text-xl text-primary">
                    £{booking.total_price?.toFixed(2) || '0.00'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Action Buttons */}
          <div className="space-y-2">
            {/* Approve button for pending bookings - only if not in the past */}
            {canShowApprove && (
              <Button 
                onClick={handleApprove}
                className="w-full h-9 text-sm border border-[hsl(142_76%_80%)] bg-[hsl(142_76%_96%)] text-[hsl(142_76%_20%)] hover:bg-[hsl(142_76%_92%)]"
              >
                <Check className="w-3.5 h-3.5 mr-1.5" />
                Approve Booking
              </Button>
            )}
            
            {/* Show message for past pending bookings */}
            {isPending && !hasPayment && isPast && (
              <p className="text-[11px] text-muted-foreground text-center py-1">
                This pending booking is in the past and cannot be approved
              </p>
            )}
            
            {/* Reschedule and Contact buttons */}
            <div className="flex gap-2">
              <Button 
                onClick={onReschedule}
                className="flex-1 h-9 text-sm"
                variant="outline"
                disabled={!canShowReschedule}
              >
                <Edit className="w-3.5 h-3.5 mr-1.5" />
                Reschedule
              </Button>
              <Button 
                onClick={handleContact}
                className="flex-1 h-9 text-sm"
                variant="outline"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5" />
                Contact
              </Button>
            </div>
            
            {/* Helper text for disabled reschedule */}
            {!canShowReschedule && (
              <p className="text-[11px] text-muted-foreground text-center">
                {hasPayment 
                  ? "Paid bookings cannot be rescheduled" 
                  : isPast && booking.status === 'confirmed'
                    ? "Past bookings cannot be rescheduled"
                    : booking.status === 'cancelled' || booking.status === 'completed'
                      ? "This booking cannot be rescheduled"
                      : null}
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
