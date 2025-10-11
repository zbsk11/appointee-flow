import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Calendar as CalendarIcon, Clock, Coffee, Trash2 } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? "00" : "30";
  const time = `${hour.toString().padStart(2, '0')}:${minute}`;
  return { value: time, label: time };
});

interface HolidayForm {
  type: 'break' | 'holiday';
  reason: string;
}

export default function AddBreak() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();
  const breakId = searchParams.get('id');
  
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedType, setSelectedType] = useState<'break' | 'holiday'>('holiday');
  const [date, setDate] = useState<Date>();
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [startTime, setStartTime] = useState<string>("09:00");
  const [endTime, setEndTime] = useState<string>("17:00");
  const [allTimeOff, setAllTimeOff] = useState<any[]>([]);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<HolidayForm>();

  useEffect(() => {
    loadData();
  }, [breakId]);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        // Load all time off periods for the sidebar
        const { data: timeOffData } = await supabase
          .from('provider_time_off')
          .select('*')
          .eq('business_id', businessData.id)
          .order('starts_at', { ascending: false });
        
        setAllTimeOff(timeOffData || []);

        if (breakId) {
          const { data: breakData } = await supabase
            .from('provider_time_off')
            .select('*')
            .eq('id', breakId)
            .eq('business_id', businessData.id)
            .single();
          
          if (breakData) {
            // Map database types to form types
            const dataType = breakData.type === 'day_off' ? 'holiday' : 'break';
            setSelectedType(dataType);
            setValue('reason', breakData.reason || '');
            
            if (breakData.starts_at) {
              const startDateTime = new Date(breakData.starts_at);
              const endDateTime = new Date(breakData.ends_at);
              
              if (breakData.type === 'break') {
                setDate(startDateTime);
                setStartTime(format(startDateTime, 'HH:mm'));
                setEndTime(format(endDateTime, 'HH:mm'));
              } else {
                setStartDate(startDateTime);
                setEndDate(endDateTime);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: HolidayForm) => {
    try {
      setSaving(true);

      let starts_at: string | null = null;
      let ends_at: string | null = null;

      if (selectedType === 'break') {
        if (!date) {
          toast.error("Please select a date for the break");
          return;
        }
        starts_at = new Date(`${format(date, 'yyyy-MM-dd')}T${startTime}`).toISOString();
        ends_at = new Date(`${format(date, 'yyyy-MM-dd')}T${endTime}`).toISOString();
      } else {
        // Holiday
        if (!startDate) {
          toast.error("Please select a start date");
          return;
        }
        starts_at = new Date(`${format(startDate, 'yyyy-MM-dd')}T00:00:00`).toISOString();
        ends_at = endDate 
          ? new Date(`${format(endDate, 'yyyy-MM-dd')}T23:59:59`).toISOString()
          : new Date(`${format(startDate, 'yyyy-MM-dd')}T23:59:59`).toISOString();
      }

      const timeOffData = {
        business_id: business.id,
        type: selectedType === 'break' ? 'break' : 'day_off',
        reason: data.reason,
        starts_at,
        ends_at,
        is_recurring: false,
        recurrence_pattern: 'none',
        recurrence_day: null
      };

      if (breakId) {
        const { error } = await supabase
          .from('provider_time_off')
          .update(timeOffData)
          .eq('id', breakId);
        
        if (error) throw error;
        toast.success(`${selectedType === 'break' ? 'Break' : 'Holiday'} updated successfully`);
      } else {
        const { error } = await supabase
          .from('provider_time_off')
          .insert([timeOffData]);
        
        if (error) throw error;
        toast.success(`${selectedType === 'break' ? 'Break' : 'Holiday'} added successfully`);
      }

      navigate('/portal/breaks');
    } catch (error) {
      console.error('Error saving time off:', error);
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={isMobile ? "p-4 space-y-4" : "p-6 space-y-6"}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-96 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  const singleDayTimeOff = allTimeOff.filter(t => {
    if (!t.starts_at || !t.ends_at) return false;
    const days = differenceInDays(new Date(t.ends_at), new Date(t.starts_at));
    return days <= 1;
  });

  const multiDayTimeOff = allTimeOff.filter(t => {
    if (!t.starts_at || !t.ends_at) return false;
    const days = differenceInDays(new Date(t.ends_at), new Date(t.starts_at));
    return days > 1;
  });

  return (
    <div className={isMobile ? "space-y-3" : "p-6 space-y-4"}>
      {/* Back Button */}
      <div className={isMobile ? "px-4 pt-4" : ""}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/portal/breaks")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Holidays
        </Button>
      </div>

      {/* Title */}
      <div className={isMobile ? "px-4" : ""}>
        <h1 className={isMobile ? "text-2xl font-bold" : "text-3xl font-bold"}>
          {breakId ? "Edit Time Off" : "Add Holiday or Break"}
        </h1>
        {!isMobile && (
          <p className="text-muted-foreground mt-1">
            {breakId ? "Update time off details" : "Schedule a one-off break or holiday period"}
          </p>
        )}
      </div>

      {/* Layout */}
      <div className={isMobile ? "space-y-3" : "grid lg:grid-cols-3 gap-6"}>
        {/* Form */}
        <div className={isMobile ? "" : "lg:col-span-2"}>
          <Card className={isMobile ? "border-0 shadow-none" : "bg-card border-card-border shadow-sm"}>
            <CardContent className={isMobile ? "p-4" : "p-6"}>
              <form onSubmit={handleSubmit(onSubmit)} className={isMobile ? "space-y-4" : "space-y-6"}>
                {/* Type Selection */}
                <div className="space-y-2">
                  <Label>Type</Label>
                  <RadioGroup 
                    value={selectedType} 
                    onValueChange={(value) => setSelectedType(value as 'break' | 'holiday')}
                    className="grid grid-cols-2 gap-4"
                  >
                    <div>
                      <RadioGroupItem
                        value="holiday"
                        id="holiday"
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor="holiday"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                      >
                        <CalendarIcon className="mb-2 h-6 w-6" />
                        <span className="text-sm font-medium">Holiday / Day Off</span>
                        <span className="text-xs text-muted-foreground text-center mt-1">Full day(s) off</span>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem
                        value="break"
                        id="break"
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor="break"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                      >
                        <Coffee className="mb-2 h-6 w-6" />
                        <span className="text-sm font-medium">One-off Break</span>
                        <span className="text-xs text-muted-foreground text-center mt-1">Specific time slot</span>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Info about recurring breaks */}
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground">
                      💡 <strong>Need recurring breaks?</strong> Set up regular breaks (like lunch) in{" "}
                      <button 
                        type="button"
                        onClick={() => navigate('/portal/timings')}
                        className="text-primary hover:underline font-medium"
                      >
                        Opening Hours
                      </button>
                      {" "}by adding multiple time slots.
                    </p>
                  </CardContent>
                </Card>

                {/* Reason/Description */}
                <div className="space-y-2">
                  <Label htmlFor="reason">
                    Reason / Description
                  </Label>
                  <Textarea
                    id="reason"
                    {...register("reason")}
                    placeholder={selectedType === 'break' ? "e.g., Doctor's appointment" : "e.g., Christmas Holiday, Vacation"}
                    rows={2}
                  />
                </div>

                {/* Date/Time Selection based on type */}
                {selectedType === 'break' ? (
                  <>
                    {/* Single Date for Break */}
                    <div className="space-y-2">
                      <Label>Date *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !date && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, "PPP") : <span>Pick a date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            initialFocus
                            className={cn("p-3 pointer-events-auto")}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    {/* Time Selection */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Start Time *</Label>
                        <Select value={startTime} onValueChange={setStartTime}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TIME_OPTIONS.map((time) => (
                              <SelectItem key={time.value} value={time.value}>
                                {time.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>End Time *</Label>
                        <Select value={endTime} onValueChange={setEndTime}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TIME_OPTIONS.map((time) => (
                              <SelectItem key={time.value} value={time.value}>
                                {time.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Date Range for Holiday */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Start Date *</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !startDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {startDate ? format(startDate, "PPP") : <span>Start date</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={startDate}
                              onSelect={setStartDate}
                              initialFocus
                              className={cn("p-3 pointer-events-auto")}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="space-y-2">
                        <Label>End Date (Optional)</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !endDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {endDate ? format(endDate, "PPP") : <span>End date</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={endDate}
                              onSelect={setEndDate}
                              disabled={(date) => startDate ? date < startDate : false}
                              initialFocus
                              className={cn("p-3 pointer-events-auto")}
                            />
                          </PopoverContent>
                        </Popover>
                        <p className="text-xs text-muted-foreground">
                          Leave empty for single day
                        </p>
                      </div>
                    </div>

                    {/* Duration Display */}
                    {startDate && endDate && (
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-sm text-muted-foreground">
                          Duration: <strong>{differenceInDays(endDate, startDate) + 1} day(s)</strong>
                        </p>
                      </div>
                    )}
                  </>
                )}

                {/* Action Buttons */}
                <div className={`flex ${isMobile ? 'flex-col gap-2' : 'justify-end space-x-3'} pt-4`}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/portal/breaks")}
                    className={isMobile ? "w-full" : ""}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving} className={isMobile ? "w-full" : ""}>
                    {saving ? "Saving..." : breakId ? "Update" : "Add Time Off"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Existing Time Off */}
        {!isMobile && (
          <div className="lg:col-span-1">
            <Card className="bg-card border-card-border shadow-sm sticky top-6">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Coffee className="w-5 h-5" />
                  Existing Time Off
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs defaultValue="single">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="single" className="text-xs">Single Day</TabsTrigger>
                    <TabsTrigger value="multiple" className="text-xs">Multiple Days</TabsTrigger>
                  </TabsList>

                  <TabsContent value="single" className="space-y-3 mt-4">
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                      {singleDayTimeOff.map((timeOff) => (
                        <div key={timeOff.id} className="p-3 border rounded-lg space-y-1 hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between">
                            <h4 className="font-medium text-sm">{timeOff.reason || 'Time Off'}</h4>
                            <Badge variant={timeOff.type === 'break' ? 'default' : 'outline'} className="text-xs">
                              {timeOff.type === 'break' ? 'Break' : 'Day Off'}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(timeOff.starts_at), "PPP")}
                          </p>
                          {timeOff.type === 'break' && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {format(new Date(timeOff.starts_at), "HH:mm")} - {format(new Date(timeOff.ends_at), "HH:mm")}
                            </p>
                          )}
                        </div>
                      ))}
                      {singleDayTimeOff.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-8">No single-day time off</p>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="multiple" className="space-y-3 mt-4">
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                      {multiDayTimeOff.map((timeOff) => (
                        <div key={timeOff.id} className="p-3 border rounded-lg space-y-2 hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between">
                            <h4 className="font-medium text-sm">{timeOff.reason || 'Holiday'}</h4>
                            <Badge variant="outline" className="text-xs">
                              {differenceInDays(new Date(timeOff.ends_at), new Date(timeOff.starts_at))} days
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(timeOff.starts_at), "MMM d")} - {format(new Date(timeOff.ends_at), "MMM d, yyyy")}
                          </p>
                        </div>
                      ))}
                      {multiDayTimeOff.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-8">No multi-day holidays</p>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}