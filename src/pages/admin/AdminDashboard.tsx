import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Building2,
  Store,
  Calendar,
  Mail
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminStats } from "@/lib/admin-queries";
import { supabase } from "@/integrations/supabase/client";
import { ActivityFeed } from "@/components/admin/ActivityFeed";
import { useIsMobile } from "@/hooks/use-mobile";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();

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
      title: "Businesses",
      value: stats?.totalBusinesses || 0,
      icon: Building2,
      color: "bg-blue-500/10 text-blue-600",
      onClick: () => navigate("/admin/businesses")
    },
    {
      title: "Shops",
      value: stats?.totalShops || 0,
      icon: Store,
      color: "bg-purple-500/10 text-purple-600",
      onClick: () => navigate("/admin/shops")
    },
    {
      title: "Bookings",
      value: stats?.totalAppointments || 0,
      icon: Calendar,
      color: "bg-green-500/10 text-green-600"
    },
    {
      title: "Enquiries",
      value: stats?.newEnquiries || 0,
      icon: Mail,
      color: "bg-orange-500/10 text-orange-600",
      onClick: () => navigate("/admin/support")
    }
  ];

  if (loading) {
    return (
      <div className="p-4 space-y-4">
        <div className="animate-pulse space-y-4">
          <div className="grid gap-3 grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-muted rounded-xl"></div>
            ))}
          </div>
          <div className="h-64 bg-muted rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Stats Grid - 2x2 on mobile */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <Card 
              key={index} 
              className="hover:shadow-md transition-all cursor-pointer active:scale-[0.98]"
              onClick={stat.onClick}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Activity Feed - Full width on mobile */}
      <ActivityFeed />
    </div>
  );
}
