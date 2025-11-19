import { useState, useEffect } from "react";
import { Check, ArrowRight, Gift } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function Pricing() {
  const [showStickyNav, setShowStickyNav] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyNav(window.scrollY > 100);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
      buttonVariant: "outline" as const,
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
      buttonVariant: "default" as const,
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
      buttonVariant: "outline" as const,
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
                <a 
                  href="/" 
                  className="text-xs md:text-sm font-medium text-gray-700 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:text-gray-900 hover:bg-gray-100"
                >
                  Home
                </a>
                <a 
                  href="/pricing" 
                  className="text-xs md:text-sm font-medium text-white bg-gray-900 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:bg-gray-800 shadow-sm"
                >
                  Pricing
                </a>
                <a 
                  href="#faqs" 
                  className="text-xs md:text-sm font-medium text-gray-700 px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-300 hover:text-gray-900 hover:bg-gray-100"
                >
                  FAQs
                </a>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <Navigation />

      {/* Pricing Section */}
      <section className="pt-32 md:pt-40 pb-16 md:pb-24 px-6 md:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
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
          <div className="grid md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`relative bg-white rounded-3xl p-8 md:p-10 shadow-sm border transition-all duration-300 ${
                  plan.highlighted
                    ? 'border-gray-900 shadow-xl scale-105 bg-gradient-to-br from-blue-50/50 to-purple-50/50'
                    : 'border-gray-200 hover:shadow-md'
                }`}
              >
                {/* Badge */}
                <div className="mb-6">
                  <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide ${
                    plan.highlighted
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {plan.name}
                  </span>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl md:text-6xl font-bold text-gray-900">
                      {plan.price}
                    </span>
                    <span className="text-lg text-gray-600">/month</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {plan.description}
                  </p>
                </div>

                {/* CTA Button */}
                <Button
                  variant={plan.buttonVariant}
                  className={`w-full py-6 rounded-xl text-base font-medium mb-8 ${
                    plan.highlighted
                      ? 'bg-gray-900 text-white hover:bg-gray-800'
                      : 'border-gray-300 text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {plan.buttonText}
                </Button>

                {/* Features */}
                <div className="space-y-4">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-3">
                      <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5 ${
                        plan.highlighted ? 'bg-gray-900' : 'bg-gray-200'
                      }`}>
                        <Check className={`w-3 h-3 ${
                          plan.highlighted ? 'text-white' : 'text-gray-600'
                        }`} />
                      </div>
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faqs" className="py-16 md:py-24 px-6 md:px-8 bg-black relative overflow-hidden">
        {/* Decorative blurred circles */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/3 rounded-full blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-5xl font-semibold text-white mb-3 md:mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-400 text-xs md:text-base">
              Everything you need to know about Reservet
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-3 md:space-y-4">
            <AccordionItem value="item-1" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                What is Reservet?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Reservet is a comprehensive booking and business management platform designed for service professionals. It streamlines scheduling, payments, client management, and more in one powerful solution.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                How does the booking system work?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Customers can easily browse your services, select add-ons, choose their preferred time slots, and complete bookings with instant confirmations. The system integrates seamlessly with your calendar and sends automatic notifications.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                What payment methods do you support?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                We integrate with Stripe to support all major payment methods including credit/debit cards, Klarna, Revolut, and Amazon Pay. You can accept both deposits and full payments securely.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                Can I manage multiple locations or staff members?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Yes! Reservet supports multi-location businesses and team management. You can assign services to specific staff members, manage individual schedules, and track performance across all your locations.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                Is there a free trial available?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Yes! We offer a 14-day free trial with full access to all features. No credit card required. Plus, with our holiday special, you can save 25% on annual plans when you're ready to upgrade.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm md:text-lg font-medium py-4 md:py-5">
                How does smart pricing work?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-xs md:text-base pb-4 md:pb-5">
                Our smart pricing feature allows you to set dynamic pricing rules based on time of day, day of week, or special dates. Maximize your revenue during peak hours and offer competitive rates during off-peak times automatically.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-40 px-6 md:px-8 relative overflow-hidden">
        {/* Decorative blurred circles */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 md:w-96 md:h-96 bg-black/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 md:w-[500px] md:h-[500px] bg-black/5 rounded-full blur-3xl"></div>
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-6xl font-extralight text-gray-900 mb-12 tracking-tight leading-[1.15]">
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
