import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export function Pricing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("yearly");

  const freePlanFeatures = [
    "Unlimited bookings",
    "Full customizability",
    "Fully integrated calendar",
    "Rescheduling bookings",
  ];

  const premiumPlanFeatures = [
    "Everything in Free",
    "Smart pricing",
    "Creation of shops",
    "Online transactions",
    "Priority support",
  ];

  const businessPlanFeatures = [
    "Everything in Premium",
    "Dedicated account manager",
    "Multi-location management",
    "Custom integrations",
    "Advanced analytics",
    "SLA-backed support",
  ];

  const monthlyPrice = 12;
  const yearlyPricePerMonth = 10;

  const handleUpgradeClick = () => {
    if (user) {
      // User is signed in, go to upgrade page
      navigate("/portal/upgrade");
    } else {
      // User is not signed in, redirect to sign-in with return URL
      navigate("/business-signin?redirect=/portal/upgrade");
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <MarketingNavigation />
      
      {/* Main Content */}
      <div className="pt-[calc(6rem+env(safe-area-inset-top))] md:pt-32 pb-12 md:pb-20 px-5 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8 md:mb-12">
            <h1 className="text-2xl md:text-5xl lg:text-6xl font-semibold text-[#1A1A1A] mb-3 md:mb-6">
              Pricing Plans
            </h1>
            <p className="text-[#6A6A6A] text-xs md:text-base lg:text-lg max-w-xl mx-auto font-light">
              Choose the plan that fits your business needs. Start free and upgrade when you're ready.
            </p>
          </div>

          {/* Billing Toggle */}
          <div className="flex justify-center mb-10 md:mb-16">
            <div className="bg-[#F5F5F5] rounded-full p-1 flex">
              <button
                onClick={() => setBillingPeriod("yearly")}
                className={`px-4 md:px-6 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-medium transition-all duration-300 ${
                  billingPeriod === "yearly"
                    ? "bg-[#1A1A1A] text-white"
                    : "text-[#6A6A6A] hover:text-[#1A1A1A]"
                }`}
              >
                Yearly
              </button>
              <button
                onClick={() => setBillingPeriod("monthly")}
                className={`px-4 md:px-6 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-medium transition-all duration-300 ${
                  billingPeriod === "monthly"
                    ? "bg-[#1A1A1A] text-white"
                    : "text-[#6A6A6A] hover:text-[#1A1A1A]"
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-4 md:gap-6 lg:gap-8 max-w-6xl mx-auto">
            {/* Free Plan */}
            <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 md:p-8 flex flex-col">
              <div className="mb-4 md:mb-6">
                <h3 className="text-lg md:text-2xl font-semibold text-[#1A1A1A] mb-2 md:mb-3">Free</h3>
                <p className="text-[#6A6A6A] text-xs md:text-sm font-light">
                  Perfect for individuals starting their booking journey.
                </p>
              </div>

              <div className="space-y-3 md:space-y-4 mb-6 md:mb-8 flex-grow">
                {freePlanFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-2 md:gap-3">
                    <div className="w-4 md:w-5 h-4 md:h-5 rounded-full bg-[#E8F5E9] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-2.5 md:w-3 h-2.5 md:h-3 text-[#4CAF50]" />
                    </div>
                    <span className="text-[#1A1A1A] text-xs md:text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mb-4 md:mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl md:text-4xl font-semibold text-[#1A1A1A]">£0</span>
                  <span className="text-[#6A6A6A] text-xs md:text-sm">/ forever</span>
                </div>
              </div>

              <Link to="/enroll/basics" className="w-full">
                <Button 
                  variant="outline" 
                  className="w-full rounded-full py-4 md:py-6 text-[#1A1A1A] border-[#E5E5E5] hover:bg-[#F5F5F5] hover:border-[#D5D5D5] font-medium text-xs md:text-sm"
                >
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Premium Plan - Highlighted */}
            <div className="bg-[#1A1A1A] rounded-2xl p-5 md:p-8 flex flex-col relative overflow-hidden">
              {/* Blue gradient glow from bottom */}
              <div 
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'radial-gradient(ellipse 120% 80% at 50% 100%, rgba(96, 165, 250, 0.4), rgba(59, 130, 246, 0.2) 40%, transparent 70%)'
                }}
              />
              
              {/* Best Choice Badge */}
              <div className="absolute top-4 md:top-6 right-4 md:right-6 z-10">
                <span className="bg-white text-[#1A1A1A] text-[10px] md:text-xs font-medium px-2.5 md:px-3 py-1 md:py-1.5 rounded-full">
                  best choice
                </span>
              </div>

              <div className="mb-4 md:mb-6 relative z-10">
                <h3 className="text-lg md:text-2xl font-semibold text-white mb-2 md:mb-3">Premium</h3>
                <p className="text-[#9A9A9A] text-xs md:text-sm font-light">
                  Built for businesses scaling their operations.
                </p>
              </div>

              <div className="space-y-3 md:space-y-4 mb-6 md:mb-8 flex-grow relative z-10">
                {premiumPlanFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-2 md:gap-3">
                    <div className="w-4 md:w-5 h-4 md:h-5 rounded-full bg-[#4CAF50] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-2.5 md:w-3 h-2.5 md:h-3 text-white" />
                    </div>
                    <span className="text-white text-xs md:text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mb-2 relative z-10">
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="text-2xl md:text-4xl font-semibold text-white">
                    £{billingPeriod === "yearly" ? yearlyPricePerMonth : monthlyPrice}
                  </span>
                  <span className="text-[#9A9A9A] text-xs md:text-sm">/ per month</span>
                  {billingPeriod === "yearly" && (
                    <span className="text-[#9A9A9A] text-[10px] md:text-xs ml-1 md:ml-2">billed yearly</span>
                  )}
                </div>
              </div>

              {billingPeriod === "yearly" && (
                <p className="text-[#4CAF50] text-[10px] md:text-xs mb-4 md:mb-6 relative z-10">
                  2 months free with annual plan
                </p>
              )}
              {billingPeriod === "monthly" && <div className="mb-4 md:mb-6" />}

              <Button 
                onClick={handleUpgradeClick}
                className="w-full rounded-full py-4 md:py-6 bg-white text-[#1A1A1A] hover:bg-[#F5F5F5] font-medium text-xs md:text-sm relative z-10"
              >
                Upgrade
              </Button>
            </div>

            {/* Business Plan */}
            <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 md:p-8 flex flex-col">
              <div className="mb-4 md:mb-6">
                <h3 className="text-lg md:text-2xl font-semibold text-[#1A1A1A] mb-2 md:mb-3">Business</h3>
                <p className="text-[#6A6A6A] text-xs md:text-sm font-light">
                  Perfect for chains and multi-location businesses.
                </p>
              </div>

              <div className="space-y-3 md:space-y-4 mb-6 md:mb-8 flex-grow">
                {businessPlanFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-2 md:gap-3">
                    <div className="w-4 md:w-5 h-4 md:h-5 rounded-full bg-[#E8F5E9] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-2.5 md:w-3 h-2.5 md:h-3 text-[#4CAF50]" />
                    </div>
                    <span className="text-[#1A1A1A] text-xs md:text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mb-4 md:mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl md:text-3xl font-semibold text-[#1A1A1A]">Custom pricing</span>
                </div>
              </div>

              <Link to="/contact-enquiry" className="w-full">
                <Button 
                  variant="outline" 
                  className="w-full rounded-full py-4 md:py-6 text-[#1A1A1A] border-[#E5E5E5] hover:bg-[#F5F5F5] hover:border-[#D5D5D5] font-medium text-xs md:text-sm"
                >
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <CTASection />
      <NewsletterSection source="pricing_page" />
      <Footer />
    </div>
  );
}

export default Pricing;
