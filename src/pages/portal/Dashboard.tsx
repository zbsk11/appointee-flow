import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Calendar, 
  PoundSterling, 
  Users,
  Copy,
  Check,
  Link as LinkIcon,
  Plus,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Sparkles,
  RefreshCw,
  Radio
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getUserBusiness, getBusinessStats, getBusinessAppointments } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import OnboardingProgress from "@/components/portal/OnboardingProgress";
import OnboardingGuide from "@/components/portal/OnboardingGuide";
import { useOnboarding } from "@/hooks/useOnboarding";

export default function Dashboard() {
  const navigate = useNavigate();
  const { markStepComplete, checkStepCompletion, steps, isOnboardingComplete } = useOnboarding();
  const [business, setBusiness] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [statsPeriod, setStatsPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [isRefreshing, setIsRefreshing] = useState(false);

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
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Check onboarding completion when business loads
  useEffect(() => {
    if (business?.id) {
      checkStepCompletion(business.id);
    }
  }, [business?.id]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadDashboardData();
  };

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
          console.log('Real-time update: Appointment changed');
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
    
    // Mark copy-link step as complete
    markStepComplete('copy-link');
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
      icon: PoundSterling,
    },
    {
      title: "NEW CLIENTS",
      value: stats.newCustomers,
      icon: Users,
    },
  ] : [];

  // Mock data for stats comparison (in production, fetch from backend)
  const mockWeeklyChange = 12.5;
  const mockMonthlyChange = -5.2;
  const currentChange = statsPeriod === 'weekly' ? mockWeeklyChange : mockMonthlyChange;

  return (
    <div className="space-y-0 pb-20">
      {/* Sticky Header - Today's and Monthly Stats */}
      <div className="sticky top-0 z-20 bg-background border-b border-border/50 shadow-sm">
        <div className="p-3 md:p-6">
          <div className="max-w-7xl mx-auto">
            {/* Live Badge and Refresh Button */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 px-2 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
                <Radio className="w-3 h-3 text-green-600 dark:text-green-400 animate-pulse" />
                <span className="text-[10px] font-semibold text-green-600 dark:text-green-400">LIVE UPDATES</span>
              </div>
              <Button 
                onClick={handleRefresh} 
                size="sm" 
                variant="outline"
                disabled={isRefreshing}
                className="h-8"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="ml-1.5 text-xs hidden sm:inline">Refresh</span>
              </Button>
            </div>
            
            <div className="flex items-center justify-between gap-3 md:gap-4">
              {/* Today Section */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-1.5 mb-0.5">
                  <p className="text-xs md:text-base font-semibold text-primary">TODAY</p>
                  <p className="text-[10px] md:text-xs text-muted-foreground whitespace-nowrap">
                    {todayBookings.length} {todayBookings.length === 1 ? 'booking' : 'bookings'}
                  </p>
                </div>
                <p className="text-xl md:text-3xl font-bold text-foreground">£{todayRevenue.toFixed(2)}</p>
              </div>
              
              {/* Monthly Section */}
              <div className="flex-1 min-w-0 text-right">
                <div className="flex items-baseline justify-end gap-1.5 mb-0.5">
                  <p className="text-xs md:text-base font-semibold text-primary">{currentMonthName}</p>
                  <p className="text-[10px] md:text-xs text-muted-foreground whitespace-nowrap">
                    {stats?.totalBookings || 0} {stats?.totalBookings === 1 ? 'booking' : 'bookings'}
                  </p>
                </div>
                <p className="text-xl md:text-3xl font-bold text-foreground">£{stats?.revenue.toFixed(2) || '0.00'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-3 md:p-6 space-y-3 md:space-y-6 max-w-7xl mx-auto">
        {/* Onboarding Progress Card */}
        {!isOnboardingComplete && <OnboardingProgress />}

        {/* Copy Link Onboarding Guide */}
        <OnboardingGuide stepId="copy-link">
          <p>Click the booking link banner above to copy your unique URL. Share it on your social media profiles, website, or send it directly to customers!</p>
        </OnboardingGuide>

        {/* Booking Link Banner */}
        <div 
          onClick={copyBookingLink}
          className="bg-gradient-to-br from-primary via-primary/80 to-primary/60 hover:from-primary/90 hover:via-primary/70 hover:to-primary/50 transition-all rounded-lg md:rounded-xl p-2.5 md:p-4 cursor-pointer border border-primary/20 shadow-lg hover:shadow-xl relative overflow-hidden group w-full"
        >
          {/* Decorative background elements */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/10" />
          <div className="absolute top-0 right-0 w-20 h-20 md:w-32 md:h-32 bg-white/5 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-16 h-16 md:w-24 md:h-24 bg-white/5 rounded-full blur-xl" />
          <div className="absolute -right-4 -top-4 w-24 h-24 md:w-32 md:h-32 opacity-10">
            <Sparkles className="w-full h-full text-white" />
          </div>
          
          <div className="relative flex items-center gap-2 md:gap-3 w-full min-w-0">
            <div className="flex-shrink-0 w-8 h-8 md:w-10 md:h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <LinkIcon className="w-4 h-4 md:w-5 md:h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1 mb-0.5">
                <p className="text-[9px] md:text-xs text-white/90 font-semibold tracking-wide whitespace-nowrap">YOUR BOOKING LINK</p>
                <Sparkles className="w-2.5 h-2.5 md:w-3.5 md:h-3.5 text-white/80 flex-shrink-0" />
              </div>
              <p className="text-[11px] md:text-sm font-medium text-white w-full block break-words">
                {window.location.origin}/business/{business?.slug || business?.id}
              </p>
            </div>
            <div className="flex-shrink-0">
              {copied ? (
                <div className="flex items-center gap-1 md:gap-1.5 px-2 py-1 md:px-2.5 md:py-1.5 bg-white/30 backdrop-blur-sm rounded-md whitespace-nowrap">
                  <Check className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
                  <span className="text-[10px] md:text-xs font-medium text-white hidden sm:inline">Copied!</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 md:gap-1.5 px-2 py-1 md:px-2.5 md:py-1.5 bg-white/10 backdrop-blur-sm rounded-md group-hover:bg-white/20 transition-colors whitespace-nowrap">
                  <Copy className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
                  <span className="text-[10px] md:text-xs font-medium text-white hidden sm:inline">Copy</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-4 gap-2 md:gap-3">
          <Button
            onClick={() => navigate("/portal/bookings")}
            className="h-auto p-2 md:py-4 flex flex-col items-center gap-1 md:gap-2 border-primary/20 hover:bg-primary/5 hover:border-primary/40"
            variant="outline"
          >
            <Calendar className="w-4 h-4 md:w-5 md:h-5 text-primary" />
            <span className="text-[10px] md:text-xs font-medium">Bookings</span>
          </Button>
          <Button
            onClick={() => navigate("/portal/services")}
            className="h-auto p-2 md:py-4 flex flex-col items-center gap-1 md:gap-2 border-primary/20 hover:bg-primary/5 hover:border-primary/40"
            variant="outline"
          >
            <Plus className="w-4 h-4 md:w-5 md:h-5 text-primary" />
            <span className="text-[10px] md:text-xs font-medium">Service</span>
          </Button>
          <Button
            onClick={() => navigate("/portal/calendar")}
            className="h-auto p-2 md:py-4 flex flex-col items-center gap-1 md:gap-2 border-primary/20 hover:bg-primary/5 hover:border-primary/40"
            variant="outline"
          >
            <Calendar className="w-4 h-4 md:w-5 md:h-5 text-primary" />
            <span className="text-[10px] md:text-xs font-medium">Calendar</span>
          </Button>
          <Button
            onClick={() => navigate("/portal/settings")}
            className="h-auto p-2 md:py-4 flex flex-col items-center gap-1 md:gap-2 border-primary/20 hover:bg-primary/5 hover:border-primary/40"
            variant="outline"
          >
            <Users className="w-4 h-4 md:w-5 md:h-5 text-primary" />
            <span className="text-[10px] md:text-xs font-medium">Settings</span>
          </Button>
        </div>

        {/* My Bookings */}
        <div>
          <div className="flex items-center justify-between mb-2 md:mb-4">
            <h2 className="text-sm md:text-xl font-bold text-foreground">MY BOOKINGS</h2>
            {todayBookings.length > 0 && (
              <div className="flex items-center gap-2 md:gap-3 text-xs md:text-sm">
                <span className="text-muted-foreground">{todayBookings.length} today</span>
                <span className="font-semibold text-foreground">
                  £{todayRevenue.toFixed(2)}
                </span>
              </div>
            )}
          </div>
          
          {todayBookings.length > 0 ? (
            <div className="space-y-1.5 md:space-y-2">
              {todayBookings.map((booking) => (
                <div 
                  key={booking.id} 
                  className="bg-card border border-primary/10 rounded-lg md:rounded-xl p-2 md:p-4 hover:shadow-md transition-all cursor-pointer group hover:border-primary/40 hover:bg-primary/5"
                  onClick={() => navigate("/portal/bookings")}
                >
                  <div className="flex items-center justify-between gap-2 md:gap-3">
                    <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
                      <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-primary/15 flex items-center justify-center shrink-0 group-hover:bg-primary/25 transition-colors">
                        <Calendar className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-foreground text-xs md:text-base truncate">
                          {booking.customers?.full_name || 'Unknown Customer'}
                        </p>
                        <p className="text-[10px] md:text-sm text-muted-foreground">
                          {new Date(booking.start_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '')} - {new Date(booking.end_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 md:gap-2">
                      <p className="font-bold text-foreground text-xs md:text-base shrink-0">
                        £{parseFloat(booking.total_price).toFixed(2)}
                      </p>
                      <ArrowUpRight className="w-3 h-3 md:w-4 md:h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-6 md:py-12 text-center">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-muted flex items-center justify-center mb-2 md:mb-4">
                  <Calendar className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground" />
                </div>
                <h3 className="text-sm md:text-lg font-semibold text-foreground mb-1 md:mb-2">No bookings today</h3>
                <p className="text-xs md:text-sm text-muted-foreground mb-3 md:mb-4 max-w-sm">
                  You don't have any bookings scheduled for today.
                </p>
                <Button onClick={() => navigate("/portal/bookings")} className="gap-2 text-xs md:text-sm h-8 md:h-10">
                  <Plus className="w-3 h-3 md:w-4 md:h-4" />
                  Create Booking
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Performance Stats */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2 md:mb-4">
            <h2 className="text-sm md:text-xl font-bold text-foreground">PERFORMANCE</h2>
            <Tabs value={statsPeriod} onValueChange={(v) => setStatsPeriod(v as 'weekly' | 'monthly')}>
              <TabsList className="w-full sm:w-auto">
                <TabsTrigger value="weekly" className="text-xs flex-1 sm:flex-none">Weekly</TabsTrigger>
                <TabsTrigger value="monthly" className="text-xs flex-1 sm:flex-none">Monthly</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4">
            {/* Total Bookings Card */}
            <Card className="border border-primary/20 shadow-sm hover:shadow-md transition-shadow hover:border-primary/40">
              <CardContent className="p-3 md:p-6">
                <div className="flex items-start justify-between mb-2 md:mb-4">
                  <div className="p-1 md:p-2 bg-primary/15 rounded-lg">
                    <Calendar className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary" />
                  </div>
                  <div className={`flex items-center gap-0.5 md:gap-1 px-1.5 md:px-2 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-medium ${
                    currentChange >= 0 
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
                      : 'bg-red-500/10 text-red-600 dark:text-red-400'
                  }`}>
                    {currentChange >= 0 ? (
                      <TrendingUp className="w-2.5 h-2.5 md:w-3 md:h-3" />
                    ) : (
                      <TrendingDown className="w-2.5 h-2.5 md:w-3 md:h-3" />
                    )}
                    {Math.abs(currentChange)}%
                  </div>
                </div>
                <p className="text-xl md:text-3xl font-bold text-foreground mb-0 md:mb-1">
                  {stats?.totalBookings || 0}
                </p>
                <p className="text-[10px] md:text-sm text-muted-foreground">Total Bookings</p>
              </CardContent>
            </Card>

            {/* Total Revenue Card */}
            <Card className="border border-primary/20 shadow-sm hover:shadow-md transition-shadow hover:border-primary/40">
              <CardContent className="p-3 md:p-6">
                <div className="flex items-start justify-between mb-2 md:mb-4">
                  <div className="p-1 md:p-2 bg-primary/15 rounded-lg">
                    <PoundSterling className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary" />
                  </div>
                  <div className={`flex items-center gap-0.5 md:gap-1 px-1.5 md:px-2 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-medium ${
                    currentChange >= 0 
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
                      : 'bg-red-500/10 text-red-600 dark:text-red-400'
                  }`}>
                    {currentChange >= 0 ? (
                      <TrendingUp className="w-2.5 h-2.5 md:w-3 md:h-3" />
                    ) : (
                      <TrendingDown className="w-2.5 h-2.5 md:w-3 md:h-3" />
                    )}
                    {Math.abs(currentChange)}%
                  </div>
                </div>
                <p className="text-xl md:text-3xl font-bold text-foreground mb-0 md:mb-1">
                  £{stats?.revenue.toFixed(2) || '0.00'}
                </p>
                <p className="text-[10px] md:text-sm text-muted-foreground">Total Revenue</p>
              </CardContent>
            </Card>

            {/* New Customers Card */}
            <Card className="border border-primary/20 shadow-sm hover:shadow-md transition-shadow hover:border-primary/40">
              <CardContent className="p-3 md:p-6">
                <div className="flex items-start justify-between mb-2 md:mb-4">
                  <div className="p-1 md:p-2 bg-primary/15 rounded-lg">
                    <Users className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary" />
                  </div>
                  <div className={`flex items-center gap-0.5 md:gap-1 px-1.5 md:px-2 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-medium ${
                    currentChange >= 0 
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
                      : 'bg-red-500/10 text-red-600 dark:text-red-400'
                  }`}>
                    {currentChange >= 0 ? (
                      <TrendingUp className="w-2.5 h-2.5 md:w-3 md:h-3" />
                    ) : (
                      <TrendingDown className="w-2.5 h-2.5 md:w-3 md:h-3" />
                    )}
                    {Math.abs(currentChange)}%
                  </div>
                </div>
                <p className="text-xl md:text-3xl font-bold text-foreground mb-0 md:mb-1">
                  {stats?.newCustomers || 0}
                </p>
                <p className="text-[10px] md:text-sm text-muted-foreground">New Customers</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}