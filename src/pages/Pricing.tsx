import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Gift, Loader2 } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function Pricing() {
  const navigate = useNavigate();
  const [showStickyNav, setShowStickyNav] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [email, setEmail] = useState("");

  // IMPORTANT: Replace these with your actual Stripe Price IDs from test mode
  const stripePriceIds = {
    free: null,
    standard: 'price_standard_test', // Replace with your test price ID
    premium: 'price_premium_test', // Replace with your test price ID
  };

  useEffect(() => {
    setIsLoading(false);
    
    const handleScroll = () => {
      setShowStickyNav(window.scrollY > 100);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSubscribe = async (plan: string, priceId: string | null) => {
    if (plan === 'free') {
      navigate('/enrollment?plan=free');
      return;
    }

    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setCheckoutLoading(plan);

    try {
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          priceId: priceId,
          plan: plan,
          email: email,
        },
      });

      if (error) throw error;

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      toast.error('Failed to start checkout. Please try again.');
      setCheckoutLoading(null);
    }
  };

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
      planKey: "free",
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
      planKey: "standard",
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
      planKey: "premium",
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
      buttonText: "Get Premium",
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
                  to="/search" 
                  className="text-xs md:text-sm font-medium text-gray-700 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:text-gray-900 hover:bg-gray-100"
                >
                  Browse
                </Link>
                <Link 
                  to="/business/signin" 
                  className="text-xs md:text-sm font-medium text-gray-700 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:text-gray-900 hover:bg-gray-100"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-16 md:py-24 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Choose Your Plan
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8">
            Select the perfect plan for your business needs
          </p>
          
          {/* Email Input */}
          <div className="max-w-md mx-auto">
            <Label htmlFor="email" className="text-left block mb-2 text-sm font-medium">
              Email Address (required for paid plans)
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 md:gap-8 mb-12">
          {pricingPlans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border-2 p-8 transition-all duration-300 ${
                plan.highlighted
                  ? 'border-gray-900 shadow-xl scale-105'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-bold mb-2 text-gray-900">{plan.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  {plan.price !== "£0" && (
                    <span className="text-gray-600">/month</span>
                  )}
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => handleSubscribe(plan.planKey, stripePriceIds[plan.planKey as keyof typeof stripePriceIds])}
                disabled={checkoutLoading === plan.planKey}
                className={`w-full ${
                  plan.highlighted
                    ? 'bg-gray-900 hover:bg-gray-800 text-white'
                    : 'bg-white hover:bg-gray-50 text-gray-900 border-2 border-gray-900'
                }`}
              >
                {checkoutLoading === plan.planKey ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  plan.buttonText
                )}
              </Button>
            </div>
          ))}
        </div>

        {/* Setup Note */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
          <h3 className="font-semibold text-blue-900 mb-2">Important Setup Note</h3>
          <p className="text-sm text-blue-800">
            To enable subscriptions, you need to create Products and Prices in your{" "}
            <a
              href="https://dashboard.stripe.com/test/products"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium"
            >
              Stripe Test Dashboard
            </a>
            . Then update the <code className="bg-blue-100 px-1 py-0.5 rounded">stripePriceIds</code> in this component
            with your actual Price IDs.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}
