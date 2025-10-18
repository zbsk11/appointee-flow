import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Calendar, 
  DollarSign, 
  Star,
  Users,
  Copy,
  Check,
  ChevronRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getUserBusiness, getBusinessStats, getBusinessAppointments } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";

export default function Dashboard() {
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const { business: businessData } = await getUserBusiness();
        setBusiness(businessData);

        if (businessData) {
          const [statsData, appointmentsData] = await Promise.all([
            getBusinessStats(businessData.id),
            getBusinessAppointments(businessData.id, 4)
          ]);
          
          setStats(statsData);
          setRecentBookings(appointmentsData);
        }
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  // Real-time updates for appointments
  useEffect(() => {
    if (!business?.id) return;

    const channel = supabase
      .channel('dashboard-appointments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `business_id=eq.${business.id}`
        },
        async () => {
          // Reload stats and appointments when changes occur
          const [statsData, appointmentsData] = await Promise.all([
            getBusinessStats(business.id),
            getBusinessAppointments(business.id, 4)
          ]);
          setStats(statsData);
          setRecentBookings(appointmentsData);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [business?.id]);

  const copyBookingLink = async () => {
    const bookingUrl = `${window.location.origin}/business/${business?.slug || business?.id}`;
    await navigator.clipboard.writeText(bookingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Get today's date range
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Filter today's bookings
  const todayBookings = recentBookings.filter(booking => {
    const bookingDate = new Date(booking.start_at);
    return bookingDate >= today && bookingDate < tomorrow;
  });

  // Calculate today's revenue
  const todayRevenue = todayBookings.reduce((sum, booking) => sum + (parseFloat(booking.total_price) || 0), 0);

  // Get current month name
  const currentMonthName = new Date().toLocaleString('default', { month: 'long' }).toUpperCase();

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const insightsData = stats ? [
    {
      title: "BOOKINGS",
      value: stats.totalBookings,
      icon: Calendar,
    },
    {
      title: "EARNINGS (£)",
      value: `£${stats.revenue.toFixed(2)}`,
      icon: DollarSign,
    },
    {
      title: "NEW CLIENTS",
      value: stats.newCustomers,
      icon: Users,
    },
  ] : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-accent/20 text-accent-foreground border-0";
      case "pending":
        return "bg-pending/20 text-pending-foreground border-0";
      case "cancelled":
        return "bg-muted text-muted-foreground border-0";
      default:
        return "bg-muted text-foreground border-0";
    }
  };

  return (
    <div className="space-y-0 pb-20">
      {/* Sticky Header - Today's Stats */}
      <div className="sticky top-0 z-20 bg-background border-b border-border/50 shadow-sm">
        <div className="p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm text-muted-foreground font-medium mb-1">TODAY</p>
                <p className="text-3xl md:text-4xl font-bold text-foreground">£{todayRevenue.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs md:text-sm text-muted-foreground font-medium mb-1">{todayBookings.length} BOOKINGS</p>
                <p className="text-lg md:text-xl font-semibold text-foreground">{currentMonthName}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6 space-y-4 md:space-y-6 max-w-7xl mx-auto">
        {/* Monthly Total */}
        <div className="text-center py-2">
          <p className="text-sm text-primary font-medium mb-1">{currentMonthName} BOOKINGS</p>
          <p className="text-3xl md:text-4xl font-bold text-foreground">£{stats?.revenue.toFixed(2) || '0.00'}</p>
        </div>

        {/* Booking Link Banner */}
        <div 
          onClick={copyBookingLink}
          className="bg-primary/10 hover:bg-primary/15 transition-colors rounded-2xl p-4 md:p-6 cursor-pointer border border-primary/20"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-xs md:text-sm text-primary/80 font-medium mb-2">YOUR PERSONAL BOOKING LINK</p>
              <p className="text-sm md:text-base font-medium text-foreground truncate">
                {window.location.origin}/business/{business?.slug || business?.id}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {copied ? (
                <Check className="w-5 h-5 text-primary" />
              ) : (
                <Copy className="w-5 h-5 text-primary" />
              )}
              <ChevronRight className="w-5 h-5 text-primary" />
            </div>
          </div>
        </div>

        {/* My Bookings */}
        <div>
          <h2 className="text-lg md:text-xl font-bold text-foreground mb-3 md:mb-4">MY BOOKINGS</h2>
          <div className="space-y-2">
            {todayBookings.length > 0 ? (
              todayBookings.map((booking) => (
                <div 
                  key={booking.id} 
                  className="bg-card border border-border/50 rounded-xl p-3 md:p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigate("/portal/bookings")}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                        <Check className="w-5 h-5 text-accent-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-foreground text-sm md:text-base truncate">
                          {booking.customers?.full_name || 'Unknown Customer'}
                        </p>
                        <p className="text-xs md:text-sm text-muted-foreground">
                          {new Date(booking.start_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '')} - {new Date(booking.end_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '')}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold text-foreground text-sm md:text-base shrink-0">
                      £{parseFloat(booking.total_price).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))
            ) : null}
          </div>
        </div>

        {/* Insights */}
        <div>
          <h2 className="text-lg md:text-xl font-bold text-foreground mb-3 md:mb-4">INSIGHTS</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {insightsData.map((insight, index) => (
              <Card key={index} className="border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4 md:p-6 text-center">
                  <p className="text-4xl md:text-5xl font-bold text-foreground mb-2">
                    {typeof insight.value === 'number' ? insight.value : insight.value}
                  </p>
                  <p className="text-xs md:text-sm text-muted-foreground font-medium">
                    {insight.title}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}