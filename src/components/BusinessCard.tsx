import { Star, MapPin, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface BusinessCardProps {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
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

  const getCategoryStyle = (category: string) => {
    const styles = categoryColors[category];
    if (styles) {
      return `${styles.bg} ${styles.text}`;
    }
    return "bg-tag-default text-black";
  };

  // Hardcoded placeholder images for now
  const placeholderImages = [
    "https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1562322140-8baeececf3df?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1559599101-f09722fb4948?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
  ];
  
  const randomImage = placeholderImages[Math.floor(Math.random() * placeholderImages.length)];

  return (
    <div
      className="group bg-white rounded-xl overflow-hidden cursor-pointer card-hover border border-border"
      onClick={onClick}
    >
      {/* Business Image */}
      <div className="relative w-full aspect-[4/3] overflow-hidden">
        <img
          src={randomImage}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Verified badge overlay */}
        {verified && (
          <div className="absolute top-3 right-3">
            <Badge 
              variant="outline" 
              className="text-xs bg-verified-badge border-verified-badge text-white rounded-full px-3 py-1 font-medium"
            >
              <CheckCircle className="h-3 w-3 mr-1" />
              Verified
            </Badge>
          </div>
        )}
      </div>
      
      {/* Content section - white background */}
      <div className="bg-white p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg text-brand-primary group-hover:text-brand-accent transition-colors line-clamp-1">
            {name}
          </h3>
        </div>

        {/* Rating */}
        {avgRating > 0 && (
          <div className="flex items-center space-x-2 mb-2">
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 fill-rating-star text-rating-star" />
              <span className="text-sm font-semibold text-brand-primary">
                {avgRating.toFixed(1)}
              </span>
            </div>
            <span className="text-sm text-muted-foreground">
              ({reviewsCount})
            </span>
          </div>
        )}

        {/* Address */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-3">
          <MapPin className="h-4 w-4 flex-shrink-0" />
          <span className="line-clamp-1">{formatAddress(address)}</span>
        </div>

        {/* Category Tags */}
        <div className="flex flex-wrap gap-2">
          {categories.slice(0, 2).map((category) => (
            <Badge
              key={category}
              variant="outline"
              className={cn(
                "text-xs rounded-md px-2 py-1 font-medium border-border",
                getCategoryStyle(category)
              )}
            >
              {category}
            </Badge>
          ))}
          {categories.length > 2 && (
            <Badge 
              variant="outline" 
              className="text-xs bg-tag-default text-black border-border rounded-md px-2 py-1 font-medium"
            >
              +{categories.length - 2}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}