import { useState } from "react";
import { CalendarIcon, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  categories: string[];
  onSearch: (params: {
    treatment: string;
    category: string;
    location: string;
    date: Date | undefined;
    time: string;
  }) => void;
}

export function SearchBar({ categories, onSearch }: SearchBarProps) {
  const [treatment, setTreatment] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState("");

  const timeSlots = [
    "Any time", "Morning (9-12)", "Afternoon (12-17)", "Evening (17-21)"
  ];

  const handleSearch = () => {
    onSearch({
      treatment,
      category,
      location,
      date,
      time
    });
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app, you'd reverse geocode these coordinates
          setLocation("Current location");
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  };

  return (
    <div className="w-full">
      <div className="rounded-full p-3 shadow-2xl border-2 border-transparent bg-white/20 backdrop-blur-xl" style={{
        backgroundImage: `
          linear-gradient(rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2)),
          linear-gradient(135deg, 
            rgba(255, 255, 255, 0.8) 0%,
            rgba(255, 255, 255, 0.4) 50%,
            rgba(255, 255, 255, 0.1) 100%)
        `,
        backgroundOrigin: "border-box",
        backgroundClip: "padding-box, border-box"
      }}>
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Category Filter */}
          <div className="flex-1">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-12 glass-button glass-border border-0 rounded-full text-left px-6 transition-colors">
                <SelectValue placeholder="All treatments and venues" />
              </SelectTrigger>
              <SelectContent className="glass-shine glass-border border-0 rounded-2xl">
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Location Input */}
          <div className="flex-1">
            <div className="relative">
              <MapPin className="absolute left-6 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Current location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-12 pl-14 glass-button glass-border border-0 rounded-full transition-colors"
              />
            </div>
          </div>

          {/* Date Picker */}
          <div className="flex-1">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full h-12 justify-start text-left font-normal glass-button glass-border border-0 rounded-full transition-colors px-6",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-5 w-5" />
                  {date ? format(date, "dd/MM/yyyy") : "Any date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 glass-shine glass-border border-0 rounded-2xl" align="start">
                <CalendarComponent
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) => date < new Date()}
                  initialFocus
                  className="p-3 rounded-2xl"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Time Filter */}
          <div className="flex-1">
            <Select value={time} onValueChange={setTime}>
              <SelectTrigger className="h-12 glass-button glass-border border-0 rounded-full transition-colors">
                <SelectValue placeholder="Any time" />
              </SelectTrigger>
              <SelectContent className="glass-shine glass-border border-0 rounded-2xl">
                {timeSlots.map((slot) => (
                  <SelectItem key={slot} value={slot}>
                    {slot}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search Button */}
          <div className="lg:w-auto">
            <Button 
              onClick={handleSearch}
              className="h-12 px-8 rounded-full font-medium w-full lg:w-auto glass-button glass-border hover:scale-105 transition-all duration-200 border-0 bg-search-button text-search-button-foreground"
            >
              Search
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}