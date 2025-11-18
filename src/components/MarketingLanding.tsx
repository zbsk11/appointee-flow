import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, TrendingUp, BarChart3, CheckCircle, Quote, Sparkles, Gift, ArrowRight, ChevronLeft, ChevronRight, Star, Twitter, CreditCard, Search } from "lucide-react";
import dashboardHero from "@/assets/dashboard-hero.jpg";
import teamPhoto from "@/assets/team-photo.jpg";
import devicesMockup from "@/assets/devices-mockup.jpg";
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
      image: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/feature1.jpg",
      title: "Smart Booking",
      description: "Automate your scheduling with intelligent booking flows. Let customers book instantly while you manage everything from one elegant dashboard."
    },
    {
      image: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/feature2.jpg",
      title: "Analytics",
      description: "Real-time insights into your business performance. Track bookings, revenue, and customer behavior with beautiful visualizations."
    },
    {
      image: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/feature3.jpg",
      title: "Automation",
      description: "Save hours every week with automated confirmations, reminders, and follow-ups. Focus on your business, not admin work."
    },
    {
      image: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/feature4.jpg",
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
            className="hidden md:inline-flex bg-white text-[hsl(355,78%,48%)] hover:bg-white/95 border-0 font-semibold text-xs py-1 px-3 h-auto shadow-sm hover:shadow-md transition-all duration-300"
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
      <section className="relative overflow-hidden pt-24 pb-16 md:pb-20 px-6 md:px-8 bg-gradient-to-b from-[#b91c1c] via-[#dc2626] to-[#ef4444]">
        {/* Snow Effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-transparent"></div>
          {/* Snow particles */}
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-[fall_linear_infinite] opacity-70"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDuration: `${5 + Math.random() * 10}s`,
                animationDelay: `${-Math.random() * 15}s`,
              }}
            />
          ))}
        </div>
        
        <div className="max-w-[1000px] mx-auto relative z-10">
          <div 
            className={`text-center transition-all duration-1200 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <Badge variant="secondary" className="mb-10 px-3 py-1 text-xs md:text-sm font-medium rounded-full bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm">
              Beta
            </Badge>
            
            <h1 className="text-[32px] md:text-[88px] lg:text-[108px] font-medium text-white mb-6 md:mb-8 tracking-[-0.03em] leading-[0.95] px-4 drop-shadow-lg">
              Your Seamless Booking Platform
            </h1>
            
            <p className="text-[11px] md:text-[21px] text-white/90 mb-6 md:mb-20 max-w-[680px] mx-auto leading-[1.6] font-normal px-4 drop-shadow-md">
              Empower your business with intelligent reservation management. The complete platform for bookings, clients, and growth — all in one place.
            </p>
            
            <div className="flex flex-row gap-2 md:gap-5 justify-center items-center mb-12 md:mb-32 px-4">
              <Button 
                size="lg" 
                className="text-xs md:text-base px-4 py-2.5 md:px-9 md:py-6 bg-gray-900 text-white hover:bg-gray-800 transition-all duration-300 ease-out rounded-xl shadow-sm hover:shadow-md font-medium"
              >
                Get Started
              </Button>
              <Button 
                size="lg" 
                variant="ghost" 
                className="text-xs md:text-base px-4 py-2.5 md:px-9 md:py-6 hover:bg-white/10 transition-all duration-300 ease-out rounded-xl font-medium text-white border border-white/20"
                onClick={() => window.location.href = '/contact-enquiry'}
              >
                Request Callback
              </Button>
            </div>
          </div>
        </div>
        
        {/* Snow Ground with Trees */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          {/* Wavy snow ground */}
          <svg className="w-full h-32 md:h-40" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,60 C300,100 600,20 900,60 C1050,80 1150,90 1200,85 L1200,120 L0,120 Z" fill="#f8fafc" opacity="0.95"/>
          </svg>
          
          {/* Christmas Trees */}
          <div className="absolute bottom-0 left-0 right-0 flex justify-between px-8 md:px-16 pb-4">
            {/* Left trees */}
            <div className="flex gap-4 items-end">
              <svg className="w-12 h-16 md:w-16 md:h-20" viewBox="0 0 100 120" fill="#e2e8f0">
                <polygon points="50,10 30,45 40,45 20,75 35,75 15,110 85,110 65,75 80,75 60,45 70,45" />
              </svg>
              <svg className="w-8 h-12 md:w-12 md:h-16" viewBox="0 0 100 120" fill="#e2e8f0">
                <polygon points="50,10 30,45 40,45 20,75 35,75 15,110 85,110 65,75 80,75 60,45 70,45" />
              </svg>
            </div>
            
            {/* Right trees */}
            <div className="flex gap-4 items-end">
              <svg className="w-10 h-14 md:w-14 md:h-18" viewBox="0 0 100 120" fill="#e2e8f0">
                <polygon points="50,10 30,45 40,45 20,75 35,75 15,110 85,110 65,75 80,75 60,45 70,45" />
              </svg>
              <svg className="w-12 h-16 md:w-16 md:h-20" viewBox="0 0 100 120" fill="#e2e8f0">
                <polygon points="50,10 30,45 40,45 20,75 35,75 15,110 85,110 65,75 80,75 60,45 70,45" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 md:px-8 bg-gray-50">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-8 md:mb-12">
            <p className="text-xs md:text-sm font-medium text-gray-500 mb-3 md:mb-4 tracking-wide uppercase">Features</p>
            <h2 className="text-[22px] md:text-[56px] font-medium text-gray-900 mb-12 md:mb-20 tracking-[-0.02em] leading-[1.1]">
              What can Reservet do for you?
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

      {/* Software Showcase Section */}
      <section className="py-12 md:py-24 px-6 md:px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-6 md:mb-12">
            <p className="text-xs md:text-sm text-gray-500 mb-2 md:mb-3 font-medium">Best platform</p>
            <h2 className="text-[24px] md:text-6xl font-medium text-gray-900 mb-2 md:mb-4">Reservet Software</h2>
            <p className="text-[11px] md:text-lg text-gray-600 max-w-xl">
              Extraordinary ease of use, enjoy the powerful features, and experience the efficiency of modern booking management.
            </p>
          </div>

          {/* 4 Showcase Cards - Grid Layout */}
          <div className="grid grid-cols-2 gap-3 md:gap-6 mb-12 md:mb-32">
            {/* Top Row: Rectangle + Square */}
            {/* Card 1 - Rectangle (spans 2/3 width on larger screens) */}
            <div className="col-span-2 md:col-span-1 relative group overflow-hidden rounded-xl md:rounded-2xl aspect-[16/9] md:aspect-[3/2] bg-gradient-to-br from-blue-100 to-blue-50">
              <div className="absolute inset-0 flex items-end p-3 md:p-8 bg-gradient-to-t from-black/60 to-transparent">
                <div>
                  <p className="text-white/80 text-[9px] md:text-sm mb-0.5 md:mb-1">Booking Management</p>
                  <p className="text-white text-[11px] md:text-lg font-medium">Smart Calendar View</p>
                </div>
              </div>
            </div>

            {/* Card 2 - Square */}
            <div className="col-span-1 relative group overflow-hidden rounded-xl md:rounded-2xl aspect-square bg-gradient-to-br from-purple-100 to-purple-50">
              <div className="absolute inset-0 flex items-end p-3 md:p-8 bg-gradient-to-t from-black/60 to-transparent">
                <div>
                  <p className="text-white/80 text-[9px] md:text-sm mb-0.5 md:mb-1">Client Management</p>
                  <p className="text-white text-[11px] md:text-lg font-medium">Customer Dashboard</p>
                </div>
              </div>
            </div>

            {/* Bottom Row: Square + Rectangle */}
            {/* Card 3 - Square */}
            <div className="col-span-1 relative group overflow-hidden rounded-xl md:rounded-2xl aspect-square bg-gradient-to-br from-green-100 to-green-50">
              <div className="absolute inset-0 flex items-end p-3 md:p-8 bg-gradient-to-t from-black/60 to-transparent">
                <div>
                  <p className="text-white/80 text-[9px] md:text-sm mb-0.5 md:mb-1">Analytics & Insights</p>
                  <p className="text-white text-[11px] md:text-lg font-medium">Revenue Tracking</p>
                </div>
              </div>
            </div>

            {/* Card 4 - Rectangle (spans 2/3 width on larger screens) */}
            <div className="col-span-2 md:col-span-1 relative group overflow-hidden rounded-xl md:rounded-2xl aspect-[16/9] md:aspect-[3/2] bg-gradient-to-br from-orange-100 to-orange-50">
              <div className="absolute inset-0 flex items-end p-3 md:p-8 bg-gradient-to-t from-black/60 to-transparent">
                <div>
                  <p className="text-white/80 text-[9px] md:text-sm mb-0.5 md:mb-1">Service Management</p>
                  <p className="text-white text-[11px] md:text-lg font-medium">Quick Service Setup</p>
                </div>
              </div>
            </div>
          </div>

          {/* How It Works Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-16 items-center">
            {/* Left - Image */}
            <div className="relative rounded-xl md:rounded-2xl overflow-hidden aspect-[4/5] md:aspect-[3/4] bg-gradient-to-br from-gray-900 to-gray-700">
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 md:p-8 text-center">
                <div className="mb-4 md:mb-6">
                  <div className="w-12 h-12 md:w-24 md:h-24 bg-white/10 rounded-xl md:rounded-2xl flex items-center justify-center mb-3 md:mb-4">
                    <CreditCard className="w-6 h-6 md:w-12 md:h-12 text-white" />
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg md:rounded-xl p-3 md:p-6 max-w-[280px] md:max-w-xs">
                  <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
                    <CheckCircle className="w-4 h-4 md:w-6 md:h-6 text-green-400" />
                    <span className="text-white text-[10px] md:text-sm font-medium">Payment Verified</span>
                  </div>
                  <p className="text-white/60 text-[9px] md:text-sm text-left">
                    Embark on a journey to find your dream destination where adventure and relaxation await.
                  </p>
                </div>
              </div>
            </div>

            {/* Right - Steps */}
            <div>
              <p className="text-[10px] md:text-sm text-gray-500 mb-1 md:mb-3 font-medium">How it works</p>
              <h2 className="text-[20px] md:text-5xl font-medium text-gray-900 mb-5 md:mb-12">One click for you</h2>

              <div className="space-y-4 md:space-y-8">
                {/* Step 1 */}
                <div className="flex items-start gap-2.5 md:gap-4">
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Search className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-[11px] md:text-lg font-medium text-gray-900 mb-0.5 md:mb-2">Find your service</h3>
                    <p className="text-[10px] md:text-sm text-gray-600 leading-relaxed">
                      Enjoy browsing to discover your client destination where adventure and innovation await.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-2.5 md:gap-4">
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Calendar className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-[11px] md:text-lg font-medium text-gray-900 mb-0.5 md:mb-2">Book a ticket</h3>
                    <p className="text-[10px] md:text-sm text-gray-600 leading-relaxed">
                      Ensure a smooth travel experience by booking tickets to your preferred destination via our booking platform.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-2.5 md:gap-4">
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <CreditCard className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-[11px] md:text-lg font-medium text-gray-900 mb-0.5 md:mb-2">Make payment</h3>
                    <p className="text-[10px] md:text-sm text-gray-600 leading-relaxed">
                      We offer a variety of payment options to meet your preferences and ensure a hassle-free travel experience.
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex items-start gap-2.5 md:gap-4">
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <CheckCircle className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-[11px] md:text-lg font-medium text-gray-900 mb-0.5 md:mb-2">Explore destination</h3>
                    <p className="text-[10px] md:text-sm text-gray-600 leading-relaxed">
                      You'll be immersed in a culture brimming of sights, sounds and tastes, as you wind your way through the ancient streets.
                    </p>
                  </div>
                </div>
              </div>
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
