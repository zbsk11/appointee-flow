import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, BarChart3, CheckCircle, Quote, Sparkles, Gift } from "lucide-react";
import dashboardHero from "@/assets/dashboard-hero.jpg";
import teamPhoto from "@/assets/team-photo.jpg";
import devicesMockup from "@/assets/devices-mockup.jpg";

export function MarketingLanding() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Christmas Deal Banner */}
      <div className="bg-gradient-to-r from-[hsl(355,85%,45%)] to-[hsl(355,85%,55%)] text-white py-3 px-4 text-center sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <Gift className="h-5 w-5" />
          <p className="text-sm md:text-base font-medium">
            🎄 Holiday Special! Get <span className="font-bold">25% off</span> all annual plans until December 31st.
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-white text-[hsl(355,85%,45%)] hover:bg-white/90 border-white ml-2"
          >
            Claim the Offer
          </Button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div 
            className={`text-center mb-16 transition-all duration-1000 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-light text-brand-primary mb-8 tracking-tight leading-tight">
              Effortless Reservations.<br />
              <span className="font-semibold">Real Results.</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed">
              Reservet helps your business run smoother — manage bookings, clients, and growth from one beautiful dashboard.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg" 
                className="text-lg px-8 py-6 bg-brand-primary text-white hover:bg-brand-primary/90 transition-all duration-300 hover:scale-105"
              >
                Get Started
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="text-lg px-8 py-6 border-2 hover:bg-muted transition-all duration-300"
              >
                Book a Demo
              </Button>
            </div>
          </div>

          {/* Hero Image */}
          <div 
            className={`relative transition-all duration-1000 delay-300 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-border">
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
      <section className="py-24 px-4 md:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center group">
              <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-primary/10 text-brand-primary transition-all duration-300 group-hover:scale-110">
                <Calendar className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-brand-primary">Smart Bookings</h3>
              <p className="text-muted-foreground leading-relaxed">
                Automate scheduling and confirmations. Let your customers book with ease while you focus on what matters.
              </p>
            </div>

            <div className="text-center group">
              <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-primary/10 text-brand-primary transition-all duration-300 group-hover:scale-110">
                <TrendingUp className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-brand-primary">Business Hub</h3>
              <p className="text-muted-foreground leading-relaxed">
                Manage shops, services, and staff in one portal. Everything you need to run your business efficiently.
              </p>
            </div>

            <div className="text-center group">
              <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-primary/10 text-brand-primary transition-all duration-300 group-hover:scale-110">
                <BarChart3 className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-brand-primary">Insights</h3>
              <p className="text-muted-foreground leading-relaxed">
                Real-time analytics to help your business grow. Make data-driven decisions with confidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Showcase */}
      <section className="py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-light text-brand-primary mb-6">
              Everything you need —<br />
              <span className="font-semibold">beautifully organized.</span>
            </h2>
          </div>
          
          <div className="rounded-3xl overflow-hidden shadow-2xl">
            <img 
              src={devicesMockup} 
              alt="Reservet on multiple devices" 
              className="w-full h-auto"
            />
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 px-4 md:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-background p-8 rounded-2xl border border-border shadow-sm">
              <Quote className="h-8 w-8 text-brand-primary mb-4" />
              <p className="text-lg mb-6 text-foreground leading-relaxed">
                "Reservet transformed our workflow — seamless and reliable. We've never been more organized."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-semibold">
                  SM
                </div>
                <div>
                  <p className="font-semibold text-brand-primary">Sarah Mitchell</p>
                  <p className="text-sm text-muted-foreground">Salon Owner</p>
                </div>
              </div>
            </div>

            <div className="bg-background p-8 rounded-2xl border border-border shadow-sm">
              <Quote className="h-8 w-8 text-brand-primary mb-4" />
              <p className="text-lg mb-6 text-foreground leading-relaxed">
                "The best investment we've made for our business. Customer satisfaction has never been higher."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-semibold">
                  JD
                </div>
                <div>
                  <p className="font-semibold text-brand-primary">James Davis</p>
                  <p className="text-sm text-muted-foreground">Spa Director</p>
                </div>
              </div>
            </div>

            <div className="bg-background p-8 rounded-2xl border border-border shadow-sm">
              <Quote className="h-8 w-8 text-brand-primary mb-4" />
              <p className="text-lg mb-6 text-foreground leading-relaxed">
                "Simple, elegant, and powerful. Reservet gives us everything we need without the complexity."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-semibold">
                  AL
                </div>
                <div>
                  <p className="font-semibold text-brand-primary">Anna Lopez</p>
                  <p className="text-sm text-muted-foreground">Clinic Manager</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Christmas CTA Section */}
      <section className="py-24 px-4 md:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(355,85%,96%)] to-background opacity-50"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-[hsl(355,85%,45%)]/10 text-[hsl(355,85%,45%)] px-4 py-2 rounded-full mb-6">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">Limited Time Offer</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-light text-brand-primary mb-6">
            This season, give your business<br />
            <span className="font-semibold">the gift of time.</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Sign up before December 31st and save 25% on your first year.
          </p>
          <Button 
            size="lg" 
            className="text-lg px-10 py-6 bg-[hsl(355,85%,45%)] text-white hover:bg-[hsl(355,85%,40%)] transition-all duration-300 hover:scale-105"
          >
            Unlock the Deal
          </Button>
          <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-[hsl(142,60%,35%)]" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-[hsl(142,60%,35%)]" />
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 px-4 md:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-light text-brand-primary mb-6">
                Built for businesses<br />
                <span className="font-semibold">who care.</span>
              </h2>
              <p className="text-xl text-muted-foreground mb-6 leading-relaxed">
                At Reservet, we believe managing reservations should be simple, smart, and stress-free. 
              </p>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Our mission is to empower businesses with tools that make every booking effortless — so you can focus on what you do best.
              </p>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-2xl">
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
      <section className="py-24 px-4 md:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-light text-brand-primary mb-8">
            Ready to transform<br />
            <span className="font-semibold">your business?</span>
          </h2>
          <Button 
            size="lg" 
            className="text-lg px-10 py-6 bg-brand-primary text-white hover:bg-brand-primary/90 transition-all duration-300 hover:scale-105"
          >
            Get Started Today
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
