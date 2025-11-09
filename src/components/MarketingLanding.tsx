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

      {/* Holiday CTA Hero */}
      <section className="py-20 px-6 md:px-8 bg-white">
        <div className="max-w-[1400px] mx-auto">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-gray-200/50 h-[500px] md:h-[600px]">
            <img 
              src={holidayCta} 
              alt="Join Reservet this holiday season" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent"></div>
            
            <div className="absolute inset-0 flex items-center px-8 md:px-16">
              <div className="max-w-[600px]">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-white px-4 py-2 rounded-full mb-8 border border-white/20">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-sm font-medium">Holiday Special</span>
                </div>
                
                <h2 className="text-[42px] md:text-[64px] font-medium text-white mb-6 tracking-[-0.02em] leading-[1.05]">
                  This season,<br />
                  give your business<br />
                  the gift of time.
                </h2>
                
                <p className="text-[18px] md:text-[21px] text-white/90 mb-10 leading-relaxed font-light max-w-[500px]">
                  Sign up before December 31st and save 25% on your first year.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    size="lg" 
                    className="text-base px-9 py-6 bg-[hsl(355,78%,48%)] text-white hover:bg-[hsl(355,78%,44%)] transition-all duration-300 ease-out rounded-xl shadow-lg hover:shadow-xl font-medium"
                  >
                    Claim Your Offer
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline"
                    className="text-base px-9 py-6 bg-white/10 backdrop-blur-md text-white border-white/30 hover:bg-white/20 transition-all duration-300 ease-out rounded-xl font-medium"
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
      <section className="py-32 px-6 md:px-8 bg-white">
        <div className="max-w-[1400px] mx-auto">
          <div className="mb-16">
            <p className="text-sm font-medium text-primary mb-4 tracking-wide uppercase">Reviews</p>
            <h2 className="text-[42px] md:text-[48px] font-normal text-gray-900 mb-4 tracking-tight leading-tight">
              Thousands of rave <span className="text-primary">reviews</span>
            </h2>
            <p className="text-[17px] text-gray-600 max-w-[600px] leading-relaxed">
              Explore reader feedback praising our ebook for its clarity, practicality, and transformative impact on their design skills.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Row 1 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[15px] mb-8 text-gray-700 leading-relaxed">
                Landify understands content creation. A partner that crafts engaging copy, making my content strategy smarter.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-gray-900 font-medium text-sm">
                    AS
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Alex Smith</p>
                    <p className="text-sm text-gray-500">alexsmith</p>
                  </div>
                </div>
                <Twitter className="h-5 w-5 text-gray-300" />
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[15px] mb-8 text-gray-700 leading-relaxed">
                Optimized response times of Landify are a game-changer. Quick iterations and tailored solutions make it.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-gray-900 font-medium text-sm">
                    DV
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">David Visionary</p>
                    <p className="text-sm text-gray-500">davidvisionary</p>
                  </div>
                </div>
                <Twitter className="h-5 w-5 text-gray-300" />
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[15px] mb-8 text-gray-700 leading-relaxed">
                Landify elevates our marketing strategy. Instantly generate compelling copy to enhance campaigns. Keeping us ahead of the curve.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-gray-900 font-medium text-sm">
                    LC
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Lucas Carter</p>
                    <p className="text-sm text-gray-500">lucascarter</p>
                  </div>
                </div>
                <Twitter className="h-5 w-5 text-gray-300" />
              </div>
            </div>

            {/* Row 2 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[15px] mb-8 text-gray-700 leading-relaxed">
                For startups, time is crucial. Landify's speed and efficiency have proven invaluable, allowing rapid iteration and staying agile.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center text-gray-900 font-medium text-sm">
                    AT
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Ava Turner</p>
                    <p className="text-sm text-gray-500">avaturner</p>
                  </div>
                </div>
                <Twitter className="h-5 w-5 text-gray-300" />
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[15px] mb-8 text-gray-700 leading-relaxed">
                Landify transformed my design workflow! Instant content suggestions and real-time collaboration make it a game-changer.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center text-gray-900 font-medium text-sm">
                    CH
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Chloe Harbor</p>
                    <p className="text-sm text-gray-500">chloeharbor</p>
                  </div>
                </div>
                <Twitter className="h-5 w-5 text-gray-300" />
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 hover:border-gray-300 transition-all duration-300">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[15px] mb-8 text-gray-700 leading-relaxed">
                Landify brings a touch of magic to UX design. Real-time design suggestions and on-the-go creativity? A design wizard in your toolkit.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-gray-900 font-medium text-sm">
                    OR
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Olivia Reynolds</p>
                    <p className="text-sm text-gray-500">oliviareynolds</p>
                  </div>
                </div>
                <Twitter className="h-5 w-5 text-gray-300" />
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

      {/* Payment Feature Highlight */}
      <section className="py-40 px-6 md:px-8 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 pointer-events-none" />
        
        <div className="max-w-[1400px] mx-auto relative z-10">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="order-2 md:order-1">
              <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm text-primary px-4 py-2 rounded-full mb-6 border border-primary/20">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Stripe Integrated</span>
              </div>
              
              <h2 className="text-4xl md:text-6xl font-extralight text-white mb-8 tracking-tight leading-[1.15]">
                Seamless payment<br />
                <span className="font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">processing.</span>
              </h2>
              
              <p className="text-xl text-gray-300 mb-6 leading-relaxed font-light">
                Accept deposits and full payments online with our integrated Stripe payment system. Get paid faster and reduce no-shows.
              </p>
              
              <ul className="space-y-4 mb-10">
                <li className="flex items-start gap-3">
                  <div className="mt-1 p-1 bg-primary/20 rounded-full">
                    <CheckCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-white font-medium mb-1">Flexible Deposits</p>
                    <p className="text-gray-400 text-sm">Require deposits or full payment upfront to secure bookings</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="mt-1 p-1 bg-primary/20 rounded-full">
                    <CheckCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-white font-medium mb-1">Secure Transactions</p>
                    <p className="text-gray-400 text-sm">PCI-compliant payment processing powered by Stripe</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="mt-1 p-1 bg-primary/20 rounded-full">
                    <CheckCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-white font-medium mb-1">Instant Payouts</p>
                    <p className="text-gray-400 text-sm">Get your earnings deposited directly to your bank account</p>
                  </div>
                </li>
              </ul>
              
              <Button 
                size="lg" 
                className="text-base px-10 py-6 bg-primary text-white hover:bg-primary/90 transition-all duration-300 ease-out hover:scale-[1.02] rounded-xl shadow-lg hover:shadow-primary/30 font-medium group"
              >
                Get Started
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
              </Button>
            </div>
            
            <div className="order-1 md:order-2 relative">
              <div className="relative">
                {/* Glow effect */}
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
                
                {/* Payment card mockup */}
                <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 p-8 rounded-2xl border border-gray-700/50 shadow-2xl">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Total Payment</p>
                        <p className="text-3xl font-bold text-white">$125.00</p>
                      </div>
                      <div className="p-3 bg-primary/20 rounded-lg">
                        <CreditCard className="h-6 w-6 text-primary" />
                      </div>
                    </div>
                    
                    <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent" />
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400">Service</span>
                        <span className="text-white font-medium">Haircut & Style</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400">Duration</span>
                        <span className="text-white">60 minutes</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400">Payment Method</span>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-5 bg-gradient-to-r from-blue-500 to-blue-600 rounded" />
                          <span className="text-white">•••• 4242</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent" />
                    
                    <div className="flex items-center gap-2 text-sm">
                      <div className="p-1 bg-green-500/20 rounded-full">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      </div>
                      <span className="text-green-400">Payment Secured by Stripe</span>
                    </div>
                  </div>
                </div>
                
                {/* Floating badges */}
                <div className="absolute -right-4 -top-4 bg-gradient-to-br from-primary to-primary/70 p-3 rounded-xl shadow-xl animate-float">
                  <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 1.305 0 2.305.538 2.305 1.419 0 .142.142.284.284.284h1.021c.142 0 .284-.142.284-.284 0-1.305-1.021-2.467-2.467-2.834V2.5c0-.142-.142-.284-.284-.284h-1.021c-.142 0-.284.142-.284.284v1.426c-1.901.284-3.214 1.419-3.214 3.072 0 1.902 1.568 2.834 3.927 3.498 2.172.664 2.662 1.426 2.662 2.409 0 .806-.683 1.419-1.901 1.419-1.305 0-2.467-.538-2.467-1.419 0-.142-.142-.284-.284-.284H9.76c-.142 0-.284.142-.284.284 0 1.305 1.021 2.467 2.467 2.834v1.426c0 .142.142.284.284.284h1.021c.142 0 .284-.142.284-.284v-1.426c1.901-.284 3.214-1.419 3.214-3.072-.142-1.902-1.426-2.834-3.77-3.498z"/>
                  </svg>
                </div>
                
                <div className="absolute -left-4 top-1/2 bg-gradient-to-br from-green-500 to-green-600 p-2 rounded-lg shadow-xl animate-float" style={{ animationDelay: '0.5s' }}>
                  <CheckCircle className="h-5 w-5 text-white" />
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
