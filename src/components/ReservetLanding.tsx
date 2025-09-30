import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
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
  const [businessScrollPosition, setBusinessScrollPosition] = useState(0);
  const [shopScrollPosition, setShopScrollPosition] = useState(0);
  const businessScrollRef = useRef<HTMLDivElement>(null);
  const shopScrollRef = useRef<HTMLDivElement>(null);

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
    console.log('Clicking business:', business);
    const url = business.slug ? `/p/${business.slug}` : `/business/${business.id}`;
    console.log('Navigating to:', url);
    window.location.href = url; // Use window.location for more reliable navigation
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

  const scrollBusinesses = (direction: 'left' | 'right') => {
    const container = businessScrollRef.current;
    if (container) {
      const scrollAmount = 320;
      const newScrollLeft = direction === 'right' 
        ? container.scrollLeft + scrollAmount 
        : Math.max(0, container.scrollLeft - scrollAmount);
      
      container.scrollTo({ left: newScrollLeft, behavior: 'smooth' });
      setBusinessScrollPosition(newScrollLeft);
    }
  };

  const scrollShops = (direction: 'left' | 'right') => {
    const container = shopScrollRef.current;
    if (container) {
      const scrollAmount = 320;
      const newScrollLeft = direction === 'right' 
        ? container.scrollLeft + scrollAmount 
        : Math.max(0, container.scrollLeft - scrollAmount);
      
      container.scrollTo({ left: newScrollLeft, behavior: 'smooth' });
      setShopScrollPosition(newScrollLeft);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>, type: 'business' | 'shop') => {
    const scrollLeft = e.currentTarget.scrollLeft;
    if (type === 'business') {
      setBusinessScrollPosition(scrollLeft);
    } else {
      setShopScrollPosition(scrollLeft);
    }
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
    <div className="min-h-screen hero-gradient">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-32 min-h-[85vh] flex items-center px-4 md:px-8">
        <div className="max-w-7xl mx-auto w-full">
          <div className="text-center mb-20">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-light text-brand-primary mb-12 tracking-tight">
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
          
          {/* Live stats below search */}
          <div className="text-center mt-12">
            <p className="text-lg text-brand-primary">
              <span className="font-bold">12,847</span> appointments booked today
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main>
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        
        {/* Search Results */}
        {searchLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Searching...</p>
          </div>
        ) : (
          <>
            {/* Businesses Horizontal Scroll */}
            {businesses.length > 0 && (
              <section className="mb-16">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-medium text-brand-primary">
                    Recommended for you
                  </h2>
                </div>
                
                <div className="relative">
                  <div 
                    ref={businessScrollRef}
                    className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 scroll-smooth cursor-grab"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    onScroll={(e) => handleScroll(e, 'business')}
                    onMouseDown={(e) => {
                      const slider = e.currentTarget;
                      let isDown = false;
                      let startX = 0;
                      let scrollLeft = 0;
                      
                      const handleMouseDown = (e: MouseEvent) => {
                        isDown = true;
                        startX = e.pageX - slider.offsetLeft;
                        scrollLeft = slider.scrollLeft;
                        slider.style.cursor = 'grabbing';
                      };
                      
                      const handleMouseLeave = () => {
                        isDown = false;
                        slider.style.cursor = 'grab';
                      };
                      
                      const handleMouseUp = () => {
                        isDown = false;
                        slider.style.cursor = 'grab';
                      };
                      
                      const handleMouseMove = (e: MouseEvent) => {
                        if (!isDown) return;
                        e.preventDefault();
                        const x = e.pageX - slider.offsetLeft;
                        const walk = (x - startX) * 2;
                        slider.scrollLeft = scrollLeft - walk;
                      };
                      
                      slider.addEventListener('mousedown', handleMouseDown);
                      slider.addEventListener('mouseleave', handleMouseLeave);
                      slider.addEventListener('mouseup', handleMouseUp);
                      slider.addEventListener('mousemove', handleMouseMove);
                      
                      return () => {
                        slider.removeEventListener('mousedown', handleMouseDown);
                        slider.removeEventListener('mouseleave', handleMouseLeave);
                        slider.removeEventListener('mouseup', handleMouseUp);
                        slider.removeEventListener('mousemove', handleMouseMove);
                      };
                    }}
                  >
                    {businesses.map((business) => (
                      <div key={business.id} className="flex-none w-80">
                        <BusinessCard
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
                      </div>
                    ))}
                  </div>
                  
                  {/* Left Scroll Button */}
                  {businessScrollPosition > 0 && (
                    <button
                      className="absolute left-0 top-1/2 -translate-y-1/2 bg-white border border-border p-3 rounded-full z-10 hover:bg-muted transition-colors"
                      onClick={() => scrollBusinesses('left')}
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                  )}
                  
                  {/* Right Scroll Button */}
                  <button
                    className="absolute right-0 top-1/2 -translate-y-1/2 bg-white border border-border p-3 rounded-full z-10 hover:bg-muted transition-colors"
                    onClick={() => scrollBusinesses('right')}
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </div>
              </section>
            )}

            {/* Shops Horizontal Scroll */}
            {shops.length > 0 && (
              <section className="mb-16">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-medium text-brand-primary">
                    Popular shops
                  </h2>
                </div>
                
                <div className="relative">
                  <div 
                    ref={shopScrollRef}
                    className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 scroll-smooth cursor-grab"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    onScroll={(e) => handleScroll(e, 'shop')}
                    onMouseDown={(e) => {
                      const slider = e.currentTarget;
                      let isDown = false;
                      let startX = 0;
                      let scrollLeft = 0;
                      
                      const handleMouseDown = (e: MouseEvent) => {
                        isDown = true;
                        startX = e.pageX - slider.offsetLeft;
                        scrollLeft = slider.scrollLeft;
                        slider.style.cursor = 'grabbing';
                      };
                      
                      const handleMouseLeave = () => {
                        isDown = false;
                        slider.style.cursor = 'grab';
                      };
                      
                      const handleMouseUp = () => {
                        isDown = false;
                        slider.style.cursor = 'grab';
                      };
                      
                      const handleMouseMove = (e: MouseEvent) => {
                        if (!isDown) return;
                        e.preventDefault();
                        const x = e.pageX - slider.offsetLeft;
                        const walk = (x - startX) * 2;
                        slider.scrollLeft = scrollLeft - walk;
                      };
                      
                      slider.addEventListener('mousedown', handleMouseDown);
                      slider.addEventListener('mouseleave', handleMouseLeave);
                      slider.addEventListener('mouseup', handleMouseUp);
                      slider.addEventListener('mousemove', handleMouseMove);
                      
                      return () => {
                        slider.removeEventListener('mousedown', handleMouseDown);
                        slider.removeEventListener('mouseleave', handleMouseLeave);
                        slider.removeEventListener('mouseup', handleMouseUp);
                        slider.removeEventListener('mousemove', handleMouseMove);
                      };
                    }}
                  >
                    {shops.map((shop) => (
                      <div key={shop.id} className="flex-none w-80">
                        <ShopCard
                          id={shop.id}
                          name={shop.name}
                          slug={shop.slug || ''}
                          locations={shop.locations}
                          onClick={() => handleShopClick(shop)}
                        />
                      </div>
                    ))}
                  </div>
                  
                  {/* Left Scroll Button */}
                  {shopScrollPosition > 0 && (
                    <button
                      className="absolute left-0 top-1/2 -translate-y-1/2 bg-white border border-border p-3 rounded-full z-10 hover:bg-muted transition-colors"
                      onClick={() => scrollShops('left')}
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                  )}
                  
                  {/* Right Scroll Button */}
                  <button
                    className="absolute right-0 top-1/2 -translate-y-1/2 bg-white border border-border p-3 rounded-full z-10 hover:bg-muted transition-colors"
                    onClick={() => scrollShops('right')}
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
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

        {/* Stats Section */}
        <section className="py-24 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-center text-3xl md:text-4xl font-medium text-brand-primary mb-16">
              Trusted by professionals worldwide
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
              <div>
                <div className="text-5xl md:text-6xl font-bold text-brand-primary mb-2">
                  50,000+
                </div>
                <div className="text-lg text-muted-foreground">
                  partner businesses
                </div>
              </div>
              <div>
                <div className="text-5xl md:text-6xl font-bold text-brand-primary mb-2">
                  85+ countries
                </div>
                <div className="text-lg text-muted-foreground">
                  using Reservet
                </div>
              </div>
              <div>
                <div className="text-5xl md:text-6xl font-bold text-brand-primary mb-2">
                  180,000+
                </div>
                <div className="text-lg text-muted-foreground">
                  beauty professionals
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Business Portal Promo */}
        <section className="py-24 px-4 md:px-8 bg-gradient-to-br from-muted/30 to-muted/10">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold text-brand-primary mb-6">
                  Reservet for Business
                </h2>
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                  Supercharge your business with the world's leading booking platform for salons and spas. 
                  Independently voted no. 1 by industry professionals.
                </p>
                <div className="space-y-4 mb-8">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-verified-badge flex items-center justify-center flex-shrink-0 mt-1">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-medium text-brand-primary">Free to get started</div>
                      <div className="text-muted-foreground">No setup fees or monthly charges</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-verified-badge flex items-center justify-center flex-shrink-0 mt-1">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-medium text-brand-primary">24/7 online booking</div>
                      <div className="text-muted-foreground">Never miss a booking opportunity</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-verified-badge flex items-center justify-center flex-shrink-0 mt-1">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-medium text-brand-primary">Advanced calendar management</div>
                      <div className="text-muted-foreground">Powerful scheduling tools built for professionals</div>
                    </div>
                  </div>
                </div>
                <Button 
                  size="lg" 
                  className="bg-search-button text-search-button-foreground hover:bg-search-button/90 text-lg px-8 py-6 rounded-full"
                  asChild
                >
                  <Link to="/business-signin">Get started for free</Link>
                </Button>
              </div>
              <div className="relative">
                <div className="bg-white rounded-2xl border border-border p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full blur-3xl opacity-30 -mr-32 -mt-32" />
                  <div className="relative space-y-6">
                    <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-xl">
                      <div className="w-12 h-12 bg-verified-badge rounded-full flex items-center justify-center text-white font-bold text-xl">
                        ✓
                      </div>
                      <div>
                        <div className="font-semibold text-brand-primary">New booking confirmed</div>
                        <div className="text-sm text-muted-foreground">Sarah booked a haircut at 2:00 PM</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-blue-50 rounded-xl">
                        <div className="text-3xl font-bold text-brand-primary mb-1">847</div>
                        <div className="text-sm text-muted-foreground">Bookings this month</div>
                      </div>
                      <div className="p-4 bg-purple-50 rounded-xl">
                        <div className="text-3xl font-bold text-brand-primary mb-1">4.9</div>
                        <div className="text-sm text-muted-foreground">Average rating</div>
                      </div>
                    </div>
                    <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                      <div className="text-sm text-muted-foreground mb-2">Monthly revenue</div>
                      <div className="text-3xl font-bold text-brand-primary">£12,450</div>
                      <div className="text-sm text-verified-badge mt-1">↗ +18% from last month</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}