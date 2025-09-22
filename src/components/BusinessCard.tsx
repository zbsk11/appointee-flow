import { Star, MapPin, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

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
    return "bg-tag-default text-tag-default-foreground";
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
      className="group glass-shine glass-border rounded-3xl overflow-hidden cursor-pointer card-hover border-0"
      onClick={onClick}
    >
      <div className="relative w-full aspect-[4/3] overflow-hidden">
        {/* Business Image */}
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
            {verified && (
              <Badge 
                variant="outline" 
                className="text-xs glass-button border-white/30 text-white rounded-full px-3 py-1"
              >
                Verified
              </Badge>
            )}
          </div>

          {/* Rating */}
          {avgRating > 0 && (
            <div className="flex items-center space-x-2 mb-3">
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-semibold text-white">
                  {avgRating.toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-white/80">
                ({reviewsCount})
              </span>
            </div>
          )}

          {/* Address */}
          <div className="flex items-center space-x-2 text-sm text-white/90 mb-3">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span className="line-clamp-1 font-light">{formatAddress(address)}</span>
          </div>

          {/* Category Tags */}
          <div className="flex flex-wrap gap-2">
            {categories.slice(0, 2).map((category) => (
              <Badge
                key={category}
                variant="outline"
                className="text-xs glass-button border-white/30 text-white rounded-full px-3 py-1 font-medium"
              >
                {category}
              </Badge>
            ))}
            {categories.length > 2 && (
              <Badge variant="outline" className="text-xs glass-button border-white/30 text-white rounded-full px-3 py-1">
                +{categories.length - 2}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}