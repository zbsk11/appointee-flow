import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Coffee, Plus, Calendar, Clock, Trash2, Edit, AlertCircle } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    return differenceInDays(end, now) + 1; // +1 to include today
  };

  const getStatusInfo = (timeOffPeriod: any) => {
    const active = isActive(timeOffPeriod.starts_at, timeOffPeriod.ends_at);
    const upcoming = isUpcoming(timeOffPeriod.starts_at);
    const past = isPast(new Date(timeOffPeriod.ends_at));

    if (active) {
      const daysLeft = getDaysRemaining(timeOffPeriod.ends_at);
      return {
        status: 'active',
        badge: <Badge className="bg-orange-500 text-white hover:bg-orange-600">Active</Badge>,
        daysLeft,
        canDelete: false
      };
    } else if (upcoming) {
      return {
        status: 'upcoming',
        badge: <Badge className="bg-blue-500 text-white hover:bg-blue-600">Upcoming</Badge>,
        daysLeft: null,
        canDelete: true
      };
    } else {
      return {
        status: 'past',
        badge: <Badge variant="secondary">Past</Badge>,
        daysLeft: null,
        canDelete: false
      };
    }
  };

  const getTypeLabel = (type: string) => {
    return type === 'break' ? 'Break' : 'Holiday';
  };

  if (loading) {
    return (
      <div className={isMobile ? "p-4 space-y-4" : "p-6 space-y-6"}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeTimeOff = timeOff.filter(t => isActive(t.starts_at, t.ends_at));
  const upcomingTimeOff = timeOff.filter(t => isUpcoming(t.starts_at) && !isActive(t.starts_at, t.ends_at));
  const pastTimeOff = timeOff.filter(t => isPast(new Date(t.ends_at)) && !isActive(t.starts_at, t.ends_at));

  const renderTimeOffCard = (period: any) => {
    const statusInfo = getStatusInfo(period);
    const duration = differenceInDays(new Date(period.ends_at), new Date(period.starts_at));
    
    return (
      <Card key={period.id} className="bg-card border-border hover:shadow-md transition-shadow">
        <CardContent className={isMobile ? "p-3" : "p-4"}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <h3 className="text-base font-semibold text-foreground truncate">
                  {period.reason || (period.type === 'break' ? 'Break' : 'Holiday')}
                </h3>
                {statusInfo.badge}
                <Badge variant="outline" className="text-xs">
                  {getTypeLabel(period.type)}
                </Badge>
                {duration > 0 && (
                  <Badge variant="outline" className="text-xs">
                    {duration + 1} day{duration !== 0 ? 's' : ''}
                  </Badge>
                )}
              </div>

              {/* Date Info */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                  {duration > 0 ? (
                    <span>
                      {format(new Date(period.starts_at), "MMM d")} - {format(new Date(period.ends_at), "MMM d, yyyy")}
                    </span>
                  ) : (
                    <span>{format(new Date(period.starts_at), "PPP")}</span>
                  )}
                </div>
                
                {period.type === 'break' && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>
                      {format(new Date(period.starts_at), "HH:mm")} - {format(new Date(period.ends_at), "HH:mm")}
                    </span>
                  </div>
                )}

                {/* Days Remaining for Active */}
                {statusInfo.status === 'active' && statusInfo.daysLeft !== null && (
                  <div className="flex items-center gap-2 mt-2 p-2 bg-orange-50 dark:bg-orange-950/20 rounded-md border border-orange-200 dark:border-orange-900">
                    <AlertCircle className="w-4 h-4 text-orange-600 dark:text-orange-400 flex-shrink-0" />
                    <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                      {statusInfo.daysLeft === 1 ? 'Back tomorrow' : `${statusInfo.daysLeft} days remaining`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/portal/breaks/add?id=${period.id}`)}
                className="h-8 w-8 p-0"
              >
                <Edit className="w-4 h-4" />
              </Button>
              {statusInfo.canDelete && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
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
    <div className={isMobile ? "w-full" : "p-6 w-full"}>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className={`flex items-center justify-between gap-2 ${isMobile ? 'px-4 pt-4' : ''}`}>
          <div className="min-w-0">
            <h1 className={isMobile ? "text-2xl font-bold" : "text-3xl font-bold"}>Holidays & Days Off</h1>
            {!isMobile && <p className="text-muted-foreground mt-1">Manage holidays, vacations, and one-off breaks</p>}
          </div>
          <Button 
            onClick={() => navigate('/portal/breaks/add')}
            size={isMobile ? "sm" : "default"}
          >
            <Plus className="w-4 h-4 mr-2" />
            {isMobile ? "Add" : "Add Holiday"}
          </Button>
        </div>

        {/* Quick Stats */}
        <div className={`grid ${isMobile ? 'grid-cols-3 gap-2 px-4' : 'grid-cols-1 md:grid-cols-3 gap-4'}`}>
          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20 border-orange-200 dark:border-orange-900">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-orange-700 dark:text-orange-300" : "text-3xl font-bold text-orange-700 dark:text-orange-300"}>
                    {activeTimeOff.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-orange-600 dark:text-orange-400" : "text-sm font-medium text-orange-600 dark:text-orange-400"}>
                    {isMobile ? "Active" : "Currently Off"}
                  </div>
                </div>
                {!isMobile && (
                  <div className="w-12 h-12 rounded-full bg-orange-200 dark:bg-orange-800 flex items-center justify-center">
                    <Coffee className="w-6 h-6 text-orange-700 dark:text-orange-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-900">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-blue-700 dark:text-blue-300" : "text-3xl font-bold text-blue-700 dark:text-blue-300"}>
                    {upcomingTimeOff.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-blue-600 dark:text-blue-400" : "text-sm font-medium text-blue-600 dark:text-blue-400"}>Upcoming</div>
                </div>
                {!isMobile && (
                  <div className="w-12 h-12 rounded-full bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-blue-700 dark:text-blue-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900/20 dark:to-slate-800/20 border-slate-200 dark:border-slate-800">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-slate-700 dark:text-slate-300" : "text-3xl font-bold text-slate-700 dark:text-slate-300"}>
                    {pastTimeOff.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-slate-600 dark:text-slate-400" : "text-sm font-medium text-slate-600 dark:text-slate-400"}>Past</div>
                </div>
                {!isMobile && (
                  <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-slate-700 dark:text-slate-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for Filtering */}
        <Tabs defaultValue="all" className={`w-full ${isMobile ? 'px-4' : ''}`}>
          <TabsList className={`grid w-full grid-cols-4 ${isMobile ? 'overflow-x-auto' : 'max-w-2xl'}`}>
            <TabsTrigger value="all" className={isMobile ? "text-xs shrink-0" : ""}>
              All ({timeOff.length})
            </TabsTrigger>
            <TabsTrigger value="active" className={isMobile ? "text-xs shrink-0" : ""}>
              {isMobile ? `Act (${activeTimeOff.length})` : `Active (${activeTimeOff.length})`}
            </TabsTrigger>
            <TabsTrigger value="upcoming" className={isMobile ? "text-xs shrink-0" : ""}>
              {isMobile ? `Up (${upcomingTimeOff.length})` : `Upcoming (${upcomingTimeOff.length})`}
            </TabsTrigger>
            <TabsTrigger value="past" className={isMobile ? "text-xs shrink-0" : ""}>
              Past ({pastTimeOff.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className={isMobile ? "mt-4" : "mt-6"}>
            {timeOff.length > 0 ? (
              <div className="grid gap-4">
                {timeOff.map(renderTimeOffCard)}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                    <Coffee className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">
                    No time off scheduled
                  </h3>
                  <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                    Schedule holidays, vacations, and personal days to manage your availability.
                  </p>
                  <Button onClick={() => navigate('/portal/breaks/add')}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Holiday
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="active" className={isMobile ? "mt-4" : "mt-6"}>
            {activeTimeOff.length > 0 ? (
              <div className="grid gap-4">
                {activeTimeOff.map(renderTimeOffCard)}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">No active time off periods</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className={isMobile ? "mt-4" : "mt-6"}>
            {upcomingTimeOff.length > 0 ? (
              <div className="grid gap-4">
                {upcomingTimeOff.map(renderTimeOffCard)}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">No upcoming time off periods</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="past" className={isMobile ? "mt-4" : "mt-6"}>
            {pastTimeOff.length > 0 ? (
              <div className="grid gap-4">
                {pastTimeOff.map(renderTimeOffCard)}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">No past time off periods</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Info Card */}
        {!isMobile && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Clock className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-1">💡 Need recurring breaks?</h4>
                  <p className="text-sm text-muted-foreground">
                    For regular breaks (like lunch breaks) or recurring days off, set them up in the{" "}
                    <button 
                      onClick={() => navigate('/portal/timings')}
                      className="text-primary hover:underline font-medium"
                    >
                      Opening Hours
                    </button>
                    {" "}page by adding multiple time slots per day.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}