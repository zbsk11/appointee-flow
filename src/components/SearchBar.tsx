import { useState } from "react";
import { Calendar, CalendarIcon, MapPin, Search, Clock } from "lucide-react";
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
    <div className="w-full max-w-6xl mx-auto bg-white rounded-2xl shadow-lg border border-card-border p-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
        {/* Treatment/Service */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Search className="h-4 w-4" />
            <span>Treatment</span>
          </div>
          <div className="space-y-2">
            <Input
              placeholder="All treatments and venues"
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
              className="border-input"
            />
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="border-input">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Location */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>Location</span>
          </div>
          <div className="space-y-2">
            <Input
              placeholder="Enter city or postcode"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="border-input"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={getCurrentLocation}
              className="text-xs text-brand-primary hover:text-brand-accent"
            >
              Use current location
            </Button>
          </div>
        </div>

        {/* Date */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Date</span>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal border-input",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "dd/MM/yyyy") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(date) => date < new Date()}
                initialFocus
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Time */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Time</span>
          </div>
          <Select value={time} onValueChange={setTime}>
            <SelectTrigger className="border-input">
              <SelectValue placeholder="Any time" />
            </SelectTrigger>
            <SelectContent>
              {timeSlots.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Search Button */}
        <div className="md:mt-8">
          <Button
            onClick={handleSearch}
            variant="search"
            className="w-full py-6"
            size="lg"
          >
            Search
          </Button>
        </div>
      </div>
    </div>
  );
}