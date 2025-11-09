import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, BarChart3, CheckCircle, Quote, Sparkles, Gift, ArrowRight } from "lucide-react";
import dashboardHero from "@/assets/dashboard-hero.jpg";
import teamPhoto from "@/assets/team-photo.jpg";
import devicesMockup from "@/assets/devices-mockup.jpg";

export function MarketingLanding() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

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
      <section className="relative overflow-hidden pt-32 pb-40 px-6 md:px-8 bg-gradient-to-b from-gray-50/50 to-white">
        <div className="max-w-[1400px] mx-auto">
          <div 
            className={`text-center mb-24 transition-all duration-1200 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-extralight text-gray-900 mb-10 tracking-tight leading-[1.1] -ml-1">
              Effortless Reservations.<br />
              <span className="font-semibold">Real Results.</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-16 max-w-3xl mx-auto leading-relaxed font-light">
              Manage bookings, clients, and growth from one beautiful dashboard.
            </p>
            <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
              <Button 
                size="lg" 
                className="text-base px-10 py-7 bg-gray-900 text-white hover:bg-gray-800 transition-all duration-500 ease-out hover:scale-[1.02] rounded-xl shadow-sm hover:shadow-xl font-medium group"
              >
                Get Started
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
              </Button>
              <Button 
                size="lg" 
                variant="ghost" 
                className="text-base px-10 py-7 hover:bg-gray-100 transition-all duration-500 ease-out rounded-xl font-medium text-gray-700"
              >
                Book a Demo
              </Button>
            </div>
          </div>

          {/* Hero Image */}
          <div 
            className={`relative transition-all duration-1200 ease-out delay-200 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
            }`}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-gray-200/50 backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-tr from-gray-900/5 to-transparent pointer-events-none"></div>
              <img 
                src={dashboardHero} 
                alt="Reservet Business Dashboard" 
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section className="py-40 px-6 md:px-8">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid md:grid-cols-3 gap-20">
            <div className="group">
              <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gray-100 text-gray-900 transition-all duration-700 ease-out group-hover:scale-105 group-hover:bg-gray-900 group-hover:text-white">
                <Calendar className="h-9 w-9" />
              </div>
              <h3 className="text-3xl font-light mb-6 text-gray-900 tracking-tight">Smart Bookings</h3>
              <p className="text-gray-600 leading-relaxed text-lg font-light">
                Automate scheduling and confirmations. Let your customers book with ease while you focus on what matters.
              </p>
            </div>

            <div className="group">
              <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gray-100 text-gray-900 transition-all duration-700 ease-out group-hover:scale-105 group-hover:bg-gray-900 group-hover:text-white">
                <TrendingUp className="h-9 w-9" />
              </div>
              <h3 className="text-3xl font-light mb-6 text-gray-900 tracking-tight">Business Hub</h3>
              <p className="text-gray-600 leading-relaxed text-lg font-light">
                Manage shops, services, and staff in one portal. Everything you need to run your business efficiently.
              </p>
            </div>

            <div className="group">
              <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gray-100 text-gray-900 transition-all duration-700 ease-out group-hover:scale-105 group-hover:bg-gray-900 group-hover:text-white">
                <BarChart3 className="h-9 w-9" />
              </div>
              <h3 className="text-3xl font-light mb-6 text-gray-900 tracking-tight">Insights</h3>
              <p className="text-gray-600 leading-relaxed text-lg font-light">
                Real-time analytics to help your business grow. Make data-driven decisions with confidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Showcase */}
      <section className="py-40 px-6 md:px-8 bg-gray-50">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-5xl md:text-7xl font-extralight text-gray-900 mb-6 tracking-tight leading-[1.15]">
              Everything you need —<br />
              <span className="font-semibold">beautifully organized.</span>
            </h2>
          </div>
          
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-gray-200/50">
            <img 
              src={devicesMockup} 
              alt="Reservet on multiple devices" 
              className="w-full h-auto"
            />
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-40 px-6 md:px-8">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid md:grid-cols-3 gap-10">
            <div className="bg-white p-12 rounded-3xl border border-gray-200/50 hover:border-gray-300/80 transition-all duration-500 hover:shadow-xl group">
              <Quote className="h-10 w-10 text-gray-400 mb-8 group-hover:text-gray-900 transition-colors duration-500" />
              <p className="text-xl mb-10 text-gray-700 leading-relaxed font-light">
                "Reservet transformed our workflow — seamless and reliable. We've never been more organized."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-900 font-medium text-lg">
                  SM
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-lg">Sarah Mitchell</p>
                  <p className="text-base text-gray-500 font-light">Salon Owner</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-12 rounded-3xl border border-gray-200/50 hover:border-gray-300/80 transition-all duration-500 hover:shadow-xl group">
              <Quote className="h-10 w-10 text-gray-400 mb-8 group-hover:text-gray-900 transition-colors duration-500" />
              <p className="text-xl mb-10 text-gray-700 leading-relaxed font-light">
                "The best investment we've made for our business. Customer satisfaction has never been higher."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-900 font-medium text-lg">
                  JD
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-lg">James Davis</p>
                  <p className="text-base text-gray-500 font-light">Spa Director</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-12 rounded-3xl border border-gray-200/50 hover:border-gray-300/80 transition-all duration-500 hover:shadow-xl group">
              <Quote className="h-10 w-10 text-gray-400 mb-8 group-hover:text-gray-900 transition-colors duration-500" />
              <p className="text-xl mb-10 text-gray-700 leading-relaxed font-light">
                "Simple, elegant, and powerful. Reservet gives us everything we need without the complexity."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-900 font-medium text-lg">
                  AL
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-lg">Anna Lopez</p>
                  <p className="text-base text-gray-500 font-light">Clinic Manager</p>
                </div>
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

      {/* About Section */}
      <section className="py-40 px-6 md:px-8 bg-gray-50">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid md:grid-cols-2 gap-24 items-center">
            <div>
              <h2 className="text-5xl md:text-6xl font-extralight text-gray-900 mb-10 tracking-tight leading-[1.15]">
                Built for businesses<br />
                <span className="font-semibold">who care.</span>
              </h2>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed font-light">
                At Reservet, we believe managing reservations should be simple, smart, and stress-free. 
              </p>
              <p className="text-xl text-gray-600 leading-relaxed font-light">
                Our mission is to empower businesses with tools that make every booking effortless — so you can focus on what you do best.
              </p>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-gray-200/50">
              <img 
                src={teamPhoto} 
                alt="Reservet Team" 
                className="w-full h-auto"
              />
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
