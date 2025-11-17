import { useState } from "react";
import { CalendarIcon, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  categories: string[];
  onSearch?: (params: {
    treatment: string;
    category: string;
    location: string;
    date: Date | undefined;
    time: string;
  }) => void;
}

export function SearchBar({ categories, onSearch }: SearchBarProps) {
  const navigate = useNavigate();
  const [treatment, setTreatment] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState("");

  const timeSlots = [
    "Any time", "Morning (9-12)", "Afternoon (12-17)", "Evening (17-21)"
  ];

  const handleSearch = () => {
    // Build search params
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (location) params.append("location", location);
    if (treatment) params.append("treatment", treatment);
    if (date) params.append("date", format(date, "yyyy-MM-dd"));
    if (time) params.append("time", time);

    // Navigate to search results page
    navigate(`/search?${params.toString()}`);
    
    // Call onSearch callback if provided (for backwards compatibility)
    if (onSearch) {
      onSearch({
        treatment,
        category,
        location,
        date,
        time
      });
    }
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
      <div className="rounded-2xl p-3 bg-white border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Category Filter */}
          <div className="flex-1">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-12 bg-transparent border lg:border-0 border-gray-200 rounded-xl text-left px-6">
                <SelectValue placeholder="All treatments and venues" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 rounded-xl">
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
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="h-12 pl-14 bg-transparent border lg:border-0 border-gray-200 rounded-xl"
              />
            </div>
          </div>

          {/* Date Picker */}
          <div className="flex-1">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full h-12 justify-start text-left font-normal bg-transparent border lg:border-0 border-gray-200 rounded-xl px-6 hover:bg-transparent",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-5 w-5" />
                  {date ? format(date, "dd/MM/yyyy") : "Any date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-white border border-gray-200 rounded-xl" align="start">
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
              <SelectTrigger className="h-12 bg-transparent border lg:border-0 border-gray-200 rounded-xl">
                <SelectValue placeholder="Any time" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 rounded-xl">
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
              className="h-12 px-8 rounded-xl font-medium w-full lg:w-auto hover:scale-105 transition-all duration-200 bg-search-button text-search-button-foreground hover:bg-search-button/90"
            >
              Search
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}