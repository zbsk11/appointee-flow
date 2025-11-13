import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Users, Clock, Star, Phone, Mail, Globe, Building2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Navigation } from './Navigation';
import { Footer } from './Footer';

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

  useEffect(() => {
    const fetchShopData = async () => {
      try {
        setLoading(true);
        
        // Fetch shop details
        let shopQuery = supabase.from('shops').select('*');
        
        if (shopSlug) {
          shopQuery = shopQuery.eq('slug', shopSlug);
        } else if (shopId) {
          shopQuery = shopQuery.eq('id', shopId);
        }
        
        const { data: shopData, error: shopError } = await shopQuery.single();
        
        if (shopError) throw shopError;
        setShop(shopData);

        // Fetch shop locations
        const { data: locationsData, error: locationsError } = await supabase
          .from('shop_locations')
          .select('*')
          .eq('shop_id', shopData.id)
          .order('label')
          .limit(1);

        if (locationsError) throw locationsError;
        if (locationsData && locationsData.length > 0) {
          setShopLocation(locationsData[0]);
        }

        // Fetch approved providers in this shop using shop_roster view
        const { data: providersData, error: providersError } = await supabase
          .from('v_shop_roster')
          .select('*')
          .eq('shop_id', shopData.id)
          .eq('status', 'approved');

        if (providersError) throw providersError;

        // Get detailed business information for each provider
        const businessIds = (providersData || []).map((p: any) => p.provider_id);
        const { data: businessData, error: businessError } = await supabase
          .from('businesses')
          .select('id, name, description, logo_url, logo_path, profile_image_path, profile_image_url, city, postcode, line1, category')
          .in('id', businessIds);

        if (businessError) throw businessError;

        // Transform the data and fetch reviews and opening hours for each provider
        const transformedProviders = await Promise.all(
          (businessData || []).map(async (business: any) => {
            // Fetch average rating and review count
            const { data: reviewStats } = await supabase
              .from('reviews')
              .select('rating')
              .eq('business_id', business.id)
              .eq('approved', true);

            const ratings = reviewStats?.map(r => r.rating) || [];
            const averageRating = ratings.length > 0 
              ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length 
              : 0;

            // Fetch opening hours
            const { data: hoursData } = await supabase
              .from('provider_opening_hours')
              .select('*')
              .eq('business_id', business.id)
              .order('weekday', { ascending: true });

            // Get profile image URL - try profile_image_path first, then logo_path
            let profileImageUrl = null;
            if (business.profile_image_path) {
              profileImageUrl = `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/business-images/${business.profile_image_path}`;
            } else if (business.profile_image_url) {
              profileImageUrl = business.profile_image_url;
            } else if (business.logo_path) {
              profileImageUrl = `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/business-images/${business.logo_path}`;
            } else if (business.logo_url) {
              profileImageUrl = business.logo_url;
            }

            return {
              id: business.id,
              name: business.name,
              description: business.description,
              logo_url: business.logo_url,
              profile_image_url: profileImageUrl,
              city: business.city,
              postcode: business.postcode,
              line1: business.line1,
              category: business.category,
              averageRating: Math.round(averageRating * 10) / 10,
              reviewCount: ratings.length,
              openingHours: hoursData || [],
            };
          })
        );

        setProviders(transformedProviders);
      } catch (error) {
        console.error('Error fetching shop data:', error);
        setError('Failed to load shop information');
      } finally {
        setLoading(false);
      }
    };

    fetchShopData();
  }, [shopSlug, shopId]);

  const fetchProviderDetails = async (providerId: string) => {
    try {
      // Fetch services
      const { data: servicesData, error: servicesError } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', providerId)
        .eq('active', true)
        .order('sort_order', { ascending: true });

      if (servicesError) throw servicesError;

      // Fetch opening hours
      const { data: hoursData, error: hoursError } = await supabase
        .from('provider_opening_hours')
        .select('*')
        .eq('business_id', providerId)
        .order('weekday', { ascending: true });

      if (hoursError) throw hoursError;

      // Fetch reviews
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
    setSelectedProvider(provider);
    setActiveTab('services');
    
    const details = await fetchProviderDetails(provider.id);
    if (details) {
      setSelectedProvider(prev => prev ? {
        ...prev,
        services: details.services,
        openingHours: details.openingHours,
        reviews: details.reviews
      } : null);
    }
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

  const getProviderStatus = (provider: ShopProvider) => {
    if (!provider.openingHours || provider.openingHours.length === 0) {
      return { isOpen: false, message: 'Hours not available' };
    }

    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    const todayHours = provider.openingHours.find(h => h.weekday === currentDay);
    
    if (todayHours) {
      const [startHours, startMinutes] = todayHours.start_time.split(':').map(Number);
      const [endHours, endMinutes] = todayHours.end_time.split(':').map(Number);
      const startTime = startHours * 60 + startMinutes;
      const endTime = endHours * 60 + endMinutes;

      if (currentTime >= startTime && currentTime < endTime) {
        return { isOpen: true, message: `Open until ${formatTime(todayHours.end_time)}` };
      }
    }

    // Find next opening
    for (let i = 1; i <= 7; i++) {
      const nextDay = (currentDay + i) % 7;
      const nextHours = provider.openingHours.find(h => h.weekday === nextDay);
      if (nextHours) {
        const dayName = getDayName(nextDay);
        return { isOpen: false, message: `Opens ${i === 1 ? 'tomorrow' : dayName} at ${formatTime(nextHours.start_time)}` };
      }
    }

    return { isOpen: false, message: 'Closed' };
  };

  const handleServiceBook = (serviceId: string) => {
    if (selectedProvider) {
      navigate(`/book/${selectedProvider.id}?service=${serviceId}`);
    }
  };

  const handleMainBook = () => {
    if (selectedProvider) {
      navigate(`/book/${selectedProvider.id}`);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 pt-24">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-300 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white p-6 rounded-2xl border">
                  <div className="h-20 bg-gray-300 rounded mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 pt-24">
          <div className="text-center bg-white rounded-2xl border p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Shop Not Found</h1>
            <p className="text-gray-600 mb-8">{error || 'The shop you are looking for does not exist.'}</p>
            <Button onClick={handleBack} variant="outline" className="border-primary text-primary hover:bg-primary/10">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:bg-background" style={{ background: 'linear-gradient(rgb(220, 238, 255) 0%, white 20%)' }}>
      <Navigation />
      
      <main className="container mx-auto px-4 pt-24 pb-16">
        {/* Back Button */}
        <Button 
          onClick={handleBack}
          variant="outline" 
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        {/* Shop Images & Info Section */}
        <div className="mb-8">
          {/* Mobile: Scrollable images with indicator */}
          <div className="lg:hidden relative mb-6">
            <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide rounded-3xl">
              {[
                (shop as any).image_1_path ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_1_path}` : shopImage1,
                (shop as any).image_2_path ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_2_path}` : shopImage2,
                (shop as any).image_3_path ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_3_path}` : shopImage3
              ].map((src, idx) => (
                <div key={idx} className="w-full flex-shrink-0 snap-center relative">
                  <img 
                    src={src}
                    alt={`Shop image ${idx + 1}`}
                    className="w-full h-[300px] object-cover rounded-3xl"
                  />
            {/* Black gradient fade at bottom */}
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/70 via-black/30 to-transparent rounded-b-3xl" />
          </div>
        ))}
      </div>
      
      {/* Shop Logo - Top Left */}
      <div className="absolute top-4 left-4 z-10">
        <div className="w-16 h-16 rounded-full overflow-hidden bg-white flex-shrink-0 border-2 border-white shadow-lg">
          {shop.logo_path ? (
            <img 
              src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${shop.logo_path}`}
              alt={`${shop.name} logo`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-primary/60" />
            </div>
          )}
        </div>
      </div>
      
      {/* Shop Name and Address - Bottom Left */}
      <div className="absolute bottom-4 left-4 z-10 flex flex-col text-white max-w-[80%]">
        <h2 className="text-lg font-bold mb-1 drop-shadow-lg">{shop.name}</h2>
        <div className="flex items-start">
          <MapPin className="w-3 h-3 mr-1 flex-shrink-0 mt-0.5 drop-shadow-lg" />
          <span className="text-xs drop-shadow-lg">
            {shopLocation ? [shopLocation.line1, shopLocation.line2, shopLocation.city, shopLocation.postcode].filter(Boolean).join(", ") : 'Location not available'}
          </span>
        </div>
      </div>
            
            {/* Image counter - Top Right */}
            <div className="absolute top-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
              1/3
            </div>
          </div>

          {/* Desktop: Grid Layout */}
          <div className="hidden lg:grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            {/* Large Image - Left Side */}
            <div className="lg:col-span-2 rounded-3xl overflow-hidden">
              {(shop as any).image_1_path ? (
                <img 
                  src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_1_path}`}
                  alt="Shop interior"
                  className="w-full h-[400px] object-cover"
                />
              ) : (
                <img 
                  src={shopImage1} 
                  alt="Shop interior"
                  className="w-full h-[400px] object-cover"
                />
              )}
            </div>
            
            {/* Smaller Images Grid - Right Side */}
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="rounded-3xl overflow-hidden">
                {(shop as any).image_2_path ? (
                  <img 
                    src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_2_path}`}
                    alt="Shop services"
                    className="w-full h-[192px] object-cover"
                  />
                ) : (
                  <img 
                    src={shopImage2} 
                    alt="Shop services"
                    className="w-full h-[192px] object-cover"
                  />
                )}
              </div>
              <div className="rounded-3xl overflow-hidden">
                {(shop as any).image_3_path ? (
                  <img 
                    src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_3_path}`}
                    alt="Shop atmosphere"
                    className="w-full h-[192px] object-cover"
                  />
                ) : (
                  <img 
                    src={shopImage3} 
                    alt="Shop atmosphere"
                    className="w-full h-[192px] object-cover"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Shop Info Card Below Images - Desktop Only */}
          <div className="hidden lg:block bg-white rounded-3xl p-4 md:p-6 shadow-sm">
            <div className="flex items-start gap-3 md:gap-6">
              {/* Shop Name and Address */}
              <div className="flex-1">
                <h1 className="text-xl md:text-3xl font-bold text-gray-900 mb-2">{shop.name}</h1>
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-3 h-3 md:w-4 md:h-4 mr-2" />
                  <span className="text-xs md:text-sm">
                    {shopLocation ? [shopLocation.line1, shopLocation.line2, shopLocation.city, shopLocation.postcode].filter(Boolean).join(", ") : 'Location not available'}
                  </span>
                </div>
              </div>

              {/* Shop Logo */}
              <div className="w-14 h-14 md:w-20 md:h-20 rounded-full md:rounded-2xl overflow-hidden bg-white flex-shrink-0 border-2 border-gray-100">
                {shop.logo_path ? (
                  <img 
                    src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${shop.logo_path}`}
                    alt={`${shop.name} logo`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20 flex items-center justify-center">
                    <Building2 className="w-5 h-5 md:w-8 md:h-8 text-primary/60" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Providers Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">Service Providers</h2>
          
          {providers.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-sm p-12 text-center">
              <Users className="w-20 h-20 text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-semibold mb-3">No Providers Available</h3>
              <p className="text-muted-foreground">This shop doesn't have any active service providers at the moment.</p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-sm p-2">
              {/* Provider Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6 mb-8">
                {providers.map((provider, index) => {
                  const placeholderImages = [provider1, provider2, provider3];
                  const providerImage = provider.profile_image_url || placeholderImages[index % placeholderImages.length];
                  const isSelected = selectedProvider?.id === provider.id;
                  const status = getProviderStatus(provider);
                  
                  return (
                    <div
                      key={provider.id}
                      className={`cursor-pointer transition-all duration-300 p-3 md:p-5 rounded-2xl border-2 ${
                        isSelected 
                          ? 'bg-primary/5 border-primary shadow-sm' 
                          : 'bg-gray-50 border-transparent hover:border-gray-200 hover:bg-white'
                      }`}
                      onClick={() => handleProviderSelection(provider)}
                    >
                      <div className="flex flex-col items-center text-center space-y-2 md:space-y-3">
                        <div className={`w-14 h-14 md:w-20 md:h-20 rounded-full overflow-hidden border-3 transition-all duration-300 ${
                          isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-gray-200'
                        }`}>
                          <img 
                            src={providerImage}
                            alt={provider.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="w-full space-y-1 md:space-y-2">
                          <p className="font-semibold text-gray-900 text-xs md:text-sm">{provider.name}</p>
                          
                          {provider.averageRating > 0 && (
                            <div className="flex items-center justify-center gap-1 text-xs md:text-sm">
                              <Star className="w-3 h-3 md:w-4 md:h-4 fill-yellow-400 text-yellow-400" />
                              <span className="font-medium">{provider.averageRating}</span>
                              <span className="text-muted-foreground text-[10px] md:text-xs">({provider.reviewCount})</span>
                            </div>
                          )}
                          
                          {/* Status indicator */}
                          <div className="flex items-center justify-center gap-1 md:gap-1.5 text-[10px] md:text-xs">
                            <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${status.isOpen ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                            <span className={status.isOpen ? 'text-green-700' : 'text-gray-600'}>
                              <span className="md:hidden">{status.isOpen ? 'Open' : 'Closed'}</span>
                              <span className="hidden md:inline">{status.message}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selected Provider Details */}
              {selectedProvider ? (
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content - Services/Opening Times/Reviews */}
                    <div className="lg:col-span-2">
                      {/* Tab Navigation */}
                      <div className="sticky top-16 z-10 bg-white lg:bg-transparent lg:static flex justify-center lg:justify-start gap-2 px-6 py-3 lg:py-0 lg:mb-8 lg:space-x-4">
                        <Button
                          onClick={() => setActiveTab('services')}
                          variant={activeTab === 'services' ? "default" : "outline"}
                          className={`flex-1 lg:flex-none text-sm lg:text-base ${activeTab === 'services' ? "bg-black text-white hover:bg-black" : "text-black"}`}
                        >
                          Services
                        </Button>
                        <Button
                          onClick={() => setActiveTab('opening-times')}
                          variant={activeTab === 'opening-times' ? "default" : "outline"}
                          className={`flex-1 lg:flex-none text-sm lg:text-base ${activeTab === 'opening-times' ? "bg-black text-white hover:bg-black" : "text-black"}`}
                        >
                          <span className="hidden md:inline">Opening times</span>
                          <span className="md:hidden">Hours</span>
                        </Button>
                        <Button
                          onClick={() => setActiveTab('reviews')}
                          variant={activeTab === 'reviews' ? "default" : "outline"}
                          className={`flex-1 lg:flex-none text-sm lg:text-base ${activeTab === 'reviews' ? "bg-black text-white hover:bg-black" : "text-black"}`}
                        >
                          Reviews
                        </Button>
                      </div>

                      {/* Tab Content */}
                      {activeTab === 'services' && (
                        <div className="w-full">
                          <div className="py-6 lg:p-0">
                            <h2 className="text-lg lg:text-xl font-semibold text-brand-primary mb-6">Services</h2>
                            <div className="space-y-4">
                              {selectedProvider.services?.map((service) => (
                                <div key={service.id} className="flex justify-between items-center p-4 lg:p-4 bg-white/5 backdrop-blur-sm rounded-xl border">
                                  <div className="flex-1 pr-3">
                                    <h4 className="font-semibold text-brand-primary text-sm lg:text-sm mb-1">{service.name}</h4>
                                    {service.description && (
                                      <p className="text-xs lg:text-sm text-muted-foreground mb-1">{service.description}</p>
                                    )}
                                    <p className="text-xs lg:text-sm text-muted-foreground">{service.duration_min} mins</p>
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <p className="font-semibold text-brand-primary text-sm lg:text-sm mb-2">£{service.price}</p>
                                    <Button 
                                      size="sm" 
                                      className="min-w-[60px] text-xs lg:text-sm px-3 py-1"
                                      onClick={() => handleServiceBook(service.id)}
                                    >
                                      Book
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'opening-times' && (
                        <div className="w-full">
                          <div className="py-6 lg:p-0">
                            <h2 className="text-lg lg:text-2xl font-semibold text-brand-primary mb-6">Opening times</h2>
                            <div className="space-y-3">
                              {getDayName ? [0, 1, 2, 3, 4, 5, 6].map((dayIndex) => {
                                const hour = selectedProvider.openingHours?.find(h => h.weekday === dayIndex);
                                const isOpen = !!hour;
                                return (
                                  <div key={dayIndex} className="flex justify-between items-center py-3 px-5 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-3">
                                      <div className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                                      <span className="text-gray-700 font-medium text-sm lg:text-base">{getDayName(dayIndex)}</span>
                                    </div>
                                    <span className="text-gray-900 text-sm lg:text-base">
                                      {hour ? `${formatTime(hour.start_time)} - ${formatTime(hour.end_time)}` : 'Closed'}
                                    </span>
                                  </div>
                                );
                              }) : null}
                              {(!selectedProvider.openingHours || selectedProvider.openingHours.length === 0) && (
                                <p className="text-gray-500 text-sm">No opening hours available</p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'reviews' && (
                        <div className="w-full">
                          <div className="py-6 lg:p-0">
                            <h2 className="text-lg lg:text-2xl font-semibold text-brand-primary mb-6">Reviews</h2>
                            <div className="space-y-4">
                              {selectedProvider.reviews?.map((review) => (
                                <div key={review.id} className="p-5 bg-gray-50 rounded-2xl">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="font-semibold text-gray-900">{review.full_name || 'Anonymous'}</span>
                                    <div className="flex items-center">
                                      {[...Array(5)].map((_, i) => (
                                        <Star
                                          key={i}
                                          className={`w-4 h-4 ${
                                            i < review.rating 
                                              ? 'fill-yellow-400 text-yellow-400' 
                                              : 'text-gray-300'
                                          }`}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                  {review.review_text && (
                                    <p className="text-gray-600 mb-2 text-sm">{review.review_text}</p>
                                  )}
                                  <p className="text-gray-500 text-xs">
                                    {new Date(review.created_at).toLocaleDateString()}
                                  </p>
                                </div>
                              ))}
                              {(!selectedProvider.reviews || selectedProvider.reviews.length === 0) && (
                                <div className="text-center py-12">
                                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                                    <Star className="h-8 w-8 text-muted-foreground" />
                                  </div>
                                  <h3 className="text-lg font-semibold mb-2">No reviews yet</h3>
                                  <p className="text-muted-foreground">Be the first to share your experience!</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Sidebar - Provider Info & Booking */}
                    <div className="hidden lg:block lg:col-span-1">
                      <div className="bg-gray-50 rounded-2xl p-6 sticky top-4 border-2 border-gray-200">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">{selectedProvider.name}</h3>
                        
                        {selectedProvider.reviewCount > 0 && (
                          <div className="flex items-center text-gray-600 mb-6">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-5 h-5 ${
                                    i < Math.floor(selectedProvider.averageRating || 0)
                                      ? 'fill-yellow-400 text-yellow-400' 
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="ml-2 font-semibold">{selectedProvider.averageRating} ({selectedProvider.reviewCount})</span>
                          </div>
                        )}

                        <Button
                          onClick={handleMainBook}
                          className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-xl mb-6 font-semibold text-lg"
                        >
                          Book now
                        </Button>

                        <div className="space-y-3 text-sm">
                          <div className="flex items-center text-gray-600">
                            <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                            <span>Verified business</span>
                          </div>
                          <div className="flex items-center text-gray-600">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                            <span>Instant Confirmation</span>
                          </div>
                          <div className="flex items-center text-gray-600">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                            <span>Secure Payment</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border-t pt-8 text-center">
                  <p className="text-gray-500">Select a service provider above to view their details</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};