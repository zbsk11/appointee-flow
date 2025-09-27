import { useState, useEffect } from "react";
import { Coffee, Plus, Calendar, Clock, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface TimeOffForm {
  reason: string;
  starts_at: Date;
  ends_at: Date;
}

export default function Breaks() {
  const [business, setBusiness] = useState<any>(null);
  const [timeOff, setTimeOff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<TimeOffForm>();
  
  const startDate = watch("starts_at");
  const endDate = watch("ends_at");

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

  const onSubmit = async (data: TimeOffForm) => {
    try {
      if (!data.starts_at || !data.ends_at) {
        toast.error("Please select both start and end dates");
        return;
      }

      if (data.ends_at <= data.starts_at) {
        toast.error("End date must be after start date");
        return;
      }

      const { error } = await supabase
        .from('provider_time_off')
        .insert([{
          business_id: business.id,
          reason: data.reason,
          starts_at: data.starts_at.toISOString(),
          ends_at: data.ends_at.toISOString()
        }]);

      if (error) throw error;

      toast.success("Time off period added successfully");
      setDialogOpen(false);
      reset();
      loadData();
    } catch (error) {
      console.error('Error creating time off:', error);
      toast.error("Failed to add time off period");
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
      return <Badge variant="destructive">Active</Badge>;
    } else if (isUpcoming(timeOffPeriod.starts_at)) {
      return <Badge variant="default">Upcoming</Badge>;
    } else {
      return <Badge variant="secondary">Past</Badge>;
    }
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-brand-primary">Breaks & Days Off</h1>
          <p className="text-muted-foreground">Manage your time off and break periods</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-primary text-primary-foreground"
              onClick={() => reset()}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Time Off
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Time Off Period</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="reason">Reason</Label>
                <Input
                  id="reason"
                  {...register("reason", { required: "Reason is required" })}
                  placeholder="e.g., Vacation, Personal day"
                />
                {errors.reason && (
                  <p className="text-sm text-destructive mt-1">{errors.reason.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left">
                        <Calendar className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <CalendarComponent
                        mode="single"
                        selected={startDate}
                        onSelect={(date) => setValue("starts_at", date || new Date())}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label>End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left">
                        <Calendar className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <CalendarComponent
                        mode="single"
                        selected={endDate}
                        onSelect={(date) => setValue("ends_at", date || new Date())}
                        initialFocus
                        disabled={(date) => startDate ? date < startDate : false}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Add Time Off
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-4">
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
        <div className="space-y-4">
          {timeOff.map((period) => (
            <Card key={period.id} className="bg-card border-card-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-card-foreground">
                        {period.reason}
                      </h3>
                      {getStatusBadge(period)}
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {format(new Date(period.starts_at), "PPP")} - {format(new Date(period.ends_at), "PPP")}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          {Math.ceil((new Date(period.ends_at).getTime() - new Date(period.starts_at).getTime()) / (1000 * 60 * 60 * 24))} days
                        </span>
                      </div>
                    </div>
                  </div>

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
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Time Off
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <Card className="bg-muted/50 border-muted">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <h4 className="font-medium text-card-foreground mb-1">Managing time off:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Time off periods will block new bookings for those dates</li>
                <li>• Existing appointments during time off periods will not be affected</li>
                <li>• You can only delete upcoming time off periods</li>
                <li>• Consider notifying customers of extended absences in advance</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}