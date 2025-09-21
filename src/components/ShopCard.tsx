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

  return (
    <div
      className="group bg-card border border-card-border rounded-xl p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-card-shadow/20"
      onClick={onClick}
    >
      <div className="flex flex-col space-y-4">
        {/* Shop Image */}
        <div className="relative w-full h-48 bg-gradient-to-br from-brand-primary/5 to-brand-accent/10 rounded-t-xl overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-3xl font-bold text-brand-primary mb-2">
                {name.split(' ').map(word => word.charAt(0)).join('').slice(0, 2)}
              </div>
              <div className="text-sm text-muted-foreground">
                {locations.length} {locations.length === 1 ? 'Location' : 'Locations'}
              </div>
            </div>
          </div>
        </div>

        {/* Shop Info */}
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-lg text-brand-primary group-hover:text-brand-accent transition-colors">
              {name}
            </h3>
            <Badge variant="outline" className="text-xs bg-muted/50">
              Shop
            </Badge>
          </div>

          {/* Primary Location */}
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span className="line-clamp-1">{formatAddress(primaryLocation)}</span>
          </div>

          {/* Multiple Locations */}
          {locations.length > 1 && (
            <div className="text-sm text-muted-foreground">
              <span>+ {locations.length - 1} more {locations.length - 1 === 1 ? 'location' : 'locations'}</span>
            </div>
          )}

          {/* Providers Count */}
          <div className="flex items-center space-x-2 text-sm">
            <Users className="h-4 w-4 text-brand-primary" />
            <span className="text-foreground font-medium">
              {totalProviders} {totalProviders === 1 ? 'provider' : 'providers'}
            </span>
            <span className="text-muted-foreground">available</span>
          </div>

          {/* Location Pills */}
          <div className="flex flex-wrap gap-2">
            {locations.slice(0, 3).map((location) => (
              <Badge
                key={location.id}
                variant="outline"
                className="text-xs bg-tag-default text-tag-default-foreground border-0"
              >
                {location.label}
              </Badge>
            ))}
            {locations.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{locations.length - 3} more
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}