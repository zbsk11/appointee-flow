import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Coffee, Plus, Calendar, Clock, Trash2, Edit } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Breaks() {
  const navigate = useNavigate();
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

      toast.success("Time off period deleted");
      loadData();
    } catch (error) {
      console.error('Error deleting time off:', error);
      toast.error("Failed to delete time off period");
    }
  };

  const isUpcoming = (startsAt: string) => {
    return new Date(startsAt) > new Date();
  };

  const isActive = (startsAt: string, endsAt: string) => {
    const now = new Date();
    return new Date(startsAt) <= now && new Date(endsAt) >= now;
  };

  const getStatusBadge = (timeOffPeriod: any) => {
    if (isActive(timeOffPeriod.starts_at, timeOffPeriod.ends_at)) {
      return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Active</Badge>;
    } else if (isUpcoming(timeOffPeriod.starts_at)) {
      return <Badge>Upcoming</Badge>;
    } else {
      return <Badge variant="secondary">Past</Badge>;
    }
  };

  const getTypeLabel = (type: string) => {
    return type === 'break' ? 'Break' : 'Day Off';
  };

  const getRecurrenceLabel = (pattern: string, day: number) => {
    if (!pattern || pattern === 'none') return null;
    
    const dayLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    if (pattern === 'weekly') {
      return `Every ${dayLabels[day]}`;
    } else if (pattern === 'biweekly') {
      return `Every other ${dayLabels[day]}`;
    } else if (pattern === 'monthly') {
      return `Day ${day} of every month`;
    }
    return null;
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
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

  const upcomingTimeOff = timeOff.filter(t => isUpcoming(t.starts_at));
  const activeTimeOff = timeOff.filter(t => isActive(t.starts_at, t.ends_at));

  return (
    <div className="p-6 space-y-4 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-primary">Breaks & Days Off</h1>
          <p className="text-sm text-muted-foreground">Manage your time off and break periods</p>
        </div>
        <Button 
          className="bg-primary text-primary-foreground"
          onClick={() => navigate('/portal/breaks/add')}
          size="sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Time Off
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {activeTimeOff.length}
                </div>
                <div className="text-sm text-muted-foreground">Currently Off</div>
              </div>
              <Coffee className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {upcomingTimeOff.length}
                </div>
                <div className="text-sm text-muted-foreground">Upcoming</div>
              </div>
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Time Off Periods */}
      {timeOff.length > 0 ? (
        <div className="space-y-3">
          {timeOff.map((period) => (
            <Card key={period.id} className="bg-card border-card-border shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2 flex-wrap gap-2">
                      <h3 className="text-base font-semibold text-card-foreground">
                        {period.reason || 'Time Off'}
                      </h3>
                      {getStatusBadge(period)}
                      <Badge variant="outline" className="text-xs">
                        {getTypeLabel(period.type)}
                      </Badge>
                      {period.is_recurring && getRecurrenceLabel(period.recurrence_pattern, period.recurrence_day) && (
                        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                          🔁 {getRecurrenceLabel(period.recurrence_pattern, period.recurrence_day)}
                        </Badge>
                      )}
                    </div>
                    
                    {!period.is_recurring && period.starts_at && period.ends_at && (
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span className="text-xs">
                            {format(new Date(period.starts_at), "PPP")}
                            {period.type === 'day_off' && ` - ${format(new Date(period.ends_at), "PPP")}`}
                          </span>
                        </div>
                        {period.type === 'break' && (
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span className="text-xs">
                              {format(new Date(period.starts_at), "HH:mm")} - {format(new Date(period.ends_at), "HH:mm")}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/portal/breaks/add?id=${period.id}`)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    {isUpcoming(period.starts_at) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteTimeOff(period.id)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
              <Coffee className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-card-foreground mb-2">
              No time off scheduled
            </h3>
            <p className="text-muted-foreground mb-4">
              Schedule breaks, vacations, and personal days to manage your availability.
            </p>
            <Button onClick={() => navigate('/portal/breaks/add')}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Time Off
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <Card className="bg-muted/50 border-muted">
        <CardContent className="p-3">
          <div className="flex items-start space-x-2">
            <Clock className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-card-foreground mb-1">Managing time off:</h4>
              <ul className="text-xs text-muted-foreground space-y-0.5">
                <li>• Recurring breaks will automatically split your opening hours</li>
                <li>• Recurring weekly days off will remove that day from opening hours</li>
                <li>• Time off periods will block new bookings for those dates</li>
                <li>• You can only delete upcoming time off periods</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}