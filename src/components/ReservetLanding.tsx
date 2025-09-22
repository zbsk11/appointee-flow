import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Navigation } from "./Navigation";
import { SearchBar } from "./SearchBar";
import { BusinessCard } from "./BusinessCard";
import { ShopCard } from "./ShopCard";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { SearchParams, BusinessWithReviews, ShopWithLocations } from "@/types/reservet";
import { 
  getServiceCategories, 
  searchBusinesses, 
  getShops, 
  getNewBusinesses 
} from "@/lib/supabase-queries";

export function ReservetLanding() {
  const [categories, setCategories] = useState<string[]>([]);
  const [businesses, setBusinesses] = useState<BusinessWithReviews[]>([]);
  const [shops, setShops] = useState<ShopWithLocations[]>([]);
  const [newBusinesses, setNewBusinesses] = useState<BusinessWithReviews[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [categoriesData, businessesData, shopsData, newBusinessesData] = await Promise.all([
          getServiceCategories(),
          searchBusinesses({}, 12, 0),
          getShops({}, 6, 0),
          getNewBusinesses(12)
        ]);

        setCategories(categoriesData);
        setBusinesses(businessesData);
        setShops(shopsData);
        setNewBusinesses(newBusinessesData);
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const handleSearch = async (params: SearchParams) => {
    setSearchLoading(true);
    try {
      const [businessResults, shopResults] = await Promise.all([
        searchBusinesses(params, 12, 0),
        getShops(params, 6, 0)
      ]);
      
      setBusinesses(businessResults);
      setShops(shopResults);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleBusinessClick = (business: BusinessWithReviews) => {
    const url = business.slug ? `/p/${business.slug}` : `/business/${business.id}`;
    window.open(url, '_self');
  };

  const handleShopClick = (shop: ShopWithLocations) => {
    const url = shop.slug ? `/shop/${shop.slug}` : `/shop/${shop.id}`;
    window.open(url, '_self');
  };

  // Carousel navigation
  const itemsPerView = 4;
  const maxSlide = Math.max(0, Math.ceil(newBusinesses.length / itemsPerView) - 1);

  const nextSlide = () => {
    setCurrentSlide(prev => Math.min(prev + 1, maxSlide));
  };

  const prevSlide = () => {
    setCurrentSlide(prev => Math.max(prev - 1, 0));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="hero-gradient relative overflow-hidden pt-32 pb-48 min-h-screen flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center mb-20">
            <h1 className="text-6xl md:text-8xl font-light text-brand-primary mb-12 tracking-tight">
              don't just book it <span className="font-bold">Reservet.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-light">
              If you can describe it, you can book it.
            </p>
          </div>
          
          <div className="max-w-5xl mx-auto">
            <SearchBar 
              categories={categories} 
              onSearch={handleSearch}
            />
          </div>
        </div>
        
        {/* Gradient overlay for seamless transition */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent"></div>
      </section>

      {/* Main Content */}
      <main className="page-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* Search Results */}
        {searchLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Searching...</p>
          </div>
        ) : (
          <>
            {/* Businesses Grid */}
            {businesses.length > 0 && (
              <section className="mb-16">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-medium text-brand-primary">
                    Recommended for you
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {businesses.map((business) => (
                    <BusinessCard
                      key={business.id}
                      id={business.id}
                      name={business.name}
                      slug={business.slug || ''}
                      logoUrl={business.logo_url}
                      address={{
                        line1: business.line1,
                        city: business.city,
                        postcode: business.postcode,
                        country: business.country
                      }}
                      categories={business.categories}
                      verified={business.verified}
                      avgRating={business.avg_rating}
                      reviewsCount={business.reviews_count}
                      onClick={() => handleBusinessClick(business)}
                    />
                  ))}
                  
                  {/* Add Glam Nails Studio as a featured card */}
                  <BusinessCard
                    key="glam-nails-studio"
                    id="glam-nails-studio"
                    name="Glam Nails Studio"
                    slug="glam-nails-studio"
                    logoUrl=""
                    address={{
                      line1: "123 Beauty Street",
                      city: "London",
                      postcode: "SW1A 1AA",
                      country: "UK"
                    }}
                    categories={["Nails", "Beauty"]}
                    verified={true}
                    avgRating={4.8}
                    reviewsCount={127}
                    onClick={() => {}}
                  />
                </div>
              </section>
            )}

            {/* Shops Grid */}
            {shops.length > 0 && (
              <section className="mb-16">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-medium text-brand-primary">
                    Popular shops
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {shops.map((shop) => (
                    <ShopCard
                      key={shop.id}
                      id={shop.id}
                      name={shop.name}
                      slug={shop.slug || ''}
                      locations={shop.locations}
                      onClick={() => handleShopClick(shop)}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}


        {/* Empty State */}
        {!searchLoading && businesses.length === 0 && shops.length === 0 && (
          <div className="text-center py-16">
            <h3 className="text-2xl font-semibold text-brand-primary mb-4">
              No results found
            </h3>
            <p className="text-muted-foreground">
              Try adjusting your search criteria or browse our recommended providers above.
            </p>
          </div>
        )}
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}