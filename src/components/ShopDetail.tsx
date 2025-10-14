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
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  country: string;
  logo_path?: string;
}

export const ShopDetail = () => {
  const { shopSlug, shopId } = useParams();
  const navigate = useNavigate();
  const [shop, setShop] = useState<ShopDetails | null>(null);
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
          .select('id, name, description, logo_url, profile_image_path, city, postcode, line1, category')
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

            // Get profile image URL if path exists
            const profileImageUrl = business.profile_image_path
              ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/business-images/${business.profile_image_path}`
              : null;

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
    return new Date(`1970-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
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

        {/* Shop Header Section */}
        <div className="mb-8">
          {/* Shop Name Above */}
          <h1 className="text-4xl font-bold mb-6">{shop.name}</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Left Side - Shop Details in Card Container */}
            <div className="bg-white rounded-2xl border shadow-sm p-6">
              <div className="flex gap-6">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-white flex-shrink-0 border-2 border-gray-100">
                  {shop.logo_path ? (
                    <img 
                      src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${shop.logo_path}`}
                      alt={`${shop.name} logo`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20 flex items-center justify-center">
                      <Building2 className="w-8 h-8 text-primary/60" />
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-3">
                  <div className="flex items-start">
                    <MapPin className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5 text-primary" />
                    <div>
                      <h3 className="font-semibold mb-1">Address</h3>
                      <p className="text-sm text-muted-foreground whitespace-nowrap">
                        {[shop.line1, shop.line2, shop.city, shop.postcode].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-5 h-5 mr-3 text-primary" />
                    <div>
                      <h3 className="font-semibold mb-1">Service Providers</h3>
                      <div className="flex gap-2 mt-2">
                        {providers.slice(0, 5).map((provider, index) => {
                          const placeholderImages = [provider1, provider2, provider3];
                          const providerImage = provider.profile_image_url || placeholderImages[index % placeholderImages.length];
                          return (
                            <div key={provider.id} className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-200">
                              <img 
                                src={providerImage}
                                alt={provider.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          );
                        })}
                        {providers.length > 5 && (
                          <div className="w-10 h-10 rounded-full bg-gray-200 border-2 border-gray-300 flex items-center justify-center">
                            <span className="text-xs font-semibold text-gray-600">+{providers.length - 5}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right Side - Shop Images Gallery */}
            <div className="grid grid-cols-2 gap-3">
              {/* Large image on top spanning full width */}
              <div className="col-span-2">
                {(shop as any).image_1_path ? (
                  <img 
                    src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_1_path}`}
                    alt="Shop interior"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                ) : (
                  <img 
                    src={shopImage1} 
                    alt="Shop interior"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                )}
              </div>
              {/* Two smaller images on bottom row */}
              {(shop as any).image_2_path ? (
                <img 
                  src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_2_path}`}
                  alt="Shop services"
                  className="w-full h-32 object-cover rounded-lg"
                />
              ) : (
                <img 
                  src={shopImage2} 
                  alt="Shop services"
                  className="w-full h-32 object-cover rounded-lg"
                />
              )}
              {(shop as any).image_3_path ? (
                <img 
                  src={`https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${(shop as any).image_3_path}`}
                  alt="Shop atmosphere"
                  className="w-full h-32 object-cover rounded-lg"
                />
              ) : (
                <img 
                  src={shopImage3} 
                  alt="Shop atmosphere"
                  className="w-full h-32 object-cover rounded-lg"
                />
              )}
            </div>
          </div>
        </div>

        {/* Providers Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-6">Choose Your Service Provider</h2>
          
          {providers.length === 0 ? (
            <div className="bg-white rounded-2xl border shadow-sm p-12 text-center">
              <Users className="w-20 h-20 text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-semibold mb-3">No Providers Available</h3>
              <p className="text-muted-foreground">This shop doesn't have any active service providers at the moment.</p>
            </div>
          ) : (
            <div className="p-8">
              {/* Provider Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
                {providers.map((provider, index) => {
                  const placeholderImages = [provider1, provider2, provider3];
                  const providerImage = provider.profile_image_url || placeholderImages[index % placeholderImages.length];
                  const isSelected = selectedProvider?.id === provider.id;
                  const status = getProviderStatus(provider);
                  
                  return (
                    <div
                      key={provider.id}
                      className={`cursor-pointer transition-all duration-300 p-5 rounded-xl bg-white border ${
                        isSelected 
                          ? 'ring-2 ring-primary border-primary' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleProviderSelection(provider)}
                    >
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className={`w-24 h-24 rounded-full overflow-hidden border-4 transition-all duration-300 ${
                          isSelected ? 'border-primary' : 'border-gray-200'
                        }`}>
                          <img 
                            src={providerImage}
                            alt={provider.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="w-full space-y-2">
                          <p className="font-semibold text-gray-900">{provider.name}</p>
                          
                          {provider.category && (
                            <Badge variant="outline" className="text-xs border-gray-300 text-gray-600">
                              {provider.category}
                            </Badge>
                          )}
                          
                          <p className={`text-xs font-medium ${status.isOpen ? 'text-green-600' : 'text-gray-500'}`}>
                            {status.message}
                          </p>
                          
                          {provider.averageRating > 0 && (
                            <div className="flex items-center justify-center gap-1 text-sm">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="font-medium">{provider.averageRating}</span>
                              <span className="text-muted-foreground text-xs">({provider.reviewCount})</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selected Provider Details */}
              {selectedProvider ? (
                <div className="border-t pt-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content - Services/Opening Times/Reviews */}
                    <div className="lg:col-span-2">
                      {/* Tab Navigation */}
                      <div className="flex space-x-4 mb-6">
                        <Button
                          onClick={() => setActiveTab('services')}
                          variant={activeTab === 'services' ? 'default' : 'outline'}
                          className={activeTab === 'services' ? 'bg-black text-white hover:bg-black/90' : 'text-black'}
                        >
                          Services
                        </Button>
                        <Button
                          onClick={() => setActiveTab('opening-times')}
                          variant={activeTab === 'opening-times' ? 'default' : 'outline'}
                          className={activeTab === 'opening-times' ? 'bg-black text-white hover:bg-black/90' : 'text-black'}
                        >
                          Opening times
                        </Button>
                        <Button
                          onClick={() => setActiveTab('reviews')}
                          variant={activeTab === 'reviews' ? 'default' : 'outline'}
                          className={activeTab === 'reviews' ? 'bg-black text-white hover:bg-black/90' : 'text-black'}
                        >
                          Reviews
                        </Button>
                      </div>

                      {/* Tab Content */}
                      {activeTab === 'services' && (
                        <div className="bg-white rounded-xl border p-6">
                          <h3 className="text-xl font-semibold text-gray-900 mb-4">Services</h3>
                          <div className="space-y-4">
                            {selectedProvider.services?.map((service) => (
                              <div key={service.id} className="flex items-center justify-between p-4 bg-white/5 backdrop-blur-sm rounded-xl border">
                                <div className="flex-1">
                                  <h4 className="font-semibold text-gray-900">{service.name}</h4>
                                  {service.description && (
                                    <p className="text-gray-600 text-sm mt-1">{service.description}</p>
                                  )}
                                  <p className="text-gray-500 text-sm mt-1">{service.duration_min} mins</p>
                                </div>
                                <div className="flex items-center gap-4">
                                  <span className="text-xl font-bold text-gray-900">£{service.price}</span>
                                  <Button
                                    onClick={() => handleServiceBook(service.id)}
                                    className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-2 rounded-lg"
                                  >
                                    Book
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeTab === 'opening-times' && (
                        <div className="bg-white rounded-xl border p-6">
                          <h3 className="text-xl font-semibold text-gray-900 mb-4">Opening Times</h3>
                          <div className="space-y-3">
                            {selectedProvider.openingHours?.map((hour) => (
                              <div key={hour.id} className="flex justify-between py-2 border-b border-gray-200 last:border-0">
                                <span className="text-gray-700">{getDayName(hour.weekday)}</span>
                                <span className="text-gray-900 font-medium">
                                  {formatTime(hour.start_time)} - {formatTime(hour.end_time)}
                                </span>
                              </div>
                            ))}
                            {(!selectedProvider.openingHours || selectedProvider.openingHours.length === 0) && (
                              <p className="text-gray-500">No opening hours available</p>
                            )}
                          </div>
                        </div>
                      )}

                      {activeTab === 'reviews' && (
                        <div className="bg-white rounded-xl border p-6">
                          <h3 className="text-xl font-semibold text-gray-900 mb-4">Reviews</h3>
                          <div className="space-y-6">
                            {selectedProvider.reviews?.map((review) => (
                              <div key={review.id} className="border-b border-gray-200 pb-6 last:border-0">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-gray-900">{review.full_name || 'Anonymous'}</span>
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
                                  <p className="text-gray-600 mb-2">{review.review_text}</p>
                                )}
                                <p className="text-gray-500 text-sm">
                                  {new Date(review.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            ))}
                            {(!selectedProvider.reviews || selectedProvider.reviews.length === 0) && (
                              <p className="text-gray-500">No reviews available</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Sidebar - Provider Info & Booking */}
                    <div className="lg:col-span-1">
                      <div className="bg-white rounded-xl border p-6 sticky top-4">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">{selectedProvider.name}</h3>
                        
                        {selectedProvider.reviewCount > 0 && (
                          <div className="flex items-center text-gray-600 mb-4">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < Math.floor(selectedProvider.averageRating || 0)
                                      ? 'fill-yellow-400 text-yellow-400' 
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="ml-2">{selectedProvider.averageRating} ({selectedProvider.reviewCount})</span>
                          </div>
                        )}

                        <Button
                          onClick={handleMainBook}
                          className="w-full bg-gray-900 hover:bg-gray-800 text-white py-3 rounded-lg mb-4"
                        >
                          Book now
                        </Button>

                        <div className="space-y-3 text-sm">
                          <h4 className="font-semibold text-gray-900">Additional information</h4>
                          <div className="flex items-center text-gray-600">
                            <div className="w-2 h-2 bg-gray-400 rounded-full mr-2"></div>
                            <span>Verified business by Reservet</span>
                          </div>
                          <div className="flex items-center text-green-600">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                            <span>Instant Confirmation</span>
                          </div>
                          <div className="flex items-center text-blue-600">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                            <span>Pay by app</span>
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