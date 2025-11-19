import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { SearchBar } from "./SearchBar";
import { BusinessCard } from "./BusinessCard";
import { ShopCard } from "./ShopCard";
import { Footer } from "./Footer";
import { SnowEffect } from "./SnowEffect";
import { Button } from "@/components/ui/button";
import { SearchParams, BusinessWithReviews, ShopWithLocations } from "@/types/reservet";
import { 
  getServiceCategories, 
  searchBusinesses, 
  getShops, 
  getNewBusinesses 
} from "@/lib/supabase-queries";
import { supabase } from "@/integrations/supabase/client";
import snowmanCartoon from "@/assets/snowman-cartoon.png";
import wreathCartoon from "@/assets/wreath-cartoon.png";
import snowGround from "@/assets/snow-ground.png";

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
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-0 md:pt-32 md:pb-0 min-h-[75vh] md:min-h-[85vh] flex items-center px-4 md:px-8"
        style={{
          background: 'linear-gradient(180deg, #991b1b 0%, #b91c1c 50%, #dc2626 100%)',
        }}
      >
        {/* Subtle Snowflake Background Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none z-[1]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='120' height='120' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M60 15 L60 105 M15 60 L105 60 M30 30 L90 90 M90 30 L30 90 M60 25 L55 20 M60 25 L65 20 M60 95 L55 100 M60 95 L65 100 M25 60 L20 55 M25 60 L20 65 M95 60 L100 55 M95 60 L100 65' stroke='%23fff' stroke-width='1.5' fill='none' opacity='0.6'/%3E%3C/svg%3E")`,
          backgroundSize: '160px 160px',
          backgroundRepeat: 'repeat',
        }} />
        <SnowEffect />
        
        {/* Snow Ground at Bottom - Natural flow into white section */}
        <img 
          src={snowGround} 
          alt="" 
          className="absolute bottom-0 left-0 right-0 w-full h-48 md:h-64 object-cover object-bottom z-[2] pointer-events-none"
          style={{ 
            filter: 'drop-shadow(0 -8px 16px rgba(0, 0, 0, 0.08))',
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 100%)',
          }}
        />
        
        {/* Snowman - Positioned on snow */}
        <img 
          src={snowmanCartoon} 
          alt="Snowman" 
          className="absolute bottom-12 md:bottom-16 left-6 md:left-16 lg:left-24 w-40 h-40 md:w-56 md:h-56 lg:w-64 lg:h-64 z-[4]"
          style={{ 
            filter: 'drop-shadow(0 20px 40px rgba(0, 0, 0, 0.3)) drop-shadow(0 10px 20px rgba(0, 0, 0, 0.2))',
          }}
        />
        
        {/* Wreath - Positioned near search area */}
        <img 
          src={wreathCartoon} 
          alt="Holiday Wreath" 
          className="absolute top-32 md:top-36 right-8 md:right-20 lg:right-32 w-28 h-28 md:w-36 md:h-36 lg:w-44 lg:h-44 z-[4]"
          style={{ 
            filter: 'drop-shadow(0 10px 25px rgba(0, 0, 0, 0.4)) drop-shadow(0 5px 15px rgba(0, 0, 0, 0.3))',
          }}
        />

        <div className="max-w-7xl mx-auto w-full relative z-[5]">
          <div className="text-center mb-8 md:mb-16">
            <h1 className="text-3xl md:text-6xl lg:text-7xl font-light text-white mb-8 md:mb-12 tracking-tight px-2 leading-relaxed md:leading-normal"
              style={{
                textShadow: '0 4px 12px rgba(0, 0, 0, 0.3), 0 2px 6px rgba(0, 0, 0, 0.2)',
              }}
            >
              don't just book it <span className="font-bold">Reservet.</span>
            </h1>
          </div>
          
          <div className="max-w-5xl mx-auto relative">
            <SearchBar 
              categories={categories} 
              onSearch={handleSearch}
            />
          </div>
          
          {/* Live stats below search */}
          <div className="text-center mt-10 md:mt-14">
            <p className="text-base md:text-xl text-white/95 font-medium"
              style={{
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
              }}
            >
              <span className="font-bold text-green-300">{todayAppointmentsCount.toLocaleString()}</span> appointments booked today
            </p>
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