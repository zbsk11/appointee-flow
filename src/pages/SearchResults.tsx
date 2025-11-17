import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Clock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { searchBusinesses, getShops } from "@/lib/supabase-queries";
import { BusinessWithReviews, ShopWithLocations } from "@/types/reservet";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<BusinessWithReviews[]>([]);
  const [shops, setShops] = useState<ShopWithLocations[]>([]);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get("category") || "";
  const location = searchParams.get("location") || "";
  const treatment = searchParams.get("treatment") || "";

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        const searchFilters = {
          category: category || undefined,
          location: location || undefined,
          treatment: treatment || undefined,
        };

        const [businessResults, shopResults] = await Promise.all([
          searchBusinesses(searchFilters, 50, 0),
          getShops(searchFilters, 50, 0),
        ]);

        setBusinesses(businessResults);
        setShops(shopResults);
      } catch (error) {
        console.error("Error fetching search results:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [category, location, treatment]);

  const isBusinessOpen = (business: BusinessWithReviews) => {
    // Simplified logic - you can enhance this based on opening hours
    const now = new Date();
    const hour = now.getHours();
    return hour >= 9 && hour < 21;
  };

  const handleBusinessClick = (business: BusinessWithReviews) => {
    const url = business.slug ? `/p/${business.slug}` : `/business/${business.id}`;
    navigate(url);
  };

  const handleShopClick = (shop: ShopWithLocations) => {
    const url = shop.slug ? `/shop/${shop.slug}` : `/shop/${shop.id}`;
    navigate(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Searching...</p>
        </div>
      </div>
    );
  }

  const totalResults = businesses.length + shops.length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-xl font-semibold text-foreground">
                Search Results
              </h1>
              <p className="text-sm text-muted-foreground">
                {totalResults} {totalResults === 1 ? "result" : "results"} found
                {category && ` for ${category}`}
                {location && ` in ${location}`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {totalResults === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              No results found
            </h2>
            <p className="text-muted-foreground">
              Try adjusting your search criteria
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Businesses Section */}
            {businesses.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  Service Providers
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {businesses.map((business) => (
                    <div
                      key={business.id}
                      onClick={() => handleBusinessClick(business)}
                      className="bg-card border border-border rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer group"
                    >
                      <div className="flex gap-4">
                        {/* Logo */}
                        <div className="flex-shrink-0">
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted">
                            {business.logo_url || business.cover_image_url ? (
                              <img
                                src={business.logo_url || business.cover_image_url}
                                alt={business.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-muted-foreground">
                                {business.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                              {business.name}
                            </h3>
                            <Badge
                              variant={isBusinessOpen(business) ? "default" : "secondary"}
                              className="flex-shrink-0 text-xs"
                            >
                              {isBusinessOpen(business) ? "Open" : "Closed"}
                            </Badge>
                          </div>

                          {/* Category Badge */}
                          {business.category && (
                            <Badge variant="outline" className="mb-2">
                              {business.category}
                            </Badge>
                          )}

                          {/* Location */}
                          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                            <MapPin className="h-3 w-3" />
                            <span className="truncate">
                              {business.city}, {business.postcode}
                            </span>
                          </div>

                          {/* Rating */}
                          {business.avg_rating && (
                            <div className="flex items-center gap-1 text-sm">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span className="font-medium text-foreground">
                                {business.avg_rating.toFixed(1)}
                              </span>
                              <span className="text-muted-foreground">
                                ({business.reviews_count})
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Shops Section */}
            {shops.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  Shops & Venues
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {shops.map((shop) => (
                    <div
                      key={shop.id}
                      onClick={() => handleShopClick(shop)}
                      className="bg-card border border-border rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer group"
                    >
                      <div className="flex gap-4">
                        {/* Logo */}
                        <div className="flex-shrink-0">
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted">
                            {shop.logo_url || shop.cover_image_url ? (
                              <img
                                src={shop.logo_url || shop.cover_image_url}
                                alt={shop.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-muted-foreground">
                                {shop.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate mb-2">
                            {shop.name}
                          </h3>

                          {/* Locations */}
                          {shop.locations && shop.locations.length > 0 && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              <span className="truncate">
                                {shop.locations.length}{" "}
                                {shop.locations.length === 1 ? "location" : "locations"}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
