import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  Star,
  Users,
  Clock,
  Plus,
  ArrowUp,
  ArrowDown,
  MoreHorizontal
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getUserBusiness, getBusinessStats, getBusinessAppointments } from "@/lib/portal-queries";

export default function Dashboard() {
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  const quickActions = [
    { 
      label: "Add New Service", 
      icon: Plus, 
      action: () => navigate("/portal/services") 
    },
    { 
      label: "Update Hours", 
      icon: Clock, 
      action: () => navigate("/portal/timings") 
    },
    { 
      label: "View Bookings", 
      icon: Calendar, 
      action: () => navigate("/portal/bookings") 
    }
  ];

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

  const statsCards = stats ? [
    {
      title: "Total Bookings",
      value: stats.totalBookings.toString(),
      change: `${stats.bookingChange >= 0 ? '+' : ''}${stats.bookingChange}%`,
      changeType: stats.bookingChange >= 0 ? "increase" as const : "decrease" as const,
      period: "vs last month",
      icon: Calendar,
      gradient: "from-blue-500 to-blue-600"
    },
    {
      title: "Revenue",
      value: `£${stats.revenue.toFixed(0)}`,
      change: `${stats.revenueChange >= 0 ? '+' : ''}${stats.revenueChange}%`,
      changeType: stats.revenueChange >= 0 ? "increase" as const : "decrease" as const,
      period: "vs last month",
      icon: DollarSign,
      gradient: "from-green-500 to-green-600"
    },
    {
      title: "New Customers",
      value: stats.newCustomers.toString(),
      change: `${stats.customerChange >= 0 ? '+' : ''}${stats.customerChange}%`,
      changeType: stats.customerChange >= 0 ? "increase" as const : "decrease" as const,
      period: "vs last month",
      icon: Users,
      gradient: "from-purple-500 to-purple-600"
    },
    {
      title: "Average Rating",
      value: stats.avgRating > 0 ? stats.avgRating.toFixed(1) : "N/A",
      change: `${stats.reviewsCount} reviews`,
      changeType: "increase" as const,
      period: "total reviews",
      icon: Star,
      gradient: "from-yellow-500 to-orange-500"
    }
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
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Upgrade Banner for Free Plan */}
      {business?.subscription_plan === 'basic_monthly' && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/90 to-primary/80 p-8 shadow-lg">
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-2">
                Sharpen Your Skills with Professional Features
              </h2>
              <p className="text-white/90 mb-4">
                Unlock unlimited bookings, advanced analytics, priority support and more
              </p>
              <Button 
                size="lg"
                className="bg-white text-primary hover:bg-white/90 font-semibold"
                onClick={() => navigate("/portal/settings")}
              >
                Upgrade Now
              </Button>
            </div>
            {/* Decorative wave effect */}
            <div className="absolute right-0 top-0 h-full w-1/3 opacity-20">
              <svg className="h-full w-full" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <path fill="white" d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.6,90,-16.3,88.5,-0.9C87,14.6,81.4,29.2,73.1,42.2C64.8,55.2,53.8,66.6,40.3,73.8C26.8,81,10.8,84,-5.3,83.3C-21.4,82.6,-42.8,78.2,-58.1,68.2C-73.4,58.2,-82.6,42.6,-86.9,26.1C-91.2,9.6,-90.6,-7.8,-84.8,-23.4C-79,-39,-68,-52.8,-54.8,-60.4C-41.6,-68,-25.2,-69.4,-10.1,-72.9C5,-76.4,10,-82,24.7,-83.8C39.4,-85.6,30.6,-83.6,44.7,-76.4Z" transform="translate(100 100)" />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Welcome Header */}
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-3xl font-bold text-brand-primary">
                Good morning{business?.name ? `, ${business.name}` : ''}!
              </h1>
            </div>
            <p className="text-muted-foreground">
              Here's what's happening with your business today.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              Export Data
            </Button>
            <Button 
              className="bg-primary text-primary-foreground"
              onClick={() => navigate("/portal/bookings")}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Booking
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          const isIncrease = stat.changeType === "increase";
          
          return (
            <Card key={index} className="border-0 shadow-none bg-background">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <div className="space-y-1">
                      <p className="text-2xl font-bold text-card-foreground">
                        {stat.value}
                      </p>
                      <div className="flex items-center space-x-1">
                        {isIncrease ? (
                          <ArrowUp className="w-3 h-3 text-green-500" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-red-500" />
                        )}
                        <span className={`text-xs font-medium ${
                          isIncrease ? "text-green-600" : "text-red-600"
                        }`}>
                          {stat.change}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {stat.period}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <Card className="lg:col-span-2 border-0 shadow-none">
          <CardHeader className="pb-4 px-0 md:px-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-semibold text-card-foreground">
                Recent Bookings
              </CardTitle>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 px-0 md:px-6">
            {recentBookings.length > 0 ? (
              recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center space-x-4">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-card-foreground">
                        {booking.customers?.full_name || 'Unknown Customer'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {booking.services?.name || 'Service'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-card-foreground">
                        {new Date(booking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(booking.start_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={getStatusColor(booking.status)}>
                      {booking.status}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">No recent bookings</h3>
                <p className="text-muted-foreground mb-4">Your recent appointments will appear here.</p>
                <Button onClick={() => navigate("/portal/bookings")}>
                  View All Bookings
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-0 shadow-none">
          <CardHeader className="pb-4 px-0 md:px-6">
            <CardTitle className="text-xl font-semibold text-card-foreground">
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-0 md:px-6">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Button
                  key={index}
                  variant="ghost"
                  className="w-full justify-start h-auto p-4 hover:bg-muted/50"
                  onClick={action.action}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="font-medium">{action.label}</span>
                  </div>
                </Button>
              );
            })}
          </CardContent>
        </Card>
      </div>

          {/* Popular Services */}
          <Card className="border-0 shadow-none">
            <CardHeader className="pb-4 px-0 md:px-6">
              <CardTitle className="text-xl font-semibold text-card-foreground">
                Popular Services This Month
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 md:px-6">
              <div className="text-center py-8">
                <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">Service Analytics Coming Soon</h3>
                <p className="text-muted-foreground mb-4">
                  Detailed service performance metrics will be available here.
                </p>
                <Button variant="outline" onClick={() => navigate("/portal/services")}>
                  Manage Services
                </Button>
              </div>
            </CardContent>
          </Card>
    </div>
  );
}