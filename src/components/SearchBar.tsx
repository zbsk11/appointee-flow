import { useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  categories?: string[];
  onSearch?: (params: any) => void;
}

export function SearchBar({ categories, onSearch }: SearchBarProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    
    // Build search params
    const params = new URLSearchParams();
    params.append("q", searchQuery.trim());

    // Navigate to search results page
    navigate(`/search?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="w-full">
      <div className="rounded-2xl p-2 md:p-3 bg-white border border-gray-200 shadow-lg">
        <div className="flex gap-2 md:gap-3">
          {/* Search Input */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 md:left-6 top-1/2 transform -translate-y-1/2 h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search for businesses, shops, or treatments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-10 md:h-14 pl-11 md:pl-14 pr-4 md:pr-6 bg-transparent border-0 text-xs md:text-base focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-xs md:placeholder:text-sm"
              />
            </div>
          </div>

          {/* Search Button */}
          <div className="flex-none">
            <Button 
              onClick={handleSearch}
              disabled={!searchQuery.trim()}
              className="h-10 md:h-14 px-4 md:px-8 bg-brand-primary hover:bg-brand-accent text-white rounded-xl font-medium disabled:opacity-50 text-sm md:text-base"
            >
              Search
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
