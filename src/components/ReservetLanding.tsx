import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Search, MapPin, Calendar, QrCode } from "lucide-react";
import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { SearchBar } from "./SearchBar";
import { BusinessCard } from "./BusinessCard";
import { ShopCard } from "./ShopCard";
import { Footer } from "./Footer";
import { Input } from "./ui/input";

import { Button } from "@/components/ui/button";

import { SearchParams, BusinessWithReviews, ShopWithLocations } from "@/types/reservet";
import { 
  getServiceCategories, 
  searchBusinesses, 
  getShops, 
  getNewBusinesses 
} from "@/lib/supabase-queries";
import { supabase } from "@/integrations/supabase/client";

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
  const [todayAppointmentsCount, setTodayAppointmentsCount] = useState(0);
  const businessScrollRef = useRef<HTMLDivElement>(null);
  const shopScrollRef = useRef<HTMLDivElement>(null);

  // Load today's appointments count
  useEffect(() => {
    const fetchTodayAppointments = async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayISO = today.toISOString();

      const { count, error } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', todayISO);

      if (!error && count !== null) {
        setTodayAppointmentsCount(count);
      }
    };

    fetchTodayAppointments();

    // Set up realtime subscription for new appointments
    const channel = supabase
      .channel('appointments-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'appointments'
        },
        (payload) => {
          const appointmentDate = new Date(payload.new.created_at);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          // Only increment if the appointment is from today
          if (appointmentDate >= today) {
            setTodayAppointmentsCount(prev => prev + 1);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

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
    // This is now optional - SearchBar will navigate directly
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <Navigation />
      
      {/* Hero Section - Professional Fresha Style */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Gradient background splashes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-blue-400/20 to-transparent rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-green-400/15 to-transparent rounded-full blur-3xl translate-x-1/3" />
          <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-gradient-to-tr from-blue-300/15 to-transparent rounded-full blur-3xl" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-5xl mx-auto mb-12">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-2 text-gray-900">
              Book local selfcare services
            </h1>
            <p className="text-sm md:text-base text-gray-500 mb-6 font-medium">
              Don't just book it, Reservet.
            </p>
            <p className="text-lg md:text-xl text-gray-600 mb-10">
              Discover top-rated salons, barbers, medspas, wellness studios and beauty experts trusted by millions worldwide
            </p>
            
            {/* Fresha-style search bar */}
            <div className="bg-white rounded-2xl shadow-lg p-4 max-w-4xl mx-auto mb-8">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl">
                  <Search className="w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="All treatments and venues"
                    className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-base"
                  />
                </div>
                <div className="flex-1 flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Current location"
                    className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-base"
                  />
                </div>
                <div className="flex-1 flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Any time"
                    className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-base"
                  />
                </div>
                <Button 
                  size="lg"
                  className="px-8 py-6 text-base font-semibold rounded-xl bg-gray-900 hover:bg-gray-800"
                >
                  Search
                </Button>
              </div>
            </div>
            
            {/* Live Stats */}
            <div className="text-center">
              <p className="text-lg font-medium text-gray-700 mb-4">
                <span className="font-bold text-gray-900">{todayAppointmentsCount.toLocaleString()}</span> appointments booked today
              </p>
              <Button 
                variant="outline" 
                className="rounded-full border-gray-300 hover:bg-gray-50"
              >
                Get the app
                <QrCode className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main>
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8">
        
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
              <section className="mb-8 md:mb-16">
                <div className="flex items-center justify-between mb-4 md:mb-8">
                  <h2 className="text-lg md:text-2xl font-medium text-brand-primary">
                    Recommended for you
                  </h2>
                </div>
                
                <div className="relative">
                  <div 
                    ref={businessScrollRef}
                    className="flex gap-3 md:gap-6 overflow-x-auto scrollbar-hide pb-4 scroll-smooth cursor-grab"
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
                      <div key={business.id} className="flex-none w-64 md:w-80">
                        <BusinessCard
                          id={business.id}
                          name={business.name}
                          slug={business.slug || ''}
                          category={business.category}
                          address={{
                            line1: business.line1,
                            city: business.city,
                            postcode: business.postcode,
                            country: business.country
                          }}
                          avgRating={business.avg_rating}
                          reviewsCount={business.reviews_count}
                          imageUrl={business.imageUrl}
                          logoUrl={business.logo_url}
                          coverImageUrl={business.cover_image_url}
                          onClick={() => handleBusinessClick(business)}
                        />
                      </div>
                    ))}
                  </div>
                  
                  {/* Left Scroll Button - Desktop only */}
                  {businessScrollPosition > 0 && (
                    <button
                      className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 bg-white border border-border p-3 rounded-full z-10 hover:bg-muted transition-colors"
                      onClick={() => scrollBusinesses('left')}
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                  )}
                  
                  {/* Right Scroll Button - Desktop only */}
                  <button
                    className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 bg-white border border-border p-3 rounded-full z-10 hover:bg-muted transition-colors"
                    onClick={() => scrollBusinesses('right')}
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </div>
              </section>
            )}

            {/* Shops Horizontal Scroll */}
            {shops.length > 0 && (
              <section className="mb-8 md:mb-16">
                <div className="flex items-center justify-between mb-4 md:mb-8">
                  <h2 className="text-lg md:text-2xl font-medium text-brand-primary">
                    Popular shops
                  </h2>
                </div>
                
                <div className="relative">
                  <div 
                    ref={shopScrollRef}
                    className="flex gap-3 md:gap-6 overflow-x-auto scrollbar-hide pb-4 scroll-smooth cursor-grab"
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
                      <div key={shop.id} className="flex-none w-64 md:w-96">
                        <ShopCard
                          id={shop.id}
                          name={shop.name}
                          slug={shop.slug || ''}
                          locations={shop.locations}
                          logoUrl={shop.logo_url}
                          coverImageUrl={shop.cover_image_url}
                          onClick={() => handleShopClick(shop)}
                        />
                      </div>
                    ))}
                  </div>
                  
                  {/* Left Scroll Button - Desktop only */}
                  {shopScrollPosition > 0 && (
                    <button
                      className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 bg-white border border-border p-3 rounded-full z-10 hover:bg-muted transition-colors"
                      onClick={() => scrollShops('left')}
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                  )}
                  
                  {/* Right Scroll Button - Desktop only */}
                  <button
                    className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 bg-white border border-border p-3 rounded-full z-10 hover:bg-muted transition-colors"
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
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}