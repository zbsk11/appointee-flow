import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Filter, Search, Plus, MoreHorizontal, User, Clock, PoundSterling, Check, X, CalendarClock, Eye, AlertCircle, Phone, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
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
import { getUserBusiness, getBusinessAppointments, approveAppointment, cancelAppointment, rescheduleAppointment } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { setCacheData, getCacheData, CACHE_KEYS } from "@/lib/offline-cache";

export default function Bookings() {
  const navigate = useNavigate();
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
  const [approvingBookingId, setApprovingBookingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/portal/bookings/search?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Real-time updates for appointments
  useEffect(() => {
    if (!business?.id) return;

    const channel = supabase
      .channel('bookings-appointments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `business_id=eq.${business.id}`
        },
        async () => {
          console.log('Real-time update: Booking changed');
          await loadData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [business?.id]);

  const isOnline = useOnlineStatus();

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        if (!navigator.onLine) {
          // Load from cache when offline
          const cachedBookings = getCacheData<any[]>(CACHE_KEYS.BOOKINGS, businessData.id);
          const cachedAwaiting = getCacheData<any[]>(CACHE_KEYS.BOOKINGS_AWAITING, businessData.id);
          
          if (cachedBookings) setBookings(cachedBookings);
          if (cachedAwaiting) setAwaitingApproval(cachedAwaiting);
          
          if (!cachedBookings) {
            toast({ title: "No cached data available offline", variant: "destructive" });
          }
        } else {
          const appointmentsData = await getBusinessAppointments(businessData.id);
          setBookings(appointmentsData);

          // Fetch bookings awaiting customer confirmation (only future bookings)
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

          // Keep only the most recent change per appointment
          const uniqueChanges = pendingChanges?.reduce((acc: any[], change: any) => {
            if (!acc.find((c: any) => c.appointment_id === change.appointment_id)) {
              acc.push(change);
            }
            return acc;
          }, []) || [];

          setAwaitingApproval(uniqueChanges);
          
          // Cache data for offline use
          setCacheData(CACHE_KEYS.BOOKINGS, appointmentsData, businessData.id);
          setCacheData(CACHE_KEYS.BOOKINGS_AWAITING, uniqueChanges, businessData.id);
        }
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
      
      // Try loading from cache on error
      if (business?.id) {
        const cachedBookings = getCacheData<any[]>(CACHE_KEYS.BOOKINGS, business.id);
        if (cachedBookings) {
          setBookings(cachedBookings);
          toast({ title: "Showing cached data" });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (bookingId: string) => {
    if (!isOnline) {
      toast({ title: "You're offline. Cannot approve bookings until you're back online.", variant: "destructive" });
      return;
    }
    if (approvingBookingId) return; // Prevent double clicks
    
    setApprovingBookingId(bookingId);
    try {
      await approveAppointment(bookingId);
      toast({ title: "Booking approved successfully" });
      loadData();
    } catch (error) {
      console.error('Error approving booking:', error);
      toast({ title: "Failed to approve booking", variant: "destructive" });
    } finally {
      setApprovingBookingId(null);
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
    // Check if this is a missed booking (pending and in the past)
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
    }).length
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
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search bookings..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 h-10 lg:h-11 text-sm placeholder:text-xs lg:placeholder:text-sm"
        />
      </form>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="inline-flex h-10 items-center justify-start gap-1 rounded-lg bg-muted/50 p-1 w-auto">
          <TabsTrigger 
            value="today" 
            className="relative inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
          >
            <span className="font-semibold">{stats.today}</span>
            <span>Today</span>
            {bookings.filter(b => {
              const bookingDate = new Date(b.start_at);
              const now = new Date();
              const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
              const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
              return b.status === "pending" && bookingDate >= startOfToday && bookingDate <= endOfToday;
            }).length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
            )}
          </TabsTrigger>
          <TabsTrigger 
            value="upcoming" 
            className="relative inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
          >
            <span className="font-semibold">{stats.upcoming}</span>
            <span>Upcoming</span>
            {bookings.filter(b => {
              const bookingDate = new Date(b.start_at);
              const now = new Date();
              const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
              return b.status === "pending" && bookingDate > endOfToday;
            }).length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
            )}
          </TabsTrigger>
          <TabsTrigger 
            value="past" 
            className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
          >
            <span className="font-semibold">{stats.past}</span>
            <span>Past</span>
          </TabsTrigger>
        </TabsList>

        {/* Today, Upcoming, Past Tabs */}
        {["today", "upcoming", "past"].map(tab => (
          <TabsContent key={tab} value={tab} className="mt-6">
            {/* Show approval sections for today and upcoming tabs */}
            {(tab === "today" || tab === "upcoming") && (
              <div className="space-y-6 mb-6">
                {/* Needs Your Approval Section */}
                {filteredBookings.filter(b => b.status === "pending").length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-8 w-1 bg-amber-500 rounded-full" />
                      <div>
                        <h3 className="text-base lg:text-lg font-semibold text-card-foreground">Needs Your Approval</h3>
                        <p className="text-xs lg:text-sm text-muted-foreground">Review and approve these bookings</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {filteredBookings
                        .filter(b => b.status === "pending")
                        .map((booking) => {
                          const isPast = new Date(booking.start_at) < new Date();
                          return (
                            <Card 
                              key={booking.id} 
                              className={`${isPast ? 'bg-red-500/5 border-red-500/20' : 'bg-amber-500/5 border-amber-500/20'} hover:bg-muted/50 transition-colors`}
                            >
                              <CardContent className="p-3 lg:p-4">
                                {/* Mobile Layout */}
                                <div className="lg:hidden space-y-3">
                                  <div className="flex items-center gap-3">
                                    <Avatar className="w-10 h-10 flex-shrink-0">
                                      <AvatarImage src="" />
                                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                        {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="font-semibold text-sm text-card-foreground truncate">
                                        {booking.customers?.full_name || 'Unknown Customer'}
                                      </h4>
                                      <Badge className={`${getStatusColor(booking.status, new Date(booking.start_at))} text-[10px] px-1.5 py-0 mt-1`}>
                                        {isPast ? 'MISSED' : 'PENDING'}
                                      </Badge>
                                    </div>
                                  </div>
                                  
                                  <div className="space-y-2 text-xs">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                      <Calendar className="w-3 h-3 flex-shrink-0" />
                                      <span className="truncate">{new Date(booking.start_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                      <span>•</span>
                                      <Clock className="w-3 h-3 flex-shrink-0" />
                                      <span>{new Date(booking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <div className="text-muted-foreground truncate">
                                      {booking.services?.name}
                                    </div>
                                  </div>

                                  <div className="space-y-2 pt-2 border-t border-border/50">
                                    <div className="flex gap-2">
                                      {booking.customers?.phone && (
                                        <Button 
                                          variant="outline" 
                                          size="sm"
                                          className="flex-1 h-8 text-xs"
                                          asChild
                                        >
                                          <a href={`tel:${booking.customers.phone}`} className="flex items-center gap-1">
                                            <Phone className="w-3 h-3" />
                                            <span>Call</span>
                                          </a>
                                        </Button>
                                      )}
                                      {!isPast && (
                                        <Button 
                                          variant="default" 
                                          size="sm"
                                          className="flex-1 h-8 text-xs"
                                          onClick={() => handleApprove(booking.id)}
                                          disabled={approvingBookingId === booking.id}
                                        >
                                          {approvingBookingId === booking.id ? (
                                            <>
                                              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                              Approving...
                                            </>
                                          ) : (
                                            <>
                                              <Check className="w-3 h-3 mr-1" />
                                              Approve
                                            </>
                                          )}
                                        </Button>
                                      )}
                                    </div>
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      className="w-full h-8 text-xs text-muted-foreground hover:text-foreground"
                                      onClick={() => {
                                        const bookingDate = new Date(booking.start_at);
                                        navigate(`/portal/calendar?view=week&date=${bookingDate.toISOString().split('T')[0]}`);
                                      }}
                                    >
                                      <Calendar className="w-3 h-3 mr-1" />
                                      View on Calendar
                                    </Button>
                                  </div>
                                </div>

                                {/* Desktop Layout */}
                                <div className="hidden lg:flex items-center gap-4">
                                  <Avatar className="w-12 h-12">
                                    <AvatarImage src="" />
                                    <AvatarFallback className="bg-primary text-primary-foreground">
                                      {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
                                    </AvatarFallback>
                                  </Avatar>
                                  
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                      <h4 className="font-semibold text-card-foreground">
                                        {booking.customers?.full_name || 'Unknown Customer'}
                                      </h4>
                                      <Badge className={getStatusColor(booking.status, new Date(booking.start_at))}>
                                        {isPast ? 'MISSED' : 'PENDING'}
                                      </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                      <span className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {new Date(booking.start_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {new Date(booking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                      <span>{booking.services?.name}</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      onClick={() => {
                                        const bookingDate = new Date(booking.start_at);
                                        navigate(`/portal/calendar?view=week&date=${bookingDate.toISOString().split('T')[0]}`);
                                      }}
                                    >
                                      <Calendar className="w-4 h-4" />
                                    </Button>
                                    {booking.customers?.phone && (
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        asChild
                                      >
                                        <a href={`tel:${booking.customers.phone}`}>
                                          <Phone className="w-4 h-4" />
                                        </a>
                                      </Button>
                                    )}
                                    {!isPast && (
                                      <Button 
                                        variant="default" 
                                        size="sm"
                                        onClick={() => handleApprove(booking.id)}
                                        disabled={approvingBookingId === booking.id}
                                      >
                                        {approvingBookingId === booking.id ? (
                                          <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Approving...
                                          </>
                                        ) : (
                                          <>
                                            <Check className="w-4 h-4 mr-2" />
                                            Approve
                                          </>
                                        )}
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Awaiting Customer Confirmation Section */}
                {awaitingApproval.filter(change => {
                  const changeDate = new Date(change.proposed_start);
                  const now = new Date();
                  const startOfToday = new Date(now.setHours(0, 0, 0, 0));
                  const endOfToday = new Date(now.setHours(23, 59, 59, 999));
                  
                  return tab === "today" ?
                    (changeDate >= startOfToday && changeDate <= endOfToday) :
                    (changeDate > endOfToday);
                }).length > 0 && (
                  <div className="pt-6 border-t border-border">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-8 w-1 bg-orange-500 rounded-full" />
                      <div>
                        <h3 className="text-base lg:text-lg font-semibold text-card-foreground">Awaiting Customer Confirmation</h3>
                        <p className="text-xs lg:text-sm text-muted-foreground">Customer needs to confirm these reschedules</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {awaitingApproval
                        .filter(change => {
                          const changeDate = new Date(change.proposed_start);
                          const now = new Date();
                          const startOfToday = new Date(now.setHours(0, 0, 0, 0));
                          const endOfToday = new Date(now.setHours(23, 59, 59, 999));
                          
                          return tab === "today" ?
                            (changeDate >= startOfToday && changeDate <= endOfToday) :
                            (changeDate > endOfToday);
                        })
                        .map((change: any) => (
                          <Card key={change.id} className="bg-orange-500/5 border-orange-500/20">
                            <CardContent className="p-3 lg:p-4">
                              {/* Reuse existing awaiting confirmation card content */}
                              <div className="lg:hidden space-y-3">
                                <div className="flex items-start gap-3">
                                  <div className="p-1.5 bg-orange-500/10 rounded-lg flex-shrink-0">
                                    <AlertCircle className="w-4 h-4 text-orange-600" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-sm text-card-foreground truncate">
                                      {change.appointments.customers?.full_name}
                                    </h4>
                                    <p className="text-xs text-muted-foreground truncate">
                                      {change.appointments.services?.name}
                                    </p>
                                  </div>
                                </div>
                                
                                <div className="space-y-2">
                                  <div className="bg-background/50 p-2 rounded">
                                    <Label className="text-[10px] text-muted-foreground">Original</Label>
                                    <p className="text-xs font-medium line-through text-muted-foreground mt-0.5">
                                      {new Date(change.appointments.start_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} • {new Date(change.appointments.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                  </div>
                                  <div className="bg-orange-500/5 p-2 rounded border border-orange-500/20">
                                    <Label className="text-[10px] text-orange-600 dark:text-orange-400">New (Pending)</Label>
                                    <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 mt-0.5">
                                      {new Date(change.proposed_start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} • {new Date(change.proposed_start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                                  <span className="text-xs text-muted-foreground truncate flex-1">
                                    {change.appointments.customers?.email}
                                  </span>
                                  {change.appointments.customers?.phone && (
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      className="h-7 text-xs flex-shrink-0"
                                      asChild
                                    >
                                      <a href={`tel:${change.appointments.customers.phone}`} className="flex items-center gap-1">
                                        <Phone className="w-3 h-3" />
                                      </a>
                                    </Button>
                                  )}
                                </div>
                              </div>

                              {/* Desktop Layout */}
                              <div className="hidden lg:flex items-start gap-4">
                                <div className="p-2 bg-orange-500/10 rounded-lg flex-shrink-0">
                                  <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                                </div>
                                <div className="flex-1 space-y-3">
                                  <div>
                                    <h4 className="font-semibold text-card-foreground mb-1">
                                      {change.appointments.customers?.full_name}
                                    </h4>
                                    <p className="text-sm text-muted-foreground">
                                      Service: {change.appointments.services?.name}
                                    </p>
                                  </div>
                                  
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div className="bg-background/50 p-3 rounded-lg">
                                      <Label className="text-xs text-muted-foreground">Original Time</Label>
                                      <p className="text-sm font-medium line-through text-muted-foreground mt-1">
                                        {new Date(change.appointments.start_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} at{' '}
                                        {new Date(change.appointments.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </p>
                                    </div>
                                    <div className="bg-orange-500/5 p-3 rounded-lg border border-orange-500/20">
                                      <Label className="text-xs text-orange-600 dark:text-orange-400">New Time (Pending)</Label>
                                      <p className="text-sm font-semibold text-orange-600 dark:text-orange-400 mt-1">
                                        {new Date(change.proposed_start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} at{' '}
                                        {new Date(change.proposed_start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 pt-2 border-t border-border/50">
                                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                                      <User className="w-3 h-3" />
                                      {change.appointments.customers?.email}
                                    </span>
                                    {change.appointments.customers?.phone && (
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        asChild
                                        className="ml-auto"
                                      >
                                        <a href={`tel:${change.appointments.customers.phone}`} className="flex items-center gap-2">
                                          <Phone className="w-3 h-3" />
                                          Call
                                        </a>
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Regular bookings list - exclude pending from today/upcoming since they show in approval section */}
            {filteredBookings.filter(b => {
              // For today/upcoming tabs, exclude pending bookings since they're shown in the approval section
              if ((tab === "today" || tab === "upcoming") && b.status === "pending") {
                return false;
              }
              return true;
            }).length > 0 ? (
              <>
                {/* Mobile Card View */}
                <div className="lg:hidden space-y-2">
                  {filteredBookings.filter(b => {
                    if ((tab === "today" || tab === "upcoming") && b.status === "pending") {
                      return false;
                    }
                    return true;
                  }).map((booking) => (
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
                          <Avatar className="w-10 h-10 flex-shrink-0">
                            <AvatarImage src="" />
                            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                              {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
                            </AvatarFallback>
                          </Avatar>
                          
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
                              <Badge className={`${getStatusColor(booking.status, new Date(booking.start_at))} text-[10px] px-1.5 py-0 flex-shrink-0`}>
                                {booking.status === 'pending' && new Date(booking.start_at) < new Date() ? 'MISSED' : booking.status}
                              </Badge>
                            </div>
                            
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1.5">
                              <Calendar className="w-3 h-3" />
                              <span>{new Date(booking.start_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                              <span className="mx-1">•</span>
                              <Clock className="w-3 h-3" />
                              <span>{new Date(booking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            
                            {/* Quick Approve Button for Pending Bookings */}
                            {booking.status === 'pending' && new Date(booking.start_at) >= new Date() && (
                              <Button 
                                variant="default" 
                                size="sm"
                                className="mt-2 h-7 text-xs"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleApprove(booking.id);
                                }}
                              >
                                <Check className="w-3 h-3 mr-1" />
                                Approve Booking
                              </Button>
                            )}
                          </div>
                          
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
                              {booking.customers?.phone && (
                                <DropdownMenuItem asChild onClick={(e) => e.stopPropagation()}>
                                  <a href={`tel:${booking.customers.phone}`} className="flex items-center">
                                    <Phone className="w-4 h-4 mr-2" />
                                    Call Customer
                                  </a>
                                </DropdownMenuItem>
                              )}
                              {/* Approve - only for pending future bookings */}
                              {booking.status === 'pending' && new Date(booking.start_at) >= new Date() ? (
                                <DropdownMenuItem onClick={(e) => {
                                  e.stopPropagation();
                                  handleApprove(booking.id);
                                }}>
                                  <Check className="w-4 h-4 mr-2" />
                                  Approve
                                </DropdownMenuItem>
                              ) : booking.status === 'pending' && (
                                <DropdownMenuItem disabled className="opacity-50 cursor-not-allowed">
                                  <Check className="w-4 h-4 mr-2" />
                                  Approve
                                </DropdownMenuItem>
                              )}
                              {/* Reschedule - only for non-cancelled, non-completed, and future bookings */}
                              {booking.status !== 'cancelled' && booking.status !== 'completed' && new Date(booking.start_at) >= new Date() ? (
                                <DropdownMenuItem onClick={(e) => {
                                  e.stopPropagation();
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
                              {/* Cancel - only for non-cancelled, non-completed bookings */}
                              {booking.status !== 'cancelled' && booking.status !== 'completed' && (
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
                      {filteredBookings.filter(b => {
                        if ((tab === "today" || tab === "upcoming") && b.status === "pending") {
                          return false;
                        }
                        return true;
                      }).map((booking) => (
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
                              {booking.status === 'pending' && new Date(booking.start_at) < new Date() ? 'MISSED' : booking.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              {/* Quick Approve Button for Pending Bookings */}
                              {booking.status === 'pending' && new Date(booking.start_at) >= new Date() && (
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
                                  {/* Approve - only for pending future bookings */}
                                  {booking.status === 'pending' && new Date(booking.start_at) >= new Date() ? (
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
                                  {/* Reschedule - only for non-cancelled, non-completed, and future bookings */}
                                  {booking.status !== 'cancelled' && booking.status !== 'completed' && new Date(booking.start_at) >= new Date() ? (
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
                                  {/* Cancel - only for non-cancelled, non-completed bookings (future or past) */}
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
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            ) : (
              <div className="text-center py-8 lg:py-12">
                <Calendar className="w-8 h-8 lg:w-12 lg:h-12 text-muted-foreground mx-auto mb-3 lg:mb-4" />
                <h3 className="text-sm lg:text-lg font-medium text-card-foreground mb-1 lg:mb-2">No bookings found</h3>
                <p className="text-xs lg:text-sm text-muted-foreground px-4">
                  {`No ${tab} bookings at the moment.`}
                </p>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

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