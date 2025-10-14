import { useEffect, useState } from "react";
import { getActivityLog } from "@/lib/admin-queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  Star, 
  Settings, 
  Image, 
  Clock,
  UserPlus,
  Trash2
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Activity {
  id: string;
  activity_type: string;
  entity_type: string;
  action: string;
  description: string;
  success: boolean;
  error_message: string | null;
  created_at: string;
  businesses?: { id: string; name: string } | null;
  shops?: { id: string; name: string } | null;
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'booking': return Calendar;
    case 'review': return Star;
    case 'service': return Settings;
    case 'addon': return Settings;
    case 'opening_hours': return Clock;
    case 'image': return Image;
    case 'member': return UserPlus;
    case 'delete': return Trash2;
    default: return CheckCircle2;
  }
};

export function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const loadActivities = async () => {
    try {
      const data = await getActivityLog(100);
      setActivities(data);
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();

    const channel = supabase
      .channel('activity-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activity_log' }, () => {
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
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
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
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px] pr-4">
          <div className="space-y-3">
            {activities.map((activity) => {
              const Icon = getActivityIcon(activity.activity_type);
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className={`p-2 rounded-full ${activity.success ? 'bg-primary/10' : 'bg-destructive/10'}`}>
                    {activity.success ? (
                      <Icon className="h-4 w-4 text-primary" />
                    ) : (
                      <XCircle className="h-4 w-4 text-destructive" />
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium leading-none">
                        {activity.description}
                      </p>
                      <Badge variant={activity.success ? "default" : "destructive"} className="shrink-0">
                        {activity.success ? "Success" : "Failed"}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="capitalize">{activity.entity_type}</span>
                      <span>•</span>
                      <span className="capitalize">{activity.action}</span>
                      {(activity.businesses || activity.shops) && (
                        <>
                          <span>•</span>
                          <span>{activity.businesses?.name || activity.shops?.name}</span>
                        </>
                      )}
                      <span>•</span>
                      <span>{formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}</span>
                    </div>
                    
                    {activity.error_message && (
                      <p className="text-xs text-destructive mt-1">
                        Error: {activity.error_message}
                      </p>
                    )}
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
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
