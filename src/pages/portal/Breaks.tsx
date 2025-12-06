import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Calendar, Clock, Trash2, Edit, AlertCircle } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { format, differenceInDays, isPast, isFuture, isWithinInterval } from "date-fns";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Breaks() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [business, setBusiness] = useState<any>(null);
  const [timeOff, setTimeOff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const { data: timeOffData } = await supabase
          .from('provider_time_off')
          .select('*')
          .eq('business_id', businessData.id)
          .order('starts_at', { ascending: false });

        setTimeOff(timeOffData || []);
      }
    } catch (error) {
      console.error('Error loading time off:', error);
      toast.error("Failed to load time off periods");
    } finally {
      setLoading(false);
    }
  };

  const deleteTimeOff = async (id: string) => {
    try {
      const { error } = await supabase
        .from('provider_time_off')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success("Deleted successfully");
      loadData();
    } catch (error) {
      console.error('Error deleting time off:', error);
      toast.error("Failed to delete");
    }
  };

  const isUpcoming = (startsAt: string) => {
    return isFuture(new Date(startsAt));
  };

  const isActive = (startsAt: string, endsAt: string) => {
    const now = new Date();
    return isWithinInterval(now, { start: new Date(startsAt), end: new Date(endsAt) });
  };

  const getDaysRemaining = (endsAt: string) => {
    const now = new Date();
    const end = new Date(endsAt);
    return differenceInDays(end, now) + 1;
  };

  const getStatusInfo = (timeOffPeriod: any) => {
    const active = isActive(timeOffPeriod.starts_at, timeOffPeriod.ends_at);
    const upcoming = isUpcoming(timeOffPeriod.starts_at);
    const past = isPast(new Date(timeOffPeriod.ends_at));

    if (active) {
      const daysLeft = getDaysRemaining(timeOffPeriod.ends_at);
      return {
        status: 'active',
        label: 'Active',
        daysLeft,
        canDelete: false
      };
    } else if (upcoming) {
      return {
        status: 'upcoming',
        label: 'Upcoming',
        daysLeft: null,
        canDelete: true
      };
    } else {
      return {
        status: 'past',
        label: 'Past',
        daysLeft: null,
        canDelete: false
      };
    }
  };

  if (loading) {
    return (
      <div className={isMobile ? "p-4 space-y-4" : "p-6 space-y-6"}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeTimeOff = timeOff.filter(t => isActive(t.starts_at, t.ends_at));
  const upcomingTimeOff = timeOff.filter(t => isUpcoming(t.starts_at) && !isActive(t.starts_at, t.ends_at));
  const pastTimeOff = timeOff.filter(t => isPast(new Date(t.ends_at)) && !isActive(t.starts_at, t.ends_at));

  // Group time off by status
  const groupedTimeOff = [
    { title: 'Active', items: activeTimeOff, emptyText: 'No active time off' },
    { title: 'Upcoming', items: upcomingTimeOff, emptyText: 'No upcoming time off' },
    { title: 'Past', items: pastTimeOff, emptyText: 'No past time off' },
  ];

  const renderTimeOffCard = (period: any) => {
    const statusInfo = getStatusInfo(period);
    const duration = differenceInDays(new Date(period.ends_at), new Date(period.starts_at));
    
    return (
      <Card key={period.id} className="border-border">
        <CardContent className={isMobile ? "p-3" : "p-4"}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <h3 className="text-sm font-medium text-foreground truncate">
                  {period.reason || (period.type === 'break' ? 'Break' : 'Holiday')}
                </h3>
                <Badge 
                  variant={statusInfo.status === 'active' ? 'default' : statusInfo.status === 'upcoming' ? 'secondary' : 'outline'}
                  className="text-[10px] h-5"
                >
                  {statusInfo.label}
                </Badge>
              </div>

              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {duration > 0 ? (
                    <span>
                      {format(new Date(period.starts_at), "MMM d")} - {format(new Date(period.ends_at), "MMM d")}
                    </span>
                  ) : (
                    <span>{format(new Date(period.starts_at), "MMM d, yyyy")}</span>
                  )}
                </div>
                
                {period.type === 'break' && (
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>
                      {format(new Date(period.starts_at), "HH:mm")} - {format(new Date(period.ends_at), "HH:mm")}
                    </span>
                  </div>
                )}

                {duration > 0 && (
                  <span className="text-muted-foreground">
                    {duration + 1} days
                  </span>
                )}
              </div>

              {statusInfo.status === 'active' && statusInfo.daysLeft !== null && (
                <div className="flex items-center gap-1.5 mt-2 text-xs text-primary">
                  <AlertCircle className="w-3 h-3" />
                  <span>
                    {statusInfo.daysLeft === 1 ? 'Back tomorrow' : `${statusInfo.daysLeft} days remaining`}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate(`/portal/breaks/add?id=${period.id}`)}
                className="h-8 w-8"
              >
                <Edit className="w-3.5 h-3.5" />
              </Button>
              {statusInfo.canDelete && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Time Off</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{period.reason || 'this time off'}"? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteTimeOff(period.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={isMobile ? "w-full pb-8" : "p-6 w-full"}>
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Header */}
        <div className={`flex items-center justify-between gap-2 ${isMobile ? 'px-4 pt-4' : ''}`}>
          <div className="min-w-0">
            <h1 className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>Holidays & Days Off</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Manage your scheduled time off</p>
          </div>
          <Button 
            onClick={() => navigate('/portal/breaks/add')}
            size={isMobile ? "sm" : "default"}
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add
          </Button>
        </div>

        {/* Content */}
        <div className={`space-y-6 ${isMobile ? 'px-4' : ''}`}>
          {timeOff.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <div className="w-12 h-12 mx-auto mb-3 bg-muted rounded-full flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-muted-foreground" />
                </div>
                <h3 className="text-base font-medium mb-1">No time off scheduled</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Schedule holidays and breaks to manage your availability
                </p>
                <Button onClick={() => navigate('/portal/breaks/add')} size="sm">
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add Time Off
                </Button>
              </CardContent>
            </Card>
          ) : (
            groupedTimeOff.map((group) => (
              group.items.length > 0 && (
                <div key={group.title} className="space-y-2">
                  <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {group.title} ({group.items.length})
                  </h2>
                  <div className="space-y-2">
                    {group.items.map(renderTimeOffCard)}
                  </div>
                </div>
              )
            ))
          )}
        </div>
      </div>
    </div>
  );
}
