import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Copy, X } from "lucide-react";

interface OpeningHour {
  day: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

interface OpeningHoursGridProps {
  value: OpeningHour[];
  onChange: (hours: OpeningHour[]) => void;
  error?: string;
}

const DAYS = [
  { index: 0, name: "Sunday", short: "Sun" },
  { index: 1, name: "Monday", short: "Mon" },
  { index: 2, name: "Tuesday", short: "Tue" },
  { index: 3, name: "Wednesday", short: "Wed" },
  { index: 4, name: "Thursday", short: "Thu" },
  { index: 5, name: "Friday", short: "Fri" },
  { index: 6, name: "Saturday", short: "Sat" },
];

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? "00" : "30";
  const time24 = `${hour.toString().padStart(2, "0")}:${minute}`;
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  const ampm = hour < 12 ? "AM" : "PM";
  const time12 = `${hour12}:${minute} ${ampm}`;
  
  return { value: time24, label: time12 };
});

export function OpeningHoursGrid({ value, onChange, error }: OpeningHoursGridProps) {
  const updateDay = (dayIndex: number, updates: Partial<OpeningHour>) => {
    const newHours = value.map(hour => 
      hour.day === dayIndex ? { ...hour, ...updates } : hour
    );
    onChange(newHours);
  };

  const copyMondayToFriday = () => {
    const monday = value.find(h => h.day === 1);
    if (!monday) return;
    
    const newHours = value.map(hour => 
      hour.day >= 2 && hour.day <= 5 
        ? { ...hour, isOpen: monday.isOpen, openTime: monday.openTime, closeTime: monday.closeTime }
        : hour
    );
    onChange(newHours);
  };

  const setAllClosed = () => {
    const newHours = value.map(hour => ({ ...hour, isOpen: false }));
    onChange(newHours);
  };

  return (
    <div className="space-y-3 md:space-y-6">
      <div className="flex flex-wrap gap-2 md:gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={copyMondayToFriday}
          className="text-[10px] md:text-sm rounded-full border-2 border-border/50 hover:border-brand-primary/50 h-7 md:h-10 px-3 md:px-4"
        >
          <Copy className="h-3 w-3 md:h-3.5 md:w-3.5 mr-1 md:mr-1.5" />
          Copy Mon→Fri
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={setAllClosed}
          className="text-[10px] md:text-sm rounded-full border-2 border-border/50 hover:border-brand-primary/50 h-7 md:h-10 px-3 md:px-4"
        >
          <X className="h-3 w-3 md:h-3.5 md:w-3.5 mr-1 md:mr-1.5" />
          Set all closed
        </Button>
      </div>

      <Card className="p-3 md:p-6 rounded-xl md:rounded-2xl border-2 border-border/50 bg-background">
        <div className="space-y-2 md:space-y-4">
          {DAYS.map((day) => {
            const dayHour = value.find(h => h.day === day.index) || {
              day: day.index,
              isOpen: false,
              openTime: "09:00",
              closeTime: "17:00"
            };
            
            return (
              <div 
                key={day.index} 
                className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-2 md:p-4 rounded-lg md:rounded-xl transition-colors ${
                  dayHour.isOpen ? "bg-brand-primary/5" : "bg-muted/30"
                }`}
              >
                <div className="flex items-center justify-between sm:w-24 font-medium text-xs md:text-base text-foreground">
                  <span>{day.short}</span>
                  <div className="sm:hidden" onClick={(e) => e.stopPropagation()}>
                    <Switch
                      checked={dayHour.isOpen}
                      onCheckedChange={(checked) => updateDay(day.index, { isOpen: checked })}
                      className="scale-90 md:scale-100"
                    />
                  </div>
                </div>
                
                <div className="hidden sm:block" onClick={(e) => e.stopPropagation()}>
                  <Switch
                    checked={dayHour.isOpen}
                    onCheckedChange={(checked) => updateDay(day.index, { isOpen: checked })}
                  />
                </div>
                
                {dayHour.isOpen ? (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 w-full sm:flex-1">
                    <Select
                      value={dayHour.openTime}
                      onValueChange={(value) => updateDay(day.index, { openTime: value })}
                    >
                      <SelectTrigger className="w-full sm:w-32 h-8 md:h-11 bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl text-xs md:text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map((time) => (
                          <SelectItem key={time.value} value={time.value} className="text-xs md:text-sm">
                            {time.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <span className="text-muted-foreground text-[10px] md:text-sm self-start sm:self-center">to</span>
                    
                    <Select
                      value={dayHour.closeTime}
                      onValueChange={(value) => updateDay(day.index, { closeTime: value })}
                    >
                      <SelectTrigger className="w-full sm:w-32 h-8 md:h-11 bg-background border-2 border-border/50 focus:border-brand-primary rounded-lg md:rounded-xl text-xs md:text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map((time) => (
                          <SelectItem key={time.value} value={time.value} className="text-xs md:text-sm">
                            {time.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="flex-1 text-muted-foreground text-xs md:text-base">
                    Closed
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
      
      {error && (
        <p className="text-xs md:text-sm text-destructive text-center">{error}</p>
      )}
    </div>
  );
}