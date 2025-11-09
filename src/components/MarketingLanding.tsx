import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, TrendingUp, BarChart3, CheckCircle, Quote, Sparkles, Gift, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import dashboardHero from "@/assets/dashboard-hero.jpg";
import teamPhoto from "@/assets/team-photo.jpg";
import devicesMockup from "@/assets/devices-mockup.jpg";
import featureBooking from "@/assets/feature-booking.jpg";
import featureAnalytics from "@/assets/feature-analytics.jpg";
import featureAutomation from "@/assets/feature-automation.jpg";
import featureClients from "@/assets/feature-clients.jpg";
import holidayCta from "@/assets/holiday-cta-hero.jpg";

export function MarketingLanding() {
  const [isVisible, setIsVisible] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 420;
      scrollRef.current.scrollBy({
        left: direction === 'right' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const features = [
    {
      image: featureBooking,
      title: "Smart Booking",
      description: "Automate your scheduling with intelligent booking flows. Let customers book instantly while you manage everything from one elegant dashboard."
    },
    {
      image: featureAnalytics,
      title: "Analytics",
      description: "Real-time insights into your business performance. Track bookings, revenue, and customer behavior with beautiful visualizations."
    },
    {
      image: featureAutomation,
      title: "Automation",
      description: "Save hours every week with automated confirmations, reminders, and follow-ups. Focus on your business, not admin work."
    },
    {
      image: featureClients,
      title: "Client Management",
      description: "Build lasting relationships with integrated customer profiles, booking history, and personalized communication tools."
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      {/* Christmas Deal Banner */}
      <div className="bg-gradient-to-r from-[hsl(355,78%,48%)] to-[hsl(355,78%,52%)] text-white py-4 px-4 text-center sticky top-0 z-50 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 flex-wrap">
          <Gift className="h-5 w-5 animate-pulse" />
          <p className="text-sm md:text-base font-medium tracking-wide">
            Holiday Special: Save <span className="font-bold">25%</span> on all annual plans
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-white text-[hsl(355,78%,48%)] hover:bg-white/95 border-0 font-semibold shadow-sm hover:shadow-md transition-all duration-300"
          >
            Claim Offer
          </Button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-20 px-6 md:px-8 bg-white">
        <div className="max-w-[1000px] mx-auto">
          <div 
            className={`text-center transition-all duration-1200 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <Badge variant="secondary" className="mb-10 px-5 py-2 text-sm font-medium rounded-full bg-gray-100 hover:bg-gray-100 text-gray-900 border-0">
              Beta
            </Badge>
            
            <h1 className="text-[56px] md:text-[88px] lg:text-[108px] font-medium text-gray-900 mb-8 tracking-[-0.03em] leading-[0.95] px-4">
              Your Seamless Booking Platform
            </h1>
            
            <p className="text-[17px] md:text-[21px] text-gray-600 mb-20 max-w-[680px] mx-auto leading-[1.5] font-normal px-4">
              Empower your business with intelligent reservation management. The complete platform for bookings, clients, and growth — all in one place.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-5 justify-center items-center mb-32">
              <Button 
                size="lg" 
                className="text-base px-9 py-6 bg-gray-900 text-white hover:bg-gray-800 transition-all duration-300 ease-out rounded-xl shadow-sm hover:shadow-md font-medium"
              >
                Get Started
              </Button>
              <Button 
                size="lg" 
                variant="ghost" 
                className="text-base px-9 py-6 hover:bg-gray-50 transition-all duration-300 ease-out rounded-xl font-medium text-gray-700"
              >
                Book a Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 md:px-8 bg-gray-50">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm font-medium text-gray-500 mb-4 tracking-wide uppercase">Features</p>
            <h2 className="text-[42px] md:text-[56px] font-medium text-gray-900 mb-20 tracking-[-0.02em] leading-[1.1]">
              What can Reservet do<br />for you?
            </h2>
          </div>

          <div className="relative">
            {canScrollLeft && (
              <button
                onClick={() => scroll('left')}
                className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 items-center justify-center rounded-full bg-white shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200"
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-5 w-5 text-gray-900" />
              </button>
            )}

            <div
              ref={scrollRef}
              onScroll={checkScroll}
              className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 scroll-smooth snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="flex-none w-[340px] md:w-[400px] snap-start group"
                >
                  <div className="bg-white rounded-3xl overflow-hidden border border-gray-200 hover:border-gray-300 transition-all duration-500 hover:shadow-xl h-full">
                    <div className="aspect-[4/5] overflow-hidden bg-gradient-to-br from-gray-100 to-gray-50">
                      <img
                        src={feature.image}
                        alt={feature.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                    <div className="p-8">
                      <h3 className="text-[24px] font-medium text-gray-900 mb-3 tracking-tight">
                        {feature.title}
                      </h3>
                      <p className="text-[15px] text-gray-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {canScrollRight && (
              <button
                onClick={() => scroll('right')}
                className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 items-center justify-center rounded-full bg-white shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200"
                aria-label="Scroll right"
              >
                <ChevronRight className="h-5 w-5 text-gray-900" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Animated Cards Showcase */}
      <section className="py-32 px-6 md:px-8 bg-white">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-[42px] md:text-[64px] font-medium text-gray-900 mb-6 tracking-[-0.02em] leading-[1.1]">
              Your business,<br />
              <span className="font-normal">reimagined.</span>
            </h2>
            <p className="text-[18px] md:text-[21px] text-gray-600 leading-relaxed font-light max-w-[600px] mx-auto">
              Everything you need to manage bookings, delight customers, and grow your business.
            </p>
          </div>

          {/* Stacked Cards Showcase */}
          <div className="relative h-[600px] md:h-[700px]">
            {/* Card 1 - Bottom Left */}
            <div 
              className="absolute left-0 bottom-0 w-[280px] md:w-[380px] h-[320px] md:h-[420px] bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl shadow-2xl border border-gray-200/50 p-8 transform hover:scale-105 transition-all duration-700 ease-out hover:shadow-3xl"
              style={{ 
                animation: 'float 6s ease-in-out infinite',
                animationDelay: '0s'
              }}
            >
              <div className="flex flex-col h-full">
                <div className="mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4">
                    <Calendar className="h-7 w-7 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-medium text-gray-900 mb-2">Smart Calendar</h3>
                  <p className="text-sm text-gray-600">Intelligent scheduling at your fingertips</p>
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-full h-32 bg-white/60 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                    <div className="grid grid-cols-7 gap-1 p-4">
                      {[...Array(28)].map((_, i) => (
                        <div 
                          key={i} 
                          className={`w-3 h-3 rounded ${i % 7 === 3 || i % 7 === 4 ? 'bg-blue-500' : 'bg-gray-200'}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2 - Center */}
            <div 
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[420px] h-[360px] md:h-[480px] bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl shadow-2xl border border-gray-200/50 p-8 transform hover:scale-105 transition-all duration-700 ease-out hover:shadow-3xl z-10"
              style={{ 
                animation: 'float 6s ease-in-out infinite',
                animationDelay: '2s'
              }}
            >
              <div className="flex flex-col h-full">
                <div className="mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-4">
                    <BarChart3 className="h-7 w-7 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-medium text-gray-900 mb-2">Analytics</h3>
                  <p className="text-sm text-gray-600">Real-time insights that matter</p>
                </div>
                <div className="flex-1 flex items-end">
                  <div className="w-full h-40 bg-white/60 rounded-2xl flex items-end justify-around p-4 backdrop-blur-sm gap-2">
                    {[60, 80, 45, 90, 70, 85, 65].map((height, i) => (
                      <div 
                        key={i}
                        className="flex-1 bg-gradient-to-t from-purple-500 to-pink-500 rounded-lg transition-all duration-500"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3 - Top Right */}
            <div 
              className="absolute right-0 top-0 w-[280px] md:w-[380px] h-[320px] md:h-[420px] bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl shadow-2xl border border-gray-200/50 p-8 transform hover:scale-105 transition-all duration-700 ease-out hover:shadow-3xl"
              style={{ 
                animation: 'float 6s ease-in-out infinite',
                animationDelay: '4s'
              }}
            >
              <div className="flex flex-col h-full">
                <div className="mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center mb-4">
                    <TrendingUp className="h-7 w-7 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-medium text-gray-900 mb-2">Growth</h3>
                  <p className="text-sm text-gray-600">Scale with confidence</p>
                </div>
                <div className="flex-1 flex items-center">
                  <div className="w-full space-y-3">
                    {[85, 92, 78].map((value, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex justify-between text-xs text-gray-600">
                          <span>Metric {i + 1}</span>
                          <span>{value}%</span>
                        </div>
                        <div className="w-full h-2 bg-white/60 rounded-full overflow-hidden backdrop-blur-sm">
                          <div 
                            className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-1000"
                            style={{ width: `${value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Testimonials Section */}
      <section className="py-40 px-6 md:px-8">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid md:grid-cols-3 gap-10">
            <div className="bg-white p-12 rounded-3xl border border-gray-200/50 hover:border-gray-300/80 transition-all duration-500 hover:shadow-xl group">
              <Quote className="h-10 w-10 text-gray-400 mb-8 group-hover:text-gray-900 transition-colors duration-500" />
              <p className="text-xl mb-10 text-gray-700 leading-relaxed font-light">
                "Reservet transformed our workflow — seamless and reliable. We've never been more organized."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-900 font-medium text-lg">
                  SM
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-lg">Sarah Mitchell</p>
                  <p className="text-base text-gray-500 font-light">Salon Owner</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-12 rounded-3xl border border-gray-200/50 hover:border-gray-300/80 transition-all duration-500 hover:shadow-xl group">
              <Quote className="h-10 w-10 text-gray-400 mb-8 group-hover:text-gray-900 transition-colors duration-500" />
              <p className="text-xl mb-10 text-gray-700 leading-relaxed font-light">
                "The best investment we've made for our business. Customer satisfaction has never been higher."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-900 font-medium text-lg">
                  JD
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-lg">James Davis</p>
                  <p className="text-base text-gray-500 font-light">Spa Director</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-12 rounded-3xl border border-gray-200/50 hover:border-gray-300/80 transition-all duration-500 hover:shadow-xl group">
              <Quote className="h-10 w-10 text-gray-400 mb-8 group-hover:text-gray-900 transition-colors duration-500" />
              <p className="text-xl mb-10 text-gray-700 leading-relaxed font-light">
                "Simple, elegant, and powerful. Reservet gives us everything we need without the complexity."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-900 font-medium text-lg">
                  AL
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-lg">Anna Lopez</p>
                  <p className="text-base text-gray-500 font-light">Clinic Manager</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Christmas CTA Section */}
      <section className="py-40 px-6 md:px-8 relative overflow-hidden bg-gradient-to-br from-red-50/30 via-white to-green-50/20">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-gray-900/5 backdrop-blur-sm text-gray-700 px-5 py-2.5 rounded-full mb-10 border border-gray-200/50">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium tracking-wide">Limited Time Offer</span>
          </div>
          <h2 className="text-5xl md:text-7xl font-extralight text-gray-900 mb-8 tracking-tight leading-[1.15]">
            This season, give your business<br />
            <span className="font-semibold">the gift of time.</span>
          </h2>
          <p className="text-2xl text-gray-600 mb-12 leading-relaxed font-light max-w-2xl mx-auto">
            Sign up before December 31st and save 25% on your first year.
          </p>
          <Button 
            size="lg" 
            className="text-base px-12 py-7 bg-[hsl(355,78%,48%)] text-white hover:bg-[hsl(355,78%,44%)] transition-all duration-500 ease-out hover:scale-[1.02] rounded-xl shadow-lg hover:shadow-2xl font-medium"
          >
            Unlock the Deal
          </Button>
          <div className="mt-10 flex items-center justify-center gap-8 text-base text-gray-500 font-light">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-40 px-6 md:px-8 bg-gray-50">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid md:grid-cols-2 gap-24 items-center">
            <div>
              <h2 className="text-5xl md:text-6xl font-extralight text-gray-900 mb-10 tracking-tight leading-[1.15]">
                Built for businesses<br />
                <span className="font-semibold">who care.</span>
              </h2>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed font-light">
                At Reservet, we believe managing reservations should be simple, smart, and stress-free. 
              </p>
              <p className="text-xl text-gray-600 leading-relaxed font-light">
                Our mission is to empower businesses with tools that make every booking effortless — so you can focus on what you do best.
              </p>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-gray-200/50">
              <img 
                src={teamPhoto} 
                alt="Reservet Team" 
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-40 px-6 md:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-5xl md:text-7xl font-extralight text-gray-900 mb-12 tracking-tight leading-[1.15]">
            Ready to transform<br />
            <span className="font-semibold">your business?</span>
          </h2>
          <Button 
            size="lg" 
            className="text-base px-12 py-7 bg-gray-900 text-white hover:bg-gray-800 transition-all duration-500 ease-out hover:scale-[1.02] rounded-xl shadow-lg hover:shadow-2xl font-medium group"
          >
            Get Started Today
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
