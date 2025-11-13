import { useState, useEffect } from "react";
import { Calendar, Search, Plus, MoreHorizontal, Clock, PoundSterling, Check, X, CalendarClock, Eye, Phone, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getUserBusiness, getBusinessAppointments, approveAppointment, cancelAppointment, rescheduleAppointment } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { BookingCard } from "@/components/portal/BookingCard";
import { RescheduleCard } from "@/components/portal/RescheduleCard";

export default function Bookings() {
  const [business, setBusiness] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [awaitingApproval, setAwaitingApproval] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("today");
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

        const now = new Date();
        const { data: pendingChanges } = await supabase
          .from('appointment_changes')
          .select(`
            *,
            appointments!inner (
              *,
              customers (full_name, email, phone),
              services (name, duration_min, price)
            )
          `)
          .eq('appointments.business_id', businessData.id)
          .eq('request_type', 'reschedule')
          .eq('approved_by_business', true)
          .is('approved_by_customer', null)
          .gte('appointments.start_at', now.toISOString())
          .order('created_at', { ascending: false });

        const uniqueChanges = pendingChanges?.reduce((acc: any[], change: any) => {
          if (!acc.find((c: any) => c.appointment_id === change.appointment_id)) {
            acc.push(change);
          }
          return acc;
        }, []) || [];

        setAwaitingApproval(uniqueChanges);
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

  const filterBookingsByTab = (bookings: any[]) => {
    const now = new Date();
    const startOfToday = new Date(now.setHours(0, 0, 0, 0));
    const endOfToday = new Date(now.setHours(23, 59, 59, 999));

    return bookings.filter(booking => {
      const bookingDate = new Date(booking.start_at);
      const customerName = booking.customers?.full_name || '';
      const serviceName = booking.services?.name || '';
      const matchesSearch = customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           serviceName.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      switch (activeTab) {
        case "today":
          return bookingDate >= startOfToday && bookingDate <= endOfToday;
        case "upcoming":
          return bookingDate > endOfToday && booking.status !== "cancelled" && booking.status !== "completed";
        case "past":
          return bookingDate < startOfToday || booking.status === "completed";
        default:
          return true;
      }
    });
  };

  const filteredBookings = filterBookingsByTab(bookings);
  const pendingBookings = filteredBookings.filter(b => b.status === 'pending');
  const confirmedBookings = filteredBookings.filter(b => b.status !== 'pending');

  const stats = {
    today: bookings.filter(b => {
      const bookingDate = new Date(b.start_at);
      const now = new Date();
      const startOfToday = new Date(now.setHours(0, 0, 0, 0));
      const endOfToday = new Date(now.setHours(23, 59, 59, 999));
      return bookingDate >= startOfToday && bookingDate <= endOfToday;
    }).length,
    upcoming: bookings.filter(b => {
      const bookingDate = new Date(b.start_at);
      const now = new Date();
      const endOfToday = new Date(now.setHours(23, 59, 59, 999));
      return bookingDate > endOfToday && b.status !== "cancelled" && b.status !== "completed";
    }).length,
    past: bookings.filter(b => {
      const bookingDate = new Date(b.start_at);
      const now = new Date();
      const startOfToday = new Date(now.setHours(0, 0, 0, 0));
      return bookingDate < startOfToday || b.status === "completed";
    }).length,
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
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
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" size="sm">
          <Plus className="w-4 h-4 lg:mr-2" />
          <span className="hidden lg:inline">New Booking</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by customer name or service..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 h-11"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-auto p-1">
          <TabsTrigger 
            value="today" 
            className="data-[state=active]:bg-blue-500/10 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 flex flex-col gap-1 py-2"
          >
            <span className="text-xs lg:text-sm font-medium">Today</span>
            <span className="text-lg lg:text-xl font-bold">{stats.today}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="upcoming" 
            className="data-[state=active]:bg-purple-500/10 data-[state=active]:text-purple-600 dark:data-[state=active]:text-purple-400 flex flex-col gap-1 py-2"
          >
            <span className="text-xs lg:text-sm font-medium">Upcoming</span>
            <span className="text-lg lg:text-xl font-bold">{stats.upcoming}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="past" 
            className="data-[state=active]:bg-slate-500/10 data-[state=active]:text-slate-600 dark:data-[state=active]:text-slate-400 flex flex-col gap-1 py-2"
          >
            <span className="text-xs lg:text-sm font-medium">Past</span>
            <span className="text-lg lg:text-xl font-bold">{stats.past}</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab Content */}
        {["today", "upcoming", "past"].map(tab => (
          <TabsContent key={tab} value={tab} className="mt-6 space-y-6">
            {/* Pending Bookings Section */}
            {pendingBookings.length > 0 && (
              <div>
                <div className="flex items-start gap-3 mb-4">
                  <div className="h-12 w-1 bg-amber-500 rounded-full flex-shrink-0" />
                  <div>
                    <h3 className="text-base lg:text-lg font-semibold text-card-foreground">Needs Your Approval</h3>
                    <p className="text-xs lg:text-sm text-muted-foreground">Review and approve these bookings</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {pendingBookings.map((booking) => (
                    <BookingCard 
                      key={booking.id} 
                      booking={booking} 
                      onApprove={handleApprove} 
                      type="pending" 
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Awaiting Customer Confirmation */}
            {awaitingApproval.length > 0 && (tab === 'today' || tab === 'upcoming') && (
              <div>
                <div className="flex items-start gap-3 mb-4">
                  <div className="h-12 w-1 bg-orange-500 rounded-full flex-shrink-0" />
                  <div>
                    <h3 className="text-base lg:text-lg font-semibold text-card-foreground">Awaiting Customer Confirmation</h3>
                    <p className="text-xs lg:text-sm text-muted-foreground">Customer needs to confirm these reschedules</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {awaitingApproval.map((change: any) => (
                    <RescheduleCard key={change.id} change={change} />
                  ))}
                </div>
              </div>
            )}

            {/* Confirmed Bookings */}
            {confirmedBookings.length > 0 && (
              <div className="space-y-3">
                {confirmedBookings.map((booking) => (
                  <BookingCard 
                    key={booking.id} 
                    booking={booking} 
                    onApprove={handleApprove} 
                    type="regular" 
                  />
                ))}
              </div>
            )}

            {/* Empty State */}
            {filteredBookings.length === 0 && (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">No bookings found</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? "No bookings match your search." : `No ${tab} bookings at the moment.`}
                </p>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Dialogs */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
            <DialogDescription>Complete information about this booking</DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Customer</Label>
                  <p className="font-medium">{selectedBooking.customers?.full_name}</p>
                  <p className="text-sm text-muted-foreground">{selectedBooking.customers?.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Service</Label>
                  <p className="font-medium">{selectedBooking.services?.name}</p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Date & Time</Label>
                <p className="font-medium">
                  {new Date(selectedBooking.start_at).toLocaleDateString()} at{' '}
                  {new Date(selectedBooking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule Booking</DialogTitle>
            <DialogDescription>Change the date and time for this booking</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="new-date">New Date</Label>
              <Input
                id="new-date"
                type="date"
                value={newStartDate}
                onChange={(e) => setNewStartDate(e.target.value)}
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
            <Button onClick={handleReschedule} className="w-full">Confirm Reschedule</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Booking</DialogTitle>
            <DialogDescription>Provide a reason for cancellation (optional)</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Cancellation reason..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />
            <Button onClick={handleCancel} variant="destructive" className="w-full">Confirm Cancellation</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
