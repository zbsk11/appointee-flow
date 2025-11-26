import { useState } from "react";
import { Check, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export function Pricing() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("yearly");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");

    if (!email.trim()) {
      setEmailError("Please enter your email address");
      return;
    }

    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from("mailing_list")
        .insert({ email: email.trim(), source: "pricing_page" });

      if (error) {
        if (error.code === "23505") {
          setEmailError("This email is already subscribed");
        } else {
          setEmailError("Something went wrong. Please try again.");
        }
        return;
      }

      setIsSuccess(true);
      setEmail("");
    } catch (err) {
      setEmailError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-white">
      <MarketingNavigation />
      
      {/* Main Content */}
      <div className="pt-32 pb-20 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-semibold text-[#1A1A1A] mb-6">
              Pricing Plans
            </h1>
            <p className="text-[#6A6A6A] text-base md:text-lg max-w-xl mx-auto font-light">
              Choose the plan that fits your business needs. Start free and upgrade when you're ready.
            </p>
          </div>

          {/* Billing Toggle */}
          <div className="flex justify-center mb-16">
            <div className="bg-[#F5F5F5] rounded-full p-1 flex">
              <button
                onClick={() => setBillingPeriod("yearly")}
                className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  billingPeriod === "yearly"
                    ? "bg-[#1A1A1A] text-white"
                    : "text-[#6A6A6A] hover:text-[#1A1A1A]"
                }`}
              >
                Yearly
              </button>
              <button
                onClick={() => setBillingPeriod("monthly")}
                className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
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
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
            {/* Free Plan */}
            <div className="bg-white border border-[#E5E5E5] rounded-2xl p-8 flex flex-col">
              <div className="mb-6">
                <h3 className="text-2xl font-semibold text-[#1A1A1A] mb-3">Free</h3>
                <p className="text-[#6A6A6A] text-sm font-light">
                  Perfect for individuals starting their booking journey.
                </p>
              </div>

              <div className="space-y-4 mb-8 flex-grow">
                {freePlanFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#E8F5E9] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-[#4CAF50]" />
                    </div>
                    <span className="text-[#1A1A1A] text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-[#1A1A1A]">£0</span>
                  <span className="text-[#6A6A6A] text-sm">/ forever</span>
                </div>
              </div>

              <Link to="/enroll/basics" className="w-full">
                <Button 
                  variant="outline" 
                  className="w-full rounded-full py-6 text-[#1A1A1A] border-[#E5E5E5] hover:bg-[#F5F5F5] hover:border-[#D5D5D5] font-medium"
                >
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Premium Plan - Highlighted */}
            <div className="bg-[#1A1A1A] rounded-2xl p-8 flex flex-col relative">
              {/* Best Choice Badge */}
              <div className="absolute top-6 right-6">
                <span className="bg-white text-[#1A1A1A] text-xs font-medium px-3 py-1.5 rounded-full">
                  best choice
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl font-semibold text-white mb-3">Premium</h3>
                <p className="text-[#9A9A9A] text-sm font-light">
                  Built for businesses scaling their operations.
                </p>
              </div>

              <div className="space-y-4 mb-8 flex-grow">
                {premiumPlanFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#4CAF50] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-white text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mb-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-white">
                    £{billingPeriod === "yearly" ? yearlyPricePerMonth : monthlyPrice}
                  </span>
                  <span className="text-[#9A9A9A] text-sm">/ per month</span>
                  {billingPeriod === "yearly" && (
                    <span className="text-[#9A9A9A] text-xs ml-2">billed yearly</span>
                  )}
                </div>
              </div>

              {billingPeriod === "yearly" && (
                <p className="text-[#4CAF50] text-xs mb-6">
                  2 months free with annual plan
                </p>
              )}
              {billingPeriod === "monthly" && <div className="mb-6" />}

              <Link to="/enroll/basics" className="w-full">
                <Button 
                  className="w-full rounded-full py-6 bg-white text-[#1A1A1A] hover:bg-[#F5F5F5] font-medium"
                >
                  Upgrade
                </Button>
              </Link>
            </div>

            {/* Business Plan */}
            <div className="bg-white border border-[#E5E5E5] rounded-2xl p-8 flex flex-col">
              <div className="mb-6">
                <h3 className="text-2xl font-semibold text-[#1A1A1A] mb-3">Business</h3>
                <p className="text-[#6A6A6A] text-sm font-light">
                  Perfect for chains and multi-location businesses.
                </p>
              </div>

              <div className="space-y-4 mb-8 flex-grow">
                {businessPlanFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#E8F5E9] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-[#4CAF50]" />
                    </div>
                    <span className="text-[#1A1A1A] text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-[#1A1A1A]">Custom pricing</span>
                </div>
              </div>

              <Link to="/contact-enquiry" className="w-full">
                <Button 
                  variant="outline" 
                  className="w-full rounded-full py-6 text-[#1A1A1A] border-[#E5E5E5] hover:bg-[#F5F5F5] hover:border-[#D5D5D5] font-medium"
                >
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* One Platform CTA Section */}
      <section className="relative py-20 px-6 md:px-8 bg-white overflow-hidden">
        {/* Blue gradient background - semi-circle from bottom */}
        <div 
          className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[100%] h-[60%] pointer-events-none opacity-80 blur-[80px]"
          style={{
            background: 'radial-gradient(ellipse 80% 100% at 50% 100%, #a8d5ff, #c5e4ff 30%, transparent 70%)'
          }}
        ></div>

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-medium text-[#1A1A1A] mb-4 leading-tight">
            Build a Booking Experience Your<br />Customers Will Love
          </h2>
          <p className="text-sm text-[#6A6A6A] mb-8 max-w-md mx-auto">
            Ensure both are successful with Reservet
          </p>
          
          <Link to="/enroll/basics">
            <button className="bg-gradient-to-br from-[#1A1A1A] to-[#2D2D2D] hover:from-[#2A2A2A] hover:to-[#3D3D3D] text-white px-10 py-3.5 rounded-full font-medium text-sm shadow-lg hover:shadow-xl transition-all duration-300 mb-6">
              Get Started
            </button>
          </Link>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 px-6 md:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Left: Branding */}
            <div>
              <h3 className="text-2xl font-semibold text-[#1A1A1A] mb-4">Reservet</h3>
              <p className="text-sm text-[#6A6A6A] leading-relaxed max-w-md">
                Reservet is a new-age booking system designed to give businesses full control and customers a seamless experience.
              </p>
            </div>

            {/* Right: Subscribe Form */}
            <div>
              <h4 className="text-lg font-medium text-[#1A1A1A] mb-4">Subscribe</h4>
              
              {isSuccess ? (
                <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg animate-fade-in">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-green-800">Successfully subscribed!</p>
                    <p className="text-sm text-green-600">Thank you for joining our mailing list.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubscribe}>
                  <div className="flex gap-3 mb-2">
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError("");
                      }}
                      placeholder="Enter Your Email" 
                      className={cn(
                        "flex-1 px-5 py-3 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 placeholder:text-gray-400 transition-all duration-200",
                        emailError 
                          ? "border-red-500 focus:ring-red-200" 
                          : "border-gray-200 focus:ring-gray-300"
                      )}
                      disabled={isSubmitting}
                    />
                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-gradient-to-br from-[#1A1A1A] to-[#2D2D2D] hover:from-[#2A2A2A] hover:to-[#3D3D3D] text-white px-8 py-3 rounded-lg font-medium text-sm shadow-md hover:shadow-lg transition-all duration-300 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Subscribing...
                        </>
                      ) : (
                        "Get Started"
                      )}
                    </button>
                  </div>
                  {emailError && (
                    <p className="text-sm text-red-500 mb-2 animate-fade-in">{emailError}</p>
                  )}
                  <p className="text-xs text-[#6A6A6A]">
                    By subscribing you agree to with our{" "}
                    <a href="#" className="text-blue-500 hover:underline">Privacy Policy</a>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Pricing;
