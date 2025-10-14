import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  TrendingUp, 
  Building2,
  Store,
  Calendar,
  ArrowUp,
  ArrowDown,
  Activity
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getAdminStats } from "@/lib/admin-queries";
import { supabase } from "@/integrations/supabase/client";
import { ActivityFeed } from "@/components/admin/ActivityFeed";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  // Real-time updates for appointments
  useEffect(() => {
    const channel = supabase
      .channel('admin-dashboard')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments'
        },
        () => {
          loadStats();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'businesses'
        },
        () => {
          loadStats();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shops'
        },
        () => {
          loadStats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const statsCards = [
    {
      title: "Total Businesses",
      value: stats?.totalBusinesses || 0,
      icon: Building2,
      color: "bg-blue-500/10 text-blue-600",
      onClick: () => navigate("/admin/businesses")
    },
    {
      title: "Total Shops",
      value: stats?.totalShops || 0,
      icon: Store,
      color: "bg-purple-500/10 text-purple-600",
      onClick: () => navigate("/admin/shops")
    },
    {
      title: "Total Appointments",
      value: stats?.totalAppointments || 0,
      icon: Calendar,
      color: "bg-green-500/10 text-green-600"
    },
    {
      title: "Today's Bookings",
      value: stats?.todayAppointments || 0,
      icon: Activity,
      color: "bg-orange-500/10 text-orange-600",
      change: stats?.dailyChange || 0
    }
  ];

  if (loading) {
    return (
      <div className="p-4 md:p-8 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">Admin Dashboard</h2>
          <p className="text-sm md:text-base text-muted-foreground mt-1">
            Platform overview and management
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          const hasPositiveChange = stat.change && stat.change > 0;
          const hasNegativeChange = stat.change && stat.change < 0;

          return (
            <Card 
              key={index} 
              className="hover:shadow-lg transition-all cursor-pointer"
              onClick={stat.onClick}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div className="text-2xl md:text-3xl font-bold">{stat.value}</div>
                  {stat.change !== undefined && (
                    <div className={`flex items-center text-xs ${
                      hasPositiveChange ? 'text-green-600' : 
                      hasNegativeChange ? 'text-red-600' : 'text-muted-foreground'
                    }`}>
                      {hasPositiveChange && <ArrowUp className="w-3 h-3 mr-1" />}
                      {hasNegativeChange && <ArrowDown className="w-3 h-3 mr-1" />}
                      <span>{Math.abs(stat.change)}%</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions & Activity Feed */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base md:text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <Button 
                onClick={() => navigate("/admin/businesses")}
                variant="outline"
                className="w-full justify-start"
              >
                <Building2 className="w-4 h-4 mr-2" />
                Manage Businesses
              </Button>
              <Button 
                onClick={() => navigate("/admin/shops")}
                variant="outline"
                className="w-full justify-start"
              >
                <Store className="w-4 h-4 mr-2" />
                Approve Shops
              </Button>
              <Button 
                onClick={() => navigate("/admin/sliders")}
                variant="outline"
                className="w-full justify-start"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Featured Content
              </Button>
              <Button 
                onClick={() => navigate("/")}
                variant="outline"
                className="w-full justify-start"
              >
                <Activity className="w-4 h-4 mr-2" />
                View Live Site
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
