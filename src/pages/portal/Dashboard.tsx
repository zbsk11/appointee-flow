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
  Radio,
  ChevronLeft,
  ChevronRight,
  Clock
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getUserBusiness, getBusinessStats, getBusinessAppointments } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { useOnboarding } from "@/hooks/useOnboarding";

export default function Dashboard() {
  const navigate = useNavigate();
  const { markStepComplete, refreshStatus, steps, isOnboardingComplete } = useOnboarding();
  const [business, setBusiness] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [statsPeriod, setStatsPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeStatCard, setActiveStatCard] = useState(0);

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

  // Refresh onboarding status when business loads
  useEffect(() => {
    if (business?.id) {
      refreshStatus();
    }
  }, [business?.id, refreshStatus]);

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

        {/* Booking Link Banner */}
        <div 
          data-onboarding="copy-link"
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

        {/* Performance Stats Section */}
        <div className="mt-6 md:mt-8">
          {/* Section Header */}
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <div>
              <h2 className="text-base md:text-lg font-semibold text-foreground">Performance</h2>
              <p className="text-[10px] md:text-xs text-muted-foreground">Your business analytics at a glance</p>
            </div>
            
            {/* Period Toggle - Right side */}
            <div className="inline-flex items-center gap-1 p-1 bg-muted/50 rounded-full">
              <button
                onClick={() => setStatsPeriod('weekly')}
                className={`px-3 py-1.5 rounded-full text-[10px] md:text-xs font-medium transition-all ${
                  statsPeriod === 'weekly'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Weekly
              </button>
              <button
                onClick={() => setStatsPeriod('monthly')}
                className={`px-3 py-1.5 rounded-full text-[10px] md:text-xs font-medium transition-all ${
                  statsPeriod === 'monthly'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Mobile Card Navigation */}
          <div className="md:hidden mb-3">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setActiveStatCard(prev => prev === 0 ? 2 : prev - 1)}
                className="p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-muted-foreground" />
              </button>
              
              <div className="flex items-center gap-2">
                {['Bookings', 'Revenue', 'Clients'].map((label, idx) => (
                  <button
                    key={label}
                    onClick={() => setActiveStatCard(idx)}
                    className={`px-3 py-1 rounded-full text-[10px] font-medium transition-all ${
                      activeStatCard === idx
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              
              <button
                onClick={() => setActiveStatCard(prev => prev === 2 ? 0 : prev + 1)}
                className="p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Stats Cards - Desktop: 3 columns, Mobile: 1 at a time */}
          <div className="hidden md:grid md:grid-cols-3 gap-4">
            {/* Booking Insights Card */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="mb-6">
                <h3 className="text-base font-semibold text-foreground">Booking insights</h3>
                <p className="text-xs text-muted-foreground">Track your booking performance.</p>
              </div>

              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Bookings</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-foreground">{stats?.totalBookings || 0}</span>
                    <span className={`text-sm font-medium ${mockWeeklyChange >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {mockWeeklyChange >= 0 ? '+' : ''}{mockWeeklyChange}%
                    </span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => navigate("/portal/bookings")}>
                  Details
                </Button>
              </div>

              <div className="mb-6">
                <div className="h-3 rounded-full flex gap-1">
                  <div className="bg-purple-200 dark:bg-purple-400 h-full rounded-full" style={{ width: '45%' }} />
                  <div className="bg-amber-200 dark:bg-amber-400 h-full rounded-full" style={{ width: '30%' }} />
                  <div className="bg-emerald-200 dark:bg-emerald-400 h-full rounded-full" style={{ width: '25%' }} />
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-purple-200 dark:bg-purple-400" />
                    <span className="text-muted-foreground">Confirmed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-amber-200 dark:bg-amber-400" />
                    <span className="text-muted-foreground">Pending</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-200 dark:bg-emerald-400" />
                    <span className="text-muted-foreground">Completed</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-border pt-6 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Completion Rate</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">94%</span>
                    <span className="text-emerald-600 dark:text-emerald-400 text-xs">↑ +4.5%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Revenue Card */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="mb-6">
                <h3 className="text-base font-semibold text-foreground">Revenue breakdown</h3>
                <p className="text-xs text-muted-foreground">Track earnings and growth.</p>
              </div>

              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-foreground">£{stats?.revenue.toFixed(0) || '0'}</span>
                    <span className={`text-sm font-medium ${mockMonthlyChange >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {mockMonthlyChange >= 0 ? '+' : ''}{mockMonthlyChange}%
                    </span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => navigate("/portal/payments")}>
                  Report
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">65%</p>
                  <p className="text-xs text-muted-foreground">Services</p>
                  <div className="h-1.5 bg-blue-200 dark:bg-blue-400 rounded-full mt-1.5" />
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">23%</p>
                  <p className="text-xs text-muted-foreground">Add-ons</p>
                  <div className="h-1.5 bg-amber-200 dark:bg-amber-400 rounded-full mt-1.5" />
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">12%</p>
                  <p className="text-xs text-muted-foreground">Tips</p>
                  <div className="h-1.5 bg-emerald-200 dark:bg-emerald-400 rounded-full mt-1.5" />
                </div>
              </div>

              <div className="border-t border-border pt-6 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Avg. per booking</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">£{stats?.totalBookings ? (stats.revenue / stats.totalBookings).toFixed(2) : '0.00'}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 text-xs">↑ +2.1%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Client Insights Card */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="mb-6">
                <h3 className="text-base font-semibold text-foreground">Client insights</h3>
                <p className="text-xs text-muted-foreground">Understand your customer base.</p>
              </div>

              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Clients</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-foreground">{stats?.newCustomers || 0}</span>
                    <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">+8.3%</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => navigate("/portal/bookings")}>
                  View
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center p-3 bg-muted/30 rounded-xl">
                  <p className="text-2xl font-bold text-foreground">{stats?.newCustomers || 0}</p>
                  <p className="text-xs text-muted-foreground">New</p>
                  <div className="h-1.5 bg-blue-200 dark:bg-blue-400 rounded-full mt-1.5" />
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-xl">
                  <p className="text-2xl font-bold text-foreground">{Math.max(0, (stats?.totalBookings || 0) - (stats?.newCustomers || 0))}</p>
                  <p className="text-xs text-muted-foreground">Returning</p>
                  <div className="h-1.5 bg-purple-200 dark:bg-purple-400 rounded-full mt-1.5" />
                </div>
              </div>

              <div className="border-t border-border pt-6 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Retention rate</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">72%</span>
                    <span className="text-emerald-600 dark:text-emerald-400 text-xs">↑ +3.2%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile: Single Card View */}
          <div className="md:hidden">
            {activeStatCard === 0 && (
              <div className="bg-card border border-border rounded-xl p-4 animate-fade-in">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-foreground">Booking insights</h3>
                  <p className="text-[10px] text-muted-foreground">Track your booking performance.</p>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1">Total Bookings</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-foreground">{stats?.totalBookings || 0}</span>
                      <span className={`text-xs font-medium ${mockWeeklyChange >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {mockWeeklyChange >= 0 ? '+' : ''}{mockWeeklyChange}%
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => navigate("/portal/bookings")}>
                    Details
                  </Button>
                </div>

                <div className="mb-4">
                  <div className="h-2 rounded-full flex gap-1">
                    <div className="bg-purple-200 dark:bg-purple-400 h-full rounded-full" style={{ width: '45%' }} />
                    <div className="bg-amber-200 dark:bg-amber-400 h-full rounded-full" style={{ width: '30%' }} />
                    <div className="bg-emerald-200 dark:bg-emerald-400 h-full rounded-full" style={{ width: '25%' }} />
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-[10px]">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-purple-200 dark:bg-purple-400" />
                      <span className="text-muted-foreground">Confirmed</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-amber-200 dark:bg-amber-400" />
                      <span className="text-muted-foreground">Pending</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-emerald-200 dark:bg-emerald-400" />
                      <span className="text-muted-foreground">Completed</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Completion Rate</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">94%</span>
                      <span className="text-emerald-600 dark:text-emerald-400 text-[10px]">↑ +4.5%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeStatCard === 1 && (
              <div className="bg-card border border-border rounded-xl p-4 animate-fade-in">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-foreground">Revenue breakdown</h3>
                  <p className="text-[10px] text-muted-foreground">Track earnings and growth.</p>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1">Total Revenue</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-foreground">£{stats?.revenue.toFixed(0) || '0'}</span>
                      <span className={`text-xs font-medium ${mockMonthlyChange >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {mockMonthlyChange >= 0 ? '+' : ''}{mockMonthlyChange}%
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => navigate("/portal/payments")}>
                    Report
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="text-center">
                    <p className="text-lg font-bold text-foreground">65%</p>
                    <p className="text-[10px] text-muted-foreground">Services</p>
                    <div className="h-1.5 bg-blue-200 dark:bg-blue-400 rounded-full mt-1" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-foreground">23%</p>
                    <p className="text-[10px] text-muted-foreground">Add-ons</p>
                    <div className="h-1.5 bg-amber-200 dark:bg-amber-400 rounded-full mt-1" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-foreground">12%</p>
                    <p className="text-[10px] text-muted-foreground">Tips</p>
                    <div className="h-1.5 bg-emerald-200 dark:bg-emerald-400 rounded-full mt-1" />
                  </div>
                </div>

                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Avg. per booking</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">£{stats?.totalBookings ? (stats.revenue / stats.totalBookings).toFixed(2) : '0.00'}</span>
                      <span className="text-emerald-600 dark:text-emerald-400 text-[10px]">↑ +2.1%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeStatCard === 2 && (
              <div className="bg-card border border-border rounded-xl p-4 animate-fade-in">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-foreground">Client insights</h3>
                  <p className="text-[10px] text-muted-foreground">Understand your customer base.</p>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1">Total Clients</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-foreground">{stats?.newCustomers || 0}</span>
                      <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">+8.3%</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => navigate("/portal/bookings")}>
                    View
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="text-center p-3 bg-muted/30 rounded-lg">
                    <p className="text-xl font-bold text-foreground">{stats?.newCustomers || 0}</p>
                    <p className="text-[10px] text-muted-foreground">New</p>
                    <div className="h-1.5 bg-blue-200 dark:bg-blue-400 rounded-full mt-1" />
                  </div>
                  <div className="text-center p-3 bg-muted/30 rounded-lg">
                    <p className="text-xl font-bold text-foreground">{Math.max(0, (stats?.totalBookings || 0) - (stats?.newCustomers || 0))}</p>
                    <p className="text-[10px] text-muted-foreground">Returning</p>
                    <div className="h-1.5 bg-purple-200 dark:bg-purple-400 rounded-full mt-1" />
                  </div>
                </div>

                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Retention rate</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">72%</span>
                      <span className="text-emerald-600 dark:text-emerald-400 text-[10px]">↑ +3.2%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}