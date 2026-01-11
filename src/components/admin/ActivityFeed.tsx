import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { 
  Calendar, 
  Star, 
  Image, 
  UserPlus, 
  Store, 
  Settings,
  CheckCircle2,
  Building2,
  ArrowRight
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { getRecentActivities, UnifiedActivity } from "@/lib/activity-utils";

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'booking': return Calendar;
    case 'review': return Star;
    case 'image': return Image;
    case 'enrollment': return UserPlus;
    case 'onboarding': return CheckCircle2;
    case 'shop': return Store;
    case 'service': return Settings;
    default: return Building2;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case 'booking': return 'bg-blue-500/10 text-blue-600';
    case 'review': return 'bg-yellow-500/10 text-yellow-600';
    case 'image': return 'bg-purple-500/10 text-purple-600';
    case 'enrollment': return 'bg-green-500/10 text-green-600';
    case 'onboarding': return 'bg-emerald-500/10 text-emerald-600';
    case 'shop': return 'bg-orange-500/10 text-orange-600';
    case 'service': return 'bg-pink-500/10 text-pink-600';
    default: return 'bg-gray-500/10 text-gray-600';
  }
};

export function ActivityFeed() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState<UnifiedActivity[]>([]);
  const [loading, setLoading] = useState(true);

  const loadActivities = async () => {
    try {
      // Load more activities to show meaningful content
      const data = await getRecentActivities(10);
      setActivities(data);
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();

    // Set up real-time listeners for key tables
    const channel = supabase
      .channel('activity-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, () => {
        loadActivities();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => {
        loadActivities();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'business_images' }, () => {
        loadActivities();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'businesses' }, () => {
        loadActivities();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shops' }, () => {
        loadActivities();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base md:text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base md:text-lg">Recent Activity</CardTitle>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => navigate("/admin/activity")}
          className="text-primary"
        >
          View All
          <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {activities.map((activity) => {
            const Icon = getActivityIcon(activity.type);
            const colorClass = getActivityColor(activity.type);
            
            return (
              <div
                key={activity.id}
                className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className={`p-2 rounded-full ${colorClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-tight line-clamp-2">
                      {activity.description}
                    </p>
                    <Badge variant="secondary" className="shrink-0 capitalize text-xs">
                      {activity.type}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    <span className="capitalize">{activity.action}</span>
                    {(activity.businessName || activity.shopName) && (
                      <>
                        <span>•</span>
                        <span className="truncate max-w-[120px]">
                          {activity.businessName || activity.shopName}
                        </span>
                      </>
                    )}
                    <span>•</span>
                    <span className="whitespace-nowrap">
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          
          {activities.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No activity yet
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
