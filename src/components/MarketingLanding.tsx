import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Calendar, TrendingUp, BarChart3, CheckCircle, Quote, Sparkles, Gift, ArrowRight, Star, Twitter, CreditCard, Search, Plus, ShieldCheck, Users, Clock, Zap, Heart, Target, Trophy, Scissors, ShoppingBag, Dumbbell, Dog, Stethoscope, Palette, Package, Baby, GraduationCap, Home, Utensils } from "lucide-react";
import dashboardHero from "@/assets/dashboard-hero.jpg";
import teamPhoto from "@/assets/team-photo.jpg";
import devicesMockup from "@/assets/devices-mockup.jpg";
import holidayCta from "@/assets/holiday-cta-hero.jpg";
import paymentPhone1 from "@/assets/payment-phone-1.png";
import paymentPhone2 from "@/assets/payment-phone-2.png";
import provider1 from "@/assets/provider-1.jpg";
import provider2 from "@/assets/provider-2.jpg";
import provider3 from "@/assets/provider-3.jpg";
import { CalendarPreview } from "@/components/features/CalendarPreview";
import { SmartPricingPreview } from "@/components/features/SmartPricingPreview";
import { BookingsPreview } from "@/components/features/BookingsPreview";
import { IPhoneMockup } from "@/components/features/IPhoneMockup";
import { BookingServices } from "@/components/booking/BookingServices";
import { BookingPayment } from "@/components/booking/BookingPayment";

export function MarketingLanding() {
  const [isVisible, setIsVisible] = useState(false);
  const [showStickyNav, setShowStickyNav] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    
    const handleScroll = () => {
      setShowStickyNav(window.scrollY > 100);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Christmas Deal Banner - Not Sticky */}
      <div className="bg-gradient-to-r from-[hsl(355,78%,48%)] to-[hsl(355,78%,52%)] text-white py-1 px-3 text-center border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-1.5 flex-wrap">
          <Gift className="h-2.5 w-2.5 animate-pulse" />
          <p className="text-[10px] font-medium">
            Holiday Special: Save <span className="font-semibold">25%</span> on annual plans
          </p>
          <Link to="/pricing" className="hidden md:inline-flex bg-white text-[hsl(355,78%,48%)] hover:bg-white/95 rounded px-2 py-0.5 text-[9px] font-semibold transition-all">
            Claim
          </Link>
        </div>
      </div>
      
      {/* Sticky Glassmorphism Nav */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-[60] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          showStickyNav 
            ? 'translate-y-0 opacity-100 scale-100' 
            : '-translate-y-full opacity-0 scale-95'
        }`}
      >
        <div className="max-w-5xl mx-auto px-4 md:px-6 pt-3 md:pt-4 pb-2 md:pb-3">
          <div className="bg-white/95 backdrop-blur-2xl border border-gray-200/60 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_48px_rgba(0,0,0,0.12)] transition-all duration-300 px-5 md:px-8 py-3.5 md:py-4">
            <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="font-semibold text-base md:text-lg text-gray-900 tracking-tight">Reservet</span>
            </div>
              
              <div className="flex items-center gap-1 md:gap-2">
                <a 
                  href="#home" 
                  className="text-xs md:text-sm font-medium text-white bg-gray-900 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:bg-gray-800 shadow-sm"
                >
                  Home
                </a>
                <Link 
                  to="/pricing" 
                  className="text-xs md:text-sm font-medium text-gray-700 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:text-gray-900 hover:bg-gray-100"
                >
                  Pricing
                </Link>
                <Link 
                  to="/faqs" 
                  className="text-xs md:text-sm font-medium text-gray-700 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:text-gray-900 hover:bg-gray-100"
                >
                  FAQs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-12 md:pt-16 md:pb-12 px-6 md:px-8 bg-gradient-to-b from-[#b91c1c] via-[#dc2626] to-[#ef4444]">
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
        
        <div className="max-w-[900px] mx-auto relative z-10">
          <div 
            className={`text-center transition-all duration-1200 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <Badge variant="secondary" className="mb-4 px-2.5 py-0.5 text-[10px] md:text-xs font-medium rounded-full bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm">
              Beta
            </Badge>
            
            <h1 className="text-[28px] md:text-[64px] lg:text-[80px] font-medium text-white mb-3 md:mb-5 tracking-[-0.03em] leading-[0.95] px-4 drop-shadow-lg">
              Your Seamless Booking Platform
            </h1>
            
            <p className="text-[10px] md:text-[17px] text-white/90 mb-4 md:mb-12 max-w-[600px] mx-auto leading-[1.5] font-normal px-4 drop-shadow-md">
              Empower your business with intelligent reservation management. The complete platform for bookings, clients, and growth — all in one place.
            </p>
            
            <div className="flex flex-row gap-2 md:gap-4 justify-center items-center mb-8 md:mb-16 px-4">
              <Link to="/pricing">
                <Button 
                  size="lg" 
                  className="text-[10px] md:text-sm px-3 py-2 md:px-6 md:py-4 bg-gray-900 text-white hover:bg-gray-800 transition-all duration-300 ease-out rounded-xl shadow-sm hover:shadow-md font-medium"
                >
                  Get Started
                </Button>
              </Link>
              <Button 
                size="lg" 
                variant="ghost" 
                className="text-[10px] md:text-sm px-3 py-2 md:px-6 md:py-4 bg-white/10 backdrop-blur-md text-white border-white/30 hover:bg-white/20 transition-all duration-300 ease-out rounded-xl font-medium border"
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

      {/* One Platform, Infinite Possibilities Section */}
      <section className="py-16 md:py-24 px-6 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 md:mb-16 animate-fade-in">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4 md:mb-6">
              One platform, infinite possibilities
            </h2>
            <p className="text-sm md:text-lg lg:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              Everything you need to grow and thrive. Reservet is packed with tools to boost bookings, manage your calendar, and retain clients, so you can focus on what you do best.
            </p>
            <div className="mt-8 md:mt-10">
              <Link to="/business-enrollment">
                <Button className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-6 text-base md:text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300">
                  Get started now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Service Categories Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {[
              { name: 'Hair Salon', Icon: Scissors, bg: 'from-blue-50 to-cyan-50' },
              { name: 'Barber', Icon: Scissors, bg: 'from-indigo-50 to-blue-50' },
              { name: 'Nails', Icon: Sparkles, bg: 'from-cyan-50 to-blue-50' },
              { name: 'Spa & Sauna', Icon: Heart, bg: 'from-blue-50 to-purple-50' },
              { name: 'Medspa', Icon: Stethoscope, bg: 'from-blue-50 to-indigo-50' },
              { name: 'Massage', Icon: Heart, bg: 'from-cyan-50 to-blue-50' },
              { name: 'Fitness', Icon: Dumbbell, bg: 'from-indigo-50 to-blue-50' },
              { name: 'Physical Therapy', Icon: Stethoscope, bg: 'from-blue-50 to-cyan-50' },
              { name: 'Health Practice', Icon: Stethoscope, bg: 'from-cyan-50 to-blue-50' },
              { name: 'Tattoo & Piercing', Icon: Palette, bg: 'from-blue-50 to-indigo-50' },
              { name: 'Pet Grooming', Icon: Dog, bg: 'from-blue-50 to-cyan-50' },
              { name: 'Tanning Studio', Icon: Sparkles, bg: 'from-cyan-50 to-blue-50' }
            ].map((service, idx) => (
              <div
                key={idx}
                className={`group relative bg-gradient-to-br ${service.bg} rounded-3xl p-6 md:p-8 hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <service.Icon className="w-10 h-10 md:w-12 md:h-12 mb-3 md:mb-4 text-blue-600 transform group-hover:scale-110 transition-transform duration-300" />
                  <h3 className="text-base md:text-lg font-semibold text-gray-900">
                    {service.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Software Features Showcase - Apple Style */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          {/* Header */}
          <div className="text-center mb-16 md:mb-20">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4 md:mb-6">
              All-in-one <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">software</span> to run your business
            </h2>
            <p className="text-base md:text-lg text-gray-600 max-w-3xl mx-auto">
              Most loved and the top-rated booking software for salons, spas, and other beauty and wellness businesses
            </p>
          </div>

          {/* Features with Mockups */}
          <div className="space-y-32 md:space-y-40">
            {/* Calendar Feature */}
            <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
              <div className="order-2 md:order-1">
                <div className="inline-block px-4 py-2 bg-purple-100 text-purple-900 rounded-full text-xs md:text-sm font-semibold mb-4">
                  Smart Scheduling
                </div>
                <h3 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">
                  Powerful calendar with unlimited bookings
                </h3>
                <ul className="space-y-3 md:space-y-4">
                  {[
                    'Manage unlimited bookings, clients, and locations',
                    'Real-time availability across all channels',
                    'Smart conflict detection and prevention',
                    'Customizable time slots and buffer times'
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 md:h-6 md:w-6 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm md:text-base lg:text-lg text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="order-1 md:order-2">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-200 to-pink-200 rounded-3xl blur-3xl opacity-30"></div>
                  <IPhoneMockup className="relative max-w-sm mx-auto">
                    <CalendarPreview />
                  </IPhoneMockup>
                </div>
              </div>
            </div>

            {/* Bookings Feature */}
            <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-200 to-cyan-200 rounded-3xl blur-3xl opacity-30"></div>
                <IPhoneMockup className="relative max-w-sm mx-auto">
                  <BookingsPreview />
                </IPhoneMockup>
              </div>
              <div>
                <div className="inline-block px-4 py-2 bg-blue-100 text-blue-900 rounded-full text-xs md:text-sm font-semibold mb-4">
                  Streamlined Workflow
                </div>
                <h3 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">
                  Advanced insights providing a 360° view
                </h3>
                <ul className="space-y-3 md:space-y-4">
                  {[
                    'Track booking behaviors and preferences',
                    'Monitor client lifetime value',
                    'Analyze booking patterns and trends',
                    'Make data-driven business decisions'
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 md:h-6 md:w-6 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm md:text-base lg:text-lg text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Smart Pricing Feature */}
            <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
              <div className="order-2 md:order-1">
                <div className="inline-block px-4 py-2 bg-cyan-100 text-cyan-900 rounded-full text-xs md:text-sm font-semibold mb-4">
                  Dynamic Pricing
                </div>
                <h3 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">
                  Maximize revenue with smart pricing
                </h3>
                <ul className="space-y-3 md:space-y-4">
                  {[
                    'Automated price adjustments based on demand',
                    'Peak hour and off-peak pricing rules',
                    'Seasonal pricing configurations',
                    'Service-specific pricing strategies'
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 md:h-6 md:w-6 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm md:text-base lg:text-lg text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="order-1 md:order-2">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-200 to-orange-200 rounded-3xl blur-3xl opacity-30"></div>
                  <IPhoneMockup className="relative max-w-sm mx-auto">
                    <SmartPricingPreview />
                  </IPhoneMockup>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Built for Growth - Statistics Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              Built for growth
            </h2>
            <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
              See how businesses are thriving with Reservet
            </p>
          </div>

          {/* Desktop Grid */}
          <div className="hidden md:grid md:grid-cols-3 gap-8 md:gap-12">
            {[
              {
                stat: '89%',
                label: 'Fewer no-shows',
                description: 'Reduce no-shows and cancellations by taking a deposit or full payment upfront',
                icon: Target
              },
              {
                stat: '3x',
                label: 'More bookings',
                description: 'Increase bookings with 24/7 online booking and automated reminders',
                icon: TrendingUp
              },
              {
                stat: '50%',
                label: 'Time saved',
                description: 'Save hours every week with automated scheduling and client management',
                icon: Clock
              }
            ].map((item, idx) => (
              <div
                key={idx}
                className="relative group bg-gradient-to-br from-gray-50 to-white rounded-3xl p-8 md:p-10 border border-gray-200 hover:border-gray-300 hover:shadow-2xl transition-all duration-300"
              >
                <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center">
                  <item.icon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-4">
                  {item.stat}
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">
                  {item.label}
                </h3>
                <p className="text-base text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Mobile Carousel */}
          <div className="md:hidden">
            <Carousel className="w-full">
              <CarouselContent>
                {[
                  {
                    stat: '89%',
                    label: 'Fewer no-shows',
                    description: 'Reduce no-shows and cancellations by taking a deposit or full payment upfront',
                    icon: Target
                  },
                  {
                    stat: '3x',
                    label: 'More bookings',
                    description: 'Increase bookings with 24/7 online booking and automated reminders',
                    icon: TrendingUp
                  },
                  {
                    stat: '50%',
                    label: 'Time saved',
                    description: 'Save hours every week with automated scheduling and client management',
                    icon: Clock
                  }
                ].map((item, idx) => (
                  <CarouselItem key={idx}>
                    <div className="relative group bg-gradient-to-br from-gray-50 to-white rounded-3xl p-8 border border-gray-200 mx-2">
                      <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center">
                        <item.icon className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-4">
                        {item.stat}
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3">
                        {item.label}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-0" />
              <CarouselNext className="right-0" />
            </Carousel>
          </div>
        </div>
      </section>

      {/* Feature Essentials Section - Apple Style */}
      <section className="pt-24 md:pt-40 pb-8 md:pb-16 md:px-16 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 md:mb-12 text-left md:text-center px-6 md:px-0">
            <p className="text-[10px] md:text-xs text-gray-500 mb-2 md:mb-3 font-semibold tracking-wider uppercase">Powerful Features</p>
            <div className="flex flex-col md:flex-row md:items-baseline md:justify-between mb-2 gap-2 md:gap-0">
              <h2 className="text-xl md:text-3xl lg:text-4xl font-semibold text-gray-900 md:flex-1 md:text-center">
                Reservet essentials
              </h2>
              <a href="#" className="text-[10px] md:text-sm text-blue-600 hover:text-blue-700 hover:underline transition-all whitespace-nowrap md:absolute md:right-8">
                All features →
              </a>
            </div>
            <p className="text-xs md:text-sm text-gray-600 max-w-2xl md:mx-auto">
              Everything you need to run your business efficiently and grow your client base.
            </p>
          </div>

          {/* Mobile: Horizontal scroll, Desktop: Grid */}
          <div className="flex md:grid md:grid-cols-2 gap-4 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory scrollbar-hide pb-4 ml-6 pr-6 md:mx-0">
            {/* Card 1 - Seamless Booking Flow */}
            <div className="min-w-[70vw] md:min-w-0 bg-black/90 backdrop-blur-2xl rounded-3xl p-4 md:p-8 lg:p-12 shadow-sm hover:shadow-md transition-shadow duration-300 snap-center flex-shrink-0 border border-white/20 relative overflow-hidden">
              {/* Corner glow effects */}
              <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 right-0 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
              
              <div className="relative z-10">
              <h3 className="text-base md:text-lg lg:text-xl font-semibold text-white mb-2 md:mb-3">
                Seamless Booking Flow
              </h3>
              <p className="text-[10px] md:text-xs lg:text-sm text-gray-300 mb-3 md:mb-4 max-w-[180px] md:max-w-md leading-relaxed">
                Guide your customers through a smooth booking experience with service selection, add-ons, time slots, and instant confirmations.
              </p>
              <a href="#" className="inline-flex items-center text-blue-400 hover:text-blue-300 text-[10px] md:text-xs lg:text-sm font-medium hover:underline transition-all">
                See how it works →
              </a>

              {/* Booking Flow Preview */}
              <div className="mt-4 md:mt-6 bg-white rounded-2xl overflow-hidden shadow-sm max-w-[220px] md:max-w-[320px] lg:max-w-[360px] mx-auto border border-black">
                {/* Header */}
                <div className="px-2.5 md:px-3 py-1.5 md:py-2 border-b border-gray-200">
                  <h3 className="text-[10px] md:text-xs font-semibold text-black">Services</h3>
                </div>
                
                {/* Category Tabs */}
                <div className="flex gap-1 md:gap-1 px-2.5 md:px-3 py-1.5 md:py-2 overflow-x-auto border-b border-gray-200 scrollbar-hide">
                  <button className="px-1 md:px-1.5 py-0.5 md:py-0.5 rounded-lg bg-black text-white text-[8px] md:text-[9px] font-medium whitespace-nowrap">Beard</button>
                  <button className="px-1 md:px-1.5 py-0.5 md:py-0.5 rounded-lg bg-white border border-gray-300 text-gray-700 text-[8px] md:text-[9px] font-medium whitespace-nowrap">Colour</button>
                  <button className="px-1 md:px-1.5 py-0.5 md:py-0.5 rounded-lg bg-white border border-gray-300 text-gray-700 text-[8px] md:text-[9px] font-medium whitespace-nowrap">Hair</button>
                </div>
                
                {/* Services List */}
                <div className="p-2.5 md:p-3 space-y-1 md:space-y-1.5">
                  <div className="text-[6px] md:text-[7px] font-semibold text-gray-600 tracking-wide uppercase">BEARD</div>
                  
                  {/* Service 1 - Selected */}
                  <div className="flex items-start justify-between p-1 md:p-1.5 rounded-xl border-2 border-black bg-gray-50 transition-all">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <h4 className="text-[8px] md:text-[10px] font-semibold text-black">Mustache Trim</h4>
                        <div className="w-3 h-3 md:w-3.5 md:h-3.5 rounded-full bg-black flex items-center justify-center flex-shrink-0">
                          <CheckCircle className="w-2 h-2 md:w-2.5 md:h-2.5 text-white fill-white" />
                        </div>
                      </div>
                      <p className="text-[7px] md:text-[8px] text-gray-600 mb-0.5">15 mins</p>
                      <p className="text-[8px] md:text-[10px] font-bold text-black">£25</p>
                      <p className="text-[7px] md:text-[8px] text-gray-700 mt-0.5">Precision mustache styling</p>
                    </div>
                  </div>
                  
                  {/* Service 2 */}
                  <div className="flex items-start justify-between p-1 md:p-1.5 rounded-xl border border-gray-300 hover:border-gray-500 transition-all">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <h4 className="text-[8px] md:text-[10px] font-semibold text-black">Beard Shape</h4>
                        <button className="w-3 h-3 md:w-3.5 md:h-3.5 rounded-full border-2 border-gray-400 flex items-center justify-center hover:border-gray-600 transition-colors flex-shrink-0">
                          <Plus className="w-2 h-2 md:w-2.5 md:h-2.5 text-gray-600" />
                        </button>
                      </div>
                      <p className="text-[7px] md:text-[8px] text-gray-600 mb-0.5">25 mins</p>
                      <p className="text-[8px] md:text-[10px] font-bold text-black">£38</p>
                      <p className="text-[7px] md:text-[8px] text-gray-700 mt-0.5">Professional beard sculpting</p>
                    </div>
                  </div>
                  
                  {/* Service 3 */}
                  <div className="flex items-start justify-between p-1 md:p-1.5 rounded-xl border border-gray-300 hover:border-gray-500 transition-all">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <h4 className="text-[8px] md:text-[10px] font-semibold text-black">Face Time</h4>
                        <button className="w-3 h-3 md:w-3.5 md:h-3.5 rounded-full border-2 border-gray-400 flex items-center justify-center hover:border-gray-600 transition-colors flex-shrink-0">
                          <Plus className="w-2 h-2 md:w-2.5 md:h-2.5 text-gray-600" />
                        </button>
                      </div>
                      <p className="text-[7px] md:text-[8px] text-gray-600 mb-0.5">20 mins</p>
                      <p className="text-[8px] md:text-[10px] font-bold text-black">£33</p>
                      <p className="text-[7px] md:text-[8px] text-gray-700 mt-0.5">Full beard trim and shape</p>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </div>

            {/* Card 2 - Secure Payment Processing */}
            <div className="min-w-[70vw] md:min-w-0 bg-black/90 backdrop-blur-2xl rounded-3xl p-4 md:p-8 lg:p-12 shadow-sm hover:shadow-md transition-shadow duration-300 snap-center flex-shrink-0 border border-white/20 relative overflow-hidden">
              {/* Corner glow effects */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
              
              <div className="relative z-10">
              <h3 className="text-base md:text-lg lg:text-xl font-semibold text-white mb-2 md:mb-3">
                Secure Payment Processing
              </h3>
              <p className="text-[10px] md:text-xs lg:text-sm text-gray-300 mb-3 md:mb-4 max-w-[180px] md:max-w-md leading-relaxed">
                Accept deposits and full payments seamlessly. Integrated with Stripe for secure, fast, and reliable transactions with multiple payment methods.
              </p>
              <a href="#" className="inline-flex items-center text-blue-400 hover:text-blue-300 text-[10px] md:text-xs lg:text-sm font-medium hover:underline transition-all">
                Start accepting payments →
              </a>
              
              {/* Payment Flow Preview */}
              <div className="mt-4 md:mt-6 bg-white rounded-2xl overflow-hidden shadow-sm max-w-[220px] md:max-w-[320px] lg:max-w-[360px] mx-auto border border-black">
                {/* Header */}
                <div className="px-2.5 md:px-3 py-1.5 md:py-2 border-b border-gray-200">
                  <h3 className="text-[10px] md:text-xs font-semibold text-black">Customer Details</h3>
                </div>
                
                {/* Form Content */}
                <div className="p-2.5 md:p-3 space-y-1 md:space-y-1.5">
                  {/* Full Name */}
                  <div>
                    <label className="block text-[7px] md:text-[8px] font-medium text-gray-600 mb-0.5">Full Name</label>
                    <div className="px-1 md:px-1.5 py-0.5 md:py-1 bg-gray-50 border border-gray-300 rounded-lg text-[8px] md:text-[9px] text-black">Sarah Johnson</div>
                  </div>
                  
                  {/* Email */}
                  <div>
                    <label className="block text-[7px] md:text-[8px] font-medium text-gray-600 mb-0.5">Email</label>
                    <div className="px-1 md:px-1.5 py-0.5 md:py-1 bg-gray-50 border border-gray-300 rounded-lg text-[8px] md:text-[9px] text-black">sarah.j@email.com</div>
                  </div>
                  
                  {/* Phone */}
                  <div>
                    <label className="block text-[7px] md:text-[8px] font-medium text-gray-600 mb-0.5">Telephone</label>
                    <div className="flex gap-0.5 md:gap-1">
                      <div className="px-1 md:px-1 py-0.5 md:py-1 bg-gray-50 border border-gray-300 rounded-lg text-[8px] md:text-[9px] text-black w-8 md:w-10">+44</div>
                      <div className="flex-1 px-1 md:px-1.5 py-0.5 md:py-1 bg-gray-50 border border-gray-300 rounded-lg text-[8px] md:text-[9px] text-black">7912 345 678</div>
                    </div>
                  </div>
                  
                  {/* Success Message */}
                  <div className="flex items-center gap-0.5 md:gap-1 p-1 md:p-1.5 bg-green-50 border border-green-300 rounded-lg">
                    <CheckCircle className="w-2.5 h-2.5 md:w-3 md:h-3 text-green-600 flex-shrink-0" />
                    <span className="text-[7px] md:text-[8px] text-green-700">Email verified successfully</span>
                  </div>

                  {/* Payment Section */}
                  <div className="pt-1 md:pt-1.5 space-y-1 md:space-y-1.5">
                    <div className="flex items-start gap-1 md:gap-1.5 p-1 md:p-1.5 bg-blue-50 border border-blue-300 rounded-xl">
                      <CreditCard className="w-3 h-3 md:w-3.5 md:h-3.5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-[8px] md:text-[9px] font-semibold text-black">Payment Required</div>
                        <div className="text-[7px] md:text-[8px] text-gray-700">Amount to pay: <span className="text-blue-600 font-semibold">£10.00</span></div>
                      </div>
                    </div>
                    
                    {/* Payment Methods */}
                    <div className="grid grid-cols-4 gap-0.5 md:gap-1">
                      <button className="p-0.5 md:p-1 border-2 border-black bg-gray-50 rounded-lg text-center">
                        <CreditCard className="w-2.5 h-2.5 md:w-3 md:h-3 mx-auto text-black mb-0.5" />
                        <span className="text-[6px] md:text-[7px] font-medium text-black">Card</span>
                      </button>
                      <button className="p-0.5 md:p-1 border border-gray-300 rounded-lg text-center">
                        <div className="w-2.5 h-2.5 md:w-3 md:h-3 mx-auto bg-pink-500 rounded mb-0.5 flex items-center justify-center">
                          <span className="text-[6px] md:text-[7px] font-bold text-white">K</span>
                        </div>
                        <span className="text-[6px] md:text-[7px] text-gray-600">Klarna</span>
                      </button>
                      <button className="p-0.5 md:p-1 border border-gray-300 rounded-lg text-center">
                        <div className="w-2.5 h-2.5 md:w-3 md:h-3 mx-auto bg-white border border-gray-300 rounded mb-0.5"></div>
                        <span className="text-[6px] md:text-[7px] text-gray-600">Revolut</span>
                      </button>
                      <button className="p-0.5 md:p-1 border border-gray-300 rounded-lg text-center">
                        <div className="w-2.5 h-2.5 md:w-3 md:h-3 mx-auto bg-gray-300 rounded mb-0.5"></div>
                        <span className="text-[6px] md:text-[7px] text-gray-600">Amazon</span>
                      </button>
                    </div>
                    
                    {/* Complete Button */}
                    <button className="w-full py-1 md:py-1.5 bg-black text-white rounded-xl text-[8px] md:text-[9px] font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-0.5 md:gap-1">
                      <ShieldCheck className="w-2.5 h-2.5 md:w-3 md:h-3" />
                      Complete Booking & Pay
                    </button>
                    
                    <p className="text-[6px] md:text-[7px] text-center text-gray-600 flex items-center justify-center gap-0.5">
                      <ShieldCheck className="w-2 h-2 md:w-2.5 md:h-2.5" />
                      Secured by Stripe · Your payment info is encrypted
                    </p>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Testimonials Section */}
      <section className="pt-12 md:pt-16 pb-8 md:pb-16 md:px-16 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 md:mb-12 text-left md:text-center px-6 md:px-0">
            <p className="text-[8px] md:text-xs text-gray-500 mb-1 md:mb-3 font-semibold tracking-wider uppercase">TESTIMONIALS</p>
            <div className="flex flex-col md:flex-row md:items-baseline md:justify-between mb-2 gap-2 md:gap-0">
              <h2 className="text-lg md:text-3xl lg:text-4xl font-semibold text-gray-900 md:flex-1 md:text-center">
                What our users say
              </h2>
              <a href="#" className="text-[10px] md:text-sm text-blue-600 hover:text-blue-700 hover:underline transition-all whitespace-nowrap md:absolute md:right-8 w-fit">
                Read more stories →
              </a>
            </div>
            <p className="text-[10px] md:text-sm text-gray-600 max-w-2xl md:mx-auto">
              Hear from professionals who transformed their booking experience with Reservet.
            </p>
          </div>

          {/* Mobile: Horizontal scroll carousel */}
          <div className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4 ml-6 pr-6 md:hidden">
            {/* Testimonial 1 */}
            <div className="min-w-[240px] max-w-[240px] flex-shrink-0 snap-center bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
              <div className="relative h-48">
                <img src={provider1} alt="Testimonial" className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white/95 via-white/50 via-30% to-transparent backdrop-blur-[2px]"></div>
                <Quote className="absolute top-4 left-4 h-8 w-8 text-gray-900" />
              </div>
              <div className="p-5">
                <p className="text-sm font-bold text-gray-900 mb-4 leading-relaxed">
                  He is super fast and creative, delivered the website design within a week. Highly skilled and professional designer!
                </p>
                <p className="text-xs text-gray-500">— Sarah, Kickflip</p>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="min-w-[240px] max-w-[240px] flex-shrink-0 snap-center bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
              <div className="relative h-48">
                <img src={provider2} alt="Testimonial" className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white/95 via-white/50 via-30% to-transparent backdrop-blur-[2px]"></div>
                <Quote className="absolute top-4 left-4 h-8 w-8 text-gray-900" />
              </div>
              <div className="p-5">
                <p className="text-sm font-bold text-gray-900 mb-4 leading-relaxed">
                  Impressed by the Professionalism and attention to details in UI design. Highly Recommended!
                </p>
                <p className="text-xs text-gray-500">— Martha, Unicell</p>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="min-w-[240px] max-w-[240px] flex-shrink-0 snap-center bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
              <div className="relative h-48">
                <img src={provider3} alt="Testimonial" className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white/95 via-white/50 via-30% to-transparent backdrop-blur-[2px]"></div>
                <Quote className="absolute top-4 left-4 h-8 w-8 text-gray-900" />
              </div>
              <div className="p-5">
                <p className="text-sm font-bold text-gray-900 mb-4 leading-relaxed">
                  A Seamless experience from start to finish. Josh made our app design and experience really impressive.
                </p>
                <p className="text-xs text-gray-500">— Victor, Horizone</p>
              </div>
            </div>
          </div>

          {/* Desktop: Grid */}
          <div className="hidden md:grid md:grid-cols-3 gap-6">
            {/* Testimonial 1 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="relative h-64">
                <img src={provider1} alt="Testimonial" className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white/95 via-white/50 via-30% to-transparent backdrop-blur-[2px]"></div>
                <Quote className="absolute top-6 left-6 h-10 w-10 text-gray-900" />
              </div>
              <div className="p-6">
                <p className="text-base font-bold text-gray-900 mb-4 leading-relaxed">
                  He is super fast and creative, delivered the website design within a week. Highly skilled and professional designer!
                </p>
                <p className="text-sm text-gray-500">— Sarah, Kickflip</p>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="relative h-64">
                <img src={provider2} alt="Testimonial" className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white/95 via-white/50 via-30% to-transparent backdrop-blur-[2px]"></div>
                <Quote className="absolute top-6 left-6 h-10 w-10 text-gray-900" />
              </div>
              <div className="p-6">
                <p className="text-base font-bold text-gray-900 mb-4 leading-relaxed">
                  Impressed by the Professionalism and attention to details in UI design. Highly Recommended!
                </p>
                <p className="text-sm text-gray-500">— Martha, Unicell</p>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="relative h-64">
                <img src={provider3} alt="Testimonial" className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white/95 via-white/50 via-30% to-transparent backdrop-blur-[2px]"></div>
                <Quote className="absolute top-6 left-6 h-10 w-10 text-gray-900" />
              </div>
              <div className="p-6">
                <p className="text-base font-bold text-gray-900 mb-4 leading-relaxed">
                  A Seamless experience from start to finish. Josh made our app design and experience really impressive.
                </p>
                <p className="text-sm text-gray-500">— Victor, Horizone</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Holiday CTA Hero */}
      <section className="py-4 md:py-6 px-6 md:px-8 bg-white">
        <div className="max-w-[1400px] mx-auto">
          <div className="relative rounded-2xl md:rounded-3xl overflow-hidden shadow-xl border border-gray-200/50 h-[240px] md:h-[360px]">
            <img 
              src={holidayCta} 
              alt="Join Reservet this holiday season" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 h-32 md:h-40 bg-gradient-to-t from-black/60 via-black/30 to-transparent"></div>
            
            <div className="absolute inset-0 flex items-center px-4 md:px-12">
              <div className="max-w-[500px]">
                <div className="inline-flex items-center gap-1.5 md:gap-2 bg-white/10 backdrop-blur-md text-white px-2 py-1 md:px-3 md:py-1.5 rounded-full mb-3 md:mb-4 border border-white/20">
                  <Sparkles className="h-2.5 w-2.5 md:h-3.5 md:w-3.5" />
                  <span className="text-[10px] md:text-xs font-medium">Holiday Special</span>
                </div>
                
                <h2 className="text-lg md:text-4xl font-medium text-white mb-2 md:mb-4 tracking-[-0.02em] leading-[1.1]">
                  This season,<br />
                  give your business<br />
                  the gift of time.
                </h2>
                
                <p className="text-[9px] md:text-base text-white/90 mb-3 md:mb-6 leading-relaxed font-light max-w-[400px]">
                  Sign up before December 31st and save 25% on your first year.
                </p>
                
                <div className="flex flex-row gap-2 md:gap-3">
                  <Link to="/pricing">
                    <Button 
                      size="sm"
                      className="text-[10px] md:text-sm px-3 py-2 md:px-6 md:py-4 bg-[hsl(355,78%,48%)] text-white hover:bg-[hsl(355,78%,44%)] transition-all duration-300 ease-out rounded-lg md:rounded-xl shadow-md hover:shadow-lg font-medium"
                    >
                      Claim Your Offer
                    </Button>
                  </Link>
                  <Button 
                    size="sm"
                    variant="outline"
                    className="text-[10px] md:text-sm px-3 py-2 md:px-6 md:py-4 bg-white/10 backdrop-blur-md text-white border-white/30 hover:bg-white/20 transition-all duration-300 ease-out rounded-lg md:rounded-xl font-medium"
                    onClick={() => window.location.href = '/contact-enquiry'}
                  >
                    Request Callback
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 md:py-24 px-6 md:px-8 bg-black relative overflow-hidden">
        {/* Decorative blurred circles */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/3 rounded-full blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-5xl font-semibold text-white mb-3 md:mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-400 text-xs md:text-base">
              Everything you need to know about Reservet
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-3 md:space-y-4">
            <AccordionItem value="item-1" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                What is Reservet?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Reservet is a comprehensive booking and business management platform designed for service professionals. It streamlines scheduling, payments, client management, and more in one powerful solution.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                How does the booking system work?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Customers can easily browse your services, select add-ons, choose their preferred time slots, and complete bookings with instant confirmations. The system integrates seamlessly with your calendar and sends automatic notifications.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                What payment methods do you support?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                We integrate with Stripe to support all major payment methods including credit/debit cards, Klarna, Revolut, and Amazon Pay. You can accept both deposits and full payments securely.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                Can I manage multiple locations or staff members?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Yes! Reservet supports multi-location businesses and team management. You can assign services to specific staff members, manage individual schedules, and track performance across all your locations.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                Is there a free trial available?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Yes! We offer a 14-day free trial with full access to all features. No credit card required. Plus, with our holiday special, you can save 25% on annual plans when you're ready to upgrade.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                How does smart pricing work?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Our smart pricing feature allows you to set dynamic pricing rules based on time of day, day of week, or special dates. Maximize your revenue during peak hours and offer competitive rates during off-peak times automatically.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>



      {/* Final CTA - Apple Style Gradient */}
      <section className="py-24 md:py-32 px-6 md:px-8 relative overflow-hidden bg-gradient-to-br from-blue-600 via-cyan-500 to-blue-700">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-30">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 md:mb-8 tracking-tight leading-[1.1]">
            What are you waiting for?
          </h2>
          <p className="text-lg md:text-xl lg:text-2xl text-white/90 mb-10 md:mb-12 font-light max-w-2xl mx-auto">
            Partner with Reservet and start growing your business today
          </p>
          <Link to="/business-enrollment">
            <Button 
              size="lg" 
              className="text-base md:text-lg px-10 md:px-14 py-6 md:py-8 bg-white text-purple-600 hover:bg-gray-50 transition-all duration-300 ease-out hover:scale-105 rounded-full shadow-2xl font-semibold group"
            >
              Get started now
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
