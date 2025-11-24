import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { BarChart3, Users, Calendar, TrendingUp, Zap, Shield, CheckCircle, Target, Clock, Sparkles } from "lucide-react";
import mofinPhoneHero from "@/assets/mofin-phone-hero.png";
import mofinAnalyticsPhone from "@/assets/mofin-analytics-phone.png";
import mofinCard from "@/assets/mofin-card.png";
import mofinChart from "@/assets/mofin-chart.png";
import mofinCubes from "@/assets/mofin-cubes.png";
import mofinProfiles from "@/assets/mofin-profiles.png";

export function MarketingLanding() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-20 px-6 md:px-8 bg-gradient-to-br from-purple-50 via-white to-purple-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight">
                Unlock Financial Clarity with <span className="italic font-light">Mofin</span>
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed max-w-xl">
                Streamline your finances with smart tools designed for modern professionals. Track, manage, and grow with confidence.
              </p>
              
              <div className="flex gap-4">
                <Link to="/pricing">
                  <Button size="lg" className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-6 text-lg rounded-xl">
                    Get Started
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Phone Mockup */}
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-pink-400/20 blur-3xl rounded-full"></div>
                <img 
                  src={mofinPhoneHero} 
                  alt="Mofin App" 
                  className="relative w-[280px] md:w-[320px] drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Essential Features Section */}
      <section className="py-20 px-6 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Essential Features for Smart Finances
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to take control of your financial future, all in one powerful platform.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: TrendingUp,
                title: "Layered Insights",
                description: "Deep dive into your spending patterns with multi-layered analytics that reveal hidden opportunities for savings."
              },
              {
                icon: BarChart3,
                title: "Automated Budgeting",
                description: "Set it and forget it. Our AI automatically categorizes transactions and adjusts budgets based on your habits."
              },
              {
                icon: Target,
                title: "Custom Reports",
                description: "Generate detailed financial reports tailored to your needs. Export and share with advisors instantly."
              }
            ].map((feature, idx) => (
              <div key={idx} className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="w-7 h-7 text-purple-600" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore Features Section */}
      <section className="py-20 px-6 md:px-8 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Explore Our Standout Features
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* MOFIN Card */}
            <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-3xl p-12 flex flex-col justify-between min-h-[400px]">
              <div>
                <h2 className="text-7xl font-bold text-gray-900 mb-4">MOFIN</h2>
                <p className="text-xl text-gray-700 mb-8">Get the app</p>
                <Button className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-6 text-lg rounded-xl">
                  Download
                </Button>
              </div>
            </div>

            {/* Financial Analytics */}
            <div className="bg-white rounded-3xl p-8 shadow-lg">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">Financial Analytics</h3>
                  <p className="text-gray-600">Real-time insights into your spending</p>
                </div>
              </div>
              <img 
                src={mofinAnalyticsPhone} 
                alt="Analytics" 
                className="w-48 mx-auto drop-shadow-xl"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Smart Savings Goals */}
            <div className="bg-gradient-to-br from-purple-50 to-white rounded-3xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-gray-900 mb-6">Smart Savings Goals</h3>
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-yellow-600" />
                    </div>
                    <span className="font-medium text-gray-900">Saving Target</span>
                  </div>
                  <span className="font-bold text-gray-900">$950.30</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Target className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="font-medium text-gray-900">Emergency Fund</span>
                  </div>
                  <span className="font-bold text-gray-900">$2,500</span>
                </div>
              </div>
              <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-xl">
                View All Goals
              </Button>
            </div>

            {/* Expense & Income Tracking */}
            <div className="bg-gray-900 rounded-3xl p-8 shadow-lg text-white">
              <h3 className="text-2xl font-semibold mb-2">Expense & Income Tracking</h3>
              <p className="text-gray-400 mb-8">Monitor every dollar that comes in and goes out</p>
              <img 
                src={mofinCard} 
                alt="Card" 
                className="w-full rounded-xl shadow-2xl"
              />
            </div>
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
