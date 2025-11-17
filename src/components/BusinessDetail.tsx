import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, MapPin, Clock, CheckCircle, Phone, ArrowLeft, Instagram, Megaphone } from "lucide-react";
import { Music2 } from "lucide-react"; // TikTok icon
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { SnowEffect } from "./SnowEffect";
import { ReviewsSection } from "./ReviewsSection";
import { ShoutoutModal } from "./ShoutoutModal";
import { BusinessWithReviews } from "@/types/reservet";
import { getBusinessDetail } from "@/lib/supabase-queries";
import { supabase } from "@/integrations/supabase/client";

interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration_min: number;
  category_name?: string;
}

interface OpeningHour {
  weekday: number;
  start_time: string;
  end_time: string;
}

interface Review {
  id: string;
  rating: number;
  review_text: string | null;
  full_name: string | null;
  email: string | null;
  created_at: string;
  approved: boolean;
}

interface BusinessDetailData extends BusinessWithReviews {
  phone?: string;
  description?: string;
  instagram?: string;
  tiktok?: string;
  services: Service[];
  opening_hours: OpeningHour[];
  reviews: Review[];
  images?: Array<{ id: string; url: string; caption?: string }>;
}

const weekDays = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
];

const defaultPlaceholders = [
  "/placeholder-business.png",
  "/placeholder-business.png",
  "/placeholder-business.png"
];

export function BusinessDetail() {
  const { businessId, slug } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<BusinessDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("services");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [shoutoutOpen, setShoutoutOpen] = useState(false);
  const [shoutoutData, setShoutoutData] = useState<any>(null);
  const [isReplay, setIsReplay] = useState(false);

  console.log('BusinessDetail params:', { businessId, slug });

  const loadBusinessData = async () => {
    if (!businessId && !slug) return;
    
    try {
      const data = await getBusinessDetail(businessId || slug!);
      setBusiness(data);
      
      // Load active shoutout
      const now = new Date().toISOString();
      const { data: shoutouts, error } = await supabase
        .from("shoutouts")
        .select("*")
        .eq("business_id", data.id)
        .eq("enabled", true)
        .lte("start_time", now)
        .gte("end_time", now)
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) {
        console.error("Error loading shoutout:", error);
      } else if (shoutouts && shoutouts.length > 0) {
        const shoutout = shoutouts[0];
        setShoutoutData(shoutout);
        
        // Check if user has seen this shoutout in this session
        const sessionKey = `shoutout_seen_${shoutout.id}`;
        const hasSeenInSession = sessionStorage.getItem(sessionKey);
        
        // Auto-open if: not seen in session OR auto_open_every_visit is true
        if (!hasSeenInSession || shoutout.auto_open_every_visit) {
          setShoutoutOpen(true);
          setIsReplay(false);
          if (!hasSeenInSession) {
            sessionStorage.setItem(sessionKey, "true");
          }
        }
      }
    } catch (error) {
      console.error('Error loading business details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusinessData();
  }, [businessId, slug]);

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour24 = parseInt(hours);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const ampm = hour24 >= 12 ? 'pm' : 'am';
    return `${hour12}:${minutes}${ampm}`;
  };

  const formatPrice = (price: number) => {
    return `£${price.toFixed(0)}`;
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <Star className="h-4 w-4 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            </div>
          </div>
        );
      } else {
        stars.push(
          <Star key={i} className="h-4 w-4 text-gray-300" />
        );
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading business details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-brand-primary mb-4">Business not found</h2>
            <Button onClick={() => navigate('/')}>Return to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  const displayImages = business.images && business.images.length > 0
    ? business.images.slice(0, 3).map(img => img.url)
    : business.logo_url 
    ? [business.logo_url, ...defaultPlaceholders.slice(1)]
    : defaultPlaceholders;

  return (
    <div className="min-h-screen bg-white">
      <SnowEffect />
      <Navigation />
      
      {/* Dark gradient section - everything above tabs/category badge */}
      <div style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)' }}>
        <div className="max-w-7xl mx-auto lg:px-8 pt-24 pb-8">
          {/* Back Button and Business Name Row */}
          <div className="flex items-center justify-between py-8 mb-8 mx-4 lg:mx-0">
          <Button
            onClick={() => navigate('/')}
            variant="outline"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to search
          </Button>
          <h1 className="text-xl lg:text-4xl font-bold text-white drop-shadow-lg">{business.name}</h1>
        </div>

        {/* Mobile Layout */}
        <div className="lg:hidden">
          {/* Image Slider */}
          <div className="relative mb-4 px-6">
            <div 
              className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide rounded-2xl"
              onScroll={(e) => {
                const scrollLeft = e.currentTarget.scrollLeft;
                const itemWidth = e.currentTarget.offsetWidth;
                const index = Math.round(scrollLeft / itemWidth);
                setCurrentImageIndex(index);
              }}
            >
              {displayImages.map((img, index) => (
                <div key={index} className="w-full flex-shrink-0 snap-center">
                  <img
                    src={img}
                    alt={`${business.name} - ${index + 1}`}
                    className="w-full h-64 object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder-business.png";
                    }}
                  />
                </div>
              ))}
            </div>
            {/* Image Indicator */}
            <div className="absolute bottom-4 right-8 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
              {currentImageIndex + 1}/{displayImages.length}
            </div>
          </div>

          {/* About heading and Logo */}
          <div className="flex items-center justify-between px-6 mb-2">
            <h2 className="text-xl font-bold text-white">About</h2>
            {business.logo_url && (
              <img
                src={business.logo_url}
                alt={`${business.name} logo`}
                className="w-12 h-12 object-cover rounded-full border-2 border-border bg-white flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
          </div>

          {/* Description */}
          <div className="px-6 mb-4">
            <p className="text-xs text-muted-foreground">
              {business.description || (() => {
                const today = new Date().getDay();
                const todayHours = business.opening_hours?.find(h => h.weekday === today);
                if (todayHours) {
                  return `We are open today from ${formatTime(todayHours.start_time)} to ${formatTime(todayHours.end_time)}`;
                }
                return "Professional beauty services available";
              })()}
            </p>
            
            {/* Social Media and Shoutout Buttons */}
            <div className="flex gap-3 mt-4 flex-wrap pb-6">
              {business.instagram && (
                <a
                  href={business.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all"
                >
                  <Instagram className="h-4 w-4" />
                  <span className="text-sm font-medium">Instagram</span>
                </a>
              )}
              {business.tiktok && (
                <a
                  href={business.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background hover:bg-foreground/90 transition-all"
                >
                  <Music2 className="h-4 w-4" />
                  <span className="text-sm font-medium">TikTok</span>
                </a>
              )}
              {shoutoutData && shoutoutData.show_replay_button && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsReplay(true);
                    setShoutoutOpen(true);
                  }}
                  className="flex items-center gap-2"
                >
                  <Megaphone className="h-4 w-4" />
                  <span className="text-sm font-medium">Replay Shoutout</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Contact Info Card - Outside dark gradient */}
      <div className="lg:hidden">
        <div className="max-w-7xl mx-auto">
          {/* Contact Info Card - Full Width */}
          <div className="bg-white border-t border-b border-border px-6 py-6 space-y-6">
            {business.category && (
              <Badge 
                className="bg-brand-primary/20 text-brand-primary border-brand-primary/30 hover:bg-brand-primary/30"
              >
                {business.category}
              </Badge>
            )}
            
            {/* Contact Info */}
            <div className="space-y-4">
              {/* Address */}
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-brand-primary mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-brand-primary mb-1">Address</h3>
                  <p className="text-muted-foreground text-sm">
                    {[business.line1, business.city, business.postcode].filter(Boolean).join(", ")}
                  </p>
                </div>
              </div>

              {/* Phone Number */}
              {business.phone && (
                <div className="flex items-start space-x-3">
                  <Phone className="h-5 w-5 text-brand-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-brand-primary mb-1">Phone</h3>
                    <p className="text-muted-foreground text-sm">{business.phone}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Rating and Book Now Section */}
            <div className="border-t pt-6">
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex items-center">
                  {renderStars(business.avg_rating)}
                </div>
                <span className="font-semibold">{business.avg_rating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">({business.reviews_count})</span>
              </div>
              <Button 
                className="w-full mb-4" 
                size="lg"
                onClick={() => {
                  console.log('Book now clicked, business ID:', business.id);
                  console.log('Navigating to:', `/book/${business.id}`);
                  navigate(`/book/${business.id}`);
                }}
              >
                Book now
              </Button>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Closed - opens soon at 9:00am</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dark gradient section continues for desktop layout */}
      <div style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)' }}>
        <div className="max-w-7xl mx-auto lg:px-8 pb-8">
        {/* Desktop Layout */}
        <div className="hidden lg:block">
          <div className="mb-8 px-4 lg:px-0">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Left: Business Images */}
              <div className="lg:w-1/2">
                <div className="grid grid-cols-2 gap-4 h-96">
                  <div className="col-span-2">
                    <img
                      src={displayImages[0]}
                      alt={business.name}
                      className="w-full h-48 object-cover rounded-2xl bg-muted"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder-business.png";
                      }}
                    />
                  </div>
                  <img
                    src={displayImages[1] || defaultPlaceholders[1]}
                    alt={business.name}
                    className="w-full h-44 object-cover rounded-2xl bg-muted"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder-business.png";
                    }}
                  />
                  <img
                    src={displayImages[2] || defaultPlaceholders[2]}
                    alt={business.name}
                    className="w-full h-44 object-cover rounded-2xl bg-muted"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder-business.png";
                    }}
                  />
                </div>
              </div>

              {/* Right: Logo and Contact Info, Description, Rating */}
              <div className="lg:w-1/2 flex flex-col gap-6">
                {/* Combined Logo, Contact Info and Book Now Card */}
                <Card className="bg-white border border-border relative">
                  {business.category && (
                    <Badge 
                      className="absolute top-4 right-4 bg-brand-primary/20 text-brand-primary border-brand-primary/30 hover:bg-brand-primary/30"
                    >
                      {business.category}
                    </Badge>
                  )}
                  <CardContent className="p-6 space-y-6">
                    <div className="flex gap-6">
                      {/* Logo on Left */}
                      {business.logo_url && (
                        <div className="flex-shrink-0">
                          <img
                            src={business.logo_url}
                            alt={`${business.name} logo`}
                            className="w-32 h-32 object-cover rounded-full border-2 border-border bg-white"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      )}

                      {/* Contact Info on Right */}
                      <div className="flex-1 space-y-4">
                        {/* Address */}
                        <div className="flex items-start space-x-3">
                          <MapPin className="h-5 w-5 text-brand-primary mt-0.5 flex-shrink-0" />
                          <div>
                            <h3 className="font-semibold text-brand-primary mb-1">Address</h3>
                            <p className="text-muted-foreground text-sm">
                              {[business.line1, business.city, business.postcode].filter(Boolean).join(", ")}
                            </p>
                          </div>
                        </div>

                        {/* Phone Number */}
                        {business.phone && (
                          <div className="flex items-start space-x-3">
                            <Phone className="h-5 w-5 text-brand-primary mt-0.5 flex-shrink-0" />
                            <div>
                              <h3 className="font-semibold text-brand-primary mb-1">Phone</h3>
                              <p className="text-muted-foreground text-sm">{business.phone}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Rating and Book Now Section */}
                    <div className="border-t pt-6">
                      <div className="flex items-center space-x-2 mb-4">
                        <div className="flex items-center">
                          {renderStars(business.avg_rating)}
                        </div>
                        <span className="font-semibold">{business.avg_rating.toFixed(1)}</span>
                        <span className="text-sm text-muted-foreground">({business.reviews_count})</span>
                      </div>
                      <Button 
                        className="w-full mb-4" 
                        size="lg"
                        onClick={() => {
                          console.log('Book now clicked, business ID:', business.id);
                          console.log('Navigating to:', `/book/${business.id}`);
                          navigate(`/book/${business.id}`);
                        }}
                      >
                        Book now
                      </Button>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>Closed - opens soon at 9:00am</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Description */}
                {business.description && (
                  <div>
                    <h3 className="font-semibold text-white mb-2">About</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {business.description}
                    </p>
                    
                    {/* Social Media and Shoutout Buttons */}
                    <div className="flex gap-3 mt-4">
                      {business.instagram && (
                        <a
                          href={business.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all shadow-sm hover:shadow-md"
                        >
                          <Instagram className="h-4 w-4" />
                          <span className="text-sm font-medium">Instagram</span>
                        </a>
                      )}
                      {business.tiktok && (
                        <a
                          href={business.tiktok}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-foreground text-background hover:bg-foreground/90 transition-all shadow-sm hover:shadow-md"
                        >
                          <Music2 className="h-4 w-4" />
                          <span className="text-sm font-medium">TikTok</span>
                        </a>
                      )}
                      {shoutoutData && shoutoutData.show_replay_button && (
                        <Button
                          variant="outline"
                          size="default"
                          onClick={() => {
                            setIsReplay(true);
                            setShoutoutOpen(true);
                          }}
                          className="flex items-center gap-2"
                        >
                          <Megaphone className="h-4 w-4" />
                          <span className="text-sm font-medium">Replay Shoutout</span>
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {/* Rating */}
                {business.avg_rating > 0 && (
                  <div>
                    <h3 className="font-semibold text-brand-primary mb-2">Rating</h3>
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1">
                        {renderStars(business.avg_rating)}
                      </div>
                      <span className="text-lg font-semibold text-brand-primary">
                        {business.avg_rating.toFixed(1)}
                      </span>
                      <span className="text-muted-foreground">
                        ({business.reviews_count} reviews)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* White background section - from tabs onwards */}
      <div className="max-w-7xl mx-auto lg:px-8 pb-16">
        {/* Tabs */}
        <div className="sticky top-16 z-10 bg-white lg:bg-transparent lg:static flex justify-between gap-2 px-6 py-3 lg:py-0 lg:mb-8 lg:justify-start lg:space-x-4">
          <Button
            onClick={() => setActiveTab("services")}
            variant={activeTab === "services" ? "default" : "outline"}
            className={`flex-1 lg:flex-none text-sm lg:text-base ${activeTab === "services" ? "bg-black text-white hover:bg-black" : "text-black"}`}
          >
            Services
          </Button>
          <Button
            onClick={() => setActiveTab("hours")}
            variant={activeTab === "hours" ? "default" : "outline"}
            className={`flex-1 lg:flex-none text-sm lg:text-base ${activeTab === "hours" ? "bg-black text-white hover:bg-black" : "text-black"}`}
          >
            Opening times
          </Button>
          <Button
            onClick={() => setActiveTab("reviews")}
            variant={activeTab === "reviews" ? "default" : "outline"}
            className={`flex-1 lg:flex-none text-sm lg:text-base ${activeTab === "reviews" ? "bg-black text-white hover:bg-black" : "text-black"}`}
          >
            Reviews
          </Button>
        </div>

        {/* Tab Content */}
        <div className="lg:grid lg:grid-cols-3 lg:gap-8 lg:px-4">
          <div className="lg:col-span-2">
            {activeTab === "services" && (
              <div className="bg-white lg:border lg:rounded-lg w-full">
                <div className="px-6 py-6 lg:p-6">
                  <h2 className="text-lg lg:text-xl font-semibold text-brand-primary mb-6">Services</h2>
                  <div className="space-y-6">
                    {(() => {
                      // Group services by category
                      const servicesByCategory = business.services.reduce((acc, service) => {
                        const category = service.category_name || 'Other Services';
                        if (!acc[category]) {
                          acc[category] = [];
                        }
                        acc[category].push(service);
                        return acc;
                      }, {} as Record<string, Service[]>);

                      return Object.entries(servicesByCategory).map(([category, services]) => (
                        <div key={category}>
                          <h3 className="text-xs lg:text-sm font-semibold text-brand-primary/70 uppercase tracking-wide mb-4">
                            {category}
                          </h3>
                          <div className="space-y-4">
                            {services.map((service) => (
                              <div key={service.id} className="flex justify-between items-center p-4 lg:p-4 bg-white/5 backdrop-blur-sm rounded-xl border">
                                <div className="flex-1 pr-3">
                                  <h4 className="font-semibold text-brand-primary text-sm lg:text-sm mb-1">{service.name}</h4>
                                  {service.description && (
                                    <p className="text-xs lg:text-sm text-muted-foreground mb-1">{service.description}</p>
                                  )}
                                  <p className="text-xs lg:text-sm text-muted-foreground">{service.duration_min} mins</p>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <p className="font-semibold text-brand-primary text-sm lg:text-sm mb-2">{formatPrice(service.price)}</p>
                                  <Button 
                                    size="sm" 
                                    className="min-w-[60px] text-xs lg:text-sm px-3 py-1"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/book/${business.id}?serviceId=${service.id}`);
                                    }}
                                  >
                                    Book
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "hours" && (
              <div className="bg-white lg:border lg:rounded-lg w-full">
                <div className="px-6 py-6 lg:p-8">
                  <h2 className="text-lg lg:text-2xl font-semibold text-brand-primary mb-6">Opening times</h2>
                  <div className="space-y-3">
                    {weekDays.map((day, index) => {
                      const hours = business.opening_hours.find(h => h.weekday === index);
                      const isOpen = !!hours;
                      return (
                        <div key={day} className="flex justify-between items-center py-3 px-5 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                            <span className="text-gray-700 font-medium text-sm lg:text-base">{day}</span>
                          </div>
                          <span className="text-gray-900 text-sm lg:text-base">
                            {hours ? `${formatTime(hours.start_time)} - ${formatTime(hours.end_time)}` : 'Closed'}
                          </span>
                        </div>
                      );
                    })}
                    {business.opening_hours.length === 0 && (
                      <p className="text-gray-500 text-sm">No opening hours available</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="w-full">
                <ReviewsSection
                  businessId={business.id}
                  businessName={business.name}
                  reviews={business.reviews}
                  onReviewSubmitted={loadBusinessData}
                />
              </div>
            )}
          </div>

          {/* Sidebar - Desktop Only */}
          <div className="hidden lg:block space-y-6">
            <Card className="bg-white border">
              <CardHeader>
                <CardTitle className="text-brand-primary">Additional information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Instant Confirmation</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Pay by app</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Shoutout Modal */}
      {shoutoutData && (
        <ShoutoutModal
          isOpen={shoutoutOpen}
          onClose={() => setShoutoutOpen(false)}
          title={shoutoutData.title || "Announcement"}
          message={shoutoutData.message}
          businessLogo={business?.logo_url}
          businessName={business?.name || ""}
          durationSeconds={shoutoutData.display_duration_seconds}
          isReplay={isReplay}
        />
      )}

      </div>

      <Footer />
    </div>
  );
}