import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, TrendingUp, BarChart3, CheckCircle, Quote, Sparkles, Gift, ArrowRight, ChevronLeft, ChevronRight, Star, Twitter, CreditCard } from "lucide-react";
import dashboardHero from "@/assets/dashboard-hero.jpg";
import teamPhoto from "@/assets/team-photo.jpg";
import devicesMockup from "@/assets/devices-mockup.jpg";
import featureBooking from "@/assets/feature-booking.jpg";
import featureAnalytics from "@/assets/feature-analytics.jpg";
import featureAutomation from "@/assets/feature-automation.jpg";
import featureClients from "@/assets/feature-clients.jpg";
import holidayCta from "@/assets/holiday-cta-hero.jpg";
import paymentPhone1 from "@/assets/payment-phone-1.png";
import paymentPhone2 from "@/assets/payment-phone-2.png";

export function MarketingLanding() {
  const [isVisible, setIsVisible] = useState(false);
  const [showStickyNav, setShowStickyNav] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    setIsVisible(true);
    
    const handleScroll = () => {
      setShowStickyNav(window.scrollY > 100);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-scroll effect for features
  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    let animationFrameId: number;
    let lastTimestamp = 0;
    const scrollSpeed = 0.5; // pixels per frame (slow speed)

    const autoScroll = (timestamp: number) => {
      if (!lastTimestamp) lastTimestamp = timestamp;
      const delta = timestamp - lastTimestamp;
      
      if (delta > 16) { // ~60fps
        if (scrollContainer.scrollLeft >= scrollContainer.scrollWidth / 2) {
          // Reset to start for infinite loop
          scrollContainer.scrollLeft = 0;
        } else {
          scrollContainer.scrollLeft += scrollSpeed;
        }
        lastTimestamp = timestamp;
      }
      
      animationFrameId = requestAnimationFrame(autoScroll);
    };

    animationFrameId = requestAnimationFrame(autoScroll);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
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
      {/* Christmas Deal Banner - Not Sticky */}
      <div className="bg-gradient-to-r from-[hsl(355,78%,48%)] to-[hsl(355,78%,52%)] text-white py-2 px-4 text-center border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <Gift className="h-4 w-4 animate-pulse" />
          <p className="text-xs md:text-sm font-medium">
            Holiday Special: Save <span className="font-bold">25%</span> on annual plans
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-white text-[hsl(355,78%,48%)] hover:bg-white/95 border-0 font-semibold text-xs py-1 px-3 h-auto shadow-sm hover:shadow-md transition-all duration-300"
          >
            Claim Offer
          </Button>
        </div>
      </div>
      
      {/* Sticky Glassmorphism Nav */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-[60] transition-all duration-500 ${
          showStickyNav 
            ? 'translate-y-0 opacity-100' 
            : '-translate-y-full opacity-0'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 md:px-6 pt-4 md:pt-6 pb-2 md:pb-3">
          <div className="bg-white/80 backdrop-blur-xl border border-gray-200/50 rounded-2xl shadow-lg px-4 md:px-6 py-3 md:py-4">
            <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-base md:text-lg text-gray-900">Reservet</span>
            </div>
              
              <div className="flex items-center gap-1">
                <a 
                  href="#home" 
                  className="text-xs md:text-sm font-medium text-gray-900 px-3 py-1.5 md:px-4 md:py-2 rounded-lg bg-gray-100 transition-all duration-300 hover:bg-gray-200"
                >
                  Home
                </a>
                <a 
                  href="#pricing" 
                  className="text-xs md:text-sm font-medium text-gray-600 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:text-gray-900 hover:bg-gray-100"
                >
                  Pricing
                </a>
                <a 
                  href="#faqs" 
                  className="text-xs md:text-sm font-medium text-gray-600 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:text-gray-900 hover:bg-gray-100"
                >
                  FAQs
                </a>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-16 md:pb-20 px-6 md:px-8 bg-white">
        <div className="max-w-[1000px] mx-auto">
          <div 
            className={`text-center transition-all duration-1200 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <Badge variant="secondary" className="mb-10 px-5 py-2 text-sm font-medium rounded-full bg-gray-100 hover:bg-gray-100 text-gray-900 border-0">
              Beta
            </Badge>
            
            <h1 className="text-[36px] md:text-[88px] lg:text-[108px] font-medium text-gray-900 mb-6 md:mb-8 tracking-[-0.03em] leading-[0.95] px-4">
              Your Seamless Booking Platform
            </h1>
            
            <p className="text-[12px] md:text-[21px] text-gray-600 mb-6 md:mb-20 max-w-[680px] mx-auto leading-[1.6] font-normal px-4">
              Empower your business with intelligent reservation management. The complete platform for bookings, clients, and growth — all in one place.
            </p>
            
            <div className="flex flex-row gap-3 md:gap-5 justify-center items-center mb-12 md:mb-32 px-4">
              <Button 
                size="lg" 
                className="text-sm md:text-base px-5 py-4 md:px-9 md:py-6 bg-gray-900 text-white hover:bg-gray-800 transition-all duration-300 ease-out rounded-xl shadow-sm hover:shadow-md font-medium"
              >
                Get Started
              </Button>
              <Button 
                size="lg" 
                variant="ghost" 
                className="text-sm md:text-base px-5 py-4 md:px-9 md:py-6 hover:bg-gray-50 transition-all duration-300 ease-out rounded-xl font-medium text-gray-700"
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
          <div className="text-center mb-8 md:mb-12">
            <p className="text-xs md:text-sm font-medium text-gray-500 mb-3 md:mb-4 tracking-wide uppercase">Features</p>
            <h2 className="text-[28px] md:text-[56px] font-medium text-gray-900 mb-12 md:mb-20 tracking-[-0.02em] leading-[1.1]">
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
              className="flex gap-6 overflow-x-auto scrollbar-hide pb-4"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {/* Duplicate features array for infinite scroll */}
              {[...features, ...features].map((feature, index) => (
                <div
                  key={index}
                  className="flex-none w-[280px] md:w-[400px] group"
                >
                  <div className="bg-white rounded-2xl md:rounded-3xl overflow-hidden border border-gray-200 hover:border-gray-300 transition-all duration-500 h-full">
                    <div className="aspect-[5/6] md:aspect-[4/5] overflow-hidden bg-gradient-to-br from-gray-100 to-gray-50">
                      <img
                        src={feature.image}
                        alt={feature.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                    <div className="p-5 md:p-8">
                      <h3 className="text-[18px] md:text-[24px] font-medium text-gray-900 mb-2 md:mb-3 tracking-tight">
                        {feature.title}
                      </h3>
                      <p className="text-[13px] md:text-[15px] text-gray-600 leading-relaxed">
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

      {/* Holiday CTA Hero */}
      <section className="py-12 md:py-20 px-6 md:px-8 bg-white">
        <div className="max-w-[1400px] mx-auto">
          <div className="relative rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl border border-gray-200/50 h-[420px] md:h-[600px]">
            <img 
              src={holidayCta} 
              alt="Join Reservet this holiday season" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent"></div>
            
            <div className="absolute inset-0 flex items-center px-6 md:px-16">
              <div className="max-w-[600px]">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-white px-3 py-1.5 md:px-4 md:py-2 rounded-full mb-6 md:mb-8 border border-white/20">
                  <Sparkles className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="text-xs md:text-sm font-medium">Holiday Special</span>
                </div>
                
                <h2 className="text-[24px] md:text-[64px] font-medium text-white mb-3 md:mb-6 tracking-[-0.02em] leading-[1.05]">
                  This season,<br />
                  give your business<br />
                  the gift of time.
                </h2>
                
                <p className="text-[11px] md:text-[21px] text-white/90 mb-5 md:mb-10 leading-relaxed font-light max-w-[500px]">
                  Sign up before December 31st and save 25% on your first year.
                </p>
                
                <div className="flex flex-row gap-2 md:gap-4">
                  <Button 
                    size="lg" 
                    className="text-xs md:text-base px-4 py-3 md:px-9 md:py-6 bg-[hsl(355,78%,48%)] text-white hover:bg-[hsl(355,78%,44%)] transition-all duration-300 ease-out rounded-xl shadow-lg hover:shadow-xl font-medium"
                  >
                    Claim Your Offer
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline"
                    className="text-xs md:text-base px-4 py-3 md:px-9 md:py-6 bg-white/10 backdrop-blur-md text-white border-white/30 hover:bg-white/20 transition-all duration-300 ease-out rounded-xl font-medium"
                  >
                    Watch Demo
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 md:py-32 px-6 md:px-8 bg-white relative overflow-hidden">
        {/* Blueprint Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
          {/* Grid pattern */}
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(to right, #6366f1 1px, transparent 1px),
              linear-gradient(to bottom, #6366f1 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }} />
          
          {/* Geometric circles and shapes */}
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            {/* Large circles */}
            <circle cx="15%" cy="20%" r="120" fill="none" stroke="#6366f1" strokeWidth="1" />
            <circle cx="15%" cy="20%" r="160" fill="none" stroke="#6366f1" strokeWidth="0.5" />
            <circle cx="85%" cy="60%" r="140" fill="none" stroke="#6366f1" strokeWidth="1" />
            <circle cx="85%" cy="60%" r="180" fill="none" stroke="#6366f1" strokeWidth="0.5" />
            
            {/* Diagonal lines */}
            <line x1="0" y1="0" x2="100%" y2="100%" stroke="#6366f1" strokeWidth="0.5" />
            <line x1="100%" y1="0" x2="0" y2="100%" stroke="#6366f1" strokeWidth="0.5" />
            
            {/* Small accent circles */}
            <circle cx="50%" cy="30%" r="8" fill="#6366f1" />
            <circle cx="70%" cy="70%" r="6" fill="#6366f1" />
            <circle cx="30%" cy="80%" r="5" fill="#6366f1" />
          </svg>
        </div>

        <div className="max-w-[1400px] mx-auto relative z-10">
          <div className="mb-12 md:mb-16">
            <p className="text-xs md:text-sm font-medium text-primary mb-3 md:mb-4 tracking-wide uppercase">Reviews</p>
            <h2 className="text-[28px] md:text-[48px] font-normal text-gray-900 mb-3 md:mb-4 tracking-tight leading-tight">
              Thousands of rave <span className="text-primary">reviews</span>
            </h2>
            <p className="text-[13px] md:text-[17px] text-gray-600 max-w-[600px] leading-relaxed">
              Explore reader feedback praising our ebook for its clarity, practicality, and transformative impact on their design skills.
            </p>
          </div>

          {/* Mobile: Staggered layout, Desktop: Grid */}
          <div className="md:grid md:grid-cols-3 md:gap-6 flex flex-col gap-3 md:block">
            {/* Row 1 */}
            <div className="bg-white p-5 md:p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-3 md:mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 md:h-5 md:w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[12px] md:text-[15px] mb-6 md:mb-8 text-gray-700 leading-relaxed">
                Landify understands content creation. A partner that crafts engaging copy, making my content strategy smarter.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-blue-100 flex items-center justify-center text-gray-900 font-medium text-xs md:text-sm">
                    AS
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-xs md:text-sm">Alex Smith</p>
                    <p className="text-xs md:text-sm text-gray-500">alexsmith</p>
                  </div>
                </div>
                <Twitter className="h-4 w-4 md:h-5 md:w-5 text-gray-300" />
              </div>
            </div>

            <div className="bg-white p-5 md:p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-3 md:mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 md:h-5 md:w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[12px] md:text-[15px] mb-6 md:mb-8 text-gray-700 leading-relaxed">
                Optimized response times of Landify are a game-changer. Quick iterations and tailored solutions make it.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-red-100 flex items-center justify-center text-gray-900 font-medium text-xs md:text-sm">
                    DV
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-xs md:text-sm">David Visionary</p>
                    <p className="text-xs md:text-sm text-gray-500">davidvisionary</p>
                  </div>
                </div>
                <Twitter className="h-4 w-4 md:h-5 md:w-5 text-gray-300" />
              </div>
            </div>

            <div className="bg-white p-5 md:p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-3 md:mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 md:h-5 md:w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[12px] md:text-[15px] mb-6 md:mb-8 text-gray-700 leading-relaxed">
                Landify elevates our marketing strategy. Instantly generate compelling copy to enhance campaigns. Keeping us ahead of the curve.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-orange-100 flex items-center justify-center text-gray-900 font-medium text-xs md:text-sm">
                    LC
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-xs md:text-sm">Lucas Carter</p>
                    <p className="text-xs md:text-sm text-gray-500">lucascarter</p>
                  </div>
                </div>
                <Twitter className="h-4 w-4 md:h-5 md:w-5 text-gray-300" />
              </div>
            </div>

            {/* Row 2 */}
            <div className="bg-white p-5 md:p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-3 md:mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 md:h-5 md:w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[12px] md:text-[15px] mb-6 md:mb-8 text-gray-700 leading-relaxed">
                For startups, time is crucial. Landify's speed and efficiency have proven invaluable, allowing rapid iteration and staying agile.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-yellow-100 flex items-center justify-center text-gray-900 font-medium text-xs md:text-sm">
                    AT
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-xs md:text-sm">Ava Turner</p>
                    <p className="text-xs md:text-sm text-gray-500">avaturner</p>
                  </div>
                </div>
                <Twitter className="h-4 w-4 md:h-5 md:w-5 text-gray-300" />
              </div>
            </div>

            <div className="bg-white p-5 md:p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-3 md:mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 md:h-5 md:w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[12px] md:text-[15px] mb-6 md:mb-8 text-gray-700 leading-relaxed">
                Landify transformed my design workflow! Instant content suggestions and real-time collaboration make it a game-changer.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-pink-100 flex items-center justify-center text-gray-900 font-medium text-xs md:text-sm">
                    CH
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-xs md:text-sm">Chloe Harbor</p>
                    <p className="text-xs md:text-sm text-gray-500">chloeharbor</p>
                  </div>
                </div>
                <Twitter className="h-4 w-4 md:h-5 md:w-5 text-gray-300" />
              </div>
            </div>

            <div className="bg-white p-5 md:p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-3 md:mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 md:h-5 md:w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[12px] md:text-[15px] mb-6 md:mb-8 text-gray-700 leading-relaxed">
                Landify brings a touch of magic to UX design. Real-time design suggestions and on-the-go creativity? A design wizard in your toolkit.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-purple-100 flex items-center justify-center text-gray-900 font-medium text-xs md:text-sm">
                    OR
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-xs md:text-sm">Olivia Reynolds</p>
                    <p className="text-xs md:text-sm text-gray-500">oliviareynolds</p>
                  </div>
                </div>
                <Twitter className="h-4 w-4 md:h-5 md:w-5 text-gray-300" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Feature Highlight */}
      <section className="py-16 md:py-32 px-6 md:px-8 bg-white">
        <div className="max-w-[1400px] mx-auto">
          {/* First Section - Text Left, Phone Right */}
          <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center mb-16 md:mb-32">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 md:px-4 md:py-2 rounded-full mb-4 md:mb-6">
                <CheckCircle className="h-3 w-3 md:h-4 md:w-4" />
                <span className="text-xs md:text-sm font-medium">Stripe Integrated</span>
              </div>
              
              <h2 className="text-[26px] md:text-5xl font-extralight text-gray-900 mb-4 md:mb-6 tracking-tight leading-[1.15]">
                Accept payments<br />
                <span className="font-semibold text-primary">effortlessly.</span>
              </h2>
              
              <p className="text-[13px] md:text-lg text-gray-600 mb-6 md:mb-8 leading-relaxed font-light">
                Collect deposits or full payments online with integrated Stripe processing. Secure, fast, and trusted by millions worldwide.
              </p>
              
              <ul className="space-y-3 md:space-y-4 mb-6 md:mb-10">
                <li className="flex items-start gap-2 md:gap-3">
                  <CheckCircle className="h-4 w-4 md:h-6 md:w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-gray-900 font-medium mb-0.5 md:mb-1 text-xs md:text-base">Flexible Payment Options</p>
                    <p className="text-gray-600 text-[11px] md:text-sm">Accept deposits or require full payment upfront to secure bookings and reduce no-shows</p>
                  </div>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <CheckCircle className="h-4 w-4 md:h-6 md:w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-gray-900 font-medium mb-0.5 md:mb-1 text-xs md:text-base">Bank-Level Security</p>
                    <p className="text-gray-600 text-[11px] md:text-sm">PCI-DSS compliant payment processing with end-to-end encryption</p>
                  </div>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <CheckCircle className="h-4 w-4 md:h-6 md:w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-gray-900 font-medium mb-0.5 md:mb-1 text-xs md:text-base">Multiple Payment Methods</p>
                    <p className="text-gray-600 text-[11px] md:text-sm">Support for credit cards, debit cards, and digital wallets</p>
                  </div>
                </li>
              </ul>
              
              <div className="flex items-center gap-4 md:gap-6 mb-6 md:mb-8">
                <span className="text-xs md:text-sm text-gray-500 font-medium">Powered by</span>
                <svg className="h-6 md:h-8" viewBox="0 0 60 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13.3 11.3c0-2.6-1.3-4.7-3.7-4.7s-3.8 2.1-3.8 4.7c0 3.1 1.7 4.7 4.1 4.7 1.2 0 2.1-.3 2.9-.8v-2c-.8.4-1.6.7-2.6.7-1 0-2-.4-2.1-1.8h5.1c0-.2.1-.5.1-.8zm-5.2-.9c0-1.3.8-1.9 1.5-1.9.7 0 1.4.6 1.4 1.9h-2.9zm13.5-4.7c-1 0-1.7.5-2 1.2l-.1-1h-2.4v10.9h2.5v-3.7c.3.6 1 1.2 2.1 1.2 2.1 0 3.3-1.7 3.3-4.3-.1-2.6-1.3-4.3-3.4-4.3zm-.6 6.7c-.8 0-1.3-.5-1.5-1.1V9.7c.2-.6.7-1.1 1.5-1.1 1.1 0 1.9 1 1.9 2.7 0 1.7-.7 2.8-1.9 2.8zm6.1-9.2c0 .8.6 1.4 1.5 1.4.8 0 1.5-.6 1.5-1.4 0-.8-.7-1.4-1.5-1.4-.9 0-1.5.6-1.5 1.4zm.2 2.6h2.5v8.4h-2.5V5.8zm11.2 4.2c0-2.6-1-4.7-3.7-4.7-1.5 0-2.6.7-3.1 1.8l-.1-1.5h-2.3v8.4h2.5V9.8c0-1.3.6-2 1.6-2 1 0 1.5.6 1.5 1.9v4.4h2.5V10zm6.3-4.2c-1.2 0-2 .5-2.4 1.4l-.1-1.2h-2.4v8.4h2.5v-4.7c0-1.2.5-1.9 1.6-1.9.3 0 .6 0 .9.1V5.9c-.2-.1-.5-.1-.7-.1-.2 0-.3 0-.4 0zm8.5 4.7c0-2.6-1.3-4.7-3.7-4.7s-3.8 2.1-3.8 4.7c0 3.1 1.7 4.7 4.1 4.7 1.2 0 2.1-.3 2.9-.8v-2c-.8.4-1.6.7-2.6.7-1 0-2-.4-2.1-1.8h5.1c0-.2.1-.5.1-.8zm-5.2-.9c0-1.3.8-1.9 1.5-1.9.7 0 1.4.6 1.4 1.9h-2.9z" fill="hsl(var(--primary))"/>
                </svg>
              </div>
            </div>
            
            <div className="relative">
              <div className="relative max-w-[200px] md:max-w-sm mx-auto">
                <img 
                  src={paymentPhone1} 
                  alt="Payment Processing Interface" 
                  className="w-full h-auto drop-shadow-2xl"
                />
              </div>
            </div>
          </div>

          {/* Second Section - Phone Left, Text Right */}
          <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">
            <div className="order-2 md:order-1 relative">
              <div className="relative max-w-[200px] md:max-w-sm mx-auto">
                <img 
                  src={paymentPhone2} 
                  alt="Payment Analytics Dashboard" 
                  className="w-full h-auto drop-shadow-2xl"
                />
              </div>
            </div>

            <div className="order-1 md:order-2">
              <h2 className="text-[26px] md:text-5xl font-extralight text-gray-900 mb-4 md:mb-6 tracking-tight leading-[1.15]">
                Track every<br />
                <span className="font-semibold text-primary">transaction.</span>
              </h2>
              
              <p className="text-[13px] md:text-lg text-gray-600 mb-6 md:mb-8 leading-relaxed font-light">
                Get complete visibility into your revenue with real-time payment tracking, automatic invoicing, and detailed financial reports.
              </p>
              
              <ul className="space-y-3 md:space-y-4 mb-6 md:mb-10">
                <li className="flex items-start gap-2 md:gap-3">
                  <CheckCircle className="h-4 w-4 md:h-6 md:w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-gray-900 font-medium mb-0.5 md:mb-1 text-xs md:text-base">Instant Payouts</p>
                    <p className="text-gray-600 text-[11px] md:text-sm">Receive funds directly to your bank account within 2-3 business days</p>
                  </div>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <CheckCircle className="h-4 w-4 md:h-6 md:w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-gray-900 font-medium mb-0.5 md:mb-1 text-xs md:text-base">Detailed Analytics</p>
                    <p className="text-gray-600 text-[11px] md:text-sm">Monitor transaction history, refunds, and revenue trends in real-time</p>
                  </div>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <CheckCircle className="h-4 w-4 md:h-6 md:w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-gray-900 font-medium mb-0.5 md:mb-1 text-xs md:text-base">Automated Invoicing</p>
                    <p className="text-gray-600 text-[11px] md:text-sm">Generate and send professional invoices automatically after each booking</p>
                  </div>
                </li>
              </ul>
              
              <Button 
                size="lg" 
                className="text-xs md:text-base px-6 py-4 md:px-10 md:py-6 bg-gray-900 text-white hover:bg-gray-800 transition-all duration-300 ease-out hover:scale-[1.02] rounded-xl shadow-lg font-medium group"
              >
                Get Started
                <ArrowRight className="ml-2 h-3 w-3 md:h-4 md:w-4 group-hover:translate-x-1 transition-transform duration-300" />
              </Button>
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
