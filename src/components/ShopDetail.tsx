import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Users, Clock, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Navigation } from './Navigation';
import { Footer } from './Footer';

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

        // Fetch approved providers in this shop
        const { data: providersData, error: providersError } = await supabase
          .from('shop_members')
          .select(`
            business_id,
            businesses (
              id,
              name,
              description,
              logo_url,
              city,
              postcode,
              line1
            )
          `)
          .eq('shop_id', shopData.id)
          .eq('status', 'approved');

        if (providersError) throw providersError;

        // Transform the data and fetch reviews for each provider
        const transformedProviders = await Promise.all(
          (providersData || []).map(async (item: any) => {
            const business = item.businesses;
            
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
      <div className="min-h-screen hero-gradient">
        <Navigation />
        <div className="container mx-auto px-4 pt-24">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-white/20 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="glass-card p-6 border border-white/20 rounded-xl">
                  <div className="h-20 bg-white/20 rounded mb-4"></div>
                  <div className="h-4 bg-white/20 rounded mb-2"></div>
                  <div className="h-3 bg-white/20 rounded w-2/3"></div>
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
      <div className="min-h-screen hero-gradient">
        <Navigation />
        <div className="container mx-auto px-4 pt-24">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white mb-4">Shop Not Found</h1>
            <p className="text-white/80 mb-8">{error || 'The shop you are looking for does not exist.'}</p>
            <Button onClick={handleBack} variant="outline" className="glass-card border-white/20">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen hero-gradient">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-500/20 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-pink-500/20 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>

      <Navigation />
      
      <main className="relative z-10 container mx-auto px-4 pt-24 pb-16">
        {/* Back Button */}
        <Button 
          onClick={handleBack}
          variant="ghost" 
          className="mb-6 text-white/80 hover:text-white hover:bg-white/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        {/* Shop Header */}
        <div className="glass-card p-8 border border-white/20 rounded-2xl mb-8">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-white mb-4">{shop.name}</h1>
              <div className="flex items-center text-white/80 mb-2">
                <MapPin className="w-5 h-5 mr-2" />
                <span>{shop.line1}{shop.line2 && `, ${shop.line2}`}, {shop.city}, {shop.postcode}</span>
              </div>
              <div className="flex items-center text-white/80">
                <Users className="w-5 h-5 mr-2" />
                <span>{providers.length} service provider{providers.length !== 1 ? 's' : ''} available</span>
              </div>
            </div>
          </div>
        </div>

        {/* Providers Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Choose Your Service Provider</h2>
          
          {providers.length === 0 ? (
            <div className="glass-card p-8 border border-white/20 rounded-2xl text-center">
              <Users className="w-16 h-16 text-white/40 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Providers Available</h3>
              <p className="text-white/60">This shop doesn't have any active service providers at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {providers.map((provider) => (
                <div
                  key={provider.id}
                  className="glass-card p-6 border border-white/20 rounded-xl cursor-pointer transition-all hover:border-primary/40 hover:bg-white/10 group"
                  onClick={() => handleProviderSelect(provider)}
                >
                  {/* Provider Logo */}
                  <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-white/20 transition-colors">
                    {provider.logo_url ? (
                      <img 
                        src={provider.logo_url} 
                        alt={`${provider.name} logo`}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-primary/30 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-lg">
                          {provider.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Provider Info */}
                  <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-primary transition-colors">
                    {provider.name}
                  </h3>
                  
                  {provider.description && (
                    <p className="text-white/70 text-sm mb-3 line-clamp-2">
                      {provider.description}
                    </p>
                  )}

                  <div className="flex items-center text-white/60 text-sm mb-3">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span>{provider.city}, {provider.postcode}</span>
                  </div>

                  {/* Rating */}
                  {provider.reviewCount > 0 && (
                    <div className="flex items-center text-white/70 text-sm mb-4">
                      <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                      <span>{provider.averageRating} ({provider.reviewCount} review{provider.reviewCount !== 1 ? 's' : ''})</span>
                    </div>
                  )}

                  {/* Action Button */}
                  <Button 
                    className="w-full mt-4 glass-card border-white/20 hover:border-primary/40 hover:bg-primary/20 text-white"
                    variant="outline"
                  >
                    View Services & Book
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};