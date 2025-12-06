import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Calendar as CalendarIcon, Clock } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<HolidayForm>();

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
        toast.success("Updated successfully");
      } else {
        const { error } = await supabase
          .from('provider_time_off')
          .insert([timeOffData]);
        
        if (error) throw error;
        toast.success("Added successfully");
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
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={isMobile ? "w-full pb-32" : "p-6 w-full"}>
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header */}
        <div className={`flex items-center gap-3 ${isMobile ? 'px-4 pt-4' : ''}`}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/portal/breaks")}
            className="h-9 w-9"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>
              {breakId ? "Edit Time Off" : "Add Time Off"}
            </h1>
            <p className="text-sm text-muted-foreground">
              Schedule a holiday or break
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className={`space-y-4 ${isMobile ? 'px-4' : ''}`}>
          {/* Type Selection */}
          <Card className="border-border">
            <CardContent className="p-4 space-y-3">
              <Label className="text-sm font-medium">Type</Label>
              <RadioGroup 
                value={selectedType} 
                onValueChange={(value) => setSelectedType(value as 'break' | 'holiday')}
                className="grid grid-cols-2 gap-3"
              >
                <label 
                  htmlFor="holiday" 
                  className={cn(
                    "flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors",
                    selectedType === 'holiday' 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-muted-foreground/30'
                  )}
                >
                  <RadioGroupItem value="holiday" id="holiday" />
                  <div>
                    <div className="font-medium text-sm">Holiday</div>
                    <div className="text-xs text-muted-foreground">Full day(s)</div>
                  </div>
                </label>
                <label 
                  htmlFor="break" 
                  className={cn(
                    "flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors",
                    selectedType === 'break' 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-muted-foreground/30'
                  )}
                >
                  <RadioGroupItem value="break" id="break" />
                  <div>
                    <div className="font-medium text-sm">Break</div>
                    <div className="text-xs text-muted-foreground">Specific hours</div>
                  </div>
                </label>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Date/Time Selection */}
          <Card className="border-border">
            <CardContent className="p-4 space-y-4">
              <Label className="text-sm font-medium">When</Label>
              
              {selectedType === 'break' ? (
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal h-10",
                            !date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "PPP") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Start time</Label>
                      <Select value={startTime} onValueChange={setStartTime}>
                        <SelectTrigger className="h-10">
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
                      <Label className="text-xs text-muted-foreground mb-1.5 block">End time</Label>
                      <Select value={endTime} onValueChange={setEndTime}>
                        <SelectTrigger className="h-10">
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

                  {date && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 p-2.5 rounded-lg">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {format(date, "EEE, MMM d")} • {startTime} - {endTime}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Start date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal h-10",
                              !startDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {startDate ? format(startDate, "MMM d") : "Start"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={startDate}
                            onSelect={setStartDate}
                            initialFocus
                            className="p-3 pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">End date (optional)</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal h-10",
                              !endDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {endDate ? format(endDate, "MMM d") : "End"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={endDate}
                            onSelect={setEndDate}
                            disabled={(date) => startDate ? date < startDate : false}
                            initialFocus
                            className="p-3 pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  {startDate && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 p-2.5 rounded-lg">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      <span>
                        {endDate 
                          ? `${differenceInDays(endDate, startDate) + 1} day(s) • ${format(startDate, "MMM d")} - ${format(endDate, "MMM d")}`
                          : `1 day • ${format(startDate, "EEE, MMM d")}`
                        }
                      </span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Reason */}
          <Card className="border-border">
            <CardContent className="p-4 space-y-3">
              <Label className="text-sm font-medium">
                Reason <span className="text-muted-foreground font-normal">(optional)</span>
              </Label>
              <Textarea
                {...register("reason")}
                placeholder="e.g., Annual leave, Doctor's appointment"
                rows={2}
                className="resize-none"
              />
            </CardContent>
          </Card>

          {/* Actions */}
          {isMobile ? (
            <div className="fixed bottom-14 left-0 right-0 p-4 bg-background border-t border-border">
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/portal/breaks")}
                  className="flex-1 h-10"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving} className="flex-1 h-10">
                  {saving ? "Saving..." : breakId ? "Update" : "Save"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/portal/breaks")}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : breakId ? "Update" : "Save"}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
