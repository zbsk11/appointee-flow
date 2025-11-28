import { Link } from "react-router-dom";
import { MarketingNavigation } from "./MarketingNavigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { AppleCarousel } from "./AppleCarousel";
import { BarChart3, Users, Calendar, TrendingUp, Zap, Shield, CheckCircle, Target, Clock, Sparkles, ArrowRight, ShoppingCart, Package, CreditCard, Lock, Workflow, MessageCircle, GraduationCap, Briefcase, FileText, Video, CheckSquare, Plus } from "lucide-react";
import mofinPhoneHero from "@/assets/mofin-phone-hero.png";
import mofinAnalyticsPhone from "@/assets/mofin-analytics-phone.png";
import mofinCard from "@/assets/mofin-card.png";
import mofinChart from "@/assets/mofin-chart.png";
import mofinCubes from "@/assets/mofin-cubes.png";
import mofinProfiles from "@/assets/mofin-profiles.png";

export function MarketingLanding() {
  return (
    <div className="min-h-screen bg-white">
      <MarketingNavigation />

      {/* Desktop Hero Section - Hidden on mobile */}
      <section className="relative overflow-hidden pt-20 md:pt-24 pb-0 px-6 md:px-8 hidden md:block">
        {/* Freeform light blue gradient - shifted right, stretched from bottom */}
        <div 
          className="absolute left-[60%] bottom-0 -translate-x-1/2 w-[70%] h-full pointer-events-none opacity-85 blur-[80px] z-10"
          style={{
            background: 'radial-gradient(ellipse 60% 50% at 45% 80%, #a8d5ff, #c5e4ff 40%, transparent 70%)',
            transform: 'translateX(-50%) rotate(-15deg)'
          }}
        ></div>

        <div className="relative max-w-7xl mx-auto z-20">
          <div className="flex flex-col lg:flex-row items-end justify-between gap-8 lg:gap-16">
            {/* LEFT TEXT */}
            <div className="relative max-w-xl w-full lg:w-auto pb-8 lg:pb-12">
              <h1 
                className="text-[1.75rem] sm:text-5xl lg:text-6xl font-semibold leading-[1.15] mb-6"
                style={{
                  fontFamily: "var(--font-twklausanne), ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
                }}
              >
                Beautifully Designed <br />
                Powerfully Built
              </h1>

              <p className="text-sm md:text-base text-[#6A6A6A] leading-relaxed mb-8">
                Everything your current tools leave out crafted together in one platform.
              </p>

              {/* Email Input + CTA Container */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white border border-gray-200 rounded-full p-1.5 shadow-sm max-w-md relative z-30">
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  className="flex-1 px-4 py-2 bg-transparent text-[#1A1A1A] placeholder:text-gray-400 focus:outline-none text-sm"
                />
                <Link to="/enroll/basics">
                  <button 
                    type="button"
                    className="bg-gradient-to-br from-[#1A1A1A] to-[#2D2D2D] hover:from-[#2A2A2A] hover:to-[#3D3D3D] text-white px-6 py-3 rounded-full font-medium text-sm shadow-md hover:shadow-lg transition-all duration-300 whitespace-nowrap"
                  >
                    Get Started
                  </button>
                </Link>
              </div>
            </div>

            {/* RIGHT PHONE ASSET - anchored to bottom */}
            <div className="relative lg:translate-x-8 self-end">
              {/* Local radial glow behind phone only */}
              <div 
                className="absolute inset-[-15%] opacity-70 blur-2xl pointer-events-none"
                style={{
                  background: 'radial-gradient(circle, #c8ffe8, transparent 60%)'
                }}
              ></div>

              <img
                src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/phoneHero.png"
                alt="Reservet app preview"
                className="relative w-[50vw] sm:w-[320px] lg:w-[380px] h-auto drop-shadow-[0_20px_40px_rgba(0,0,0,0.12)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Hero Section - Visible only on mobile */}
      <section className="relative overflow-hidden pt-24 pb-6 px-5 md:hidden">
        {/* Title - centered */}
        <div className="text-center mb-6">
          <p className="text-[10px] font-medium text-gray-400 tracking-[0.2em] uppercase mb-2">• BOOKING MADE SIMPLE</p>
          <h1 
            className="text-[1.25rem] font-medium leading-[1.15]"
            style={{
              fontFamily: "var(--font-twklausanne), ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
            }}
          >
            Beautifully Designed, <br />
            Powerfully Built
          </h1>
        </div>

        {/* Grey container with phone and floating badges */}
        <div 
          className="relative w-full rounded-[24px] overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #E8E8E8 0%, #E8E8E8 85%, rgba(255,255,255,0.6) 100%)',
            minHeight: '340px'
          }}
        >
          {/* Floating badges on the left side */}
          <div className="absolute left-3 top-8 z-10">
            {/* Badge 1 - Top left */}
            <div className="bg-white rounded-full px-3 py-1.5 shadow-md flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center">
                <Calendar className="w-3 h-3 text-gray-600" />
              </div>
              <span className="text-[9px] text-[#1A1A1A] font-medium">Book online</span>
            </div>
          </div>

          <div className="absolute left-2 top-24 z-10">
            {/* Badge 2 - Middle left */}
            <div className="bg-white rounded-lg px-2.5 py-2 shadow-md">
              <div className="text-[8px] text-[#6A6A6A] mb-0.5">Balance</div>
              <div className="text-[11px] font-semibold text-[#1A1A1A]">$5,042.00</div>
              <div className="flex items-center gap-1 mt-0.5">
                <TrendingUp className="w-2.5 h-2.5 text-emerald-500" />
                <span className="text-[8px] text-emerald-500">+12.5%</span>
              </div>
            </div>
          </div>

          <div className="absolute left-4 bottom-20 z-10">
            {/* Badge 3 - Bottom left */}
            <div className="bg-white rounded-lg px-2.5 py-1.5 shadow-md flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center">
                <Zap className="w-2.5 h-2.5 text-blue-600" />
              </div>
              <span className="text-[8px] text-[#1A1A1A] font-medium">Smart tools for booking</span>
            </div>
          </div>

          {/* Right side badge */}
          <div className="absolute right-3 top-16 z-20">
            <div className="bg-white rounded-lg px-2.5 py-1.5 shadow-md flex items-center gap-1.5">
              <TrendingUp className="w-3 h-3 text-gray-600" />
              <span className="text-[8px] text-[#6A6A6A]">Grow with ease</span>
            </div>
          </div>

          {/* Bottom right badge with amount */}
          <div className="absolute right-3 bottom-12 z-20">
            <div className="bg-white rounded-xl px-3 py-2 shadow-lg flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-[10px] font-semibold text-[#1A1A1A]">$1,235</div>
                <div className="text-[8px] text-[#6A6A6A]">Revenue</div>
              </div>
            </div>
          </div>

          {/* Phone Image - positioned on the right */}
          <div className="absolute right-0 bottom-0 h-full flex items-end justify-end">
            <img
              src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/phoneHero.png"
              alt="Reservet app preview"
              className="h-[95%] w-auto object-contain drop-shadow-[0_10px_30px_rgba(0,0,0,0.15)]"
            />
          </div>
        </div>
      </section>

      {/* Essential Features Section */}
      {/* Essential Features Section */}
      <section className="pt-16 pb-0 md:pb-20 px-6 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Horizontal Title + Description Layout */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-center gap-4 md:gap-8 mb-16 text-center md:text-left">
            {/* Left: Label + Heading */}
            <div className="md:max-w-[30rem]">
              <p className="text-[10px] md:text-xs font-medium text-gray-400 tracking-[0.2em] uppercase mb-2 md:mb-3">• FEATURES</p>
              <h2 className="text-xl md:text-4xl font-medium leading-[1.15]">
                <span className="text-[#1A1A1A]">What's Been Missing<br />Until Now</span>
              </h2>
            </div>
            
            {/* Right: Description */}
            <div className="lg:max-w-md lg:pt-8">
              <p className="text-xs md:text-base text-[#6D6D6D] leading-[1.7] font-light">
                Where other platforms offer pieces, Reservet offers everything your business actually needs in one place.
              </p>
            </div>
          </div>

          {/* Three Cards - Horizontal scroll on mobile, grid on desktop */}
          <div className="md:grid md:grid-cols-3 md:gap-10">
            {/* Mobile horizontal scroll container */}
            <div className="flex md:hidden gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide -mx-6 px-6"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {[
                {
                  icon: CreditCard,
                  title: "Online Payments & Deposits",
                  description: "Stripe-powered payments and deposits that eliminate no-shows."
                },
                {
                  icon: TrendingUp,
                  title: "Smart Pricing",
                  description: "Smart pricing that automatically adjusts to demand."
                },
                {
                  icon: Calendar,
                  title: "Rescheduling Bookings",
                  description: "Customers reschedule easily while you stay in control."
                }
              ].map((feature, idx) => (
                <div 
                  key={idx} 
                  className="flex-shrink-0 w-[75vw] snap-center bg-[#FAFAFA] rounded-[20px] p-6 transition-all duration-300"
                  style={{
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)'
                  }}
                >
                  <feature.icon className="w-5 h-5 text-[#1A1A1A] stroke-[1.5] mb-4" />
                  <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-[#6D6D6D] leading-[1.5] font-light text-[11px]">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
            
            {/* Desktop grid */}
            {[
              {
                icon: CreditCard,
                title: "Online Payments & Deposits",
                description: "Stripe-powered payments and deposits that eliminate no-shows and secure your bookings with clarity."
              },
              {
                icon: TrendingUp,
                title: "Smart Pricing",
                description: "Smart pricing that automatically adjusts to demand, giving you clearer revenue and fuller schedules."
              },
              {
                icon: Calendar,
                title: "Rescheduling Bookings",
                description: "Customers reschedule easily while you stay fully in control of timing, clarity, and availability."
              }
            ].map((feature, idx) => (
              <div 
                key={idx} 
                className="hidden md:block bg-[#FAFAFA] rounded-[20px] p-10 hover:shadow-[0_8px_40px_rgba(0,0,0,0.08)] transition-all duration-300"
                style={{
                  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.06)'
                }}
              >
                <feature.icon className="w-7 h-7 text-[#1A1A1A] stroke-[1.5] mb-8" />
                <h3 className="text-xl font-semibold text-[#1A1A1A] mb-3">
                  {feature.title}
                </h3>
                <p className="text-[#6D6D6D] leading-[1.6] font-light text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore Features Section - Premium Fintech Style */}
      <section className="pt-12 pb-0 md:pb-20 px-6 md:px-8 bg-gradient-to-b from-[#FAFAFA] to-white">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 mb-3 md:mb-4">
              <div className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-gray-400"></div>
              <p className="text-[10px] md:text-xs font-medium text-gray-400 tracking-[0.2em] uppercase">FEATURES</p>
            </div>
            <h2 className="text-xl md:text-4xl font-medium leading-[1.15]">
              <span className="text-[#1A1A1A]">Explore Our<br />Standout Features</span>
            </h2>
          </div>

          {/* Mobile Apple Carousel */}
          <div className="md:hidden mb-8">
            <AppleCarousel 
              cards={[
                {
                  id: 'rsvt',
                  content: (
                    <div className="bg-gradient-to-br from-[#8FB8F5] via-[#A8CAFF] to-[#C5DBFF] h-full p-6 flex flex-col justify-between relative overflow-hidden">
                      <div 
                        className="absolute top-2 left-0 right-0 text-center text-[90px] font-bold leading-none pointer-events-none w-full"
                        style={{
                          color: 'rgba(255, 255, 255, 0.35)',
                          WebkitTextStroke: '1px rgba(255, 255, 255, 0.4)',
                        }}
                      >
                        RSVT
                      </div>
                      <div className="relative z-10 mt-auto">
                        <h3 className="text-lg font-semibold text-[#1A1A1A] mb-3">Start Free Today</h3>
                        <button className="px-6 py-2.5 bg-[#1A1A1A] text-white text-sm rounded-full">
                          Get Started
                        </button>
                      </div>
                    </div>
                  )
                },
                {
                  id: 'calendar',
                  content: (
                    <div className="bg-gradient-to-br from-[#E8E4DE] to-[#F0EDE8] h-full relative overflow-hidden">
                      <div className="p-5 relative z-10">
                        <h3 className="text-base font-semibold text-[#1A1A1A] mb-1">Modern Calendar</h3>
                        <p className="text-[10px] text-[#5E5E5E] leading-relaxed">
                          Smart, intuitive scheduling
                        </p>
                      </div>
                      <img
                        src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/calendar2.png"
                        alt="Calendar preview"
                        className="absolute bottom-0 right-0 h-[75%] w-auto object-contain"
                      />
                    </div>
                  )
                },
                {
                  id: 'payments',
                  content: (
                    <div className="bg-gradient-to-br from-[#DDD6F3] to-[#E8E3FA] h-full p-5 overflow-hidden">
                      <h3 className="text-base font-semibold text-[#1A1A1A] mb-1">Track Income</h3>
                      <p className="text-[10px] text-[#5E5E5E] leading-relaxed mb-3">
                        Clean, simple payment insights
                      </p>
                      <div className="bg-white rounded-lg p-3 shadow-sm">
                        <h4 className="text-[10px] font-semibold text-[#1A1A1A] mb-2">Transactions</h4>
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-[8px]">
                            <span className="text-[#1A1A1A]">Emily M.</span>
                            <span className="text-emerald-600">£10.00</span>
                          </div>
                          <div className="flex justify-between items-center text-[8px]">
                            <span className="text-[#1A1A1A]">John D.</span>
                            <span className="text-emerald-600">£60.00</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                },
                {
                  id: 'expense',
                  content: (
                    <div className="bg-gradient-to-br from-[#D1F0E0] to-[#E0F5EC] h-full p-5 flex flex-col">
                      <h3 className="text-base font-semibold text-[#1A1A1A] mb-1">Expense Tracking</h3>
                      <p className="text-[10px] text-[#5E5E5E] leading-relaxed mb-3">
                        Record and categorize automatically
                      </p>
                      <div className="flex-1 flex items-center justify-center">
                        <div 
                          className="w-[160px] h-[90px] rounded-lg p-3 flex flex-col justify-between"
                          style={{
                            background: 'linear-gradient(135deg, #1A1A1A 0%, #2D2D2D 100%)',
                            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)'
                          }}
                        >
                          <div className="flex justify-between items-start">
                            <span className="text-white text-[8px]">Credit</span>
                            <span className="text-white text-[10px] font-bold">VISA</span>
                          </div>
                          <div className="text-white text-[8px] font-mono">
                            •••• 5168
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }
              ]}
              autoPlayInterval={4000}
            />
          </div>

          {/* Desktop Two Row Layout */}
          <div className="hidden md:block space-y-5 max-w-6xl mx-auto mb-12">
            {/* Top Row - RSVT (narrow) + Financial Analytics (wide) */}
            <div className="flex flex-col md:flex-row gap-5">
              {/* RSVT Brand Card - narrower */}
              <div className="bg-gradient-to-br from-[#A5C8FF] via-[#C5DBFF] to-[#E0EBFF] rounded-[24px] p-10 flex flex-col justify-between h-[320px] shadow-[0_4px_30px_rgba(165,200,255,0.25)] relative overflow-hidden md:w-[38%]">
                {/* Large faded RSVT text in background */}
                <div 
                  className="absolute top-4 left-0 right-0 text-center text-[100px] md:text-[110px] font-bold leading-none pointer-events-none"
                  style={{
                    color: 'rgba(255, 255, 255, 0.35)',
                    WebkitTextStroke: '1.5px rgba(255, 255, 255, 0.4)',
                    letterSpacing: '0.02em'
                  }}
                >
                  RSVT
                </div>
                <div className="relative z-10 mt-auto">
                  <h3 className="text-2xl font-semibold text-[#1A1A1A] mb-3">Start Free Today</h3>
                  <Link to="/enroll/basics">
                    <button className="px-6 py-2.5 bg-[#1A1A1A] text-white text-sm rounded-full hover:bg-[#2A2A2A] transition-colors shadow-sm">
                      Get Started
                    </button>
                  </Link>
                </div>
              </div>

              {/* Modern Calendar - wider */}
              <div className="bg-gradient-to-br from-[#F5F2EE] to-[#FAF8F6] rounded-[24px] h-[320px] shadow-[0_4px_30px_rgba(0,0,0,0.06)] md:flex-1 overflow-hidden relative">
                <div className="absolute top-0 left-0 p-6 z-10 max-w-[60%]">
                  <h3 className="text-xl font-semibold text-[#1A1A1A] mb-1">Modern Calendar, Built for Business</h3>
                  <p className="text-sm text-[#5E5E5E] leading-relaxed">
                    Smart, intuitive scheduling with instant drag-to-reschedule controls
                  </p>
                </div>
                <img
                  src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/calendar2.png"
                  alt="Calendar preview"
                  className="absolute top-0 bottom-0 right-4 h-full w-auto object-contain"
                />
              </div>
            </div>

            {/* Bottom Row - Smart Savings + Expense Tracking - equal widths */}
            <div className="grid md:grid-cols-2 gap-5">
              {/* Understand Your Money Instantly */}
              <div className="bg-gradient-to-br from-[#EDE9FE] to-[#F3F0FF] rounded-[24px] p-6 h-[320px] shadow-[0_4px_30px_rgba(139,92,246,0.12)] overflow-hidden">
                <div className="mb-3">
                  <h3 className="text-xl font-semibold text-[#1A1A1A] mb-1">Understand Your Money Instantly</h3>
                  <p className="text-sm text-[#5E5E5E] leading-relaxed">
                    Clean, simple insights into every payment you receive
                  </p>
                </div>

                {/* Transaction History Table */}
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="mb-3">
                    <h4 className="text-sm font-semibold text-[#1A1A1A]">Transaction History</h4>
                    <p className="text-[10px] text-[#6A6A6A]">View and manage all payment transactions</p>
                  </div>
                  
                  {/* Table Header */}
                  <div className="grid grid-cols-7 gap-2 text-[9px] text-[#6A6A6A] font-medium mb-2 px-1">
                    <span>Date</span>
                    <span>Customer</span>
                    <span>Service</span>
                    <span>Type</span>
                    <span>Amount</span>
                    <span>Net</span>
                    <span>Status</span>
                  </div>
                  
                  {/* Table Rows */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-7 gap-2 text-[9px] items-center bg-[#FAFAFA] rounded-lg p-2">
                      <span className="text-[#1A1A1A]">10/11/2025</span>
                      <div>
                        <div className="font-medium text-[#1A1A1A]">Emily Martinez</div>
                        <div className="text-[8px] text-[#8B5CF6]">emily@reservet.co.uk</div>
                      </div>
                      <span className="text-[#1A1A1A]">Bob cut</span>
                      <span className="bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded text-[8px] font-medium w-fit">deposit</span>
                      <span className="text-[#1A1A1A]">£10.00</span>
                      <span className="text-[#1A1A1A]">£9.90</span>
                      <span className="bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded text-[8px] font-medium w-fit">succeeded</span>
                    </div>
                    
                    <div className="grid grid-cols-7 gap-2 text-[9px] items-center bg-[#FAFAFA] rounded-lg p-2">
                      <span className="text-[#1A1A1A]">10/10/2025</span>
                      <div>
                        <div className="font-medium text-[#1A1A1A]">Emily Martinez</div>
                        <div className="text-[8px] text-[#8B5CF6]">emily@reservet.co.uk</div>
                      </div>
                      <span className="text-[#1A1A1A]">Hair Dye</span>
                      <span className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded text-[8px] font-medium w-fit">full</span>
                      <span className="text-[#1A1A1A]">£60.00</span>
                      <span className="text-[#1A1A1A]">£59.40</span>
                      <span className="bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded text-[8px] font-medium w-fit">succeeded</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expense & Income Tracking */}
              <div className="bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF9] rounded-[24px] p-10 flex flex-col h-[320px] shadow-[0_4px_30px_rgba(16,185,129,0.12)]">
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-[#1A1A1A] mb-2">Expense & Income Tracking</h3>
                <p className="text-sm text-[#5E5E5E] leading-relaxed">
                  Record and categorize expense & income automatically or manually
                </p>
              </div>

              <div className="flex-1 flex items-center justify-center mt-2">
                <div className="relative">
                  {/* Decorative icons - smaller and more subtle */}
                  <ShoppingCart className="absolute -top-6 -left-6 w-4 h-4 text-gray-400 opacity-30" />
                  <TrendingUp className="absolute -top-3 -right-6 w-4 h-4 text-gray-400 opacity-30" />
                  <Package className="absolute -bottom-3 -left-3 w-3 h-3 text-gray-400 opacity-30" />
                  <CreditCard className="absolute top-6 -right-8 w-4 h-4 text-gray-400 opacity-30" />
                  <Lock className="absolute -bottom-6 -right-3 w-3 h-3 text-gray-400 opacity-30" />
                  
                  {/* Credit Card */}
                  <div 
                    className="w-[240px] h-[140px] rounded-xl p-5 flex flex-col justify-between"
                    style={{
                      background: 'linear-gradient(135deg, #1A1A1A 0%, #2D2D2D 100%)',
                      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.25)'
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-white text-xs font-medium">Credit</span>
                      <span className="text-white text-base font-bold">VISA</span>
                    </div>
                    <div>
                      <div className="text-white/50 text-[10px] mb-1">Faiz Anmaz</div>
                      <div className="text-white text-xs font-mono tracking-wide">
                        2594 5642 - 6695 - 5168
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

      {/* Why Choose Us Section */}
      <section className="pt-6 pb-8 md:pt-20 md:pb-32 px-6 md:px-8 bg-white relative overflow-hidden">
        {/* Premium geometric grid background with radial fade - hidden on mobile */}
        <div 
          className="absolute inset-0 pointer-events-none hidden md:block"
          style={{
            backgroundImage: `
              radial-gradient(circle at center, rgba(255,255,255,0) 0%, rgba(255,255,255,0.95) 70%, white 100%),
              repeating-linear-gradient(0deg, transparent, transparent 79px, rgba(150, 150, 150, 0.3) 79px, rgba(150, 150, 150, 0.3) 80px),
              repeating-linear-gradient(90deg, transparent, transparent 79px, rgba(150, 150, 150, 0.3) 79px, rgba(150, 150, 150, 0.3) 80px)
            `,
            backgroundSize: '100% 100%, 80px 80px, 80px 80px',
            backgroundPosition: 'center, 0 0, 0 0'
          }}
        ></div>

        <div className="max-w-7xl mx-auto relative z-10 space-y-16 md:space-y-32">
          {/* Top Row: Why Choose Us heading + 5K+ and 78% cards - hidden on mobile */}
          <div className="hidden md:flex flex-col md:flex-row md:items-start gap-8 md:gap-16 text-center md:text-left">
            {/* Why Choose Us Text - smaller, thinner, black */}
            <div className="md:w-1/6">
              <h3 className="text-lg md:text-xl font-normal text-[#1A1A1A] leading-tight">
                Why<br />Choose Us
              </h3>
            </div>

            {/* Stat Cards - 3× Faster and 40% - Square */}
            <div className="flex-1 flex flex-col sm:flex-row gap-6 justify-center max-w-3xl">
              {/* 3× Faster Card - White to Blue Gradient - Square */}
              <div 
                className="rounded-[20px] p-8 text-[#1A1A1A] w-full sm:w-[240px] sm:h-[240px] flex flex-col justify-between border border-gray-300"
                style={{
                  background: 'linear-gradient(to bottom, #FFFFFF 0%, #93C5FD 100%)'
                }}
              >
                <div className="text-5xl md:text-6xl font-medium leading-none">3<span className="text-[#1A1A1A]/50">×</span></div>
                <div className="text-base md:text-lg font-light">Faster to schedule or reschedule bookings</div>
              </div>

              {/* 40% Card - Light Gray with Border - Square */}
              <div 
                className="bg-gradient-to-br from-[#F5F5F5] to-[#E5E5E5] rounded-[20px] p-8 w-full sm:w-[240px] sm:h-[240px] flex flex-col justify-between border border-gray-300"
              >
                <div className="text-5xl md:text-6xl font-medium text-[#1A1A1A] leading-none">40<span className="text-[#AAAAAA]">%</span></div>
                <div className="text-base md:text-lg text-[#8A8A8A] font-light">Time saved managing bookings weekly</div>
              </div>
            </div>
          </div>

          {/* Bottom Row: Empowers text + 4.8★ and 68% cards */}
          <div className="flex flex-col lg:flex-row lg:items-end gap-12 md:gap-16">
            {/* Left: Empowers Text - smaller on mobile */}
            <div className="lg:max-w-md">
              <p className="text-base md:text-2xl text-[#1A1A1A] leading-[1.4] text-center md:text-left">
                Built for professionals tired of{" "}
                <span className="font-semibold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                  outdated
                </span>{" "}
                <span className="text-[#1A1A1A]">platforms</span>{" "}
                <span className="text-[#8A8A8A]">— constantly improving with your feedback.</span>
              </p>
            </div>

            {/* Right: 4.8★ and 68% Cards - Square - hidden on mobile */}
            <div className="hidden md:flex flex-1 flex-col sm:flex-row gap-6 justify-end max-w-2xl lg:ml-auto">
              {/* 4.8★ Card - White to Light Green Gradient - Square */}
              <div 
                className="rounded-[20px] p-8 w-full sm:w-[240px] sm:h-[240px] flex flex-col justify-between border border-gray-300"
                style={{
                  background: 'linear-gradient(to bottom, #FFFFFF 0%, #A7F3D0 100%)'
                }}
              >
                <div className="text-5xl md:text-6xl font-medium text-[#1A1A1A] leading-none">4.8<span className="text-[#1A1A1A]/50">★</span></div>
                <div className="text-base md:text-lg text-[#059669] font-light">User satisfaction with Reservet's experience</div>
              </div>

              {/* 68% Card - Light Gray with Border - Square */}
              <div 
                className="bg-gradient-to-br from-[#F5F5F5] to-[#E5E5E5] rounded-[20px] p-8 w-full sm:w-[240px] sm:h-[240px] flex flex-col justify-between border border-gray-300"
              >
                <div className="text-5xl md:text-6xl font-medium text-[#1A1A1A] leading-none">68<span className="text-[#AAAAAA]">%</span></div>
                <div className="text-base md:text-lg text-[#8A8A8A] font-light">Report smoother workflow after switching</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Empowered Managers Section */}
      <section className="py-10 md:py-20 px-5 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="md:rounded-[40px] p-0 md:p-16 relative overflow-hidden">
            {/* Fading border effect - hidden on mobile */}
            <div className="absolute inset-0 rounded-[40px] pointer-events-none hidden md:block" style={{
              border: '1px solid transparent',
              background: 'linear-gradient(white, white) padding-box, linear-gradient(to bottom, #E5E5E5 0%, rgba(229, 229, 229, 0.3) 70%, transparent 100%) border-box'
            }}></div>
            
            <div className="relative z-10">
            {/* Header */}
            <div className="text-center mb-6 md:mb-16">
              <p className="text-blue-500 text-[10px] md:text-sm font-medium mb-2 md:mb-4">Optimised for Your Customers</p>
              <h2 className="text-lg md:text-5xl font-medium text-[#1A1A1A] mb-2 md:mb-6 leading-[1.15]">
                Where Customer<br />Experience Comes First
              </h2>
              <p className="text-gray-500 text-[10px] md:text-base font-light max-w-lg mx-auto">
                We simplify the entire booking experience so your customers always feel confident and cared for.
              </p>
            </div>

            {/* Cards Layout */}
            <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
              {/* Left: Tall Vertical Card - Build Your Page */}
              <div className="lg:w-[35%] rounded-none md:rounded-2xl p-5 md:p-8 border-0 md:border border-gray-200 relative overflow-hidden h-[500px] md:min-h-[480px] w-full" style={{ background: 'linear-gradient(to top, #F5F5F5 0%, #FFFFFF 35%)' }}>
                {/* Text at top */}
                <div className="relative z-10">
                  <h3 className="text-base md:text-2xl font-semibold text-[#1A1A1A] md:bg-gradient-to-r md:from-blue-600 md:via-blue-500 md:to-blue-400 md:bg-clip-text md:text-transparent mb-1 md:mb-2">Fully Customizable</h3>
                  <p className="text-[9px] md:text-xs text-[#5E5E5E] leading-relaxed">
                    Showcase your business with images, opening times, reviews, and full service details—giving customers everything they need to book confidently.
                  </p>
                </div>
                {/* Image extending below card */}
                <img
                  src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/customer.png"
                  alt="Customer booking preview"
                  className="absolute bottom-[-60px] md:bottom-[-110px] left-1/2 -translate-x-1/2 h-[85%] md:h-[85%] w-auto object-contain"
                />
              </div>

              {/* Right: Stacked Layout */}
              <div className="lg:w-[65%] flex flex-col gap-4 md:gap-6">
                {/* 4-Step Booking Card - Full Width Horizontal */}
                <div className="rounded-none md:rounded-2xl p-0 md:p-6 border-0 md:border border-gray-200 relative overflow-hidden h-[500px] md:h-auto w-full pb-0" style={{ background: 'linear-gradient(to top, #F5F5F5 0%, #FFFFFF 35%)' }}>
                  <div className="flex flex-col md:flex-row gap-3 md:gap-4 items-start h-full p-4 md:p-0 pb-0">
                    <div className="md:w-1/3">
                      <h3 className="text-sm md:text-xl font-semibold text-[#1A1A1A] mb-1 md:mb-2">4-Step Booking</h3>
                      <p className="text-[8px] md:text-xs text-[#5E5E5E] leading-relaxed">
                        Ultra-fast booking flow that guides customers smoothly from service to confirmation.
                      </p>
                    </div>
                    <div className="md:w-2/3 w-full flex-1 md:flex-none flex items-end">
                      {/* Mobile: Image instead of code */}
                      <img
                        src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/booking.png"
                        alt="Booking flow preview"
                        className="md:hidden absolute bottom-0 left-1/2 -translate-x-1/2 h-[85%] w-auto object-contain object-bottom"
                      />
                      {/* Desktop: Booking Interface Preview */}
                      <div className="hidden md:block bg-white rounded-t-lg md:rounded-xl border border-gray-200 overflow-hidden w-full" style={{ boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.15)' }}>
                        {/* Progress Bar */}
                        <div className="flex items-center justify-center gap-1 md:gap-1.5 px-2 md:px-4 py-1.5 md:py-2.5 border-b border-gray-100 text-[6px] md:text-[7px]">
                          <div className="flex items-center gap-0.5">
                            <span className="w-3 md:w-4 h-3 md:h-4 rounded-full bg-[#1A1A1A] text-white flex items-center justify-center text-[5px] md:text-[6px] font-medium">1</span>
                            <span className="font-medium text-[#1A1A1A]">Services</span>
                          </div>
                          <div className="w-2 md:w-4 h-[1px] bg-gray-300"></div>
                          <div className="flex items-center gap-0.5">
                            <span className="w-3 md:w-4 h-3 md:h-4 rounded-full border border-gray-300 text-gray-400 flex items-center justify-center text-[5px] md:text-[6px]">2</span>
                            <span className="text-gray-400">Add-ons</span>
                          </div>
                          <div className="w-2 md:w-4 h-[1px] bg-gray-200 border-dashed"></div>
                          <div className="flex items-center gap-0.5">
                            <span className="w-3 md:w-4 h-3 md:h-4 rounded-full border border-gray-300 text-gray-400 flex items-center justify-center text-[5px] md:text-[6px]">3</span>
                            <span className="text-gray-400">Time</span>
                          </div>
                          <div className="w-2 md:w-4 h-[1px] bg-gray-200 border-dashed"></div>
                          <div className="flex items-center gap-0.5">
                            <span className="w-3 md:w-4 h-3 md:h-4 rounded-full border border-gray-300 text-gray-400 flex items-center justify-center text-[5px] md:text-[6px]">4</span>
                            <span className="text-gray-400">Confirm</span>
                          </div>
                        </div>
                        
                        {/* Content */}
                        <div className="flex">
                          {/* Left: Services */}
                          <div className="flex-1 p-2 md:p-4 border-r border-gray-100">
                            <h4 className="text-[10px] md:text-[13px] font-bold font-poppins text-[#1A1A1A] mb-2 md:mb-3">Services</h4>
                            {/* Tabs */}
                            <div className="flex flex-wrap gap-1 md:gap-1.5 mb-2 md:mb-3 justify-center">
                              <span className="px-2 md:px-2.5 py-0.5 md:py-1 bg-[#1A1A1A] text-white text-[7px] md:text-[8px] rounded-md font-medium flex items-center justify-center">Beard</span>
                              <span className="px-2 md:px-2.5 py-0.5 md:py-1 bg-white border border-gray-200 text-[7px] md:text-[8px] rounded-md text-gray-600 flex items-center justify-center">Colour</span>
                              <span className="px-2 md:px-2.5 py-0.5 md:py-1 bg-white border border-gray-200 text-[7px] md:text-[8px] rounded-md text-gray-600 flex items-center justify-center">Hair</span>
                            </div>
                            {/* Category */}
                            <p className="text-[6px] md:text-[8px] text-gray-400 font-medium mb-1 md:mb-2 tracking-wide">BEARD</p>
                            {/* Service Card */}
                            <div className="border border-gray-200 rounded-lg p-2 md:p-3">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="text-[9px] md:text-[11px] font-semibold text-[#1A1A1A]">Mustache Trim</p>
                                  <p className="text-[7px] md:text-[8px] text-blue-500">15 mins</p>
                                  <p className="text-[9px] md:text-[11px] font-bold text-[#1A1A1A] mt-0.5 md:mt-1">£25</p>
                                  <p className="text-[6px] md:text-[8px] text-gray-400 mt-0.5">Precision mustache styling</p>
                                </div>
                                <button className="w-5 md:w-6 h-5 md:h-6 rounded-full border border-gray-300 flex items-center justify-center text-gray-400">
                                  <Plus className="w-2.5 md:w-3 h-2.5 md:h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                          
                          {/* Right: Summary */}
                          <div className="w-[45%] p-2 md:p-4 bg-gray-50/50">
                            <h4 className="text-[10px] md:text-[13px] font-bold text-[#1A1A1A]">Mr Z Fades</h4>
                            <p className="text-[6px] md:text-[8px] text-gray-500 mb-2 md:mb-3">1 Reservet Studios</p>
                            
                            <p className="text-[9px] md:text-[11px] font-semibold text-[#1A1A1A] mb-1 md:mb-2">Booking Summary</p>
                            <div className="flex justify-between items-start mb-1">
                              <div>
                                <p className="text-[8px] md:text-[9px] font-medium text-[#1A1A1A]">Skin Fade</p>
                                <p className="text-[6px] md:text-[8px] text-gray-400 flex items-center gap-0.5">
                                  <Clock className="w-2 md:w-2.5 h-2 md:h-2.5" /> 45 mins
                                </p>
                              </div>
                              <p className="text-[8px] md:text-[9px] font-medium text-[#1A1A1A]">£25</p>
                            </div>
                            
                            <div className="border-t border-gray-200 pt-1 md:pt-2 mt-1 md:mt-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="text-[9px] md:text-[11px] font-semibold text-[#1A1A1A]">Total</p>
                                  <p className="text-[6px] md:text-[8px] text-gray-400 flex items-center gap-0.5">
                                    <Clock className="w-2 md:w-2.5 h-2 md:h-2.5" /> 45 mins total
                                  </p>
                                </div>
                                <p className="text-[9px] md:text-[11px] font-bold text-[#1A1A1A]">£25.00</p>
                              </div>
                            </div>
                            
                            <button className="w-full mt-2 md:mt-3 bg-[#1A1A1A] text-white text-[8px] md:text-[9px] font-medium py-1.5 md:py-2 rounded-lg">
                              Continue
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Shops and RSVT */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                  {/* Shops Card */}
                  <div className="rounded-none md:rounded-2xl border-0 md:border border-gray-200 relative overflow-hidden h-[500px] md:min-h-[280px] w-full" style={{ background: 'linear-gradient(to top, #F5F5F5 0%, #FFFFFF 35%)' }}>
                    <div className="p-4 md:p-8 pb-0 relative z-10">
                      <h3 className="text-sm md:text-xl font-semibold text-[#1A1A1A] mb-1 md:mb-2">Shops</h3>
                      <p className="text-[8px] md:text-xs text-[#5E5E5E] leading-relaxed">
                        Bring every barber or stylist under one digital roof for customers to discover.
                      </p>
                    </div>
                    <img
                      src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/shopM.png"
                      alt="Shop preview"
                      className="absolute bottom-0 right-0 h-[60%] md:h-[70%] w-auto object-contain object-right-bottom"
                    />
                  </div>

                  {/* RSVT Brand Card - Light Blue Gradient */}
                  <div className="bg-gradient-to-br from-[#A5C8FF] via-[#C5DBFF] to-[#E0EBFF] rounded-none md:rounded-2xl p-4 md:p-8 border-0 md:border border-blue-200 relative overflow-hidden flex flex-col justify-between h-[500px] md:min-h-[280px] w-full">
                    {/* Large faded RSVT text in background */}
                    <div 
                      className="absolute top-2 md:top-4 left-1/2 -translate-x-1/2 text-[100px] md:text-[90px] font-bold leading-none pointer-events-none w-full"
                      style={{
                        color: 'rgba(255, 255, 255, 0.35)',
                        WebkitTextStroke: '1px rgba(255, 255, 255, 0.4)',
                        letterSpacing: '0.02em'
                      }}
                    >
                      RSVT
                    </div>
                    
                    <div className="relative z-10 mt-auto">
                      <h4 className="text-lg md:text-xl font-semibold text-[#1A1A1A] mb-3 md:mb-3">Start Free Today</h4>
                      <button className="px-6 md:px-6 py-2.5 md:py-2.5 bg-gradient-to-br from-[#1A1A1A] to-[#2D2D2D] hover:from-[#2A2A2A] hover:to-[#3D3D3D] text-white text-sm md:text-sm rounded-full transition-all duration-300 shadow-sm hover:shadow-lg">
                        Get Started
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seamless Integrations Section */}
      <section className="relative py-16 px-6 md:px-8 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto relative">
          {/* Grid with Square Cells and Logos */}
          <div className="grid grid-cols-10 gap-4">
            {(() => {
              const logos = [
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/apple.png", alt: "Apple", position: 2 },
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/google.png", alt: "Google", position: 7 },
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/calendar.png", alt: "Calendar", position: 11 },
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/stripe.png", alt: "Stripe", position: 18 },
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/monday.png", alt: "Monday", position: 4 },
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/asana.png", alt: "Asana", position: 14 },
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/jira.png", alt: "Jira", position: 41 },
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/webflow.png", alt: "Webflow", position: 53 },
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/android.png", alt: "Android", position: 48 },
                { src: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/Apple2.png", alt: "Apple 2", position: 56 },
              ];
              
              const logoMap = new Map(logos.map(logo => [logo.position, logo]));
              
              return Array.from({ length: 60 }).map((_, i) => {
                const logo = logoMap.get(i);
                const isCenter = i >= 23 && i <= 26 || i >= 33 && i <= 36;
                
                return (
                  <div 
                    key={i}
                    className="aspect-square rounded-2xl flex items-center justify-center"
                    style={{ 
                      background: isCenter ? 'transparent' : 'linear-gradient(135deg, #F8F8F8 0%, #FFFFFF 100%)',
                      opacity: isCenter ? 0 : 1
                    }}
                  >
                    {logo && (
                      <img 
                        src={logo.src}
                        alt={logo.alt}
                        className="w-10 h-10 object-contain"
                      />
                    )}
                  </div>
                );
              });
            })()}
          </div>

          {/* Radial White Fade Overlay - On top of logos */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at center, transparent 0%, transparent 30%, rgba(255, 255, 255, 0.7) 70%, rgba(255, 255, 255, 0.95) 100%)'
            }}
          />

          {/* Center Content - Positioned Absolutely */}
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <h2 className="text-xl md:text-5xl font-medium text-[#1A1A1A] leading-[1.15] text-center">
              Seamless Integrations<br />
              With Your Entire Tech Stack
            </h2>
          </div>
        </div>
      </section>

      {/* One Platform CTA Section */}
      <section className="relative py-12 md:py-20 px-6 md:px-8 bg-white overflow-hidden">
        {/* Blue gradient background - semi-circle from bottom */}
        <div 
          className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[100%] h-[60%] pointer-events-none opacity-80 blur-[80px]"
          style={{
            background: 'radial-gradient(ellipse 80% 100% at 50% 100%, #a8d5ff, #c5e4ff 30%, transparent 70%)'
          }}
        ></div>

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <h2 className="text-lg md:text-5xl font-medium text-[#1A1A1A] mb-3 md:mb-4 leading-tight">
            Build a Booking Experience Your<br />Customers Will Love
          </h2>
          <p className="text-[10px] md:text-sm text-[#6A6A6A] mb-6 md:mb-8 max-w-md mx-auto">
            Ensure both are successful with Reservet
          </p>
          
          <Link to="/pricing">
            <button className="bg-gradient-to-br from-[#1A1A1A] to-[#2D2D2D] hover:from-[#2A2A2A] hover:to-[#3D3D3D] text-white px-8 md:px-10 py-3 md:py-3.5 rounded-full font-medium text-xs md:text-sm shadow-lg hover:shadow-xl transition-all duration-300 mb-6">
              Get Started
            </button>
          </Link>

        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-10 md:py-16 px-5 md:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-start">
            {/* Left: Branding */}
            <div>
              <h3 className="text-xl md:text-2xl font-semibold text-[#1A1A1A] mb-2 md:mb-4">Reservet</h3>
              <p className="text-[10px] md:text-sm text-[#6A6A6A] leading-relaxed max-w-md">
                Reservet is a new-age booking system designed to give businesses full control and customers a seamless experience.
              </p>
            </div>

            {/* Right: Subscribe Form */}
            <div>
              <h4 className="text-base md:text-lg font-medium text-[#1A1A1A] mb-3 md:mb-4">Subscribe</h4>
              <div className="flex gap-2 md:gap-3 mb-2 md:mb-3">
                <input 
                  type="email" 
                  placeholder="Enter Your Email" 
                  className="flex-1 px-4 md:px-5 py-2.5 md:py-3 bg-white border border-gray-200 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 placeholder:text-gray-400"
                />
                <button className="bg-gradient-to-br from-[#1A1A1A] to-[#2D2D2D] hover:from-[#2A2A2A] hover:to-[#3D3D3D] text-white px-6 md:px-8 py-2.5 md:py-3 rounded-lg font-medium text-xs md:text-sm shadow-md hover:shadow-lg transition-all duration-300 whitespace-nowrap">
                  Get Started
                </button>
              </div>
              <p className="text-[10px] md:text-xs text-[#6A6A6A]">
                By subscribing you agree to with our{" "}
                <a href="#" className="text-blue-500 hover:underline">Privacy Policy</a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
