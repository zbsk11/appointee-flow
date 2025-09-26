import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Users, Clock, Star, Phone, Mail, Globe } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { LiquidGlassButton } from '@/components/ui/liquid-glass-button';
import { Navigation } from './Navigation';
import { Footer } from './Footer';

// Import placeholder images
import provider1 from '@/assets/provider-1.jpg';
import provider2 from '@/assets/provider-2.jpg';
import provider3 from '@/assets/provider-3.jpg';
import shopLogo from '@/assets/shop-logo.jpg';
import shopImage1 from '@/assets/shop-image-1.jpg';
import shopImage2 from '@/assets/shop-image-2.jpg';
import shopImage3 from '@/assets/shop-image-3.jpg';

interface ShopProvider {
  id: string;
  name: string;
  description?: string;
  logo_url?: string;
  city: string;
  postcode: string;
  line1: string;
  averageRating?: number;
  reviewCount?: number;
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
          .select('*')
          .in('id', businessIds);

        if (businessError) throw businessError;

        // Transform the data and fetch reviews for each provider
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

            return {
              id: business.id,
              name: business.name,
              description: business.description,
              logo_url: business.logo_url,
              city: business.city,
              postcode: business.postcode,
              line1: business.line1,
              averageRating: Math.round(averageRating * 10) / 10,
              reviewCount: ratings.length,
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

  const handleProviderSelect = (provider: ShopProvider) => {
    // Navigate to the provider's business detail page
    navigate(`/business/${provider.id}`);
  };

  const handleBack = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-primary/10 via-transparent to-white">
        <Navigation />
        <div className="container mx-auto px-4 pt-24">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-300 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white p-6 rounded-2xl shadow-lg">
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
      <div className="min-h-screen bg-gradient-to-b from-primary/10 via-transparent to-white">
        <Navigation />
        <div className="container mx-auto px-4 pt-24">
          <div className="text-center bg-white rounded-2xl shadow-lg p-8">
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
    <div className="min-h-screen bg-gradient-to-b from-primary/10 via-transparent to-white">
      <Navigation />
      
      <main className="container mx-auto px-4 pt-24 pb-16">
        {/* Back Button */}
        <Button 
          onClick={handleBack}
          variant="ghost" 
          className="mb-6 text-primary hover:bg-primary/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        {/* Shop Images Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex items-center gap-6 mb-6">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-100">
              <img 
                src={shopLogo} 
                alt={`${shop.name} logo`}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{shop.name}</h1>
              <div className="flex items-center text-gray-600 mb-1">
                <MapPin className="w-5 h-5 mr-2" />
                <span>{shop.line1}{shop.line2 && `, ${shop.line2}`}, {shop.city}, {shop.postcode}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Users className="w-5 h-5 mr-2" />
                <span>{providers.length} service provider{providers.length !== 1 ? 's' : ''} available</span>
              </div>
            </div>
          </div>
          
          {/* Shop Images Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <img 
              src={shopImage1} 
              alt="Shop interior"
              className="w-full h-48 object-cover rounded-lg"
            />
            <img 
              src={shopImage2} 
              alt="Shop services"
              className="w-full h-48 object-cover rounded-lg"
            />
            <img 
              src={shopImage3} 
              alt="Shop atmosphere"
              className="w-full h-48 object-cover rounded-lg"
            />
          </div>
        </div>

        {/* Providers Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose Your Service Provider</h2>
          
          {providers.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Providers Available</h3>
              <p className="text-gray-500">This shop doesn't have any active service providers at the moment.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              {/* Provider Slider */}
              <div className="flex justify-center gap-4 mb-8 overflow-x-auto pb-4">
                {providers.map((provider, index) => {
                  const placeholderImages = [provider1, provider2, provider3];
                  const providerImage = placeholderImages[index % placeholderImages.length];
                  
                  return (
                    <div
                      key={provider.id}
                      className={`flex-shrink-0 cursor-pointer transition-all duration-300 ${
                        selectedProvider?.id === provider.id 
                          ? 'transform scale-110' 
                          : 'hover:transform hover:scale-105'
                      }`}
                      onClick={() => setSelectedProvider(provider)}
                    >
                      <div className={`w-20 h-20 rounded-full overflow-hidden border-4 transition-all duration-300 ${
                        selectedProvider?.id === provider.id 
                          ? 'border-primary shadow-lg' 
                          : 'border-gray-200 hover:border-primary/50'
                      }`}>
                        <img 
                          src={providerImage}
                          alt={provider.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-sm text-center mt-2 font-medium text-gray-700">
                        {provider.name.split(' ')[0]}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Selected Provider Details */}
              {selectedProvider ? (
                <div className="border-t pt-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedProvider.name}</h3>
                      
                      {selectedProvider.description && (
                        <p className="text-gray-600 mb-4">{selectedProvider.description}</p>
                      )}

                      <div className="flex items-center text-gray-500 mb-3">
                        <MapPin className="w-4 h-4 mr-2" />
                        <span>{selectedProvider.line1}, {selectedProvider.city}, {selectedProvider.postcode}</span>
                      </div>

                      {selectedProvider.reviewCount > 0 && (
                        <div className="flex items-center text-gray-600 mb-4">
                          <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                          <span>{selectedProvider.averageRating} ({selectedProvider.reviewCount} review{selectedProvider.reviewCount !== 1 ? 's' : ''})</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <LiquidGlassButton 
                      onClick={() => handleProviderSelect(selectedProvider)}
                      className="flex-1"
                      variant="active"
                    >
                      View Services & Book
                    </LiquidGlassButton>
                    <LiquidGlassButton 
                      variant="default"
                      className="px-6"
                    >
                      Contact
                    </LiquidGlassButton>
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