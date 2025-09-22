import { MapPin, Users } from "lucide-react";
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
  onClick?: () => void;
}

export function ShopCard({ id, name, slug, locations, onClick }: ShopCardProps) {
  const primaryLocation = locations[0];
  const totalProviders = locations.reduce((sum, loc) => sum + loc.providersCount, 0);

  const formatAddress = (location: ShopLocation) => {
    return `${location.line1}, ${location.city}, ${location.postcode}`;
  };

  // Hardcoded placeholder images for popular shops
  const placeholderImages = [
    "https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1562322140-8baeececf3df?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
  ];
  
  const randomImage = placeholderImages[Math.floor(Math.random() * placeholderImages.length)];

  return (
    <div
      className="group glass-shine glass-border rounded-3xl overflow-hidden cursor-pointer card-hover border-0"
      onClick={onClick}
    >
      <div className="relative w-full aspect-[4/3] overflow-hidden">
        {/* Shop Image */}
        <img
          src={randomImage}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        
        {/* Content overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="flex items-start justify-between mb-3">
            <h3 className="font-semibold text-xl text-white group-hover:text-white/90 transition-colors">
              {name}
            </h3>
            <Badge 
              variant="outline" 
              className="text-xs glass-button border-white/30 text-white rounded-full px-3 py-1"
            >
              Shop
            </Badge>
          </div>

          {/* Primary Location */}
          <div className="flex items-center space-x-2 text-sm text-white/90 mb-3">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span className="line-clamp-1 font-light">{formatAddress(primaryLocation)}</span>
          </div>

          {/* Providers Count */}
          <div className="flex items-center space-x-2 text-sm text-white/90 mb-3">
            <Users className="h-4 w-4 flex-shrink-0" />
            <span className="font-medium">
              {totalProviders} {totalProviders === 1 ? 'provider' : 'providers'}
            </span>
          </div>

          {/* Location Pills */}
          <div className="flex flex-wrap gap-2">
            {locations.slice(0, 2).map((location) => (
              <Badge
                key={location.id}
                variant="outline"
                className="text-xs glass-button border-white/30 text-white rounded-full px-3 py-1 font-medium"
              >
                {location.label}
              </Badge>
            ))}
            {locations.length > 2 && (
              <Badge variant="outline" className="text-xs glass-button border-white/30 text-white rounded-full px-3 py-1">
                +{locations.length - 2} more
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}