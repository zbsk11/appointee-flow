import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, PoundSterling, User, Search, MoreHorizontal, Check, X, CalendarClock, Eye, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BookingDetailsDialog } from "@/components/portal/BookingDetailsDialog";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { getUserBusiness, getBusinessAppointments, approveAppointment, cancelAppointment, rescheduleAppointment } from "@/lib/portal-queries";
import { toast } from "@/hooks/use-toast";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

export default function BookingSearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const searchTerm = searchParams.get("q") || "";
  
  const [business, setBusiness] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [newStartDate, setNewStartDate] = useState("");
  const [newStartTime, setNewStartTime] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const isOnline = useOnlineStatus();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const appointmentsData = await getBusinessAppointments(businessData.id);
        setBookings(appointmentsData);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (bookingId: string) => {
    if (!isOnline) {
      toast({ title: "You're offline. Cannot approve bookings until you're back online.", variant: "destructive" });
      return;
    }
    try {
      await approveAppointment(bookingId);
      toast({ title: "Booking approved successfully" });
      loadData();
    } catch (error) {
      console.error('Error approving booking:', error);
      toast({ title: "Failed to approve booking", variant: "destructive" });
    }
  };

  const handleCancel = async () => {
    if (!selectedBooking) return;
    if (!isOnline) {
      toast({ title: "You're offline. Cannot cancel bookings until you're back online.", variant: "destructive" });
      return;
    }
    try {
      await cancelAppointment(selectedBooking.id, cancelReason);
      toast({ title: "Booking cancelled successfully" });
      setCancelOpen(false);
      setCancelReason("");
      loadData();
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast({ title: "Failed to cancel booking", variant: "destructive" });
    }
  };

  const handleReschedule = async () => {
    if (!selectedBooking || !newStartDate || !newStartTime) return;
    if (!isOnline) {
      toast({ title: "You're offline. Cannot reschedule bookings until you're back online.", variant: "destructive" });
      return;
    }
    try {
      const duration = selectedBooking.services?.duration_min || 60;
      const newStart = new Date(`${newStartDate}T${newStartTime}`);
      const newEnd = new Date(newStart.getTime() + duration * 60000);
      
      await rescheduleAppointment(
        selectedBooking.id,
        newStart.toISOString(),
        newEnd.toISOString(),
        business.id
      );
      
      toast({ title: "Booking rescheduled successfully" });
      setRescheduleOpen(false);
      setNewStartDate("");
      setNewStartTime("");
      loadData();
    } catch (error) {
      console.error('Error rescheduling booking:', error);
      toast({ title: "Failed to reschedule booking", variant: "destructive" });
    }
  };

  const getStatusColor = (status: string, bookingDate?: Date) => {
    const now = new Date();
    const isPast = bookingDate && bookingDate < now;
    const isMissed = status === "pending" && isPast;

    if (isMissed) {
      return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 border";
    }

    switch (status) {
      case "confirmed":
        return "bg-green-500/10 text-green-600 dark:text-green-400 border-0";
      case "pending":
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-0";
      case "completed":
        return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-0";
      case "cancelled":
        return "bg-red-500/10 text-red-600 dark:text-red-400 border-0";
      default:
        return "bg-muted text-foreground border-0";
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const customerName = booking.customers?.full_name || '';
    const serviceName = booking.services?.name || '';
    return customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           serviceName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-12 bg-muted rounded"></div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate('/portal/bookings')}
          className="shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl lg:text-2xl font-bold text-brand-primary truncate">Search Results</h1>
          <p className="text-xs lg:text-sm text-muted-foreground">
            {filteredBookings.length} result{filteredBookings.length !== 1 ? 's' : ''} for "{searchTerm}"
          </p>
        </div>
      </div>

      {/* Results */}
      {filteredBookings.length > 0 ? (
        <>
          {/* Mobile Cards */}
          <div className="lg:hidden space-y-3">
            {filteredBookings.map((booking) => {
              const isPast = new Date(booking.start_at) < new Date();
              const canApprove = booking.status === 'pending' && !isPast;
              const canReschedule = booking.status !== 'cancelled' && booking.status !== 'completed' && !isPast;
              
              return (
                <Card key={booking.id} className="hover:bg-muted/50 transition-colors">
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <Avatar className="w-10 h-10 flex-shrink-0">
                          <AvatarImage src="" />
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-sm text-card-foreground truncate">
                            {booking.customers?.full_name || 'Unknown Customer'}
                          </h4>
                          <p className="text-xs text-muted-foreground truncate">
                            {booking.services?.name || 'Service'}
                          </p>
                        </div>
                      </div>
                      <Badge className={`${getStatusColor(booking.status, new Date(booking.start_at))} text-[10px] px-1.5 py-0 shrink-0`}>
                        {booking.status === 'pending' && isPast ? 'MISSED' : booking.status.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-border">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(booking.start_at).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(booking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-green-600">
                        £{booking.total_price?.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-3">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 h-8 text-xs"
                        onClick={() => {
                          setSelectedBooking(booking);
                          setDetailsOpen(true);
                        }}
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm" className="h-8 px-2">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {booking.customers?.phone && (
                            <DropdownMenuItem asChild>
                              <a href={`tel:${booking.customers.phone}`} className="flex items-center">
                                <Phone className="w-4 h-4 mr-2" />
                                Call Customer
                              </a>
                            </DropdownMenuItem>
                          )}
                          {canApprove ? (
                            <DropdownMenuItem onClick={() => handleApprove(booking.id)}>
                              <Check className="w-4 h-4 mr-2" />
                              Approve
                            </DropdownMenuItem>
                          ) : booking.status === 'pending' && (
                            <DropdownMenuItem disabled className="opacity-50 cursor-not-allowed">
                              <Check className="w-4 h-4 mr-2" />
                              Approve
                            </DropdownMenuItem>
                          )}
                          {canReschedule ? (
                            <DropdownMenuItem onClick={() => {
                              setSelectedBooking(booking);
                              setRescheduleOpen(true);
                            }}>
                              <CalendarClock className="w-4 h-4 mr-2" />
                              Reschedule
                            </DropdownMenuItem>
                          ) : booking.status !== 'cancelled' && booking.status !== 'completed' && (
                            <DropdownMenuItem disabled className="opacity-50 cursor-not-allowed">
                              <CalendarClock className="w-4 h-4 mr-2" />
                              Reschedule
                            </DropdownMenuItem>
                          )}
                          {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setCancelOpen(true);
                              }}
                            >
                              <X className="w-4 h-4 mr-2" />
                              Cancel
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block">
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking) => {
                    const isPast = new Date(booking.start_at) < new Date();
                    const canApprove = booking.status === 'pending' && !isPast;
                    const canReschedule = booking.status !== 'cancelled' && booking.status !== 'completed' && !isPast;
                    
                    return (
                      <TableRow key={booking.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <Avatar className="w-8 h-8">
                              <AvatarImage src="" />
                              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium text-card-foreground">
                                {booking.customers?.full_name || 'Unknown Customer'}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {booking.customers?.email}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-card-foreground">
                              {booking.services?.name || 'Service'}
                            </div>
                            <div className="text-sm text-muted-foreground flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {booking.services?.duration_min || 0} min
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-card-foreground">
                              {new Date(booking.start_at).toLocaleDateString()}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(booking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <PoundSterling className="w-4 h-4 text-green-600" />
                            <span className="font-medium text-green-600">
                              £{booking.total_price?.toFixed(2)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(booking.status, new Date(booking.start_at))}>
                            {booking.status === 'pending' && isPast ? 'MISSED' : booking.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {canApprove && (
                              <Button 
                                variant="default" 
                                size="sm"
                                onClick={() => handleApprove(booking.id)}
                              >
                                <Check className="w-4 h-4 mr-2" />
                                Approve
                              </Button>
                            )}
                            
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => {
                                  setSelectedBooking(booking);
                                  setDetailsOpen(true);
                                }}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                {booking.customers?.phone && (
                                  <DropdownMenuItem asChild>
                                    <a href={`tel:${booking.customers.phone}`} className="flex items-center">
                                      <Phone className="w-4 h-4 mr-2" />
                                      Call Customer
                                    </a>
                                  </DropdownMenuItem>
                                )}
                                {canApprove ? (
                                  <DropdownMenuItem onClick={() => handleApprove(booking.id)}>
                                    <Check className="w-4 h-4 mr-2" />
                                    Approve
                                  </DropdownMenuItem>
                                ) : booking.status === 'pending' && (
                                  <DropdownMenuItem disabled className="opacity-50 cursor-not-allowed">
                                    <Check className="w-4 h-4 mr-2" />
                                    Approve
                                  </DropdownMenuItem>
                                )}
                                {canReschedule ? (
                                  <DropdownMenuItem onClick={() => {
                                    setSelectedBooking(booking);
                                    setRescheduleOpen(true);
                                  }}>
                                    <CalendarClock className="w-4 h-4 mr-2" />
                                    Reschedule
                                  </DropdownMenuItem>
                                ) : booking.status !== 'cancelled' && booking.status !== 'completed' && (
                                  <DropdownMenuItem disabled className="opacity-50 cursor-not-allowed">
                                    <CalendarClock className="w-4 h-4 mr-2" />
                                    Reschedule
                                  </DropdownMenuItem>
                                )}
                                {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                                  <DropdownMenuItem 
                                    className="text-destructive"
                                    onClick={() => {
                                      setSelectedBooking(booking);
                                      setCancelOpen(true);
                                    }}
                                  >
                                    <X className="w-4 h-4 mr-2" />
                                    Cancel
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <Search className="w-10 h-10 md:w-12 md:h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-base md:text-lg font-medium text-card-foreground mb-1">No results found</h3>
          <p className="text-xs md:text-sm text-muted-foreground">
            No bookings match "{searchTerm}"
          </p>
        </div>
      )}

      {/* Details Dialog */}
      <BookingDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        booking={selectedBooking}
        onApprove={handleApprove}
        onReschedule={() => {
          setDetailsOpen(false);
          setRescheduleOpen(true);
        }}
        canReschedule={selectedBooking?.status !== 'cancelled' && selectedBooking?.status !== 'completed' && selectedBooking && new Date(selectedBooking.start_at) >= new Date()}
      />

      {/* Reschedule Dialog */}
      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule Booking</DialogTitle>
            <DialogDescription>
              Change the date and time for this booking
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Current Appointment</Label>
                <p className="text-sm">
                  {new Date(selectedBooking.start_at).toLocaleDateString()} at{' '}
                  {new Date(selectedBooking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div>
                <Label htmlFor="new-date">New Date</Label>
                <Input
                  id="new-date"
                  type="date"
                  value={newStartDate}
                  onChange={(e) => setNewStartDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <Label htmlFor="new-time">New Time</Label>
                <Input
                  id="new-time"
                  type="time"
                  value={newStartTime}
                  onChange={(e) => setNewStartTime(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setRescheduleOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleReschedule} disabled={!newStartDate || !newStartTime}>
                  Reschedule
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Booking</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this booking?
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Booking Details</Label>
                <p className="text-sm">
                  {selectedBooking.customers?.full_name} - {selectedBooking.services?.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {new Date(selectedBooking.start_at).toLocaleDateString()} at{' '}
                  {new Date(selectedBooking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div>
                <Label htmlFor="cancel-reason">Reason (Optional)</Label>
                <Textarea
                  id="cancel-reason"
                  placeholder="Provide a reason for cancellation..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setCancelOpen(false)}>
                  Keep Booking
                </Button>
                <Button variant="destructive" onClick={handleCancel}>
                  Cancel Booking
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
