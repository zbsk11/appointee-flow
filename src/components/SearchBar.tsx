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
      <div className="rounded-full p-2 bg-white border border-gray-200">
        <div className="flex gap-2">
          {/* Search Input */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 md:left-5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search businesses or shops"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-9 md:h-11 pl-10 md:pl-12 pr-4 bg-transparent border-0 text-xs md:text-sm focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-xs md:placeholder:text-sm"
              />
            </div>
          </div>

          {/* Search Button */}
          <div className="flex-none">
            <Button 
              onClick={handleSearch}
              disabled={!searchQuery.trim()}
              className="h-9 md:h-11 px-4 md:px-5 bg-brand-primary hover:bg-brand-accent text-white rounded-full font-medium disabled:opacity-50 text-sm"
            >
              Search
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
