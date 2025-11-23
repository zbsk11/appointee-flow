import { useState, useEffect } from "react";
import { Clock, Save, Plus, Trash2, Calendar, Sun, X } from "lucide-react";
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

  const openDays = schedule.filter(d => d.isOpen).length;
  const totalSessions = schedule.reduce((acc, d) => acc + (d.isOpen ? d.sessions.length : 0), 0);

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
    <div className={isMobile ? "w-full" : "p-6 w-full"}>
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className={`flex items-center justify-between gap-2 ${isMobile ? 'px-4 pt-4' : ''}`}>
          <div className="min-w-0">
            <h1 className={isMobile ? "text-2xl font-bold" : "text-3xl font-bold"}>Opening Hours</h1>
            {!isMobile && <p className="text-muted-foreground mt-1">Set your business hours and break times</p>}
          </div>
        </div>

        {/* Stats Cards */}
        <div className={`grid ${isMobile ? 'grid-cols-3 gap-1.5 px-4' : 'grid-cols-1 md:grid-cols-3 gap-4'}`}>
          <Card className="bg-gradient-to-br from-blue-50/80 to-blue-100/80 dark:from-blue-950/10 dark:to-blue-900/10 border-blue-200/80 dark:border-blue-900/80">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-lg font-bold text-blue-700/90 dark:text-blue-300/90" : "text-3xl font-bold text-blue-700/90 dark:text-blue-300/90"}>
                    {openDays}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-blue-600/80 dark:text-blue-400/80" : "text-sm font-medium text-blue-600/80 dark:text-blue-400/80"}>
                    {isMobile ? "Open" : "Open Days"}
                  </div>
                </div>
                {!isMobile && (
                  <div className="w-12 h-12 rounded-full bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-blue-700 dark:text-blue-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-50/80 to-emerald-100/80 dark:from-emerald-950/10 dark:to-emerald-900/10 border-emerald-200/80 dark:border-emerald-900/80">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-emerald-700 dark:text-emerald-300" : "text-3xl font-bold text-emerald-700 dark:text-emerald-300"}>
                    {totalSessions}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-emerald-600 dark:text-emerald-400" : "text-sm font-medium text-emerald-600 dark:text-emerald-400"}>
                    {isMobile ? "Slots" : "Time Slots"}
                  </div>
                </div>
                {!isMobile && (
                  <div className="w-12 h-12 rounded-full bg-emerald-200 dark:bg-emerald-800 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-emerald-700 dark:text-emerald-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50/80 to-amber-100/80 dark:from-amber-950/10 dark:to-amber-900/10 border-amber-200/80 dark:border-amber-900/80">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-amber-700 dark:text-amber-300" : "text-3xl font-bold text-amber-700 dark:text-amber-300"}>
                    {7 - openDays}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-amber-600 dark:text-amber-400" : "text-sm font-medium text-amber-600 dark:text-amber-400"}>
                    Closed
                  </div>
                </div>
                {!isMobile && (
                  <div className="w-12 h-12 rounded-full bg-amber-200 dark:bg-amber-800 flex items-center justify-center">
                    <Sun className="w-6 h-6 text-amber-700 dark:text-amber-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Schedule */}
        <div className={`space-y-3 ${isMobile ? 'px-4' : ''}`}>
          {schedule.map((day, dayIndex) => {
            const dayInfo = DAYS.find(d => d.value === day.weekday)!;
            
            return (
              <Card key={day.weekday} className="border-border hover:shadow-sm transition-shadow">
                <CardContent className={isMobile ? "p-3" : "p-4"}>
                  <div className={`flex items-center justify-between ${isMobile ? 'mb-2' : 'mb-3'}`}>
                    <div className={`flex items-center ${isMobile ? 'space-x-2' : 'space-x-3'}`}>
                      <div className={`${isMobile ? 'w-7 h-7' : 'w-10 h-10'} rounded-full flex items-center justify-center ${
                        day.isOpen 
                          ? 'bg-blue-100 dark:bg-blue-900/30' 
                          : 'bg-muted'
                      }`}>
                        <span className={`${isMobile ? 'text-[10px]' : 'text-sm'} font-bold ${
                          day.isOpen 
                            ? 'text-blue-600 dark:text-blue-400' 
                            : 'text-muted-foreground'
                        }`}>
                          {dayInfo.label.slice(0, 3)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <h3 className={`${isMobile ? 'text-xs' : 'text-base'} font-semibold ${isMobile ? 'min-w-[60px]' : 'min-w-[90px]'}`}>
                          {isMobile ? dayInfo.label.slice(0, 3) : dayInfo.label}
                        </h3>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={day.isOpen}
                            onCheckedChange={(checked) => updateDaySchedule(dayIndex, { isOpen: checked })}
                          />
                          {!isMobile && (
                            <Label className="text-xs text-muted-foreground">
                              {day.isOpen ? "Open" : "Closed"}
                            </Label>
                          )}
                        </div>
                      </div>
                    </div>

                    {day.isOpen && !isMobile && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addSession(dayIndex)}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Break
                      </Button>
                    )}
                  </div>

                  {day.isOpen && (
                    <div className={isMobile ? "space-y-1.5" : "space-y-2 pl-14"}>
                      {day.sessions.map((session, sessionIndex) => (
                        <div key={sessionIndex} className="space-y-1">
                          <div className="flex items-center space-x-2">
                            {!isMobile && sessionIndex > 0 && (
                              <span className="text-xs text-muted-foreground font-medium min-w-[60px]">
                                Session {sessionIndex + 1}:
                              </span>
                            )}
                            {!isMobile && sessionIndex === 0 && day.sessions.length > 1 && (
                              <span className="text-xs text-muted-foreground font-medium min-w-[60px]">
                                Session 1:
                              </span>
                            )}
                            {isMobile && day.sessions.length > 1 && (
                              <span className="text-xs text-muted-foreground font-medium shrink-0">
                                #{sessionIndex + 1}
                              </span>
                            )}
                            <div className="flex items-center space-x-1 sm:space-x-1.5 flex-1">
                              <Select
                                value={session.start_time}
                                onValueChange={(value) => updateSession(dayIndex, sessionIndex, 'start_time', value)}
                              >
                                <SelectTrigger className={isMobile ? "w-[72px] h-7 text-[11px]" : "w-24 h-9 text-sm"}>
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
                              
                              <span className="text-[10px] sm:text-xs text-muted-foreground shrink-0">{isMobile ? '-' : 'to'}</span>
                              
                              <Select
                                value={session.end_time}
                                onValueChange={(value) => updateSession(dayIndex, sessionIndex, 'end_time', value)}
                              >
                                <SelectTrigger className={isMobile ? "w-[72px] h-7 text-[11px]" : "w-24 h-9 text-sm"}>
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

                            {day.sessions.length > 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeSession(dayIndex, sessionIndex)}
                                className={isMobile ? "flex-shrink-0 h-7 w-7 p-0" : "flex-shrink-0 h-9 w-9 p-0"}
                              >
                                <Trash2 className={isMobile ? "w-3 h-3 text-destructive" : "w-4 h-4 text-destructive"} />
                              </Button>
                            )}
                          </div>
                          {!isMobile && sessionIndex < day.sessions.length - 1 && (
                            <div className="ml-16 text-xs text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Break until next session
                            </div>
                          )}
                        </div>
                      ))}
                      
                      {isMobile && day.isOpen && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addSession(dayIndex)}
                          className="w-full h-8 text-xs"
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          Add Break
                        </Button>
                      )}
                      
                      {!isMobile && day.sessions.length > 1 && (
                        <p className="text-xs text-muted-foreground mt-3 bg-blue-50 dark:bg-blue-950/30 p-2 rounded border border-blue-200 dark:border-blue-900">
                          💡 Multiple time slots mean there's a break between sessions (e.g., lunch break)
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Tips */}
        {!isMobile && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Clock className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-1">💡 Tips for setting hours:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Add multiple time slots per day to create breaks</li>
                    <li>• Consider peak hours when customers prefer appointments</li>
                    <li>• Leave buffer time between appointments for cleanup</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Save Changes Dialog - Floating */}
        {showSaveDialog && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-3 animate-in slide-in-from-bottom-5">
              <div className="flex items-center justify-between gap-6">
                <div className="flex-1 min-w-0">
                  <h3 className="text-gray-900 dark:text-white font-semibold text-sm whitespace-nowrap">You have unsaved changes</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-xs whitespace-nowrap">Save your changes</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    variant="ghost"
                    onClick={handleDiscardChanges}
                    disabled={saving}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-300 dark:border-red-800 text-sm h-8 px-3 whitespace-nowrap"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Discard
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-blue-500 hover:bg-blue-600 text-white text-sm h-8 px-3 whitespace-nowrap"
                  >
                    <Save className="w-4 h-4 mr-1" />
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