import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Users, Clock, Star, Building2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Navigation } from './Navigation';
import { Footer } from './Footer';
import { SnowEffect } from './SnowEffect';

// Import placeholder images
import provider1 from '@/assets/provider-1.jpg';
import provider2 from '@/assets/provider-2.jpg';
import provider3 from '@/assets/provider-3.jpg';
import shopImage1 from '@/assets/shop-image-1.jpg';
import shopImage2 from '@/assets/shop-image-2.jpg';
import shopImage3 from '@/assets/shop-image-3.jpg';

interface ShopProvider {
  id: string;
  name: string;
  description?: string;
  logo_url?: string;
  profile_image_url?: string;
  city: string;
  postcode: string;
  line1: string;
  category?: string;
  averageRating?: number;
  reviewCount?: number;
  services?: Service[];
  openingHours?: OpeningHour[];
  reviews?: Review[];
}

interface Service {
  id: string;
  name: string;
  description?: string;
  duration_min: number;
  price: number;
}

interface OpeningHour {
  id: string;
  weekday: number;
  start_time: string;
  end_time: string;
}

interface Review {
  id: string;
  rating: number;
  review_text?: string;
  full_name?: string;
  created_at: string;
}

interface ShopDetails {
  id: string;
  name: string;
  slug?: string;
  logo_path?: string;
}

interface ShopLocation {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  country: string;
}

const categoryColors: Record<string, string> = {
  "barber": "bg-[#e8f4f8] text-black border-[#e8f4f8]",
  "hair": "bg-[#f3e8f8] text-black border-[#f3e8f8]",
  "nails": "bg-[#fce8f3] text-black border-[#fce8f3]",
  "lashes": "bg-[#f8e8eb] text-black border-[#f8e8eb]",
  "beauty": "bg-[#fff4e8] text-black border-[#fff4e8]",
};

export const ShopDetail = () => {
  const { shopSlug, shopId } = useParams();
  const navigate = useNavigate();
  const [shop, setShop] = useState<ShopDetails | null>(null);
  const [shopLocation, setShopLocation] = useState<ShopLocation | null>(null);
  const [providers, setProviders] = useState<ShopProvider[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<ShopProvider | null>(null);
  const [activeTab, setActiveTab] = useState<'services' | 'opening-times' | 'reviews'>('services');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  useEffect(() => {
    const fetchShopData = async () => {
      try {
        setLoading(true);
        
        let shopQuery = supabase.from('shops').select('*');
        
        if (shopSlug) {
          shopQuery = shopQuery.eq('slug', shopSlug);
        } else if (shopId) {
          shopQuery = shopQuery.eq('id', shopId);
        }
        
        const { data: shopData, error: shopError } = await shopQuery.single();
        
        if (shopError) throw shopError;
        if (!shopData) throw new Error('Shop not found');
        
        setShop(shopData);

        const { data: locations, error: locationError } = await supabase
          .from('shop_locations')
          .select('*')
          .eq('shop_id', shopData.id)
          .limit(1);

        if (locationError) {
          console.error('Error fetching shop location:', locationError);
        }
        
        if (locations && locations.length > 0) {
          setShopLocation(locations[0] as any);
        } else {
          console.warn('No location data found for shop:', shopData.id);
        }

        const { data: membersData, error: membersError } = await supabase
          .from('v_shop_roster')
          .select(`
            provider_id,
            provider_name,
            businesses:provider_id (
              id,
              name,
              description,
              logo_url,
              profile_image_path,
              city,
              postcode,
              line1,
              category
            )
          `)
          .eq('shop_id', shopData.id)
          .eq('status', 'approved');

        if (membersError) throw membersError;

        if (membersData && membersData.length > 0) {
          const providersWithRatings = await Promise.all(
            membersData.map(async (member: any) => {
              const business = member.businesses;
              if (!business) return null;

              // Get reviews for this provider
              const { data: reviews } = await supabase
                .from('reviews')
                .select('rating')
                .eq('business_id', business.id)
                .eq('approved', true);

              const averageRating = reviews && reviews.length > 0
                ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
                : 0;

              return {
                id: business.id,
                name: business.name,
                description: business.description,
                logo_url: business.logo_url,
                profile_image_url: business.profile_image_path,
                city: business.city,
                postcode: business.postcode,
                line1: business.line1,
                category: business.category,
                averageRating,
                reviewCount: reviews?.length || 0,
              } as ShopProvider;
            })
          );

          const validProviders = providersWithRatings.filter(Boolean) as ShopProvider[];

          // Fetch opening hours for all providers in one go so we can show status on cards
          const businessIds = validProviders.map(p => p.id);
          const { data: allHours, error: hoursErr } = await supabase
            .from('provider_opening_hours')
            .select('*')
            .in('business_id', businessIds);

          if (hoursErr) {
            console.error('Error fetching providers opening hours:', hoursErr);
          }

          const hoursByBiz = new Map<string, OpeningHour[]>();
          (allHours || []).forEach((h: any) => {
            const arr = hoursByBiz.get(h.business_id) || [];
            arr.push(h);
            hoursByBiz.set(h.business_id, arr);
          });

          const enrichedProviders = validProviders.map(p => ({
            ...p,
            openingHours: hoursByBiz.get(p.id) || []
          }));

          setProviders(enrichedProviders);

          if (enrichedProviders.length > 0) {
            await handleProviderSelection(enrichedProviders[0]);
          }
        }
        
        setLoading(false);
      } catch (err: any) {
        console.error('Error fetching shop data:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchShopData();
  }, [shopSlug, shopId]);

  const fetchProviderDetails = async (providerId: string) => {
    try {
      const { data: servicesData, error: servicesError } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', providerId)
        .eq('active', true)
        .order('sort_order', { ascending: true });

      if (servicesError) throw servicesError;

      const { data: hoursData, error: hoursError } = await supabase
        .from('provider_opening_hours')
        .select('*')
        .eq('business_id', providerId)
        .order('weekday', { ascending: true });

      if (hoursError) throw hoursError;

      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select('*')
        .eq('business_id', providerId)
        .eq('approved', true)
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;

      return {
        services: servicesData || [],
        openingHours: hoursData || [],
        reviews: reviewsData || []
      };
    } catch (error) {
      console.error('Error fetching provider details:', error);
      return null;
    }
  };

  const handleProviderSelection = async (provider: ShopProvider) => {
    const details = await fetchProviderDetails(provider.id);
    setSelectedProvider({
      ...provider,
      services: details?.services || [],
      openingHours: details?.openingHours || [],
      reviews: details?.reviews || []
    });
    setActiveTab('services');
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'pm' : 'am';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes}${ampm}`;
  };

  const getDayName = (weekday: number) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[weekday];
  };

  const renderStars = (rating: number) => (
    <div className="flex items-center">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted"}`} />
      ))}
    </div>
  );

  const handleBack = () => navigate('/');

  const shopImages = [
    (shop as any)?.image_1_path,
    (shop as any)?.image_2_path,
    (shop as any)?.image_3_path
  ].filter(Boolean);

  const totalImages = shopImages.length || 1;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 75) {
      // Swiped left
      setCurrentImageIndex((prev) => (prev + 1) % totalImages);
    }
    if (touchStart - touchEnd < -75) {
      // Swiped right
      setCurrentImageIndex((prev) => (prev - 1 + totalImages) % totalImages);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading shop details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-primary mb-4">Shop not found</h2>
            <Button onClick={handleBack}>Return to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      <header className="relative bg-white">
        <div className="max-w-7xl mx-auto lg:px-8 pt-[calc(6rem+env(safe-area-inset-top))] pb-10 lg:pb-16">
          {/* Desktop: Shop name on left, back button on right */}
          <div className="hidden lg:flex items-start justify-between py-6 mb-6">
            <div className="space-y-3">
              <h1 className="text-4xl font-bold text-foreground">{shop.name}</h1>
              <div className="flex items-center gap-3 text-sm">
                {/* Provider count */}
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span className="text-muted-foreground">{providers.length} {providers.length === 1 ? 'Provider' : 'Providers'}</span>
                </div>

                <span className="text-muted-foreground">•</span>

                {/* Open/Closed status - check ALL providers */}
                {(() => {
                  const now = new Date();
                  const currentDay = now.getDay();
                  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
                  
                  // Check if ANY provider is open
                  const anyProviderOpen = providers.some(provider => {
                    const todayHours = provider.openingHours?.find(h => h.weekday === currentDay);
                    return todayHours && currentTime >= todayHours.start_time && currentTime <= todayHours.end_time;
                  });

                  if (anyProviderOpen) {
                    return (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-green-600">Open</span>
                      </div>
                    );
                  }

                  // If closed, find earliest opening across all providers
                  let earliestOpening: { day: number; time: string } | null = null;
                  
                  providers.forEach(provider => {
                    for (let daysAhead = 0; daysAhead < 7; daysAhead++) {
                      const checkDay = (currentDay + daysAhead) % 7;
                      const dayHours = provider.openingHours?.find(h => h.weekday === checkDay);
                      
                      if (dayHours) {
                        const checkTime = daysAhead === 0 ? dayHours.start_time : dayHours.start_time;
                        
                        if (daysAhead === 0 && currentTime >= dayHours.start_time) {
                          continue;
                        }
                        
                        if (!earliestOpening || 
                            daysAhead < (earliestOpening.day - currentDay + 7) % 7 ||
                            (daysAhead === (earliestOpening.day - currentDay + 7) % 7 && checkTime < earliestOpening.time)) {
                          earliestOpening = { day: checkDay, time: checkTime };
                        }
                        break;
                      }
                    }
                  });

                  if (earliestOpening) {
                    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                    const daysUntil = (earliestOpening.day - currentDay + 7) % 7;
                    const dayLabel = daysUntil === 0 ? 'today' : daysUntil === 1 ? 'tomorrow' : dayNames[earliestOpening.day];
                    
                    return (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        <span className="text-red-600">Closed</span>
                        <span className="text-muted-foreground">- Opens {dayLabel} at {formatTime(earliestOpening.time)}</span>
                      </div>
                    );
                  }

                  return (
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500" />
                      <span className="text-red-600">Closed</span>
                    </div>
                  );
                })()}

                <span className="text-muted-foreground">•</span>

                {/* Address */}
                <span className="text-muted-foreground">
                  {shopLocation ? [shopLocation.line1, shopLocation.city].filter(Boolean).join(", ") : ''}
                </span>

                {/* Get directions button */}
                {shopLocation && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([shopLocation.line1, shopLocation.city, shopLocation.postcode].filter(Boolean).join(", "))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline font-medium"
                  >
                    Get directions
                  </a>
                )}
              </div>
            </div>
            <Button onClick={() => navigate("/browse")} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to search
            </Button>
          </div>

          {/* Mobile view */}
          <div className="lg:hidden">
            {/* Mobile: Back button on left, status on right */}
            <div className="px-6 mb-4 flex items-center justify-between">
              <button
                onClick={() => navigate("/browse")}
                className="w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-foreground" />
              </button>

              {/* Open/Closed status for mobile */}
              {(() => {
                const now = new Date();
                const currentDay = now.getDay();
                const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
                
                const anyProviderOpen = providers.some(provider => {
                  const todayHours = provider.openingHours?.find(h => h.weekday === currentDay);
                  return todayHours && currentTime >= todayHours.start_time && currentTime <= todayHours.end_time;
                });

                if (anyProviderOpen) {
                  return (
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <span className="text-green-600">Open</span>
                    </div>
                  );
                }

                let earliestOpening: { day: number; time: string } | null = null;
                
                providers.forEach(provider => {
                  for (let daysAhead = 0; daysAhead < 7; daysAhead++) {
                    const checkDay = (currentDay + daysAhead) % 7;
                    const dayHours = provider.openingHours?.find(h => h.weekday === checkDay);
                    
                    if (dayHours) {
                      if (daysAhead === 0 && currentTime >= dayHours.start_time) {
                        continue;
                      }
                      
                      if (!earliestOpening || 
                          daysAhead < (earliestOpening.day - currentDay + 7) % 7 ||
                          (daysAhead === (earliestOpening.day - currentDay + 7) % 7 && dayHours.start_time < earliestOpening.time)) {
                        earliestOpening = { day: checkDay, time: dayHours.start_time };
                      }
                      break;
                    }
                  }
                });

                if (earliestOpening) {
                  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                  const daysUntil = (earliestOpening.day - currentDay + 7) % 7;
                  const dayLabel = daysUntil === 0 ? 'today' : daysUntil === 1 ? 'tomorrow' : dayNames[earliestOpening.day];
                  
                  return (
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      <span className="text-red-600">Closed</span>
                      <span className="text-muted-foreground">- Opens {dayLabel} at {formatTime(earliestOpening.time)}</span>
                    </div>
                  );
                }

                return (
                  <div className="flex items-center gap-1.5 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    <span className="text-red-600">Closed</span>
                  </div>
                );
              })()}
            </div>

            <div className="px-6 mb-4">
            <div 
              className="relative rounded-2xl overflow-hidden aspect-square cursor-grab active:cursor-grabbing"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <img
                src={shopImages[currentImageIndex] ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${shopImages[currentImageIndex]}` : shopImage1}
                alt={shop.name}
                className="w-full h-full object-cover"
                draggable={false}
              />
              
              {/* Logo overlay - top left */}
              {shop.logo_path && (
                <div className="absolute top-4 left-4 w-16 h-16 rounded-full border-2 border-white bg-white overflow-hidden shadow-lg">
                  <img
                    src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${shop.logo_path}`}
                    alt={`${shop.name} logo`}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
              )}
              
              {/* Image counter - top right */}
              <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-sm font-medium">
                {currentImageIndex + 1}/{totalImages}
              </div>
              
              {/* Bottom gradient overlay for readability */}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none" />
              
              {/* Shop info text overlay */}
              <div className="absolute bottom-0 left-0 right-0 z-20 p-4">
                <h2 className="text-white text-xl font-bold mb-1">{shop.name}</h2>
                <div className="flex items-start gap-2 text-white/90 mb-2">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">
                    {shopLocation ? `${shopLocation.line1}, ${shopLocation.city}, ${shopLocation.postcode}` : 'Location not available'}
                  </p>
                </div>
                {shopLocation && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([shopLocation.line1, shopLocation.city, shopLocation.postcode].filter(Boolean).join(", "))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline font-medium text-sm inline-flex items-center gap-1"
                  >
                    Get directions
                  </a>
                )}
              </div>
              </div>
            </div>
          </div>

          <div className="hidden lg:block px-4">
            <div className="flex gap-8">
              <div className="w-1/2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 rounded-2xl overflow-hidden">
                    <img
                      src={(shop as any).image_1_path ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_1_path}` : shopImage1}
                      alt={shop.name}
                      className="w-full h-96 object-cover"
                    />
                  </div>
                  <div className="rounded-2xl overflow-hidden">
                    <img
                      src={(shop as any).image_2_path ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_2_path}` : shopImage2}
                      alt={shop.name}
                      className="w-full h-44 object-cover"
                    />
                  </div>
                  <div className="rounded-2xl overflow-hidden">
                    <img
                      src={(shop as any).image_3_path ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_3_path}` : shopImage3}
                      alt={shop.name}
                      className="w-full h-44 object-cover"
                    />
                  </div>
                </div>
              </div>
              <div className="w-1/2">
                <Card className="bg-white border border-border">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Logo on left, Categories and count on right */}
                      <div className="flex items-start justify-between gap-6">
                        {shop.logo_path && (
                          <div className="flex-shrink-0">
                            <img
                              src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${shop.logo_path}`}
                              alt={`${shop.name} logo`}
                              className="w-32 h-32 object-cover rounded-full border-2 border-border bg-white"
                            />
                          </div>
                        )}
                        <div className="flex-1 flex flex-col items-end text-right">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                            <Users className="h-4 w-4" />
                            <span>{providers.length} {providers.length === 1 ? 'Provider' : 'Providers'}</span>
                          </div>
                          {providers.length > 0 && (
                            <div className="flex flex-wrap gap-2 justify-end">
                              {Array.from(new Set(providers.map(p => p.category).filter(Boolean))).map((category) => {
                                const colorClass = categoryColors[category?.toLowerCase()] || "bg-muted text-foreground border-muted";
                                return (
                                  <span key={category} className={`px-3 py-1 text-xs font-medium rounded-full border ${colorClass}`}>
                                    {category}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Address - Full Width */}
                      {shopLocation && (
                        <div className="pt-4 border-t border-border">
                          <div className="flex items-start gap-2 mb-2">
                            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-foreground">
                                {[shopLocation.line1, shopLocation.line2, shopLocation.city, shopLocation.postcode].filter(Boolean).join(", ")}
                              </p>
                            </div>
                          </div>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([shopLocation.line1, shopLocation.city, shopLocation.postcode].filter(Boolean).join(", "))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:underline font-medium text-sm inline-block ml-7"
                          >
                            Get directions
                          </a>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
          <div className="hidden lg:block h-4" />
        </div>
      </header>

      <main className="bg-white">

        <section className="max-w-7xl mx-auto lg:px-8 pt-2 pb-8 lg:pt-4 lg:pb-8">
          <div className="px-6">
            <h2 className="text-2xl font-bold mb-8 text-foreground">Service Providers</h2>

            {providers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No providers available</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
                  {providers.map((provider, index) => {
                    const providerImage = provider.logo_url || provider.profile_image_url;
                    const isSelected = selectedProvider?.id === provider.id;
                    
                    // Calculate if provider is open now and next opening
                    const now = new Date();
                    const currentDay = now.getDay();
                    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
                    const todayHours = provider.openingHours?.find(h => h.weekday === currentDay);
                    const isOpen = todayHours && currentTime >= todayHours.start_time && currentTime <= todayHours.end_time;
                    
                    let statusText = '';
                    let mobileStatusText = isOpen ? 'Open' : 'Closed';
                    let statusColor = '';
                    if (todayHours) {
                      if (isOpen) {
                        statusText = `Open • Closes ${formatTime(todayHours.end_time)}`;
                        statusColor = 'text-green-600';
                      } else if (currentTime < todayHours.start_time) {
                        statusText = `Closed • Opens ${formatTime(todayHours.start_time)}`;
                        statusColor = 'text-red-600';
                      } else {
                        // Closed for today, find next opening
                        let nextDay = (currentDay + 1) % 7;
                        let daysChecked = 0;
                        let nextOpening = null;
                        
                        while (daysChecked < 7 && !nextOpening) {
                          const nextDayHours = provider.openingHours?.find(h => h.weekday === nextDay);
                          if (nextDayHours) {
                            nextOpening = { day: nextDay, time: nextDayHours.start_time };
                          }
                          nextDay = (nextDay + 1) % 7;
                          daysChecked++;
                        }
                        
                        if (nextOpening) {
                          const dayName = getDayName(nextOpening.day);
                          const label = nextOpening.day === ((currentDay + 1) % 7) ? 'tomorrow' : dayName;
                          statusText = `Closed • Opens ${label} ${formatTime(nextOpening.time)}`;
                        } else {
                          statusText = 'Closed';
                        }
                        statusColor = 'text-red-600';
                      }
                    } else {
                      // Not open today, find next opening
                      let nextDay = (currentDay + 1) % 7;
                      let daysChecked = 0;
                      let nextOpening = null;
                      
                      while (daysChecked < 7 && !nextOpening) {
                        const nextDayHours = provider.openingHours?.find(h => h.weekday === nextDay);
                        if (nextDayHours) {
                          nextOpening = { day: nextDay, time: nextDayHours.start_time };
                        }
                        nextDay = (nextDay + 1) % 7;
                        daysChecked++;
                      }
                      
                      if (nextOpening) {
                        const dayName = getDayName(nextOpening.day);
                        const label = nextOpening.day === ((currentDay + 1) % 7) ? 'tomorrow' : dayName;
                        statusText = `Closed • Opens ${label} ${formatTime(nextOpening.time)}`;
                      } else {
                        statusText = 'Closed';
                      }
                      statusColor = 'text-red-600';
                    }

                    return (
                      <div
                        key={provider.id}
                        className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                        onClick={() => handleProviderSelection(provider)}
                      >
                        <div className="flex flex-col items-center text-center space-y-3">
                          <div className={`w-16 h-16 rounded-full overflow-hidden border-2 ${isSelected ? 'border-primary' : 'border-border'} bg-white`}>
                            {providerImage ? (
                              <img src={providerImage} alt={provider.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-muted">
                                <Building2 className="w-8 h-8 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{provider.name}</p>
                            <div className="flex items-center justify-center gap-1.5 mt-1">
                              <span className={`h-2 w-2 rounded-full flex-shrink-0 ${isOpen ? 'bg-green-500' : 'bg-red-500'}`} />
                              <p className="text-xs text-foreground lg:hidden">{mobileStatusText}</p>
                              <p className="text-xs text-foreground hidden lg:block">{statusText}</p>
                            </div>
                            {provider.averageRating > 0 && (
                              <div className="flex items-center justify-center gap-1 mt-1">
                                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                <span className="text-xs">{provider.averageRating.toFixed(1)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {selectedProvider && (
                  <div>
                    <div className="sticky top-20 z-10 bg-white pb-4 -mx-6 px-6 lg:mx-0 lg:px-0">
                      <div className="flex gap-2 overflow-x-auto pb-2">
                        <Button 
                          onClick={() => setActiveTab('services')} 
                          variant={activeTab === 'services' ? 'default' : 'outline'}
                          className="flex-1 lg:flex-initial lg:min-w-[140px] rounded-full"
                        >
                          Services
                        </Button>
                        <Button 
                          onClick={() => setActiveTab('opening-times')} 
                          variant={activeTab === 'opening-times' ? 'default' : 'outline'}
                          className="flex-1 lg:flex-initial lg:min-w-[140px] rounded-full"
                        >
                          Opening times
                        </Button>
                        <Button 
                          onClick={() => setActiveTab('reviews')} 
                          variant={activeTab === 'reviews' ? 'default' : 'outline'}
                          className="flex-1 lg:flex-initial lg:min-w-[140px] rounded-full"
                        >
                          Reviews
                        </Button>
                      </div>
                    </div>

                    {activeTab === 'services' && (
                      <div className="space-y-4">
                        <h3 className="text-lg lg:text-xl font-semibold mb-4">Services</h3>
                        {selectedProvider.services && selectedProvider.services.length > 0 ? (
                          selectedProvider.services.map((service) => (
                            <div key={service.id} className="flex justify-between items-center p-3 lg:p-4 border rounded-xl">
                              <div className="flex-1 pr-2">
                                <h4 className="font-semibold text-sm lg:text-base">{service.name}</h4>
                                {service.description && <p className="text-xs lg:text-sm text-muted-foreground">{service.description}</p>}
                                <p className="text-xs text-muted-foreground mt-1">{service.duration_min} mins</p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="font-semibold text-sm lg:text-base mb-2">£{service.price.toFixed(2)}</p>
                                <Button size="sm" className="text-xs" onClick={() => navigate(`/book/${selectedProvider.id}/service/${service.id}`)}>Book</Button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-muted-foreground text-sm">No services available</p>
                        )}
                      </div>
                    )}

                    {activeTab === 'opening-times' && (
                      <div>
                        <h3 className="text-lg lg:text-xl font-semibold mb-6">Opening times</h3>
                        <div className="space-y-3">
                          {[0, 1, 2, 3, 4, 5, 6].map((d) => {
                            const oh = selectedProvider.openingHours?.find(h => h.weekday === d);
                            const isClosed = !oh;
                            const currentDay = new Date().getDay();
                            const isCurrentDay = d === currentDay;
                            return (
                              <div key={d} className={`flex items-center justify-between rounded-xl px-3 lg:px-4 py-2.5 lg:py-3 ${isCurrentDay ? 'bg-blue-50 border-2 border-blue-200' : 'bg-muted'}`}>
                                <div className="flex items-center gap-2 lg:gap-3">
                                  <span className={`h-2.5 w-2.5 rounded-full ${isClosed ? 'bg-gray-400' : 'bg-green-500'}`} />
                                  <span className="font-medium text-sm lg:text-base">{getDayName(d)}</span>
                                </div>
                                <span className="text-sm lg:text-base">{oh ? `${formatTime(oh.start_time)} - ${formatTime(oh.end_time)}` : 'Closed'}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activeTab === 'reviews' && (
                      <div>
                        <h3 className="text-xl font-semibold mb-6">Reviews</h3>
                        {selectedProvider.reviews && selectedProvider.reviews.length > 0 ? (
                          <div className="space-y-4">
                            {selectedProvider.reviews.map((r) => (
                              <div key={r.id} className="border rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-2">
                                  {renderStars(r.rating)}
                                  <span className="text-sm text-muted-foreground">{new Date(r.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" })}</span>
                                </div>
                                {r.full_name && <p className="text-sm font-medium">{r.full_name}</p>}
                                {r.review_text && <p className="text-sm text-muted-foreground">{r.review_text}</p>}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                              <Star className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <h3 className="font-semibold text-foreground mb-2">No reviews yet</h3>
                            <p className="text-sm text-muted-foreground">Be the first to share your experience!</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
