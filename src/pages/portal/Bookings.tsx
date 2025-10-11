import { useState, useEffect } from "react";
import { Calendar, Filter, Search, Plus, MoreHorizontal, User, Clock, DollarSign, Check, X, CalendarClock, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { getUserBusiness, getBusinessAppointments, approveAppointment, cancelAppointment, rescheduleAppointment } from "@/lib/portal-queries";
import { toast } from "@/hooks/use-toast";

export default function Bookings() {
  const [business, setBusiness] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [newStartDate, setNewStartDate] = useState("");
  const [newStartTime, setNewStartTime] = useState("");
  const [cancelReason, setCancelReason] = useState("");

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "completed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const customerName = booking.customers?.full_name || '';
    const serviceName = booking.services?.name || '';
    const matchesSearch = customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         serviceName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === "confirmed").length,
    pending: bookings.filter(b => b.status === "pending").length,
    completed: bookings.filter(b => b.status === "completed").length,
    cancelled: bookings.filter(b => b.status === "cancelled").length
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl lg:text-3xl font-bold text-brand-primary">Bookings</h1>
          <p className="text-muted-foreground text-xs lg:text-sm hidden sm:block">Manage your appointments and reservations</p>
        </div>
        <Button className="bg-primary text-primary-foreground" size="sm">
          <Plus className="w-4 h-4 lg:mr-2" />
          <span className="hidden lg:inline">New Booking</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 lg:grid-cols-5 gap-2 lg:gap-4">
        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-2 lg:p-4 text-center">
            <div className="text-lg lg:text-2xl font-bold text-card-foreground">{stats.total}</div>
            <div className="text-[10px] lg:text-sm text-muted-foreground">Total</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-2 lg:p-4 text-center">
            <div className="text-lg lg:text-2xl font-bold text-green-600">{stats.confirmed}</div>
            <div className="text-[10px] lg:text-sm text-muted-foreground">Confirmed</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-2 lg:p-4 text-center">
            <div className="text-lg lg:text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-[10px] lg:text-sm text-muted-foreground">Pending</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border shadow-sm lg:block hidden">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.completed}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border shadow-sm lg:block hidden">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
            <div className="text-sm text-muted-foreground">Cancelled</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-card border-card-border shadow-sm">
        <CardContent className="p-3 lg:p-4">
          <div className="flex flex-col md:flex-row gap-2 lg:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 lg:top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search bookings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-9 lg:h-10 text-sm"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-36 lg:w-48 h-9 lg:h-10 text-sm">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full md:w-36 lg:w-48 h-9 lg:h-10 text-sm hidden lg:flex">
                <SelectValue placeholder="Filter by date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="tomorrow">Tomorrow</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bookings List */}
      <Card className="bg-card border-card-border shadow-sm">
        <CardHeader className="p-4 lg:p-6">
          <CardTitle className="text-base lg:text-xl font-semibold text-card-foreground">
            All Bookings ({filteredBookings.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 lg:p-6">
          {filteredBookings.length > 0 ? (
            <>
              {/* Mobile Card View */}
              <div className="lg:hidden space-y-2 px-4 pb-4">
                {filteredBookings.map((booking) => (
                  <Card 
                    key={booking.id} 
                    className="bg-muted/30 border-border hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => {
                      setSelectedBooking(booking);
                      setDetailsOpen(true);
                    }}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        {/* Avatar */}
                        <Avatar className="w-10 h-10 flex-shrink-0">
                          <AvatarImage src="" />
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
                          </AvatarFallback>
                        </Avatar>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-sm text-card-foreground truncate">
                                {booking.customers?.full_name || 'Unknown Customer'}
                              </div>
                              <div className="text-xs text-muted-foreground truncate">
                                {booking.services?.name || 'Service'}
                              </div>
                            </div>
                            <Badge className={`${getStatusColor(booking.status)} text-[10px] px-1.5 py-0 flex-shrink-0`}>
                              {booking.status}
                            </Badge>
                          </div>
                          
                          {/* Date & Time */}
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1.5">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(booking.start_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                            <span className="mx-1">•</span>
                            <Clock className="w-3 h-3" />
                            <span>{new Date(booking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 flex-shrink-0">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBooking(booking);
                              setDetailsOpen(true);
                            }}>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            {booking.status === 'pending' && (
                              <DropdownMenuItem onClick={(e) => {
                                e.stopPropagation();
                                handleApprove(booking.id);
                              }}>
                                <Check className="w-4 h-4 mr-2" />
                                Approve
                              </DropdownMenuItem>
                            )}
                            {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                              <>
                                <DropdownMenuItem onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedBooking(booking);
                                  setRescheduleOpen(true);
                                }}>
                                  <CalendarClock className="w-4 h-4 mr-2" />
                                  Reschedule
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-destructive"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBooking(booking);
                                    setCancelOpen(true);
                                  }}
                                >
                                  <X className="w-4 h-4 mr-2" />
                                  Cancel
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden lg:block">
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
                    {filteredBookings.map((booking) => (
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
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <span className="font-medium text-green-600">
                              £{booking.total_price?.toFixed(2)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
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
                              {booking.status === 'pending' && (
                                <DropdownMenuItem onClick={() => handleApprove(booking.id)}>
                                  <Check className="w-4 h-4 mr-2" />
                                  Approve
                                </DropdownMenuItem>
                              )}
                              {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                                <>
                                  <DropdownMenuItem onClick={() => {
                                    setSelectedBooking(booking);
                                    setRescheduleOpen(true);
                                  }}>
                                    <CalendarClock className="w-4 h-4 mr-2" />
                                    Reschedule
                                  </DropdownMenuItem>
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
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-card-foreground mb-2">No bookings found</h3>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all" ? "No bookings match your filters." : "Your appointments will appear here."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
            <DialogDescription>Complete information about this booking</DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Customer</Label>
                  <p className="font-medium">{selectedBooking.customers?.full_name}</p>
                  <p className="text-sm text-muted-foreground">{selectedBooking.customers?.email}</p>
                  {selectedBooking.customers?.phone && (
                    <p className="text-sm text-muted-foreground">{selectedBooking.customers.phone}</p>
                  )}
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <div className="mt-1">
                    <Badge className={getStatusColor(selectedBooking.status)}>
                      {selectedBooking.status}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Service</Label>
                  <p className="font-medium">{selectedBooking.services?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedBooking.services?.duration_min} minutes
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Price</Label>
                  <p className="font-medium text-lg">£{selectedBooking.total_price?.toFixed(2)}</p>
                  {selectedBooking.deposit_amount > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Deposit: £{selectedBooking.deposit_amount?.toFixed(2)}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Date</Label>
                  <p className="font-medium">
                    {new Date(selectedBooking.start_at).toLocaleDateString('en-GB', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Time</Label>
                  <p className="font-medium">
                    {new Date(selectedBooking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {' - '}
                    {new Date(selectedBooking.end_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {selectedBooking.notes_customer && (
                <div>
                  <Label className="text-muted-foreground">Customer Notes</Label>
                  <p className="text-sm mt-1">{selectedBooking.notes_customer}</p>
                </div>
              )}

              {selectedBooking.notes_internal && (
                <div>
                  <Label className="text-muted-foreground">Internal Notes</Label>
                  <p className="text-sm mt-1">{selectedBooking.notes_internal}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                <div>
                  <Label className="text-muted-foreground">Booking Source</Label>
                  <p>{selectedBooking.source || 'online'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Created</Label>
                  <p>{new Date(selectedBooking.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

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