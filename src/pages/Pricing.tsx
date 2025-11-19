import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Check, Gift, Loader2 } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";

export function Pricing() {
  const [showStickyNav, setShowStickyNav] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(false);
    
    const handleScroll = () => {
      setShowStickyNav(window.scrollY > 100);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gray-900" />
      </div>
    );
  }

  const pricingPlans = [
    {
      name: "FREE",
      price: "£0",
      description: "Perfect For Small Teams",
      features: [
        "Basic booking management",
        "Calendar view",
        "Email notifications",
        "Up to 50 bookings/month"
      ],
      buttonText: "Start Free",
      highlighted: false
    },
    {
      name: "STANDARD",
      price: "£12",
      description: "Perfect For Growing Teams",
      features: [
        "Everything in Free",
        "Unlimited bookings",
        "Customer reviews",
        "Smart pricing",
        "Deposit payments",
        "Online payments"
      ],
      buttonText: "Start Standard",
      highlighted: true
    },
    {
      name: "PREMIUM",
      price: "£15",
      description: "For Large Organizations",
      features: [
        "Everything in Standard",
        "Shop feature",
        "Multi-location support",
        "Advanced analytics",
        "Priority support",
        "Custom branding"
      ],
      buttonText: "Contact Us",
      highlighted: false
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Christmas Deal Banner */}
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
                <Link 
                  to="/" 
                  className="text-xs md:text-sm font-medium text-gray-700 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:text-gray-900 hover:bg-gray-100"
                >
                  Home
                </Link>
                <Link 
                  to="/pricing" 
                  className="text-xs md:text-sm font-medium text-white bg-gray-900 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:bg-gray-800 shadow-sm"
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

      <Navigation />

      {/* Pricing Section */}
      <section className="pt-32 md:pt-40 pb-16 md:pb-24 px-4 md:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 md:mb-16">
            <h1 className="text-4xl md:text-6xl font-semibold text-gray-900 mb-4 md:mb-6 tracking-tight">
              Pricing plans
            </h1>
            <p className="text-base md:text-lg text-gray-600">
              Choose the right plan for your needs.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-5 lg:gap-6">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`relative rounded-2xl p-6 lg:p-8 shadow-sm border transition-all duration-300 ${
                  plan.highlighted
                    ? 'border-blue-200 shadow-lg bg-gradient-to-br from-blue-100/80 to-blue-50/50'
                    : 'border-gray-200 bg-gray-50/50 hover:shadow-md'
                }`}
              >
                {/* Badge */}
                <div className="mb-8">
                  <span className="inline-block px-3 py-1 rounded-md text-xs font-semibold tracking-wide uppercase bg-white text-gray-900 border border-gray-200">
                    {plan.name}
                  </span>
                </div>

                {/* Price */}
                <div className="mb-6 pb-6 border-b border-gray-200">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl lg:text-5xl font-bold text-gray-900">
                      {plan.price}
                    </span>
                    <span className="text-base text-gray-600">/month</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-3">
                    {plan.description}
                  </p>
                </div>

                {/* CTA Button */}
                <Button
                  variant="default"
                  className="w-full py-6 rounded-full text-sm font-medium mb-6 bg-gray-900 text-white hover:bg-gray-800"
                >
                  {plan.buttonText}
                </Button>

                {/* Features */}
                <div className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-gray-900 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
