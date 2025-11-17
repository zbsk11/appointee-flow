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
      <div className="rounded-2xl p-3 bg-white border border-gray-200 shadow-lg">
        <div className="flex gap-3">
          {/* Search Input */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search for businesses, shops, or treatments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-14 pl-14 pr-6 bg-transparent border-0 text-base focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
          </div>

          {/* Search Button */}
          <div className="flex-none">
            <Button 
              onClick={handleSearch}
              disabled={!searchQuery.trim()}
              className="h-14 px-8 bg-brand-primary hover:bg-brand-accent text-white rounded-xl font-medium disabled:opacity-50"
            >
              Search
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
