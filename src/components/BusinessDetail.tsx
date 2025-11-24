import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle, Clock, Instagram, MapPin, Megaphone, Phone, Star } from "lucide-react";
import { Music2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { SnowEffect } from "./SnowEffect";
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
  payment_method?: string;
  deposit_required?: boolean;
  deposit_amount?: number;
  booking_notice_min?: number;
  cancel_deadline_min?: number;
  reschedule_deadline_min?: number;
}

const defaultPlaceholders = [
  "/placeholder-business.png",
  "/placeholder-business.png",
  "/placeholder-business.png",
];

export function BusinessDetail() {
  const { businessId, slug } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<BusinessDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"services" | "hours" | "reviews">("services");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [shoutoutOpen, setShoutoutOpen] = useState(false);
  const [shoutoutData, setShoutoutData] = useState<any>(null);
  const [isReplay, setIsReplay] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!businessId && !slug) return;
      try {
        const data = await getBusinessDetail(businessId || slug!);
        setBusiness(data);

        const now = new Date().toISOString();
        const { data: shoutouts } = await supabase
          .from("shoutouts")
          .select("*")
          .eq("business_id", data.id)
          .eq("enabled", true)
          .lte("start_time", now)
          .gte("end_time", now)
          .order("created_at", { ascending: false })
          .limit(1);

        if (shoutouts && shoutouts.length > 0) {
          const shoutout = shoutouts[0];
          setShoutoutData(shoutout);
          const sessionKey = `shoutout_seen_${shoutout.id}`;
          const seen = sessionStorage.getItem(sessionKey);
          if (!seen || shoutout.auto_open_every_visit) {
            setShoutoutOpen(true);
            setIsReplay(false);
            if (!seen) sessionStorage.setItem(sessionKey, "true");
          }
        }
      } catch (e) {
        console.error("Error loading business details:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [businessId, slug]);

  const renderStars = (rating: number) => (
    <div className="flex items-center">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted"}`} />
      ))}
    </div>
  );

  const formatTime = (time: string) => {
    const [h, m] = time.split(":");
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? "pm" : "am";
    const display = hour % 12 || 12;
    return `${display}:${m}${ampm}`;
  };

  const formatPrice = (price: number) => `£${price.toFixed(2)}`;

  const getBusinessStatus = () => {
    if (!business.opening_hours || business.opening_hours.length === 0) {
      return { isOpen: false, message: 'Closed', nextChange: null };
    }

    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    const todayHours = business.opening_hours.find(h => h.weekday === currentDay);

    if (todayHours) {
      const [startH, startM] = todayHours.start_time.split(':').map(Number);
      const [endH, endM] = todayHours.end_time.split(':').map(Number);
      const startMins = startH * 60 + startM;
      const endMins = endH * 60 + endM;

      if (currentTime >= startMins && currentTime < endMins) {
        return { 
          isOpen: true, 
          message: 'Open', 
          nextChange: `Closes at ${formatTime(todayHours.end_time)}` 
        };
      } else if (currentTime < startMins) {
        return { 
          isOpen: false, 
          message: 'Closed', 
          nextChange: `Opens at ${formatTime(todayHours.start_time)}` 
        };
      }
    }

    // Find next open day
    for (let i = 1; i <= 7; i++) {
      const nextDay = (currentDay + i) % 7;
      const nextDayHours = business.opening_hours.find(h => h.weekday === nextDay);
      if (nextDayHours) {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return { 
          isOpen: false, 
          message: 'Closed', 
          nextChange: `Opens ${i === 1 ? 'tomorrow' : dayNames[nextDay]} at ${formatTime(nextDayHours.start_time)}` 
        };
      }
    }

    return { isOpen: false, message: 'Closed', nextChange: null };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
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
            <h2 className="text-2xl font-semibold text-primary mb-4">Business not found</h2>
            <Button onClick={() => navigate("/")}>Return to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  const displayImages = business.images && business.images.length > 0
    ? business.images.slice(0, 3).map((i) => i.url)
    : business.logo_url
    ? [business.logo_url, ...defaultPlaceholders.slice(1)]
    : defaultPlaceholders;

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* TOP (White): ends before tabs on desktop; ends before category badge on mobile */}
      <header className="relative bg-white">
        <div className="max-w-7xl mx-auto lg:px-8 pt-24 pb-10 lg:pb-16">
          {/* Mobile: Back button on left */}
          <div className="lg:hidden flex items-center justify-between py-6 mb-6 mx-4">
            <Button onClick={() => navigate("/browse")} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to search
            </Button>
          </div>

          {/* Desktop: Business name on left, back button on right */}
          <div className="hidden lg:flex items-start justify-between py-6 mb-6">
            <div className="space-y-3">
              <h1 className="text-4xl font-bold text-foreground">{business.name}</h1>
              <div className="flex items-center gap-3 text-sm">
                {/* Stars and rating */}
                <div className="flex items-center gap-1">
                  {renderStars(business.avg_rating)}
                  <span className="font-semibold ml-1">{business.avg_rating.toFixed(1)}</span>
                  <span className="text-muted-foreground">({business.reviews_count})</span>
                </div>

                <span className="text-muted-foreground">•</span>

                {/* Open/Closed status */}
                {(() => {
                  const status = getBusinessStatus();
                  return (
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${status.isOpen ? 'bg-green-500' : 'bg-red-500'}`} />
                      <span className={status.isOpen ? 'text-green-600' : 'text-red-600'}>
                        {status.message}
                      </span>
                      {status.nextChange && (
                        <span className="text-muted-foreground">- {status.nextChange}</span>
                      )}
                    </div>
                  );
                })()}

                <span className="text-muted-foreground">•</span>

                {/* Address */}
                <span className="text-muted-foreground">
                  {[business.line1, business.city].filter(Boolean).join(", ")}
                </span>

                {/* Get directions button */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([business.line1, business.city, business.postcode].filter(Boolean).join(", "))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline font-medium"
                >
                  Get directions
                </a>
              </div>
            </div>
            <Button onClick={() => navigate("/browse")} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to search
            </Button>
          </div>

          {/* Mobile images only */}
          <div className="lg:hidden">
            {/* Mobile status line - above images */}
            <div className="px-6 mb-4">
              <div className="flex items-center gap-2 text-xs flex-wrap">
                {/* Stars and rating */}
                <div className="flex items-center gap-1">
                  {renderStars(business.avg_rating)}
                  <span className="font-semibold ml-1">{business.avg_rating.toFixed(1)}</span>
                  <span className="text-muted-foreground">({business.reviews_count})</span>
                </div>

                <span className="text-muted-foreground">•</span>

                {/* Open/Closed status */}
                {(() => {
                  const status = getBusinessStatus();
                  return (
                    <div className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${status.isOpen ? 'bg-green-500' : 'bg-red-500'}`} />
                      <span className={status.isOpen ? 'text-green-600' : 'text-red-600'}>
                        {status.message}
                      </span>
                      {status.nextChange && (
                        <span className="text-muted-foreground">- {status.nextChange}</span>
                      )}
                    </div>
                  );
                })()}

                <span className="text-muted-foreground">•</span>

                {/* Address */}
                <span className="text-muted-foreground">
                  {[business.line1, business.city].filter(Boolean).join(", ")}
                </span>

                {/* Get directions button */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([business.line1, business.city, business.postcode].filter(Boolean).join(", "))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline font-medium"
                >
                  Get directions
                </a>
              </div>
            </div>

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
                  <div key={index} className="w-full flex-shrink-0 snap-center relative">
                    <img
                      src={img}
                      alt={`${business.name} - ${index + 1}`}
                      className="w-full h-64 object-cover"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder-business.png"; }}
                    />
                    {/* Gradient overlay at bottom */}
                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />
                  </div>
                ))}
              </div>
              
              {/* Logo - top left */}
              {business.logo_url && (
                <div className="absolute top-4 left-10">
                  <img
                    src={business.logo_url}
                    alt={`${business.name} logo`}
                    className="w-16 h-16 object-cover rounded-full border-2 border-white shadow-lg bg-white"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                  />
                </div>
              )}
              
              {/* Image counter badge - top right */}
              <div className="absolute top-4 right-10 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
                {currentImageIndex + 1}/{displayImages.length}
              </div>
              
              {/* Business name with category badge and description - bottom left */}
              <div className="absolute bottom-4 left-10 right-10 text-white z-10">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-xl font-bold drop-shadow-lg">{business.name}</h1>
                  {business.category && (
                    <Badge className="bg-primary/90 text-primary-foreground border-0 text-xs shadow-lg">{business.category}</Badge>
                  )}
                </div>
                {business.description && (
                  <p className="text-xs drop-shadow-md line-clamp-2">{business.description}</p>
                )}
              </div>
            </div>
          </div>

          {/* Desktop full top details */}
          <div className="hidden lg:block">
            <div className="flex flex-col lg:flex-row gap-8 px-4">
              <div className="lg:w-1/2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <img
                      src={displayImages[0] || defaultPlaceholders[0]}
                      alt={business.name}
                      className="w-full h-96 object-cover rounded-2xl bg-muted"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder-business.png"; }}
                    />
                  </div>
                  <img
                    src={displayImages[1] || defaultPlaceholders[1]}
                    alt={business.name}
                    className="w-full h-44 object-cover rounded-2xl bg-muted"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder-business.png"; }}
                  />
                  <img
                    src={displayImages[2] || defaultPlaceholders[2]}
                    alt={business.name}
                    className="w-full h-44 object-cover rounded-2xl bg-muted"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder-business.png"; }}
                  />
                </div>
              </div>
              <div className="lg:w-1/2 flex flex-col gap-6">
                <Card className="bg-white border border-border relative">
                  {business.category && (
                    <Badge className="absolute top-4 right-4 bg-primary/10 text-primary border-primary/20">{business.category}</Badge>
                  )}
                  <CardContent className="p-6 space-y-6">
                    <div className="flex gap-6">
                      {business.logo_url && (
                        <div className="flex-shrink-0">
                          <img
                            src={business.logo_url}
                            alt={`${business.name} logo`}
                            className="w-32 h-32 object-cover rounded-full border-2 border-border bg-white"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                          />
                        </div>
                      )}
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start space-x-3">
                          <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                          <div>
                            <h3 className="font-semibold text-primary mb-1">Address</h3>
                            <p className="text-muted-foreground text-sm">{[business.line1, business.city, business.postcode].filter(Boolean).join(", ")}</p>
                          </div>
                        </div>
                        {business.phone && (
                          <div className="flex items-start space-x-3">
                            <Phone className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                            <div>
                              <h3 className="font-semibold text-primary mb-1">Phone</h3>
                              <p className="text-muted-foreground text-sm">{business.phone}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="border-t pt-6">
                      <div className="flex items-center space-x-2 mb-4">
                        {renderStars(business.avg_rating)}
                        <span className="font-semibold">{business.avg_rating.toFixed(1)}</span>
                        <span className="text-muted-foreground">({business.reviews_count} reviews)</span>
                      </div>
                      <Button className="w-full" onClick={() => navigate(`/book/${business.id}`)}>Book Now</Button>
                    </div>
                  </CardContent>
                </Card>

                {business.description && (
                  <Card className="bg-white border border-border">
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-primary mb-4">About</h3>
                      <p className="text-muted-foreground leading-relaxed">{business.description}</p>
                      <div className="flex gap-3 flex-wrap mt-6">
                        {business.instagram && (
                          <a href={business.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all">
                            <Instagram className="h-4 w-4" />
                            <span className="text-sm font-medium">Instagram</span>
                          </a>
                        )}
                        {business.tiktok && (
                          <a href={business.tiktok} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background hover:bg-foreground/90 transition-all">
                            <Music2 className="h-4 w-4" />
                            <span className="text-sm font-medium">TikTok</span>
                          </a>
                        )}
                        {shoutoutData && shoutoutData.show_replay_button && (
                          <Button variant="outline" size="sm" onClick={() => { setIsReplay(true); setShoutoutOpen(true); }} className="flex items-center gap-2">
                            <Megaphone className="h-4 w-4" />
                            <span className="text-sm font-medium">Replay Shoutout</span>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
          <div className="hidden lg:block h-20" />
        </div>
      </header>

      {/* WHITE: mobile contact card + tabs/content */}
      <main className="bg-white">
        {/* Mobile contact card */}
        <section className="lg:hidden">
          <div className="mx-4 px-6 py-6 space-y-5 -mt-4 bg-white rounded-t-3xl shadow-sm">
            {/* Address and Phone */}
            <div className="space-y-2 pt-4">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-foreground text-xs mb-0.5">Address</p>
                  <p className="text-xs text-muted-foreground">{[business.line1, business.city, business.postcode].filter(Boolean).join(", ")}</p>
                </div>
              </div>
              {business.phone && (
                <div className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-foreground text-xs mb-0.5">Phone</p>
                    <p className="text-xs text-muted-foreground">{business.phone}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2">
              {renderStars(business.avg_rating)}
              <span className="font-semibold text-sm">{business.avg_rating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">({business.reviews_count})</span>
            </div>

            {/* Book Now Button */}
            <Button className="w-full" onClick={() => navigate(`/booking/${business.id}`)}>
              Book now
            </Button>
          </div>
        </section>

        {/* Tabs */}
        <section className="max-w-7xl mx-auto lg:px-8 pb-16 lg:pt-24">
          <div className="sticky top-16 z-10 bg-white border-b border-border lg:static lg:border-b-0 lg:border-transparent flex justify-between gap-2 px-6 py-3 lg:py-0 lg:mt-4 lg:mb-10 lg:justify-start lg:space-x-4">
            <Button onClick={() => setActiveTab("services")} variant={activeTab === "services" ? "default" : "outline"} className={`flex-1 lg:flex-none text-sm lg:text-base ${activeTab === "services" ? "bg-primary text-primary-foreground" : "text-foreground"}`}>Services</Button>
            <Button onClick={() => setActiveTab("hours")} variant={activeTab === "hours" ? "default" : "outline"} className={`flex-1 lg:flex-none text-sm lg:text-base ${activeTab === "hours" ? "bg-primary text-primary-foreground" : "text-foreground"}`}>Opening times</Button>
            <Button onClick={() => setActiveTab("reviews")} variant={activeTab === "reviews" ? "default" : "outline"} className={`flex-1 lg:flex-none text-sm lg:text-base ${activeTab === "reviews" ? "bg-primary text-primary-foreground" : "text-foreground"}`}>Reviews</Button>
          </div>

          <div className="lg:grid lg:grid-cols-3 lg:gap-8 lg:px-4">
            <div className="lg:col-span-2 lg:pr-4">
              {activeTab === "services" && (
                <div className="bg-white lg:border lg:rounded-lg w-full">
                  <div className="px-6 py-6 lg:p-6">
                    <h2 className="text-lg lg:text-xl font-semibold text-primary mb-6">Services</h2>
                    <div className="space-y-6">
                      {(() => {
                        const servicesByCategory = business.services.reduce((acc, service) => {
                          const cat = service.category_name || "Other Services";
                          if (!acc[cat]) acc[cat] = [] as Service[];
                          acc[cat].push(service);
                          return acc;
                        }, {} as Record<string, Service[]>);
                        return Object.entries(servicesByCategory).map(([category, services]) => (
                          <div key={category}>
                            <h3 className="text-xs lg:text-sm font-semibold text-primary/70 uppercase tracking-wide mb-4">{category}</h3>
                            <div className="space-y-4">
                              {services.map((service) => (
                                <div key={service.id} className="flex justify-between items-center p-4 bg-white rounded-xl border">
                                  <div className="flex-1 pr-3">
                                    <h4 className="font-semibold text-primary text-sm mb-1">{service.name}</h4>
                                    {service.description && <p className="text-xs text-muted-foreground mb-1">{service.description}</p>}
                                    <p className="text-xs text-muted-foreground">{service.duration_min} mins</p>
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <p className="font-semibold text-primary text-sm mb-2">{formatPrice(service.price)}</p>
                                    <Button size="sm" className="min-w-[60px] text-xs px-3 py-1" onClick={(e) => { e.stopPropagation(); navigate(`/book/${business.id}/service/${service.id}`); }}>Book</Button>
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
                  <div className="px-6 py-6 lg:p-6">
                    <h2 className="text-lg lg:text-xl font-semibold text-foreground mb-6">Opening times</h2>
                    <div className="space-y-3">
                      {[0, 1, 2, 3, 4, 5, 6].map((d) => {
                        const oh = business.opening_hours?.find((h) => h.weekday === d);
                        const formatter = new Intl.DateTimeFormat(undefined, { weekday: "long" });
                        const day = formatter.format(new Date(2020, 5, d + 7));
                        const isClosed = !oh;
                        return (
                          <div key={d} className="flex items-center justify-between text-sm bg-muted rounded-xl px-4 py-3">
                            <div className="flex items-center gap-3">
                              <span className={`h-2.5 w-2.5 rounded-full ${isClosed ? 'bg-gray-400' : 'bg-green-500'}`} />
                              <span className={`font-medium ${isClosed ? 'text-muted-foreground' : 'text-foreground'}`}>{day}</span>
                            </div>
                            <span className={`font-medium ${isClosed ? 'text-muted-foreground' : 'text-foreground'}`}>
                              {oh ? `${formatTime(oh.start_time)} - ${formatTime(oh.end_time)}` : 'Closed'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="bg-white lg:border lg:rounded-lg w-full">
                  <div className="px-6 py-6 lg:p-6">
                    <h2 className="text-lg lg:text-xl font-semibold text-primary mb-6">Reviews</h2>
                    <div className="space-y-4">
                      {business.reviews && business.reviews.length > 0 ? (
                        business.reviews.map((r) => (
                          <div key={r.id} className="border rounded-md p-4">
                            <div className="flex items-center gap-2 mb-1">
                              {renderStars(r.rating)}
                              <span className="text-sm text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
                            </div>
                            {r.full_name && <p className="text-sm font-medium">{r.full_name}</p>}
                            {r.review_text && <p className="text-sm text-muted-foreground">{r.review_text}</p>}
                          </div>
                        ))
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
                  </div>
                </div>
              )}
            </div>
            
            {/* Sticky Booking Info Sidebar - Desktop Only */}
            <aside className="hidden lg:block">
              <div className="sticky top-24">
                <Card className="border border-border">
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="font-semibold text-lg mb-4">Booking Information</h3>
                      
                      <div className="space-y-3">
                        {/* Confirmation Type */}
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                          <p className="text-sm text-foreground">
                            {business.payment_method === 'pay_at_venue' && !business.deposit_required
                              ? 'Pending approval'
                              : 'Instant Confirmation'}
                          </p>
                        </div>

                        {/* Payment Method */}
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0" />
                          <p className="text-sm text-foreground">
                            {business.deposit_required 
                              ? `Deposit required (${business.deposit_amount ? `£${business.deposit_amount.toFixed(2)}` : 'Amount TBD'})`
                              : business.payment_method === 'pay_at_venue' 
                              ? 'Pay at venue' 
                              : 'Pay by app'}
                          </p>
                        </div>

                        {/* Booking Notice */}
                        {business.booking_notice_min && business.booking_notice_min > 0 && (
                          <div className="flex items-center gap-3">
                            <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                            <p className="text-sm text-foreground">
                              Book at least {business.booking_notice_min >= 60 
                                ? `${Math.floor(business.booking_notice_min / 60)} hour${Math.floor(business.booking_notice_min / 60) > 1 ? 's' : ''}` 
                                : `${business.booking_notice_min} mins`} ahead
                            </p>
                          </div>
                        )}

                        {/* Cancellation Policy */}
                        {business.cancel_deadline_min !== null && business.cancel_deadline_min !== undefined && (
                          <div className="flex items-center gap-3">
                            <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                            <p className="text-sm text-foreground">
                              {business.cancel_deadline_min === 0 
                                ? 'Cancel anytime'
                                : `Cancel up to ${business.cancel_deadline_min >= 60 
                                  ? `${Math.floor(business.cancel_deadline_min / 60)} hour${Math.floor(business.cancel_deadline_min / 60) > 1 ? 's' : ''}` 
                                  : `${business.cancel_deadline_min} mins`} before`}
                            </p>
                          </div>
                        )}

                        {/* Reschedule Policy */}
                        {business.reschedule_deadline_min !== null && business.reschedule_deadline_min !== undefined && (
                          <div className="flex items-center gap-3">
                            <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                            <p className="text-sm text-foreground">
                              {business.reschedule_deadline_min === 0 
                                ? 'Reschedule anytime'
                                : `Reschedule up to ${business.reschedule_deadline_min >= 60 
                                  ? `${Math.floor(business.reschedule_deadline_min / 60)} hour${Math.floor(business.reschedule_deadline_min / 60) > 1 ? 's' : ''}` 
                                  : `${business.reschedule_deadline_min} mins`} before`}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <Button className="w-full" onClick={() => navigate(`/booking/${business.id}`)}>
                      Book Now
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </aside>
          </div>
        </section>
      </main>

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

      <Footer />
    </div>
  );
}
