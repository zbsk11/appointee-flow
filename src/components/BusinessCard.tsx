import { Star, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BusinessCardProps {
  id: string;
  name: string;
  slug: string;
  category?: string | null;
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    postcode?: string | null;
    country?: string | null;
  };
  avgRating?: number;
  reviewsCount?: number;
  onClick?: () => void;
}

const categoryColors: Record<string, string> = {
  "barber": "bg-[#e8f4f8] text-black border-[#e8f4f8]",
  "hair": "bg-[#f3e8f8] text-black border-[#f3e8f8]",
  "nails": "bg-[#fce8f3] text-black border-[#fce8f3]",
  "lashes": "bg-[#f8e8eb] text-black border-[#f8e8eb]",
  "beauty": "bg-[#fff4e8] text-black border-[#fff4e8]",
};

export function BusinessCard({ 
  id, 
  name, 
  slug,
  category,
  address, 
  avgRating = 0, 
  reviewsCount = 0, 
  onClick 
}: BusinessCardProps) {
  const formatAddress = (addr: typeof address) => {
    if (!addr) return "";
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
          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <Star className="h-4 w-4 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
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

  const getCategoryStyle = (cat: string) => {
    return categoryColors[cat.toLowerCase()] || "bg-gray-100 text-black border-gray-200";
  };

  const categoryLabel = category 
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : null;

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
      className="group rounded-xl overflow-hidden cursor-pointer border-2 border-white hover:border-white/80 transition-colors flex flex-col h-full bg-white"
      onClick={onClick}
    >
      <div className="relative w-full aspect-[3/2] overflow-hidden">
        {/* Business Image */}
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

        {/* Rating */}
        {avgRating > 0 && (
          <div className="flex items-center space-x-2 mb-2">
            <div className="flex items-center space-x-1">
              {renderStars()}
            </div>
            <span className="text-xs text-muted-foreground">
              {avgRating.toFixed(1)} ({reviewsCount})
            </span>
          </div>
        )}

        {/* Address */}
        {address && (
          <div className="flex items-start space-x-2 text-xs text-muted-foreground mb-3">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{formatAddress(address)}</span>
          </div>
        )}

        {/* Category Badge */}
        {categoryLabel && (
          <div className="mt-auto">
            <Badge
              variant="outline"
              className={`text-xs rounded-md px-2.5 py-0.5 font-medium border ${getCategoryStyle(category!)}`}
            >
              {categoryLabel}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}
