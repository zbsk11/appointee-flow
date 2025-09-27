import { useState, useEffect } from "react";
import { Clock, Save, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  const [business, setBusiness] = useState<any>(null);
  const [schedule, setSchedule] = useState<DaySchedule[]>(
    DAYS.map(day => ({
      weekday: day.value,
      isOpen: false,
      sessions: [{ start_time: "09:00", end_time: "17:00" }]
    }))
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const hoursData = await getBusinessOpeningHours(businessData.id);
        
        // Group hours by day and create sessions for breaks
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
          return {
            weekday: day.value,
            isOpen: sessions.length > 0,
            sessions: sessions.length > 0 ? sessions : [{ start_time: "09:00", end_time: "17:00" }]
          };
        });

        setSchedule(updatedSchedule);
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
      
      // Flatten schedule to opening hours format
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
      toast.success("Opening hours updated successfully");
    } catch (error) {
      console.error('Error saving opening hours:', error);
      toast.error("Failed to save opening hours");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-brand-primary">Opening Hours</h1>
          <p className="text-muted-foreground">Set your business hours and break times</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-primary text-primary-foreground"
        >
          <Save className="w-4 h-4 mr-2" />
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {/* Schedule */}
      <div className="space-y-4">
        {schedule.map((day, dayIndex) => {
          const dayInfo = DAYS.find(d => d.value === day.weekday)!;
          
          return (
            <Card key={day.weekday} className="bg-card border-card-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <h3 className="text-lg font-semibold text-card-foreground min-w-[100px]">
                      {dayInfo.label}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={day.isOpen}
                        onCheckedChange={(checked) => updateDaySchedule(dayIndex, { isOpen: checked })}
                      />
                      <Label className="text-sm text-muted-foreground">
                        {day.isOpen ? "Open" : "Closed"}
                      </Label>
                    </div>
                  </div>

                  {day.isOpen && (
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
                  <div className="space-y-3">
                    {day.sessions.map((session, sessionIndex) => (
                      <div key={sessionIndex} className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 flex-1">
                          <Select
                            value={session.start_time}
                            onValueChange={(value) => updateSession(dayIndex, sessionIndex, 'start_time', value)}
                          >
                            <SelectTrigger className="w-32">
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
                          
                          <span className="text-muted-foreground">to</span>
                          
                          <Select
                            value={session.end_time}
                            onValueChange={(value) => updateSession(dayIndex, sessionIndex, 'end_time', value)}
                          >
                            <SelectTrigger className="w-32">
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
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    ))}
                    
                    {day.sessions.length > 1 && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Multiple time slots indicate breaks between sessions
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
      <Card className="bg-muted/50 border-muted">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <h4 className="font-medium text-card-foreground mb-1">Tips for setting opening hours:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Add multiple time slots per day to create breaks (e.g., lunch break)</li>
                <li>• Ensure breaks are long enough for you to rest and prepare</li>
                <li>• Consider peak hours when customers prefer appointments</li>
                <li>• Leave buffer time between appointments for cleanup</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}