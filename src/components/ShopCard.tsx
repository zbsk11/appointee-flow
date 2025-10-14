import { MapPin, Users, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ShopLocation {
  id: string;
  label: string;
  line1: string;
  city: string;
  postcode: string;
  country: string;
  providersCount: number;
}

interface ShopCardProps {
  id: string;
  name: string;
  slug: string;
  locations: ShopLocation[];
  category?: string;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
  onClick?: () => void;
}

const categoryColors: Record<string, string> = {
  "barber": "bg-[#e8f4f8] text-black border-[#e8f4f8]",
  "hair": "bg-[#f3e8f8] text-black border-[#f3e8f8]",
  "nails": "bg-[#fce8f3] text-black border-[#fce8f3]",
  "lashes": "bg-[#f8e8eb] text-black border-[#f8e8eb]",
  "beauty": "bg-[#fff4e8] text-black border-[#fff4e8]",
};

export function ShopCard({ 
  id, 
  name, 
  slug, 
  locations, 
  category = "nails", 
  logoUrl, 
  coverImageUrl, 
  onClick 
}: ShopCardProps) {
  const primaryLocation = locations.length > 0 ? locations[0] : null;
  const totalProviders = locations.reduce((sum, loc) => sum + loc.providersCount, 0);

  const formatAddress = (location: ShopLocation) => {
    return `${location.line1}, ${location.city}, ${location.postcode}`;
  };

  const getCategoryStyle = (cat: string) => {
    return categoryColors[cat.toLowerCase()] || "bg-gray-100 text-black border-gray-200";
  };

  const categoryLabel = category 
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : "Shop";

  // Fallback placeholder image
  const defaultCover = "https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  return (
    <div
      className="group rounded-xl overflow-hidden cursor-pointer border border-border hover:border-primary/50 transition-all flex flex-col h-full bg-white shadow-sm hover:shadow-md"
      onClick={onClick}
    >
      <div className="relative w-full aspect-[3.5/2] overflow-hidden">
        {/* Cover Image */}
        <img
          src={coverImageUrl || defaultCover}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Logo in corner */}
        {logoUrl && (
          <div className="absolute top-3 right-3 w-16 h-16 rounded-full border-2 border-white shadow-lg overflow-hidden bg-white">
            <img
              src={logoUrl}
              alt={`${name} logo`}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        
        {/* Shop badge overlay */}
        <div className="absolute bottom-3 left-3">
          <Badge className="bg-white/95 text-primary border-0 shadow-sm font-semibold">
            SHOP
          </Badge>
        </div>
      </div>

      {/* White Content Section */}
      <div className="bg-white p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-base text-foreground mb-2 group-hover:text-primary transition-colors">
          {name}
        </h3>

        {/* Providers Count */}
        <div className="flex items-center space-x-2 mb-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {totalProviders} {totalProviders === 1 ? 'provider' : 'providers'}
          </span>
        </div>

        {/* Primary Location */}
        {primaryLocation && (
          <div className="flex items-start space-x-2 text-sm text-muted-foreground mb-3">
            <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{formatAddress(primaryLocation)}</span>
          </div>
        )}

        {/* Category Badge */}
        <div className="mt-auto">
          <Badge
            variant="outline"
            className={`text-xs rounded-md px-2.5 py-0.5 font-medium border ${getCategoryStyle(category)}`}
          >
            {categoryLabel}
          </Badge>
        </div>
      </div>
    </div>
  );
}