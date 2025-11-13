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
    <div className={isMobile ? "space-y-3" : "p-6 md:p-8 space-y-6 max-w-7xl mx-auto"}>
      {/* Header */}
      <div className={isMobile ? "px-4 pt-4 space-y-3" : "flex items-center gap-4"}>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/portal/breaks")}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className={isMobile ? "text-2xl font-bold" : "text-3xl font-bold text-foreground"}>
            {breakId ? "Edit Time Off" : "Add Holiday or Break"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {breakId ? "Update your time off details" : "Schedule a break or holiday period"}
          </p>
        </div>
      </div>

      {/* Layout */}
      <div className={isMobile ? "space-y-4 px-4" : "grid lg:grid-cols-3 gap-6"}>
        {/* Form */}
        <div className={isMobile ? "" : "lg:col-span-2 space-y-6"}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Type Selection Card */}
            <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow bg-gradient-to-br from-purple-50/50 to-pink-50/50">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <CalendarIcon className="w-5 h-5 text-purple-700" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Time Off Type</CardTitle>
                    <p className="text-sm text-muted-foreground">Choose what you're scheduling</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <RadioGroup 
                  value={selectedType} 
                  onValueChange={(value) => setSelectedType(value as 'break' | 'holiday')}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div className={`flex items-start space-x-3 border-2 rounded-xl p-5 transition-all ${
                    selectedType === 'holiday' 
                      ? 'border-purple-500 bg-purple-50' 
                      : 'border-border hover:border-purple-200'
                  }`}>
                    <RadioGroupItem value="holiday" id="holiday" className="mt-1" />
                    <label htmlFor="holiday" className="cursor-pointer flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CalendarIcon className="w-5 h-5 text-purple-600" />
                        <span className="font-semibold text-sm">Holiday / Day Off</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Full day(s) away from work. Perfect for vacations, holidays, or personal days.
                      </p>
                    </label>
                  </div>
                  <div className={`flex items-start space-x-3 border-2 rounded-xl p-5 transition-all ${
                    selectedType === 'break' 
                      ? 'border-amber-500 bg-amber-50' 
                      : 'border-border hover:border-amber-200'
                  }`}>
                    <RadioGroupItem value="break" id="break" className="mt-1" />
                    <label htmlFor="break" className="cursor-pointer flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Coffee className="w-5 h-5 text-amber-600" />
                        <span className="font-semibold text-sm">One-off Break</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Specific time slot on a single day. For appointments or short absences.
                      </p>
                    </label>
                  </div>
                </RadioGroup>

                {/* Info about recurring breaks */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-xs text-blue-900">
                    💡 <strong>Need recurring breaks?</strong> Set up regular breaks (like lunch) in{" "}
                    <button 
                      type="button"
                      onClick={() => navigate('/portal/timings')}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      Opening Hours
                    </button>
                    {" "}by adding multiple time slots per day.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Details Card */}
            <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-blue-700" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Details</CardTitle>
                    <p className="text-sm text-muted-foreground">Add description and schedule</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Reason/Description */}
                <div>
                  <Label htmlFor="reason" className="text-sm font-semibold mb-2 block">
                    Reason / Description
                  </Label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Optional: Add a note for your records
                  </p>
                  <Textarea
                    id="reason"
                    {...register("reason")}
                    placeholder={selectedType === 'break' ? "e.g., Doctor's appointment, Client meeting" : "e.g., Summer vacation, Christmas holiday"}
                    rows={3}
                    className="resize-none"
                  />
                </div>

                {/* Date/Time Selection based on type */}
                {selectedType === 'break' ? (
                  <div className="space-y-5">
                    {/* Single Date for Break */}
                    <div>
                      <Label className="text-sm font-semibold mb-2 block">Date *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal h-11",
                              !date && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, "PPP") : <span>Select date</span>}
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-semibold mb-2 block">Start Time *</Label>
                        <Select value={startTime} onValueChange={setStartTime}>
                          <SelectTrigger className="h-11">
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
                      <div>
                        <Label className="text-sm font-semibold mb-2 block">End Time *</Label>
                        <Select value={endTime} onValueChange={setEndTime}>
                          <SelectTrigger className="h-11">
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

                    {/* Duration preview for breaks */}
                    {date && startTime && endTime && (
                      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-amber-700" />
                          <span className="text-amber-900">
                            <strong>{format(date, "EEEE, MMMM d")}</strong> from <strong>{startTime}</strong> to <strong>{endTime}</strong>
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Date Range for Holiday */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-semibold mb-2 block">Start Date *</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-11",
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
                      <div>
                        <Label className="text-sm font-semibold mb-2 block">End Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-11",
                                !endDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {endDate ? format(endDate, "PPP") : <span>Optional</span>}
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
                        <p className="text-xs text-muted-foreground mt-1.5">
                          Leave empty for a single day
                        </p>
                      </div>
                    </div>

                    {/* Duration Display */}
                    {startDate && (
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-sm text-purple-900">
                          <CalendarIcon className="w-4 h-4 text-purple-700" />
                          <span>
                            <strong>{endDate ? differenceInDays(endDate, startDate) + 1 : 1} day(s)</strong> away from{" "}
                            <strong>{format(startDate, "MMM d")}</strong>
                            {endDate && <> to <strong>{format(endDate, "MMM d, yyyy")}</strong></>}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/portal/breaks")}
                size="lg"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving} size="lg">
                {saving ? "Saving..." : breakId ? "Update Time Off" : "Add Time Off"}
              </Button>
            </div>
          </form>
        </div>

        {/* Right Column - Existing Time Off */}
        {!isMobile && (
          <div className="lg:col-span-1">
            <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow sticky top-6">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <Coffee className="w-5 h-5 text-green-700" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Existing Time Off</CardTitle>
                    <p className="text-xs text-muted-foreground">Your scheduled absences</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs defaultValue="single">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="single" className="text-xs">Single Day</TabsTrigger>
                    <TabsTrigger value="multiple" className="text-xs">Multiple Days</TabsTrigger>
                  </TabsList>

                  <TabsContent value="single" className="space-y-2 mt-4">
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                      {singleDayTimeOff.map((timeOff) => (
                        <div key={timeOff.id} className="p-3 border border-border rounded-xl space-y-2 hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-semibold text-sm line-clamp-1">{timeOff.reason || 'Time Off'}</h4>
                            <Badge 
                              variant={timeOff.type === 'break' ? 'default' : 'outline'} 
                              className="text-xs shrink-0"
                            >
                              {timeOff.type === 'break' ? 'Break' : 'Day Off'}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <CalendarIcon className="w-3 h-3" />
                              {format(new Date(timeOff.starts_at), "PPP")}
                            </p>
                            {timeOff.type === 'break' && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                <Clock className="w-3 h-3" />
                                {format(new Date(timeOff.starts_at), "HH:mm")} - {format(new Date(timeOff.ends_at), "HH:mm")}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                      {singleDayTimeOff.length === 0 && (
                        <div className="text-center py-8">
                          <Coffee className="w-8 h-8 text-muted-foreground/50 mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">No single-day time off</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="multiple" className="space-y-2 mt-4">
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                      {multiDayTimeOff.map((timeOff) => (
                        <div key={timeOff.id} className="p-3 border border-border rounded-xl space-y-2 hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-semibold text-sm line-clamp-1">{timeOff.reason || 'Holiday'}</h4>
                            <Badge variant="outline" className="text-xs shrink-0 bg-purple-50 border-purple-200 text-purple-700">
                              {differenceInDays(new Date(timeOff.ends_at), new Date(timeOff.starts_at))} days
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <CalendarIcon className="w-3 h-3" />
                            {format(new Date(timeOff.starts_at), "MMM d")} - {format(new Date(timeOff.ends_at), "MMM d, yyyy")}
                          </p>
                        </div>
                      ))}
                      {multiDayTimeOff.length === 0 && (
                        <div className="text-center py-8">
                          <CalendarIcon className="w-8 h-8 text-muted-foreground/50 mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">No multi-day holidays</p>
                        </div>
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