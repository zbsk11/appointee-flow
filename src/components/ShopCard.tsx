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
  onClick?: () => void;
}

const categoryColors: Record<string, string> = {
  "barber": "bg-[#e8f4f8] text-black border-[#e8f4f8]",
  "hair": "bg-[#f3e8f8] text-black border-[#f3e8f8]",
  "nails": "bg-[#fce8f3] text-black border-[#fce8f3]",
  "lashes": "bg-[#f8e8eb] text-black border-[#f8e8eb]",
  "beauty": "bg-[#fff4e8] text-black border-[#fff4e8]",
};

export function ShopCard({ id, name, slug, locations, category = "nails", onClick }: ShopCardProps) {
  const primaryLocation = locations[0];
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

  // Hardcoded placeholder images for popular shops
  const placeholderImages = [
    "https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1562322140-8baeececf3df?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
  ];
  
  const randomImage = placeholderImages[Math.floor(Math.random() * placeholderImages.length)];

  return (
    <div
      className="group rounded-xl overflow-hidden cursor-pointer border border-border hover:border-border/80 transition-colors flex flex-col h-full bg-white"
      onClick={onClick}
    >
      <div className="relative w-full aspect-[3.5/2] overflow-hidden">
        {/* Shop Image */}
        <img
          src={randomImage}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
      </div>

      {/* White Content Section */}
      <div className="bg-white p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-sm text-foreground mb-1.5 group-hover:text-primary transition-colors">
          {name}
        </h3>

        {/* Providers Count as "Rating" */}
        <div className="flex items-center space-x-2 mb-2">
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {totalProviders} {totalProviders === 1 ? 'provider' : 'providers'}
          </span>
        </div>

        {/* Primary Location */}
        <div className="flex items-start space-x-2 text-xs text-muted-foreground mb-3">
          <MapPin className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
          <span className="line-clamp-2">{formatAddress(primaryLocation)}</span>
        </div>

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