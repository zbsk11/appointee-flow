import { Link } from "react-router-dom";
import { MarketingNavigation } from "./MarketingNavigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { BarChart3, Users, Calendar, TrendingUp, Zap, Shield, CheckCircle, Target, Clock, Sparkles, ArrowRight } from "lucide-react";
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
      <section className="relative overflow-hidden pt-32 pb-24 px-6 md:px-8 min-h-[750px] flex items-center" style={{
        background: 'linear-gradient(135deg, hsl(250, 60%, 98%) 0%, hsl(0, 0%, 100%) 50%, hsl(320, 60%, 98%) 100%)'
      }}>
        {/* Decorative particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-[10%] w-2 h-2 bg-purple-300/40 rounded-full animate-float"></div>
          <div className="absolute top-40 right-[15%] w-1.5 h-1.5 bg-pink-300/40 rounded-full animate-float animation-delay-1000"></div>
          <div className="absolute top-60 left-[20%] w-1 h-1 bg-purple-200/40 rounded-full animate-float animation-delay-2000"></div>
          <div className="absolute bottom-40 right-[25%] w-2 h-2 bg-pink-200/40 rounded-full animate-float animation-delay-3000"></div>
          <div className="absolute bottom-60 left-[30%] w-1.5 h-1.5 bg-purple-300/40 rounded-full animate-float animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="space-y-6 max-w-xl">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1]">
                <span className="text-[#1A1A1A]">Unlock Financial Clarity</span>
                <br />
                <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent font-light italic">
                  with Mofin
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-[#6D6D6D] leading-relaxed font-light">
                Streamline your finances with smart tools designed for modern professionals. Track, manage, and grow with confidence.
              </p>
              
              {/* Email Input + CTA */}
              <div className="flex gap-3 pt-4">
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  className="flex-1 px-6 py-4 bg-white border border-gray-200 rounded-full text-[#1A1A1A] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-transparent shadow-sm"
                />
                <Button 
                  size="lg" 
                  className="bg-[#1A1A1A] hover:bg-[#111111] text-white px-8 py-4 rounded-full font-medium shadow-md hover:shadow-lg transition-all duration-300 inline-flex items-center gap-2"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Right Phone Mockup */}
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative">
                {/* Gradient glow behind phone */}
                <div 
                  className="absolute inset-0 blur-[80px] opacity-60 animate-glow" 
                  style={{
                    background: 'linear-gradient(135deg, hsl(280, 70%, 70%) 0%, hsl(320, 70%, 70%) 100%)',
                    transform: 'scale(1.2)'
                  }}
                ></div>
                
                <img 
                  src={mofinPhoneHero} 
                  alt="Mofin App" 
                  className="relative w-[280px] md:w-[350px] drop-shadow-[0_25px_50px_rgba(0,0,0,0.15)]"
                />
              </div>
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
              <h2 className="text-4xl md:text-5xl font-bold leading-[1.15]">
                <span className="text-[#1A1A1A]">Essential Features for</span>
                <br />
                <span className="bg-gradient-to-r from-gray-400 to-purple-300 bg-clip-text text-transparent font-light">Smart Finances</span>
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
      <section className="py-24 px-6 md:px-8 bg-gradient-to-b from-[#F7F7F8] to-white">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <p className="text-sm font-medium text-gray-400 tracking-wider uppercase mb-3">• FEATURES</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-2">
              <span className="text-gray-800">Explore Our</span>
              <br />
              <span className="text-gray-500 font-light">Standout Features</span>
            </h2>
          </div>

          {/* 2x2 Grid with Perfect Spacing */}
          <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto">
            {/* Top Left - MOFIN Brand Card */}
            <div className="bg-gradient-to-br from-[#CFE0FF] via-[#E3EDFF] to-[#F0F4FF] rounded-[28px] p-12 flex flex-col justify-between min-h-[400px] shadow-[0_4px_40px_rgba(0,0,0,0.06)]">
              <div>
                <h2 className="text-8xl font-bold text-white mb-6" style={{ letterSpacing: '0.02em' }}>
                  MOFIN
                </h2>
                <p className="text-xl text-gray-700 font-light mb-8">Get the app</p>
                <button className="bg-gray-800 hover:bg-gray-900 text-white px-8 py-3.5 text-sm font-medium rounded-full transition-all duration-300 shadow-[0_2px_16px_rgba(0,0,0,0.12)]">
                  Download Now
                </button>
              </div>
            </div>

            {/* Top Right - Financial Analytics */}
            <div className="bg-white rounded-[28px] p-10 shadow-[0_4px_40px_rgba(0,0,0,0.06)] flex flex-col">
              <div className="mb-8">
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">Financial Analytics</h3>
                <p className="text-sm text-gray-500 font-light leading-relaxed">
                  Generate reports and visualizations to analyze spending habits
                </p>
              </div>
              <div className="flex-1 flex items-center justify-center">
                <img 
                  src={mofinAnalyticsPhone} 
                  alt="Analytics" 
                  className="w-56 drop-shadow-[0_20px_40px_rgba(0,0,0,0.15)]"
                />
              </div>
            </div>

            {/* Bottom Left - Smart Savings Goals */}
            <div className="bg-gradient-to-br from-[#E9ECFF] via-[#F0F2FF] to-[#F5F6FF] rounded-[28px] p-10 shadow-[0_4px_40px_rgba(0,0,0,0.06)]">
              <h3 className="text-2xl font-semibold text-gray-800 mb-2">Smart Savings Goals</h3>
              <p className="text-sm text-gray-500 font-light mb-8 leading-relaxed">
                Set specific savings goals and track progress towards them
              </p>
              
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-5 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-orange-50 rounded-full flex items-center justify-center">
                        <span className="text-lg">🎯</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">Flexing Buget</p>
                        <p className="text-xs text-gray-500">N140 daily</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-gray-800">N18,241</span>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl p-4 flex items-center gap-3">
                  <span className="text-2xl">👍</span>
                  <p className="text-sm text-gray-700 font-medium">Ready to get your budget game started!!</p>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
                  <p className="text-xs text-gray-500 mb-3">Select an account</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-sm font-bold">K</span>
                      </div>
                      <span className="text-sm font-medium text-gray-800">Kuda Bank</span>
                    </div>
                    <span className="text-lg font-bold text-gray-800">N12,000.00</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Right - Expense & Income Tracking */}
            <div className="bg-gradient-to-br from-[#DFF4EE] via-[#E8F7F2] to-[#F0FAF6] rounded-[28px] p-10 shadow-[0_4px_40px_rgba(0,0,0,0.06)]">
              <h3 className="text-2xl font-semibold text-gray-800 mb-2">Expense & Income Tracking</h3>
              <p className="text-sm text-gray-500 font-light mb-8 leading-relaxed">
                Record and categorize expense & income automatically or manually
              </p>
              
              <div className="relative h-64 flex items-center justify-center">
                {/* Decorative icons */}
                <div className="absolute top-0 right-8 text-gray-400">▶</div>
                <div className="absolute top-12 left-8 text-gray-400">🛒</div>
                <div className="absolute bottom-12 left-12 text-gray-400">📊</div>
                <div className="absolute top-8 right-12 text-gray-400">💳</div>
                <div className="absolute bottom-8 right-8 text-gray-400">🔒</div>
                
                {/* Card mockup */}
                <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 w-80 h-48 shadow-[0_20px_50px_rgba(0,0,0,0.25)] transform -rotate-3">
                  <div className="flex justify-between items-start mb-12">
                    <span className="text-white text-sm font-light">Credit</span>
                    <span className="text-white text-xl font-bold tracking-wider">VISA</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-white/80 text-xs font-light">Faiz Ansal</p>
                    <p className="text-white text-sm font-mono tracking-wider">
                      4956 - 5642 - 6095 - 5168
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Integration Logos */}
          <div className="mt-20 flex flex-wrap items-center justify-center gap-8 opacity-40">
            {[
              { name: "Webflow", icon: "🌊" },
              { name: "Discord", icon: "💬" },
              { name: "duolingo", icon: "🦜" },
              { name: "asana", icon: "⚡" },
              { name: "LinkedIn", icon: "💼" },
              { name: "indeed", icon: "🔍" },
              { name: "zoom", icon: "📹" }
            ].map((integration, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-2xl">{integration.icon}</span>
                <span className="text-lg font-medium text-gray-400">{integration.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Cards Section */}
      <section className="py-20 px-6 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-teal-400 to-teal-500 rounded-3xl p-8 text-white">
              <div className="text-6xl font-bold mb-2">5K+</div>
              <div className="text-lg opacity-90">Active users</div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-100 to-purple-50 rounded-3xl p-8">
              <div className="text-6xl font-bold text-gray-900 mb-2">78%</div>
              <div className="text-lg text-gray-700">Improve rate savings goals</div>
            </div>

            <div className="bg-gradient-to-br from-green-100 to-green-50 rounded-3xl p-8">
              <div className="text-6xl font-bold text-gray-900 mb-2">25%</div>
              <div className="text-lg text-gray-700">Average spending reduction</div>
            </div>

            <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-3xl p-8">
              <div className="text-6xl font-bold text-gray-900 mb-2">6</div>
              <div className="text-lg text-gray-700">Connected accounts on average</div>
            </div>
          </div>
        </div>
      </section>

      {/* Empowered Managers Section */}
      <section className="py-20 px-6 md:px-8 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Empowered Managers,<br />Higher Performing Teams
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Give your team the tools they need to succeed with comprehensive analytics and reporting.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-3xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">Analytics</h3>
              <p className="text-gray-600 mb-6">
                Track team performance and identify areas for improvement with detailed analytics dashboards.
              </p>
              <img 
                src={mofinChart} 
                alt="Analytics Chart" 
                className="w-full rounded-xl"
              />
            </div>

            <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-3xl p-8 shadow-lg text-white">
              <h3 className="text-2xl font-semibold mb-4">Budget Planning</h3>
              <p className="mb-8">
                Create and manage budgets across teams with real-time tracking and alerts.
              </p>
              <img 
                src={mofinCubes} 
                alt="Budget Cubes" 
                className="w-full rounded-xl"
              />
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
