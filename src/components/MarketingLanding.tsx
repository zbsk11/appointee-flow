import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, TrendingUp, BarChart3, CheckCircle, Quote, Sparkles, Gift, ArrowRight, Star, Twitter, CreditCard, Search, Plus, ShieldCheck } from "lucide-react";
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
          <button className="hidden md:inline-flex bg-white text-[hsl(355,78%,48%)] hover:bg-white/95 rounded px-2 py-0.5 text-[9px] font-semibold transition-all">
            Claim
          </button>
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
      <section className="relative overflow-hidden pt-16 pb-8 md:pb-12 px-6 md:px-8 bg-gradient-to-b from-[#b91c1c] via-[#dc2626] to-[#ef4444]">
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
              <Button 
                size="lg" 
                className="text-[10px] md:text-sm px-3 py-2 md:px-6 md:py-4 bg-gray-900 text-white hover:bg-gray-800 transition-all duration-300 ease-out rounded-xl shadow-sm hover:shadow-md font-medium"
              >
                Get Started
              </Button>
              <Button 
                size="lg" 
                variant="ghost" 
                className="text-[10px] md:text-sm px-3 py-2 md:px-6 md:py-4 hover:bg-white/10 transition-all duration-300 ease-out rounded-xl font-medium text-white border border-white/20"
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

      {/* Software Showcase Section */}
      <section className="pt-24 md:pt-40 pb-0 md:px-20 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-16 md:mb-24 text-left md:text-center animate-fade-in px-6 md:px-0">
            <p className="text-[10px] md:text-xs text-gray-500 mb-2 md:mb-3 font-semibold tracking-wider uppercase">Best platform</p>
            <h2 className="text-xl md:text-4xl font-semibold text-gray-900 mb-3 md:mb-6 tracking-tight">Reservet Software</h2>
            <p className="text-xs md:text-base text-gray-600 max-w-2xl md:mx-auto leading-relaxed">
              Extraordinary ease of use, enjoy the powerful features, and experience the efficiency of modern booking management.
            </p>
          </div>

          {/* Mobile Layout: Horizontal scroll carousel */}
          <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide ml-6 lg:hidden">
            <div className="group snap-center min-w-[200px] flex-shrink-0">
              <div className="space-y-1 mb-3 text-center">
                <h3 className="text-xs font-semibold text-gray-900">Calendar Management</h3>
                <p className="text-[8px] text-gray-600">Smart scheduling</p>
              </div>
              <IPhoneMockup className="max-w-[200px] mx-auto">
                <CalendarPreview />
              </IPhoneMockup>
            </div>

            <div className="group snap-center min-w-[200px] flex-shrink-0">
              <div className="space-y-1 mb-3 text-center">
                <h3 className="text-xs font-semibold text-gray-900">Booking Management</h3>
                <p className="text-[8px] text-gray-600">Streamlined workflow</p>
              </div>
              <IPhoneMockup className="max-w-[200px] mx-auto">
                <BookingsPreview />
              </IPhoneMockup>
            </div>

            <div className="group snap-center min-w-[200px] flex-shrink-0">
              <div className="space-y-1 mb-3 text-center">
                <h3 className="text-xs font-semibold text-gray-900">Smart Pricing</h3>
                <p className="text-[8px] text-gray-600">Dynamic pricing</p>
              </div>
              <IPhoneMockup className="max-w-[200px] mx-auto">
                <SmartPricingPreview />
              </IPhoneMockup>
            </div>
          </div>

          {/* Desktop Layout: All 3 in one row */}
          <div className="hidden lg:grid lg:grid-cols-3 gap-4 px-8">
            <div className="group animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <div className="space-y-2 mb-4 text-center">
                <h3 className="text-base font-semibold text-gray-900">Calendar Management</h3>
                <p className="text-xs text-gray-600">Smart scheduling</p>
              </div>
              <IPhoneMockup className="max-w-[300px] mx-auto">
                <CalendarPreview />
              </IPhoneMockup>
            </div>

            <div className="group animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="space-y-2 mb-4 text-center">
                <h3 className="text-base font-semibold text-gray-900">Booking Management</h3>
                <p className="text-xs text-gray-600">Streamlined workflow</p>
              </div>
              <IPhoneMockup className="max-w-[300px] mx-auto">
                <BookingsPreview />
              </IPhoneMockup>
            </div>

            <div className="group animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <div className="space-y-2 mb-4 text-center">
                <h3 className="text-base font-semibold text-gray-900">Smart Pricing</h3>
                <p className="text-xs text-gray-600">Dynamic pricing</p>
              </div>
              <IPhoneMockup className="max-w-[300px] mx-auto">
                <SmartPricingPreview />
              </IPhoneMockup>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Essentials Section - Apple Style */}
      <section className="pt-12 md:pt-16 pb-16 md:pb-24 md:px-16 bg-gray-50">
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
          <div className="flex md:grid md:grid-cols-2 gap-4 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory scrollbar-hide pb-4 ml-6 md:mx-0">
            {/* Card 1 - Seamless Booking Flow */}
            <div className="min-w-[70vw] md:min-w-0 bg-black rounded-3xl p-4 md:p-8 lg:p-12 shadow-sm hover:shadow-md transition-shadow duration-300 snap-center flex-shrink-0">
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
              <div className="mt-4 md:mt-6 bg-white rounded-2xl overflow-hidden shadow-sm max-w-[220px] md:max-w-[280px] mx-auto border border-black">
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

            {/* Card 2 - Secure Payment Processing */}
            <div className="min-w-[70vw] md:min-w-0 bg-black rounded-3xl p-4 md:p-8 lg:p-12 shadow-sm hover:shadow-md transition-shadow duration-300 snap-center flex-shrink-0">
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
              <div className="mt-4 md:mt-6 bg-white rounded-2xl overflow-hidden shadow-sm max-w-[220px] md:max-w-[280px] mx-auto border border-black">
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
      </section>

      {/* Testimonials Section */}
      <section className="pt-12 md:pt-16 pb-16 md:pb-24 md:px-16 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 md:mb-12 text-left md:text-center px-6 md:px-0">
            <p className="text-[10px] md:text-xs text-gray-500 mb-2 md:mb-3 font-semibold tracking-wider uppercase">TESTIMONIALS</p>
            <div className="flex flex-col md:flex-row md:items-baseline md:justify-between mb-2 gap-2 md:gap-0">
              <h2 className="text-xl md:text-3xl lg:text-4xl font-semibold text-gray-900 md:flex-1 md:text-center">
                What our users say
              </h2>
              <Button className="text-[10px] md:text-sm bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap md:absolute md:right-8 w-fit">
                Read more stories <ArrowRight className="ml-1 h-3 w-3 md:h-4 md:w-4" />
              </Button>
            </div>
            <p className="text-xs md:text-sm text-gray-600 max-w-2xl md:mx-auto">
              Hear from professionals who transformed their booking experience with Reservet.
            </p>
          </div>

          {/* Mobile: Horizontal scroll carousel */}
          <div className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4 ml-6 md:hidden">
            {/* Testimonial 1 */}
            <div className="min-w-[280px] flex-shrink-0 snap-center bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
              <div className="relative h-48">
                <img src={provider1} alt="Testimonial" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent"></div>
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
            <div className="min-w-[280px] flex-shrink-0 snap-center bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
              <div className="relative h-48">
                <img src={provider2} alt="Testimonial" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent"></div>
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
            <div className="min-w-[280px] flex-shrink-0 snap-center bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
              <div className="relative h-48">
                <img src={provider3} alt="Testimonial" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent"></div>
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
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent"></div>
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
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent"></div>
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
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent"></div>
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
