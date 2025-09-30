import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useForm } from "react-hook-form";
import { getUserBusiness, getBusinessOpeningHours, updateOpeningHours } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const DAYS = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" }
];

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? "00" : "30";
  const time = `${hour.toString().padStart(2, '0')}:${minute}`;
  return { value: time, label: time };
});

interface BreakForm {
  type: 'break' | 'day_off';
  reason: string;
  date?: Date;
  start_time?: string;
  end_time?: string;
  is_recurring: boolean;
  recurrence_pattern?: 'none' | 'weekly' | 'biweekly' | 'monthly';
  recurrence_day?: number;
}

export default function AddBreak() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const breakId = searchParams.get('id');
  
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedType, setSelectedType] = useState<'break' | 'day_off'>('day_off');
  const [isRecurring, setIsRecurring] = useState(false);
  const [date, setDate] = useState<Date>();
  const [startTime, setStartTime] = useState<string>("09:00");
  const [endTime, setEndTime] = useState<string>("17:00");
  const [recurrencePattern, setRecurrencePattern] = useState<string>("none");
  const [recurrenceDay, setRecurrenceDay] = useState<number>(1);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<BreakForm>();

  useEffect(() => {
    loadData();
  }, [breakId]);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData && breakId) {
        const { data: breakData } = await supabase
          .from('provider_time_off')
          .select('*')
          .eq('id', breakId)
          .eq('business_id', businessData.id)
          .single();
        
        if (breakData) {
          const dataType = breakData.type as 'break' | 'day_off';
          setSelectedType(dataType || 'day_off');
          setValue('reason', breakData.reason || '');
          setIsRecurring(breakData.is_recurring || false);
          setRecurrencePattern(breakData.recurrence_pattern || 'none');
          setRecurrenceDay(breakData.recurrence_day || 1);
          
          if (breakData.starts_at) {
            const startDate = new Date(breakData.starts_at);
            setDate(startDate);
            setStartTime(format(startDate, 'HH:mm'));
          }
          if (breakData.ends_at) {
            const endDate = new Date(breakData.ends_at);
            setEndTime(format(endDate, 'HH:mm'));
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

  const applyRecurringBreakToOpeningHours = async () => {
    if (selectedType !== 'break' || !isRecurring || recurrencePattern === 'none') {
      return;
    }

    try {
      const openingHours = await getBusinessOpeningHours(business.id);
      const updatedHours = [...openingHours];

      if (recurrencePattern === 'weekly' && recurrenceDay !== undefined) {
        // Find opening hours for this day
        const dayHours = openingHours.filter(h => h.weekday === recurrenceDay);
        
        if (dayHours.length > 0) {
          // Remove existing hours for this day
          const otherDays = updatedHours.filter(h => h.weekday !== recurrenceDay);
          
          // Create two sessions: before break and after break
          const morningSession = {
            weekday: recurrenceDay,
            start_time: dayHours[0].start_time,
            end_time: startTime
          };
          
          const afternoonSession = {
            weekday: recurrenceDay,
            start_time: endTime,
            end_time: dayHours[0].end_time
          };
          
          await updateOpeningHours(business.id, [...otherDays, morningSession, afternoonSession]);
          toast.success("Opening hours updated with recurring break");
        }
      }
    } catch (error) {
      console.error('Error updating opening hours:', error);
      toast.error("Failed to update opening hours with break");
    }
  };

  const applyRecurringDayOffToOpeningHours = async () => {
    if (selectedType !== 'day_off' || !isRecurring || recurrencePattern !== 'weekly') {
      return;
    }

    try {
      const openingHours = await getBusinessOpeningHours(business.id);
      
      // Remove this day from opening hours
      const updatedHours = openingHours.filter(h => h.weekday !== recurrenceDay);
      
      await updateOpeningHours(business.id, updatedHours);
      toast.success("Day removed from opening hours");
    } catch (error) {
      console.error('Error updating opening hours:', error);
      toast.error("Failed to update opening hours");
    }
  };

  const onSubmit = async (data: BreakForm) => {
    try {
      setSaving(true);

      if (!isRecurring && !date) {
        toast.error("Please select a date");
        return;
      }

      let starts_at: string | null = null;
      let ends_at: string | null = null;

      if (!isRecurring && date) {
        if (selectedType === 'break') {
          starts_at = new Date(`${format(date, 'yyyy-MM-dd')}T${startTime}`).toISOString();
          ends_at = new Date(`${format(date, 'yyyy-MM-dd')}T${endTime}`).toISOString();
        } else {
          starts_at = new Date(`${format(date, 'yyyy-MM-dd')}T00:00:00`).toISOString();
          ends_at = new Date(`${format(date, 'yyyy-MM-dd')}T23:59:59`).toISOString();
        }
      }

      const timeOffData = {
        business_id: business.id,
        type: selectedType,
        reason: data.reason,
        starts_at,
        ends_at,
        is_recurring: isRecurring,
        recurrence_pattern: isRecurring ? recurrencePattern : 'none',
        recurrence_day: isRecurring ? recurrenceDay : null
      };

      if (breakId) {
        const { error } = await supabase
          .from('provider_time_off')
          .update(timeOffData)
          .eq('id', breakId);
        
        if (error) throw error;
        toast.success(`${selectedType === 'break' ? 'Break' : 'Day off'} updated successfully`);
      } else {
        const { error } = await supabase
          .from('provider_time_off')
          .insert([timeOffData]);
        
        if (error) throw error;
        toast.success(`${selectedType === 'break' ? 'Break' : 'Day off'} added successfully`);
      }

      // Apply recurring break/day off to opening hours
      if (isRecurring) {
        if (selectedType === 'break') {
          await applyRecurringBreakToOpeningHours();
        } else if (selectedType === 'day_off' && recurrencePattern === 'weekly') {
          await applyRecurringDayOffToOpeningHours();
        }
      }

      navigate('/portal/breaks');
    } catch (error) {
      console.error('Error saving time off:', error);
      toast.error("Failed to save time off");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-96 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4 max-w-3xl">
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/portal/breaks')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Breaks
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-brand-primary">
            {breakId ? 'Edit Time Off' : 'Add Break or Day Off'}
          </h1>
          <p className="text-sm text-muted-foreground">
            Schedule breaks or days off for your business
          </p>
        </div>
      </div>

      <Card className="bg-card border-card-border shadow-sm">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Type Selection */}
            <div>
              <Label className="text-base font-semibold mb-3 block">Type</Label>
              <RadioGroup value={selectedType} onValueChange={(value: 'break' | 'day_off') => setSelectedType(value)}>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="break" id="break" />
                  <Label htmlFor="break" className="flex-1 cursor-pointer">
                    <div className="font-medium">Break</div>
                    <div className="text-xs text-muted-foreground">Split your day into multiple sessions</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="day_off" id="day_off" />
                  <Label htmlFor="day_off" className="flex-1 cursor-pointer">
                    <div className="font-medium">Day Off</div>
                    <div className="text-xs text-muted-foreground">Close for the entire day</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Reason */}
            <div>
              <Label htmlFor="reason">Reason (Optional)</Label>
              <Textarea
                id="reason"
                {...register("reason")}
                placeholder="e.g., Lunch break, Holiday, Personal appointment..."
                rows={3}
                className="mt-1"
              />
            </div>

            {/* Recurring Toggle */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={isRecurring}
                  onCheckedChange={setIsRecurring}
                />
                <Label className="text-sm font-normal">Make this recurring</Label>
              </div>
              {isRecurring && (
                <p className="text-xs text-muted-foreground">
                  Recurring {selectedType === 'break' ? 'breaks' : 'days off'} will be applied automatically based on the pattern you choose
                </p>
              )}
            </div>

            {/* Recurrence Pattern */}
            {isRecurring ? (
              <>
                <div>
                  <Label htmlFor="recurrence_pattern">Recurrence Pattern</Label>
                  <Select value={recurrencePattern} onValueChange={setRecurrencePattern}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Every Week</SelectItem>
                      <SelectItem value="biweekly">Every Two Weeks</SelectItem>
                      <SelectItem value="monthly">Every Month</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {recurrencePattern === 'weekly' || recurrencePattern === 'biweekly' ? (
                  <div>
                    <Label htmlFor="recurrence_day">Day of Week</Label>
                    <Select value={recurrenceDay.toString()} onValueChange={(value) => setRecurrenceDay(parseInt(value))}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS.map((day) => (
                          <SelectItem key={day.value} value={day.value.toString()}>
                            {day.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : recurrencePattern === 'monthly' ? (
                  <div>
                    <Label htmlFor="recurrence_day">Day of Month (1-31)</Label>
                    <Input
                      type="number"
                      min="1"
                      max="31"
                      value={recurrenceDay}
                      onChange={(e) => setRecurrenceDay(parseInt(e.target.value))}
                      className="mt-1"
                    />
                  </div>
                ) : null}

                {selectedType === 'break' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Start Time</Label>
                      <Select value={startTime} onValueChange={setStartTime}>
                        <SelectTrigger className="mt-1">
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
                      <Label>End Time</Label>
                      <Select value={endTime} onValueChange={setEndTime}>
                        <SelectTrigger className="mt-1">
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
                )}
              </>
            ) : (
              <>
                {/* Single Date Selection */}
                <div>
                  <Label>Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal mt-1",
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
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {selectedType === 'break' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Start Time</Label>
                      <Select value={startTime} onValueChange={setStartTime}>
                        <SelectTrigger className="mt-1">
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
                      <Label>End Time</Label>
                      <Select value={endTime} onValueChange={setEndTime}>
                        <SelectTrigger className="mt-1">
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
                )}
              </>
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/portal/breaks')}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-primary text-primary-foreground" disabled={saving}>
                {saving ? "Saving..." : breakId ? 'Update' : 'Save'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
