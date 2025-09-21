import { Star, MapPin, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BusinessCardProps {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  address: {
    line1?: string;
    city?: string;
    postcode?: string;
    country?: string;
  };
  categories: string[];
  verified: boolean;
  avgRating: number;
  reviewsCount: number;
  onClick?: () => void;
}

const categoryColors: Record<string, { bg: string; text: string }> = {
  "Nails": { bg: "bg-tag-nails", text: "text-tag-nails-foreground" },
  "Beauty": { bg: "bg-tag-beauty", text: "text-tag-beauty-foreground" },
  "Barber": { bg: "bg-tag-barber", text: "text-tag-barber-foreground" },
  "Hair": { bg: "bg-tag-hair", text: "text-tag-hair-foreground" },
};

export function BusinessCard({
  id,
  name,
  slug,
  logoUrl,
  address,
  categories,
  verified,
  avgRating,
  reviewsCount,
  onClick
}: BusinessCardProps) {
  const formatAddress = (addr: typeof address) => {
    const parts = [addr.line1, addr.city, addr.postcode].filter(Boolean);
    return parts.join(", ");
  };

  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(avgRating);
    const hasHalfStar = avgRating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Star key={i} className="h-4 w-4 fill-rating-star text-rating-star" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <Star className="h-4 w-4 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star className="h-4 w-4 fill-rating-star text-rating-star" />
            </div>
          </div>
        );
      } else {
        stars.push(
          <Star key={i} className="h-4 w-4 text-gray-300" />
        );
      }
    }
    return stars;
  };

  return (
    <div
      className="group bg-card border border-card-border rounded-xl p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-card-shadow/20"
      onClick={onClick}
    >
      <div className="flex flex-col space-y-4">
        {/* Business Image */}
        <div className="w-full h-48 bg-muted rounded-lg overflow-hidden">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-muted to-muted/80 flex items-center justify-center">
              <div className="text-4xl font-bold text-muted-foreground">
                {name.charAt(0)}
              </div>
            </div>
          )}
        </div>

        {/* Business Info */}
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-lg text-brand-primary group-hover:text-brand-accent transition-colors">
              {name}
            </h3>
            {verified && (
              <div className="flex items-center space-x-1 bg-verified-badge text-verified-foreground px-2 py-1 rounded-full text-xs font-medium">
                <CheckCircle className="h-3 w-3" />
                <span>Verified</span>
              </div>
            )}
          </div>

          {/* Address */}
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span className="line-clamp-1">{formatAddress(address)}</span>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            {categories.slice(0, 2).map((category) => {
              const colors = categoryColors[category] || categoryColors["default"] || {
                bg: "bg-tag-default",
                text: "text-tag-default-foreground"
              };
              return (
                <Badge
                  key={category}
                  variant="secondary"
                  className={`${colors.bg} ${colors.text} text-xs font-medium border-0`}
                >
                  {category}
                </Badge>
              );
            })}
            {categories.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{categories.length - 2} more
              </Badge>
            )}
          </div>

          {/* Rating */}
          {reviewsCount > 0 && (
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                {renderStars()}
              </div>
              <span className="text-sm font-medium text-foreground">
                {avgRating.toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground">
                ({reviewsCount} {reviewsCount === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}