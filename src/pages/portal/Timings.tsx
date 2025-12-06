import { useState, useEffect } from "react";
import { Clock, Save, Plus, Trash2, X, Info } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getUserBusiness, getBusinessOpeningHours, updateOpeningHours } from "@/lib/portal-queries";
import { toast } from "sonner";

const DAYS = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
  { value: 0, label: "Sunday" }
];

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? "00" : "30";
  const time = `${hour.toString().padStart(2, '0')}:${minute}`;
  return { value: time, label: time };
});

interface DaySchedule {
  weekday: number;
  isOpen: boolean;
  sessions: {
    start_time: string;
    end_time: string;
  }[];
}

export default function Timings() {
  const isMobile = useIsMobile();
  const [business, setBusiness] = useState<any>(null);
  const [schedule, setSchedule] = useState<DaySchedule[]>(
    DAYS.map(day => ({
      weekday: day.value,
      isOpen: false,
      sessions: [{ start_time: "09:00", end_time: "17:00" }]
    }))
  );
  const [originalSchedule, setOriginalSchedule] = useState<DaySchedule[]>(
    DAYS.map(day => ({
      weekday: day.value,
      isOpen: false,
      sessions: [{ start_time: "09:00", end_time: "17:00" }]
    }))
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  // Detect unsaved changes
  useEffect(() => {
    const hasChanges = JSON.stringify(schedule) !== JSON.stringify(originalSchedule);
    setHasUnsavedChanges(hasChanges);
    setShowSaveDialog(hasChanges);
  }, [schedule, originalSchedule]);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const hoursData = await getBusinessOpeningHours(businessData.id);
        
        const scheduleMap = new Map<number, { start_time: string; end_time: string }[]>();
        
        hoursData.forEach(hour => {
          if (!scheduleMap.has(hour.weekday)) {
            scheduleMap.set(hour.weekday, []);
          }
          scheduleMap.get(hour.weekday)!.push({
            start_time: hour.start_time,
            end_time: hour.end_time
          });
        });

        const updatedSchedule = DAYS.map(day => {
          const sessions = scheduleMap.get(day.value) || [];
          sessions.sort((a, b) => a.start_time.localeCompare(b.start_time));
          
          return {
            weekday: day.value,
            isOpen: sessions.length > 0,
            sessions: sessions.length > 0 ? sessions : [{ start_time: "09:00", end_time: "17:00" }]
          };
        });

        setSchedule(updatedSchedule);
        setOriginalSchedule(updatedSchedule);
      }
    } catch (error) {
      console.error('Error loading opening hours:', error);
      toast.error("Failed to load opening hours");
    } finally {
      setLoading(false);
    }
  };

  const updateDaySchedule = (dayIndex: number, updates: Partial<DaySchedule>) => {
    setSchedule(prev => prev.map((day, index) => 
      index === dayIndex ? { ...day, ...updates } : day
    ));
  };

  const addSession = (dayIndex: number) => {
    const lastSession = schedule[dayIndex].sessions[schedule[dayIndex].sessions.length - 1];
    const newSession = {
      start_time: lastSession.end_time,
      end_time: "18:00"
    };
    
    updateDaySchedule(dayIndex, {
      sessions: [...schedule[dayIndex].sessions, newSession]
    });
  };

  const removeSession = (dayIndex: number, sessionIndex: number) => {
    const sessions = schedule[dayIndex].sessions.filter((_, index) => index !== sessionIndex);
    updateDaySchedule(dayIndex, { sessions });
  };

  const updateSession = (dayIndex: number, sessionIndex: number, field: 'start_time' | 'end_time', value: string) => {
    const sessions = [...schedule[dayIndex].sessions];
    sessions[sessionIndex] = { ...sessions[sessionIndex], [field]: value };
    updateDaySchedule(dayIndex, { sessions });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      const hours: { weekday: number; start_time: string; end_time: string }[] = [];
      
      schedule.forEach(day => {
        if (day.isOpen) {
          day.sessions.forEach(session => {
            hours.push({
              weekday: day.weekday,
              start_time: session.start_time,
              end_time: session.end_time
            });
          });
        }
      });

      await updateOpeningHours(business.id, hours);
      setOriginalSchedule(schedule);
      setShowSaveDialog(false);
      toast.success("Opening hours updated successfully");
    } catch (error) {
      console.error('Error saving opening hours:', error);
      toast.error("Failed to save opening hours");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    setSchedule(originalSchedule);
    setShowSaveDialog(false);
    toast.info("Changes discarded");
  };

  if (loading) {
    return (
      <div className={isMobile ? "p-4 space-y-4" : "p-6 space-y-6"}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="space-y-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-20 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={isMobile ? "w-full pb-32" : "p-6 w-full"}>
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Header */}
        <div className={`${isMobile ? 'px-4 pt-4' : ''}`}>
          <h1 className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>Opening Hours</h1>
          <p className="text-muted-foreground text-sm mt-1">Set your weekly availability</p>
        </div>

        {/* Info Banner */}
        <div className={`${isMobile ? 'px-4' : ''}`}>
          <div className="bg-muted/50 border border-border rounded-lg p-3">
            <div className="flex gap-2.5">
              <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <div className="text-xs text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">How breaks work</p>
                <p>Use "Add Break" to create multiple time slots per day. The gaps between slots become your break times (e.g. lunch break from 12:00-13:00).</p>
              </div>
            </div>
          </div>
        </div>

        {/* Schedule */}
        <div className={`space-y-2 ${isMobile ? 'px-4' : ''}`}>
          {schedule.map((day, dayIndex) => {
            const dayInfo = DAYS.find(d => d.value === day.weekday)!;
            
            return (
              <Card key={day.weekday} className="border-border">
                <CardContent className={isMobile ? "p-3" : "p-4"}>
                  {/* Day Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`${isMobile ? 'w-8 h-8' : 'w-9 h-9'} rounded-lg flex items-center justify-center ${
                        day.isOpen 
                          ? 'bg-primary/10' 
                          : 'bg-muted'
                      }`}>
                        <span className={`text-xs font-bold ${
                          day.isOpen 
                            ? 'text-primary' 
                            : 'text-muted-foreground'
                        }`}>
                          {dayInfo.label.slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <h3 className={`${isMobile ? 'text-sm' : 'text-base'} font-medium`}>
                          {dayInfo.label}
                        </h3>
                        {!day.isOpen && (
                          <span className="text-xs text-muted-foreground">Closed</span>
                        )}
                      </div>
                    </div>
                    
                    <Switch
                      checked={day.isOpen}
                      onCheckedChange={(checked) => updateDaySchedule(dayIndex, { isOpen: checked })}
                    />
                  </div>

                  {day.isOpen && (
                    <div className="space-y-2 mt-3">
                      {day.sessions.map((session, sessionIndex) => (
                        <div key={sessionIndex} className="space-y-1">
                          {/* Session Label for multiple sessions */}
                          {day.sessions.length > 1 && (
                            <div className="flex items-center gap-1.5 mb-1">
                              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
                                Session {sessionIndex + 1}
                              </span>
                              {sessionIndex > 0 && (
                                <span className="text-[10px] text-amber-600 dark:text-amber-400">
                                  (after break)
                                </span>
                              )}
                            </div>
                          )}
                          
                          {/* Time Selectors */}
                          <div className={`flex items-center gap-2 ${isMobile ? 'justify-between' : ''}`}>
                            <Select
                              value={session.start_time}
                              onValueChange={(value) => updateSession(dayIndex, sessionIndex, 'start_time', value)}
                            >
                              <SelectTrigger className={isMobile ? "flex-1 h-10 text-sm" : "w-28 h-10 text-sm"}>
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
                            
                            <span className="text-xs text-muted-foreground shrink-0 px-1">to</span>
                            
                            <Select
                              value={session.end_time}
                              onValueChange={(value) => updateSession(dayIndex, sessionIndex, 'end_time', value)}
                            >
                              <SelectTrigger className={isMobile ? "flex-1 h-10 text-sm" : "w-28 h-10 text-sm"}>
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

                            {day.sessions.length > 1 && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeSession(dayIndex, sessionIndex)}
                                className="h-10 w-10 shrink-0 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                      
                      {/* Add Break Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addSession(dayIndex)}
                        className="w-full h-9 text-xs mt-2 border-dashed"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1.5" />
                        Add Break
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Save Changes Dialog - Floating */}
        {showSaveDialog && (
          <div className={`fixed ${isMobile ? 'bottom-20' : 'bottom-6'} left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4`}>
            <div className="bg-background rounded-xl shadow-xl border border-border p-3 animate-in slide-in-from-bottom-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm">Unsaved changes</h3>
                  <p className="text-muted-foreground text-xs">Save or discard your changes</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDiscardChanges}
                    disabled={saving}
                    className="h-8 px-3 text-xs"
                  >
                    <X className="w-3.5 h-3.5 mr-1" />
                    Discard
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={saving}
                    className="h-8 px-3 text-xs"
                  >
                    <Save className="w-3.5 h-3.5 mr-1" />
                    {saving ? "Saving..." : "Save"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
