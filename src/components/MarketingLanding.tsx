import { Link } from "react-router-dom";
import { MarketingNavigation } from "./MarketingNavigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { BarChart3, Users, Calendar, TrendingUp, Zap, Shield, CheckCircle, Target, Clock, Sparkles, ArrowRight, ShoppingCart, Package, CreditCard, Lock, Workflow, MessageCircle, GraduationCap, Briefcase, FileText, Video, CheckSquare } from "lucide-react";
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

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 md:pt-24 pb-0 px-6 md:px-8">
        {/* Freeform light blue gradient - shifted right, stretched from bottom */}
        <div 
          className="absolute left-[60%] bottom-0 -translate-x-1/2 w-[70%] h-full pointer-events-none opacity-85 blur-[80px] z-10"
          style={{
            background: 'radial-gradient(ellipse 60% 50% at 45% 80%, #a8d5ff, #c5e4ff 40%, transparent 70%)',
            transform: 'translateX(-50%) rotate(-15deg)'
          }}
        ></div>

        {/* Subtle white snow dots */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-30">
          <div className="absolute top-20 left-[10%] w-2 h-2 bg-white/60 rounded-full animate-float"></div>
          <div className="absolute top-40 right-[15%] w-1.5 h-1.5 bg-white/60 rounded-full animate-float animation-delay-1000"></div>
          <div className="absolute top-60 left-[20%] w-1 h-1 bg-white/60 rounded-full animate-float animation-delay-2000"></div>
          <div className="absolute bottom-40 right-[25%] w-2 h-2 bg-white/60 rounded-full animate-float animation-delay-3000"></div>
          <div className="absolute bottom-60 left-[30%] w-1.5 h-1.5 bg-white/60 rounded-full animate-float animation-delay-4000"></div>
          <div className="absolute top-[30%] right-[35%] w-1 h-1 bg-white/60 rounded-full animate-float animation-delay-1500"></div>
          <div className="absolute bottom-[30%] left-[40%] w-1.5 h-1.5 bg-white/60 rounded-full animate-float animation-delay-2500"></div>
        </div>

        {/* Animated falling snow on right side */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 overflow-hidden pointer-events-none z-30">
          <div className="absolute top-[-10%] right-[10%] w-2 h-2 bg-white/70 rounded-full animate-[fall_8s_linear_infinite]"></div>
          <div className="absolute top-[-10%] right-[25%] w-1.5 h-1.5 bg-white/60 rounded-full animate-[fall_10s_linear_infinite_1s]"></div>
          <div className="absolute top-[-10%] right-[40%] w-2.5 h-2.5 bg-white/80 rounded-full animate-[fall_7s_linear_infinite_2s]"></div>
          <div className="absolute top-[-10%] right-[15%] w-1 h-1 bg-white/50 rounded-full animate-[fall_12s_linear_infinite_3s]"></div>
          <div className="absolute top-[-10%] right-[30%] w-1.5 h-1.5 bg-white/70 rounded-full animate-[fall_9s_linear_infinite_4s]"></div>
          <div className="absolute top-[-10%] right-[5%] w-2 h-2 bg-white/60 rounded-full animate-[fall_11s_linear_infinite_1.5s]"></div>
          <div className="absolute top-[-10%] right-[35%] w-1 h-1 bg-white/50 rounded-full animate-[fall_8.5s_linear_infinite_2.5s]"></div>
          <div className="absolute top-[-10%] right-[20%] w-2 h-2 bg-white/75 rounded-full animate-[fall_10.5s_linear_infinite_3.5s]"></div>
        </div>

        <div className="relative max-w-6xl mx-auto z-20">
          <div className="flex flex-col lg:flex-row items-end justify-between gap-8 lg:gap-16">
            {/* LEFT TEXT */}
            <div className="relative max-w-xl w-full lg:w-auto pb-8 lg:pb-12">
              <h1 
                className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.15] mb-6"
                style={{
                  fontFamily: "var(--font-twklausanne), ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
                }}
              >
                Unlock Financial <br />
                Clarity with Mofin
              </h1>

              <p className="text-sm md:text-base text-[#6A6A6A] leading-relaxed mb-8">
                Gain complete insight into your finances with Mofin's easy-to-use tools for budgeting, tracking, and saving.
              </p>

              {/* Email Input + CTA Container */}
              <form className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white border border-gray-200 rounded-full p-1.5 shadow-sm max-w-md relative z-30">
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  className="flex-1 px-4 py-2 bg-transparent text-[#1A1A1A] placeholder:text-gray-400 focus:outline-none text-sm"
                />
                <button 
                  type="submit"
                  className="bg-[#1A1A1A] hover:bg-[#2A2A2A] text-white px-6 py-3 rounded-full font-medium text-sm shadow-md hover:shadow-lg transition-all duration-300 whitespace-nowrap"
                >
                  Get Started
                </button>
              </form>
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
                alt="Mofin app preview"
                className="relative w-[50vw] sm:w-[320px] lg:w-[380px] h-auto drop-shadow-[0_20px_40px_rgba(0,0,0,0.12)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Essential Features Section */}
      <section className="py-32 px-6 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Horizontal Title + Description Layout */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8 mb-16">
            {/* Left: Label + Heading */}
            <div className="lg:max-w-xl">
              <p className="text-xs font-medium text-gray-400 tracking-[0.2em] uppercase mb-3">• FEATURES</p>
              <h2 className="text-4xl md:text-5xl font-semibold leading-[1.15]">
                <span className="text-[#1A1A1A]">Essential Features for Smart Finances</span>
              </h2>
            </div>
            
            {/* Right: Description */}
            <div className="lg:max-w-md lg:pt-8">
              <p className="text-base text-[#6D6D6D] leading-[1.7] font-light">
                Everything you need to take control of your financial future, all in one powerful platform.
              </p>
            </div>
          </div>

          {/* Three Cards in a Row */}
          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                icon: TrendingUp,
                title: "Layered Insights",
                description: "Deep dive into spending patterns with multi-layered analytics."
              },
              {
                icon: BarChart3,
                title: "Automated Budgeting",
                description: "AI automatically categorizes transactions and adjusts budgets."
              },
              {
                icon: Target,
                title: "Custom Reports",
                description: "Generate detailed reports tailored to your needs instantly."
              }
            ].map((feature, idx) => (
              <div 
                key={idx} 
                className="bg-[#FAFAFA] rounded-[20px] p-10 hover:shadow-[0_8px_40px_rgba(0,0,0,0.08)] transition-all duration-300"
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
      <section className="py-20 px-6 md:px-8 bg-gradient-to-b from-[#FAFAFA] to-white">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
              <p className="text-xs font-medium text-gray-400 tracking-[0.2em] uppercase">FEATURES</p>
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-[56px] font-semibold leading-[1.1]">
              <span className="text-[#1A1A1A]">Explore Our Standout Features</span>
            </h2>
          </div>

          {/* 2x2 Compact Grid */}
          <div className="grid md:grid-cols-2 gap-5 max-w-6xl mx-auto mb-12">
            {/* Top Left - MOFIN Brand Card */}
            <div className="bg-gradient-to-br from-[#A5C8FF] via-[#C5DBFF] to-[#E0EBFF] rounded-[24px] p-10 flex flex-col justify-between h-[320px] shadow-[0_4px_30px_rgba(165,200,255,0.25)] relative overflow-hidden">
              {/* Large faded MOFIN text in background */}
              <div 
                className="absolute top-4 left-0 right-0 text-center text-[100px] md:text-[110px] font-bold leading-none pointer-events-none"
                style={{
                  color: 'rgba(255, 255, 255, 0.35)',
                  WebkitTextStroke: '1.5px rgba(255, 255, 255, 0.4)',
                  letterSpacing: '0.02em'
                }}
              >
                MOFIN
              </div>
              <div className="relative z-10 mt-auto">
                <h3 className="text-2xl font-semibold text-[#1A1A1A] mb-3">Get the app</h3>
                <button className="px-6 py-2.5 bg-[#1A1A1A] text-white text-sm rounded-full hover:bg-[#2A2A2A] transition-colors shadow-sm">
                  Download Now
                </button>
              </div>
            </div>

            {/* Top Right - Financial Analytics without asset */}
            <div className="bg-gradient-to-br from-[#F5F2EE] to-[#FAF8F6] rounded-[24px] p-10 flex flex-col h-[320px] shadow-[0_4px_30px_rgba(0,0,0,0.06)]">
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-[#1A1A1A] mb-2">Financial Analytics</h3>
                <p className="text-sm text-[#5E5E5E] leading-relaxed">
                  Generate reports and visualizations to analyze spending habits
                </p>
              </div>
            </div>

            {/* Bottom Left - Smart Savings Goals */}
            <div className="bg-gradient-to-br from-[#EDE9FE] to-[#F3F0FF] rounded-[24px] p-10 h-[320px] shadow-[0_4px_30px_rgba(139,92,246,0.12)]">
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-[#1A1A1A] mb-2">Smart Savings Goals</h3>
                <p className="text-sm text-[#5E5E5E] leading-relaxed">
                  Set specific savings goals and track progress towards them
                </p>
              </div>

              <div className="mt-6">
                <div className="text-xs font-medium text-[#6A6A6A] mb-3">Monthly Budget</div>
                
                <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-sm">
                        🎉
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-[#1A1A1A]">Flexing Buget</div>
                        <div className="text-xs text-[#6A6A6A]">N140 daily</div>
                      </div>
                    </div>
                    <div className="text-lg font-bold text-[#1A1A1A]">N18,241</div>
                  </div>

                  <div className="pt-3 border-t border-gray-200/60">
                    <div className="flex items-center gap-1.5 text-xs text-[#6A6A6A] mb-2">
                      <span>😊</span>
                      <span>Ready to get your budget game started!</span>
                    </div>
                    
                    <div className="text-[10px] text-[#6A6A6A] mb-1.5">Select an account</div>
                    <div className="flex items-center justify-between bg-white rounded-lg p-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 bg-[#1A1A1A] rounded flex items-center justify-center text-white text-[10px] font-bold">
                          K
                        </div>
                        <span className="font-medium text-sm text-[#1A1A1A]">Kuda Bank</span>
                      </div>
                      <div className="font-bold text-sm text-[#1A1A1A]">N12,000.00</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Right - Expense & Income Tracking */}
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

          {/* Integration Logos - Using Lucide Icons */}
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-30">
            <Workflow className="w-16 h-6 text-[#5E5E5E]" />
            <MessageCircle className="w-16 h-6 text-[#5E5E5E]" />
            <GraduationCap className="w-16 h-6 text-[#5E5E5E]" />
            <CheckSquare className="w-16 h-6 text-[#5E5E5E]" />
            <Briefcase className="w-16 h-6 text-[#5E5E5E]" />
            <FileText className="w-16 h-6 text-[#5E5E5E]" />
            <Video className="w-16 h-6 text-[#5E5E5E]" />
          </div>
        </div>
      </section>

      {/* Why Choose Us + Empowered Managers - Unified Section */}
      <section className="py-32 px-6 md:px-8 bg-white relative overflow-hidden">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: `linear-gradient(hsl(0, 0%, 60%) 1px, transparent 1px), linear-gradient(90deg, hsl(0, 0%, 60%) 1px, transparent 1px)`,
          backgroundSize: '48px 48px'
        }}></div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Top Area: Why Choose Us + Stepped Stat Cards */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-16 mb-24">
            {/* Left: Why Choose Us Text */}
            <div className="lg:max-w-md space-y-6">
              <p className="text-xs font-medium text-gray-400 tracking-[0.2em] uppercase">Why Choose Us</p>
              <p className="text-2xl md:text-3xl text-[#1A1A1A] leading-[1.4] font-light">
                Empowers professionals with{" "}
                <span className="font-semibold bg-gradient-to-r from-teal-600 to-teal-500 bg-clip-text text-transparent">
                  AI-driven
                </span>{" "}
                tools to optimize finances, boost savings, and drive success.
              </p>
            </div>

            {/* Right: Stepped Stat Cards Grid */}
            <div className="flex-1 relative">
              <div className="grid grid-cols-2 gap-6 max-w-2xl ml-auto">
                {/* Card 1 - Top Left */}
                <div 
                  className="bg-gradient-to-br from-teal-500 to-teal-400 rounded-[24px] p-8 text-white shadow-[0_8px_32px_rgba(20,184,166,0.25)] transform lg:-translate-y-8"
                  style={{ boxShadow: '0 8px 32px rgba(20, 184, 166, 0.25)' }}
                >
                  <div className="text-5xl md:text-6xl font-bold mb-2 leading-none">5K+</div>
                  <div className="text-base md:text-lg opacity-90 font-light">Active users</div>
                </div>

                {/* Card 2 - Top Right */}
                <div 
                  className="bg-gradient-to-br from-teal-50 to-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)] transform lg:translate-y-4"
                  style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
                >
                  <div className="text-5xl md:text-6xl font-bold text-[#0F1012] mb-2 leading-none">78%</div>
                  <div className="text-base md:text-lg text-[#6A6A6A] font-light">Improve rate savings goals</div>
                </div>

                {/* Card 3 - Bottom Left */}
                <div 
                  className="bg-gradient-to-br from-teal-50 to-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)] transform lg:translate-y-4"
                  style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
                >
                  <div className="text-5xl md:text-6xl font-bold text-[#0F1012] mb-2 leading-none">25%</div>
                  <div className="text-base md:text-lg text-[#6A6A6A] font-light">Average spending reduction</div>
                </div>

                {/* Card 4 - Bottom Right */}
                <div 
                  className="bg-gradient-to-br from-teal-50 to-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)] transform lg:-translate-y-8"
                  style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
                >
                  <div className="text-5xl md:text-6xl font-bold text-[#0F1012] mb-2 leading-none">6</div>
                  <div className="text-base md:text-lg text-[#6A6A6A] font-light">Connected accounts on average</div>
                </div>
              </div>
            </div>
          </div>

          {/* Connector Line + Circle */}
          <div className="flex justify-center mb-16">
            <div className="flex flex-col items-center">
              <div className="w-px h-16 bg-gradient-to-b from-teal-200 to-transparent"></div>
              <div className="w-3 h-3 rounded-full bg-teal-400 shadow-[0_0_12px_rgba(20,184,166,0.4)]"></div>
              <div className="w-px h-16 bg-gradient-to-b from-teal-200 to-transparent"></div>
            </div>
          </div>

          {/* Main Heading Block */}
          <div className="text-center mb-20 max-w-4xl mx-auto">
            <p className="text-xs font-medium text-gray-400 tracking-[0.2em] uppercase mb-4">Improve Manager Productivity</p>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#0F1012] mb-6 leading-[1.1]">
              Empowered Managers,<br />Higher Performing Teams
            </h2>
            <p className="text-lg md:text-xl text-[#6A6A6A] leading-[1.6] font-light max-w-2xl mx-auto">
              Give your team the tools they need to succeed with comprehensive analytics, goal tracking, and growth insights.
            </p>
          </div>

          {/* Bottom 4-Card Grid */}
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Left Tall Card - OKRs & Goals */}
            <div className="md:row-span-2 bg-white rounded-[28px] p-8 shadow-[0_4px_32px_rgba(0,0,0,0.06)] flex flex-col justify-between min-h-[500px]">
              <div>
                <h3 className="text-2xl font-semibold text-[#0F1012] mb-3">OKRs & Goals</h3>
                <p className="text-sm text-[#6A6A6A] leading-relaxed font-light mb-8">
                  Set objectives and key results to align team efforts toward shared outcomes.
                </p>
              </div>
              
              {/* Goals List UI Mockup */}
              <div className="space-y-3">
                <div className="bg-gradient-to-r from-teal-50 to-transparent rounded-xl p-4 border border-teal-100">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-medium text-[#0F1012]">Q1 Revenue Target</span>
                  </div>
                  <div className="h-2 bg-teal-100 rounded-full overflow-hidden ml-11">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: '78%' }}></div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                      <Target className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-medium text-[#0F1012]">Team Productivity</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden ml-11">
                    <div className="h-full bg-gray-400 rounded-full" style={{ width: '45%' }}></div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                      <Clock className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-medium text-[#0F1012]">Customer Satisfaction</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden ml-11">
                    <div className="h-full bg-gray-400 rounded-full" style={{ width: '62%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Middle Column - Two Stacked Cards */}
            <div className="space-y-6">
              {/* Analytics Card */}
              <div className="bg-white rounded-[28px] p-7 shadow-[0_4px_32px_rgba(0,0,0,0.06)] min-h-[240px]">
                <h3 className="text-xl font-semibold text-[#0F1012] mb-2">Analytics</h3>
                <p className="text-xs text-[#6A6A6A] leading-relaxed font-light mb-6">
                  Track performance metrics in real-time
                </p>
                <div className="relative h-24">
                  <img 
                    src={mofinChart} 
                    alt="Analytics Chart" 
                    className="w-full h-full object-contain opacity-80"
                  />
                </div>
              </div>

              {/* Grow Card */}
              <div className="bg-white rounded-[28px] p-7 shadow-[0_4px_32px_rgba(0,0,0,0.06)] min-h-[240px]">
                <h3 className="text-xl font-semibold text-[#0F1012] mb-2">Grow</h3>
                <p className="text-xs text-[#6A6A6A] leading-relaxed font-light mb-6">
                  Develop skills with personalized learning paths
                </p>
                <div className="flex items-center gap-3 bg-gradient-to-r from-teal-50 to-transparent rounded-xl p-4 border border-teal-100">
                  <img 
                    src={mofinProfiles} 
                    alt="Profile" 
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#0F1012]">Leadership Training</p>
                    <p className="text-xs text-[#6A6A6A]">Next session: Tomorrow</p>
                  </div>
                  <Sparkles className="w-5 h-5 text-teal-500" />
                </div>
              </div>
            </div>

            {/* Right Tall Card - Reduced Turnover */}
            <div className="md:row-span-2 bg-gradient-to-br from-teal-600 to-teal-500 rounded-[28px] p-8 shadow-[0_8px_32px_rgba(20,184,166,0.25)] flex flex-col justify-between text-white min-h-[500px]">
              <div>
                <h3 className="text-3xl md:text-4xl font-bold mb-3 leading-tight">Reduced<br />Turnover</h3>
                <div className="text-6xl md:text-7xl font-bold mb-4">27%</div>
                <p className="text-base opacity-90 font-light leading-relaxed">
                  Companies using our platform see significantly lower employee turnover rates.
                </p>
              </div>
              
              {/* Simple line illustration */}
              <div className="mt-8 relative h-32">
                <svg className="w-full h-full" viewBox="0 0 200 100" fill="none">
                  <path 
                    d="M 0,80 Q 50,10 100,40 T 200,20" 
                    stroke="rgba(255,255,255,0.3)" 
                    strokeWidth="2" 
                    fill="none"
                  />
                  <path 
                    d="M 0,80 Q 50,60 100,70 T 200,60" 
                    stroke="rgba(255,255,255,0.9)" 
                    strokeWidth="3" 
                    fill="none"
                    strokeLinecap="round"
                  />
                  <circle cx="200" cy="60" r="4" fill="white" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seamless Integrations Section */}
      <section className="py-20 px-6 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Seamless Integrations<br />With Your Entire Tech Stack
          </h2>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Connect with all your favorite tools and services in just a few clicks.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 mb-12">
            {[
              { name: "Slack", color: "bg-purple-100 text-purple-600" },
              { name: "Stripe", color: "bg-blue-100 text-blue-600" },
              { name: "QuickBooks", color: "bg-green-100 text-green-600" },
              { name: "Xero", color: "bg-teal-100 text-teal-600" },
              { name: "PayPal", color: "bg-blue-100 text-blue-600" },
              { name: "Salesforce", color: "bg-cyan-100 text-cyan-600" }
            ].map((integration, idx) => (
              <div 
                key={idx} 
                className={`${integration.color} px-8 py-4 rounded-full text-lg font-semibold shadow-sm`}
              >
                {integration.name}
              </div>
            ))}
          </div>

          <Button size="lg" className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-6 text-lg rounded-xl">
            View All Integrations
          </Button>
        </div>
      </section>

      {/* Every Tool Section */}
      <section className="py-20 px-6 md:px-8 bg-gradient-to-br from-green-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-8">
                Every Tool You Need To Power Strategic HR
              </h2>
              
              <div className="space-y-6">
                {[
                  { icon: Users, text: "• HR Analytics" },
                  { icon: Calendar, text: "• PTO Tracking" },
                  { icon: CheckCircle, text: "• Performance Reviews" },
                  { icon: Shield, text: "• Security" }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <item.icon className="w-6 h-6 text-green-600" />
                    </div>
                    <span className="text-xl text-gray-700">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-100 to-green-50 rounded-3xl p-8 shadow-lg">
              <img 
                src={mofinProfiles} 
                alt="Profiles" 
                className="w-64 mx-auto drop-shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* One Platform CTA Section */}
      <section className="py-20 px-6 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            One Platform For All Your<br />HR Needs
          </h2>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Stop juggling multiple tools. Bring everything together in one powerful, intuitive platform.
          </p>
          
          <Link to="/pricing">
            <Button size="lg" className="bg-teal-500 hover:bg-teal-600 text-white px-12 py-6 text-lg rounded-xl">
              Get Started
            </Button>
          </Link>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 px-6 md:px-8 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl p-12 shadow-lg text-center">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Stay Updated
            </h3>
            <p className="text-gray-600 mb-8">
              Get the latest updates and insights delivered to your inbox.
            </p>
            <div className="flex gap-4 max-w-xl mx-auto">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-1 px-6 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <Button className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-4 rounded-xl">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
