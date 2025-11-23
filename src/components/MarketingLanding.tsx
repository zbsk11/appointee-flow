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

// Service category images
import hairSalon from "@/assets/hair-salon.jpg";
import barberShop from "@/assets/barber-shop.jpg";
import nailSalon from "@/assets/nail-salon.jpg";
import lashStudio from "@/assets/lash-studio.jpg";
import makeupStudio from "@/assets/makeup-studio.jpg";
import spaSalon from "@/assets/spa-salon.jpg";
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
      <div className="bg-gradient-to-r from-[hsl(355,78%,48%)] to-[hsl(355,78%,52%)] text-white pt-1 pb-10 md:py-3.5 px-3 md:px-4 text-center border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-1.5 md:gap-3 flex-wrap">
          <Gift className="h-2.5 w-2.5 md:h-4 md:w-4 animate-pulse" />
          <p className="text-[10px] md:text-[15px] font-medium">
            Holiday Special: Save <span className="font-semibold">25%</span> on annual plans
          </p>
          <Link to="/pricing" className="hidden md:inline-flex bg-white text-[hsl(355,78%,48%)] hover:bg-white/95 rounded-lg px-4 py-1 text-sm font-semibold transition-all">
            Claim
          </Link>
        </div>
      </div>
      
      <Navigation />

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

      {/* Business Growth & Categories Section */}
      <section className="py-16 md:py-24 px-6 md:px-8 bg-gradient-to-b from-white to-blue-50/30 relative overflow-hidden">
        {/* Subtle Christmas decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-300 to-transparent"></div>
          <div className="absolute -top-4 left-1/4 w-1 h-1 rounded-full bg-red-400 animate-twinkle"></div>
          <div className="absolute -top-4 left-2/4 w-1 h-1 rounded-full bg-green-400 animate-twinkle" style={{ animationDelay: '1s' }}></div>
          <div className="absolute -top-4 right-1/4 w-1 h-1 rounded-full bg-red-400 animate-twinkle" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 md:mb-16 animate-fade-in relative">
            <div className="inline-flex items-center gap-2 px-4 md:px-6 py-1.5 md:py-2.5 bg-red-50 rounded-full mb-6">
              <Gift className="w-4 h-4 md:w-5 md:h-5 text-red-400" />
              <span className="text-sm md:text-xl font-medium text-red-600">Holiday Special</span>
            </div>
            
            <h2 className="text-2xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-3 md:mb-6">
              Grow your business this <span className="text-red-600">holiday season</span>
            </h2>
            <p className="text-xs md:text-lg lg:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              Transform your business with tools designed for success. From scheduling to client management, 
              we've wrapped up everything you need in one beautiful package.
            </p>
          </div>

          {/* Service Categories Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-6 mb-16 md:mb-24 px-2 md:px-0">
            {[
              { 
                name: 'Hair Styling', 
                Icon: Scissors, 
                image: hairSalon,
                description: 'Cut, color, and style'
              },
              { 
                name: 'Barbershop', 
                Icon: Scissors, 
                image: barberShop,
                description: 'Cuts, shaves, and grooming'
              },
              { 
                name: 'Nail Studio', 
                Icon: Sparkles, 
                image: nailSalon,
                description: 'Manicure and pedicure'
              },
              { 
                name: 'Lash & Brow', 
                Icon: Sparkles, 
                image: lashStudio,
                description: 'Extensions and styling'
              },
              { 
                name: 'Makeup Artist', 
                Icon: Palette, 
                image: makeupStudio,
                description: 'Beauty and special events'
              },
              { 
                name: 'Spa & Beauty', 
                Icon: Heart, 
                image: spaSalon,
                description: 'Relaxation and wellness'
              }
            ].map((service, idx) => (
              <div
                key={idx}
                className="group relative aspect-[3/4] md:aspect-[4/3] rounded-xl md:rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                {/* Background Image */}
                <img 
                  src={service.image} 
                  alt={service.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-60 group-hover:opacity-70 transition-opacity duration-300"></div>

                {/* Content */}
                <div className="absolute inset-0 p-3 md:p-6 flex flex-col justify-end">
                  <div className="flex items-center gap-2 mb-1 md:mb-2">
                    <service.Icon className="w-4 h-4 md:w-5 md:h-5 text-white" />
                    <h3 className="text-sm md:text-lg font-semibold text-white">
                      {service.name}
                    </h3>
                  </div>
                  <p className="text-[10px] md:text-xs text-white/80">
                    {service.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Stats Grid */}
          <div className="hidden md:grid md:grid-cols-3 gap-8 md:gap-12">
            {[
              {
                stat: '89%',
                label: 'Fewer no-shows',
                description: 'Reduce no-shows and cancellations with our smart deposit system',
                icon: Target
              },
              {
                stat: '3x',
                label: 'More bookings',
                description: 'Boost your holiday season with 24/7 online booking and smart reminders',
                icon: TrendingUp
              },
              {
                stat: '50%',
                label: 'Time saved',
                description: 'Give yourself the gift of time with automated scheduling and management',
                icon: Clock
              }
            ].map((item, idx) => (
              <div
                key={idx}
                className="relative group bg-gradient-to-br from-white to-red-50/30 rounded-3xl p-8 md:p-10 border border-red-100/20 hover:border-red-200/30 hover:shadow-xl transition-all duration-300"
              >
                <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-gradient-to-br from-red-100/50 to-green-100/50 flex items-center justify-center">
                  <item.icon className="h-6 w-6 text-gray-800" />
                </div>
                <div className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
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
                    description: 'Reduce no-shows and cancellations with our smart deposit system',
                    icon: Target
                  },
                  {
                    stat: '3x',
                    label: 'More bookings',
                    description: 'Boost your holiday season with 24/7 online booking and smart reminders',
                    icon: TrendingUp
                  },
                  {
                    stat: '50%',
                    label: 'Time saved',
                    description: 'Give yourself the gift of time with automated scheduling and management',
                    icon: Clock
                  }
                ].map((item, idx) => (
                  <CarouselItem key={idx}>
                    <div className="relative group bg-gradient-to-br from-white to-red-50/30 rounded-3xl p-8 border border-red-100/20 mx-2">
                      <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-gradient-to-br from-red-100/50 to-green-100/50 flex items-center justify-center">
                        <item.icon className="h-6 w-6 text-gray-800" />
                      </div>
                      <div className="text-5xl font-bold text-gray-900 mb-4">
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
              <div className="flex justify-center gap-2 mt-4">
                <CarouselPrevious className="relative left-0 translate-y-0 bg-white hover:bg-gray-50 border-gray-200 text-gray-800" />
                <CarouselNext className="relative right-0 translate-y-0 bg-white hover:bg-gray-50 border-gray-200 text-gray-800" />
              </div>
            </Carousel>
          </div>
        </div>
      </section>

      {/* Reservet Essentials Section - Redesigned Black Apple Style */}
      <section className="py-16 md:py-32 bg-black">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          {/* Header */}
          <div className="mb-12 md:mb-20 text-center">
            <p className="text-xs md:text-sm text-gray-400 mb-3 md:mb-4 font-medium tracking-wider uppercase">
              Powerful Features
            </p>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 md:mb-6">
              Reservet <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">essentials</span>
            </h2>
            <p className="text-sm md:text-lg text-gray-400 max-w-3xl mx-auto">
              Everything you need to run your business efficiently and grow your client base.
            </p>
          </div>
          {/* App Preview Cards */}
          <div className="flex flex-col md:grid md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
            {/* Mobile Scroll */}
            <div className="flex md:hidden gap-4 overflow-x-auto snap-x snap-mandatory pb-6 -mx-6 px-6 scrollbar-hide">
              {/* Performance Preview */}
              <div className="min-w-[280px] flex-shrink-0 snap-center bg-gradient-to-br from-gray-900 to-black rounded-2xl overflow-hidden border border-gray-800 shadow-2xl p-6">
                <div className="text-left mb-4">
                  <TrendingUp className="w-8 h-8 text-red-400 mb-3" />
                  <h3 className="text-xl font-semibold text-white mb-2">Smart Pricing</h3>
                  <p className="text-sm text-gray-400">Optimize revenue with dynamic pricing</p>
                </div>
                <div className="bg-white rounded-xl overflow-hidden shadow-lg">
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-medium">Today</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-medium">2 bookings</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-[10px] font-medium">£</div>
                          <div>
                            <p className="text-sm font-medium">£68.00</p>
                            <p className="text-[10px] text-gray-500">Today's Revenue</p>
                          </div>
                        </div>
                        <span className="text-[10px] text-green-600">↑12.5%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Calendar Preview */}
              <div className="min-w-[280px] flex-shrink-0 snap-center bg-gradient-to-br from-gray-900 to-black rounded-2xl overflow-hidden border border-gray-800 shadow-2xl p-6">
                <div className="text-left mb-4">
                  <Calendar className="w-8 h-8 text-blue-400 mb-3" />
                  <h3 className="text-xl font-semibold text-white mb-2">Smart Calendar</h3>
                  <p className="text-sm text-gray-400">Manage your schedule with our intuitive calendar interface</p>
                </div>
                <div className="bg-white rounded-xl overflow-hidden shadow-lg">
                  <div className="flex items-center justify-between p-3 border-b">
                    <h4 className="text-sm font-medium">Calendar</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-medium text-green-600 bg-green-100 px-2 py-0.5 rounded-full">LIVE</span>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between text-[10px] text-gray-500 mb-3">
                      <span>Wednesday, November 12, 2025</span>
                      <span>Today</span>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-3 mb-2">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-purple-200 rounded-full flex items-center justify-center text-[10px] font-medium text-purple-700">EM</div>
                          <span className="text-xs font-medium text-purple-900">Emily Martinez</span>
                        </div>
                        <span className="text-[10px] bg-purple-200 text-purple-700 px-2 py-0.5 rounded-full">Confirmed</span>
                      </div>
                      <p className="text-[10px] font-medium text-purple-700 mt-2">Pedicure</p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-purple-600">
                        <Clock className="w-3 h-3" />
                        <span>09:30 - 10:20</span>
                        <span>•</span>
                        <span>£48</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Booking Preview */}
              <div className="min-w-[300px] flex-shrink-0 snap-center bg-gradient-to-br from-gray-900 to-black rounded-2xl overflow-hidden border border-gray-800 shadow-2xl p-6">
                <div className="text-left mb-4">
                  <Clock className="w-8 h-8 text-green-400 mb-3" />
                  <h3 className="text-xl font-semibold text-white mb-2">Simple Booking</h3>
                  <p className="text-sm text-gray-400">Easy appointment scheduling for your clients</p>
                </div>
                <div className="bg-white rounded-xl overflow-hidden shadow-lg">
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-medium">1</div>
                      <div className="w-6 h-6 rounded-full bg-gray-900 text-white flex items-center justify-center text-[10px] font-medium">2</div>
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-medium">3</div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {['15:00', '15:15', '15:30', '15:45', '16:00', '16:15'].map((time, index) => (
                        <div key={index} className="border border-orange-300 rounded px-3 py-2 text-[10px] text-center relative">
                          {time}
                          <span className="absolute -top-1 -right-1 text-[8px] text-orange-600">+£20</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                      <div className="text-[10px] text-gray-500">
                        <span>2 items</span>
                        <span className="mx-2">•</span>
                        <span>60 mins</span>
                      </div>
                      <span className="text-sm font-medium">£32.00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Booking Flow */}
            <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl overflow-hidden border border-gray-800 shadow-2xl hover:border-gray-700 transition-all duration-300 group">
              <div className="p-6">
                <div className="text-left mb-6">
                  <Clock className="w-8 h-8 text-green-400 mb-3" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Simple Booking
                  </h3>
                  <p className="text-sm text-gray-400">
                    Easy appointment scheduling for your clients
                  </p>
                </div>

                {/* Booking Flow Preview */}
                <div className="bg-white rounded-xl overflow-hidden shadow-lg transform group-hover:scale-[1.02] transition-transform duration-300">
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-medium">1</div>
                      <div className="w-6 h-6 rounded-full bg-gray-900 text-white flex items-center justify-center text-[10px] font-medium">2</div>
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-medium">3</div>
                    </div>
                    <div className="space-y-3">
                      <div className="text-[10px] text-gray-500 mb-2">November 2025</div>
                      <div className="grid grid-cols-3 gap-2">
                        {['10:30', '10:45', '11:00', '11:15', '11:30', '11:45'].map((time) => (
                          <div key={time} className="bg-gray-100 rounded px-3 py-2 text-[10px] text-center">{time}</div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                        <div className="text-[10px] text-gray-500">
                          <span>2 items</span>
                          <span className="mx-2">•</span>
                          <span>60 mins</span>
                        </div>
                        <span className="text-sm font-medium">£32.00</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Smart Pricing */}
            <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl overflow-hidden border border-gray-800 shadow-2xl hover:border-gray-700 transition-all duration-300 group">
              <div className="p-6">
                <div className="text-left mb-6">
                  <TrendingUp className="w-8 h-8 text-red-400 mb-3" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Smart Pricing
                  </h3>
                  <p className="text-sm text-gray-400">
                    Optimize revenue with dynamic pricing
                  </p>
                </div>

                {/* Performance Preview */}
                <div className="bg-white rounded-xl overflow-hidden shadow-lg transform group-hover:scale-[1.02] transition-transform duration-300">
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-medium">Performance</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-medium">Weekly</span>
                        <span className="text-[10px] text-gray-400">Monthly</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <Calendar className="w-4 h-4 text-gray-600" />
                          <div>
                            <p className="text-2xl font-bold">3</p>
                            <p className="text-[10px] text-gray-500">Total Bookings</p>
                          </div>
                          <span className="ml-auto text-[10px] text-green-600">↑12.5%</span>
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <TrendingUp className="w-4 h-4 text-gray-600" />
                          <div>
                            <p className="text-2xl font-bold">£88.00</p>
                            <p className="text-[10px] text-gray-500">Total Revenue</p>
                          </div>
                          <span className="ml-auto text-[10px] text-green-600">↑12.5%</span>
                        </div>
                      </div>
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
            <p className="text-[10px] md:text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 md:mb-4">
              SUPPORT CENTER
            </p>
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

      <Footer />
    </div>
  );
}