import { Check, X } from "lucide-react";
import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import modernSalonInterior from "@/assets/modern-salon-interior.jpg";
import professionalStylistPortrait from "@/assets/professional-stylist-portrait.jpg";
import teamCollaborationSalon from "@/assets/team-collaboration-salon.jpg";

const SUPABASE_STORAGE_URL = "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets";

export function About() {
  const keyTakeaways = [
    "Reservet offers a modern UI and a faster 4-step booking flow.",
    "Fresha's paid tier starts at £9.95 per staff calendar and may include commissions for some client bookings.",
    "Booksy starts at $29.99/month for one staff member and charges per additional team member.",
    "Acuity's first paid tier is $20/month and requires third-party integrations for payments.",
    "Reservet includes smart pricing, drag-to-reschedule calendars, customisable shop pages, and integrated Stripe payments by default.",
  ];

  const comparisonData = [
    {
      feature: "Pricing Model",
      reservet: "Simple transparent pricing",
      fresha: "Per staff + optional commissions",
      booksy: "$29.99 + per staff fees",
      acuity: "$20/month + separate payments",
      isIcon: false,
    },
    {
      feature: "Modern 4-Step Booking Flow",
      reservet: true,
      fresha: false,
      booksy: false,
      acuity: false,
      isIcon: true,
    },
    {
      feature: "UI Design",
      reservet: "Modern & minimal",
      fresha: "Functional but dated",
      booksy: "Busy interface",
      acuity: "Utilitarian design",
      isIcon: false,
    },
    {
      feature: "Customisable Staff & Shops",
      reservet: true,
      fresha: false,
      booksy: true,
      acuity: false,
      isIcon: true,
    },
    {
      feature: "Optimized for Self-Care Services",
      reservet: true,
      fresha: true,
      booksy: false,
      acuity: false,
      isIcon: true,
    },
    {
      feature: "Payments",
      reservet: "Stripe with deposits built-in",
      fresha: "Built-in with fees",
      booksy: "Built-in with fees",
      acuity: "Requires external setup",
      isIcon: false,
    },
    {
      feature: "No Customer Login Required",
      reservet: true,
      fresha: false,
      booksy: false,
      acuity: true,
      isIcon: true,
    },
  ];

  const platformBestFor = [
    {
      platform: "Reservet",
      description: "Modern barbers, salons, and solo professionals wanting a clean UI, fast booking flow, transparent pricing, and modern tools like smart pricing and drag-to-reschedule.",
      highlight: true,
    },
    {
      platform: "Fresha",
      description: "Larger teams wanting marketplace exposure but willing to accept per-staff billing and potential commissions.",
      highlight: false,
    },
    {
      platform: "Booksy",
      description: "Businesses wanting social discovery but paying per-staff subscription.",
      highlight: false,
    },
    {
      platform: "Acuity",
      description: "Simple scheduling with basic needs and external payment integrations.",
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <MarketingNavigation />
      
      {/* Main Content */}
      <div className="pt-24 md:pt-32 pb-12 md:pb-20 px-5 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10 md:mb-16">
            <h1 className="text-2xl md:text-5xl lg:text-6xl font-semibold text-[#1A1A1A] mb-3 md:mb-6">
              Reservet vs Other Platforms
            </h1>
            <p className="text-[#6A6A6A] text-xs md:text-base lg:text-lg max-w-2xl mx-auto font-light">
              A modern booking platform built to give professionals a cleaner design, transparent pricing, and tools competitors overlook.
            </p>
          </div>

          {/* Our Mission Section */}
          <div className="mb-12 md:mb-20">
            <div className="grid lg:grid-cols-2 gap-6 md:gap-12 items-center">
              <div>
                <span className="inline-block px-3 md:px-4 py-1 md:py-1.5 text-[10px] md:text-xs font-medium text-[#6A6A6A] border border-[#E5E5E5] rounded-full mb-4 md:mb-6">
                  OUR MISSION
                </span>
                <h2 className="text-xl md:text-3xl lg:text-4xl font-semibold text-[#1A1A1A] mb-3 md:mb-6">
                  Modern Booking for Modern Professionals
                </h2>
                <p className="text-[#6A6A6A] leading-relaxed text-xs md:text-base mb-4 md:mb-6">
                  Reservet was created to give barbers, salons, and service professionals a modern booking system focused on clarity, speed, and customer experience. We solve common frustrations seen in older systems—slow booking flows, outdated designs, unnecessary steps, and hidden complexities—so you can focus on what matters most: your craft and your clients.
                </p>
              </div>
              <div className="relative">
                <img
                  src={modernSalonInterior}
                  alt="Modern salon interior with contemporary design"
                  className="w-full h-[200px] md:h-[400px] object-cover rounded-xl md:rounded-2xl shadow-lg"
                />
              </div>
            </div>
          </div>

          {/* Why Reservet Exists Section */}
          <div className="mb-12 md:mb-20">
            <div className="grid lg:grid-cols-2 gap-6 md:gap-12 items-center">
              <div className="order-2 lg:order-1">
                <img
                  src={professionalStylistPortrait}
                  alt="Professional stylist in modern salon"
                  className="w-full h-[200px] md:h-[450px] object-cover rounded-xl md:rounded-2xl shadow-lg"
                />
              </div>
              <div className="order-1 lg:order-2">
                <span className="inline-block px-3 md:px-4 py-1 md:py-1.5 text-[10px] md:text-xs font-medium text-[#6A6A6A] border border-[#E5E5E5] rounded-full mb-4 md:mb-6">
                  WHY RESERVET EXISTS
                </span>
                <h2 className="text-xl md:text-3xl lg:text-4xl font-semibold text-[#1A1A1A] mb-3 md:mb-6">
                  Built to Address What Others Miss
                </h2>
                <p className="text-[#6A6A6A] leading-relaxed text-xs md:text-base mb-4 md:mb-6">
                  Reservet was built to address gaps in existing platforms like Fresha, Booksy, and Acuity. We designed a modern 4-step booking flow that customers actually enjoy, a drag-to-reschedule calendar that saves time, shop creation tools for multi-professional spaces, transparent pricing without hidden fees, and native Stripe payments with deposit support built in.
                </p>
                <div className="grid grid-cols-2 gap-2 md:gap-4">
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Check className="w-4 md:w-5 h-4 md:h-5 text-blue-500" />
                    <span className="text-[10px] md:text-sm text-[#1A1A1A]">4-Step Booking Flow</span>
                  </div>
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Check className="w-4 md:w-5 h-4 md:h-5 text-blue-500" />
                    <span className="text-[10px] md:text-sm text-[#1A1A1A]">Drag-to-Reschedule</span>
                  </div>
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Check className="w-4 md:w-5 h-4 md:h-5 text-blue-500" />
                    <span className="text-[10px] md:text-sm text-[#1A1A1A]">Transparent Pricing</span>
                  </div>
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Check className="w-4 md:w-5 h-4 md:h-5 text-blue-500" />
                    <span className="text-[10px] md:text-sm text-[#1A1A1A]">Native Stripe Payments</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Our Vision Section */}
          <div className="mb-12 md:mb-20">
            <div className="grid lg:grid-cols-2 gap-6 md:gap-12 items-center">
              <div>
                <span className="inline-block px-3 md:px-4 py-1 md:py-1.5 text-[10px] md:text-xs font-medium text-[#6A6A6A] border border-[#E5E5E5] rounded-full mb-4 md:mb-6">
                  OUR VISION
                </span>
                <h2 className="text-xl md:text-3xl lg:text-4xl font-semibold text-[#1A1A1A] mb-3 md:mb-6">
                  Evolving with You, Built for Tomorrow
                </h2>
                <p className="text-[#6A6A6A] leading-relaxed text-xs md:text-base mb-4 md:mb-6">
                  Our vision is continuous improvement, user-first development, and modern UI that respects both your time and your customers'. We're building features that real professionals need but often can't find in other platforms. Reservet evolves quickly, responds to real feedback, and offers a booking experience that prioritises both customers and business owners equally.
                </p>
                <div className="grid grid-cols-2 gap-2 md:gap-4">
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Check className="w-4 md:w-5 h-4 md:h-5 text-blue-500" />
                    <span className="text-[10px] md:text-sm text-[#1A1A1A]">User-First Development</span>
                  </div>
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Check className="w-4 md:w-5 h-4 md:h-5 text-blue-500" />
                    <span className="text-[10px] md:text-sm text-[#1A1A1A]">Continuous Updates</span>
                  </div>
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Check className="w-4 md:w-5 h-4 md:h-5 text-blue-500" />
                    <span className="text-[10px] md:text-sm text-[#1A1A1A]">Real Feedback Driven</span>
                  </div>
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Check className="w-4 md:w-5 h-4 md:h-5 text-blue-500" />
                    <span className="text-[10px] md:text-sm text-[#1A1A1A]">Modern UI Standards</span>
                  </div>
                </div>
              </div>
              <div className="relative">
                <img
                  src={teamCollaborationSalon}
                  alt="Salon team collaborating with technology"
                  className="w-full h-[200px] md:h-[450px] object-cover rounded-xl md:rounded-2xl shadow-lg"
                />
              </div>
            </div>
          </div>

          {/* Quick Comparison Table */}
          <div className="mb-10 md:mb-16">
            <h2 className="text-xl md:text-3xl font-semibold text-[#1A1A1A] mb-4 md:mb-8 text-center">Quick Comparison Table</h2>
            <div className="overflow-x-auto -mx-5 px-5 md:mx-0 md:px-0">
              <table className="w-full border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#E5E5E5]">
                    <th className="text-left py-3 md:py-4 px-2 md:px-4 text-[#6A6A6A] font-medium text-[10px] md:text-sm">Feature</th>
                    <th className="text-center py-3 md:py-4 px-2 md:px-4 text-[#1A1A1A] font-semibold text-[10px] md:text-sm bg-blue-50 border-x border-blue-100">
                      <div className="flex flex-col items-center gap-1 md:gap-2">
                        <span>Reservet</span>
                      </div>
                    </th>
                    <th className="text-center py-3 md:py-4 px-2 md:px-4 text-[#6A6A6A] font-medium text-[10px] md:text-sm">
                      <div className="flex flex-col items-center gap-1 md:gap-2">
                        <img 
                          src={`${SUPABASE_STORAGE_URL}/fresha.png`} 
                          alt="Fresha logo" 
                          className="h-4 md:h-6 w-auto object-contain"
                        />
                        <span>Fresha</span>
                      </div>
                    </th>
                    <th className="text-center py-3 md:py-4 px-2 md:px-4 text-[#6A6A6A] font-medium text-[10px] md:text-sm">
                      <div className="flex flex-col items-center gap-1 md:gap-2">
                        <img 
                          src={`${SUPABASE_STORAGE_URL}/booksy.png`} 
                          alt="Booksy logo" 
                          className="h-4 md:h-6 w-auto object-contain"
                        />
                        <span>Booksy</span>
                      </div>
                    </th>
                    <th className="text-center py-3 md:py-4 px-2 md:px-4 text-[#6A6A6A] font-medium text-[10px] md:text-sm">
                      <div className="flex flex-col items-center gap-1 md:gap-2">
                        <img 
                          src={`${SUPABASE_STORAGE_URL}/acuity.png`} 
                          alt="Acuity logo" 
                          className="h-4 md:h-6 w-auto object-contain"
                        />
                        <span>Acuity</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonData.map((row, index) => (
                    <tr key={index} className="border-b border-[#E5E5E5]">
                      <td className="py-3 md:py-4 px-2 md:px-4 text-[#1A1A1A] font-medium text-[10px] md:text-sm">{row.feature}</td>
                      <td className="py-3 md:py-4 px-2 md:px-4 text-[10px] md:text-sm bg-blue-50 border-x border-blue-100 text-center">
                        {row.isIcon ? (
                          <div className="flex justify-center">
                            {row.reservet ? <Check className="w-4 md:w-5 h-4 md:h-5 text-[#4CAF50]" /> : <X className="w-4 md:w-5 h-4 md:h-5 text-[#EF4444]" />}
                          </div>
                        ) : (
                          <span className="text-[#1A1A1A]">{row.reservet}</span>
                        )}
                      </td>
                      <td className="py-3 md:py-4 px-2 md:px-4 text-[10px] md:text-sm text-center">
                        {row.isIcon ? (
                          <div className="flex justify-center">
                            {row.fresha ? <Check className="w-4 md:w-5 h-4 md:h-5 text-[#4CAF50]" /> : <X className="w-4 md:w-5 h-4 md:h-5 text-[#EF4444]" />}
                          </div>
                        ) : (
                          <span className="text-[#6A6A6A]">{row.fresha}</span>
                        )}
                      </td>
                      <td className="py-3 md:py-4 px-2 md:px-4 text-[10px] md:text-sm text-center">
                        {row.isIcon ? (
                          <div className="flex justify-center">
                            {row.booksy ? <Check className="w-4 md:w-5 h-4 md:h-5 text-[#4CAF50]" /> : <X className="w-4 md:w-5 h-4 md:h-5 text-[#EF4444]" />}
                          </div>
                        ) : (
                          <span className="text-[#6A6A6A]">{row.booksy}</span>
                        )}
                      </td>
                      <td className="py-3 md:py-4 px-2 md:px-4 text-[10px] md:text-sm text-center">
                        {row.isIcon ? (
                          <div className="flex justify-center">
                            {row.acuity ? <Check className="w-4 md:w-5 h-4 md:h-5 text-[#4CAF50]" /> : <X className="w-4 md:w-5 h-4 md:h-5 text-[#EF4444]" />}
                          </div>
                        ) : (
                          <span className="text-[#6A6A6A]">{row.acuity}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Key Takeaways */}
          <div className="max-w-4xl mx-auto mb-12 md:mb-20">
            <div className="bg-[#F9F9F9] rounded-xl md:rounded-2xl p-5 md:p-8">
              <h2 className="text-lg md:text-2xl font-semibold text-[#1A1A1A] mb-4 md:mb-6">Key Takeaways</h2>
              <div className="space-y-0">
                {keyTakeaways.map((takeaway, index) => (
                  <div key={index} className="flex items-start gap-2 md:gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-4 md:w-5 h-4 md:h-5 rounded-full bg-[#E8F5E9] flex items-center justify-center flex-shrink-0">
                        <Check className="w-2.5 md:w-3 h-2.5 md:h-3 text-[#4CAF50]" />
                      </div>
                      {index < keyTakeaways.length - 1 && (
                        <div className="w-px h-6 md:h-8 bg-[#D1D5DB]" />
                      )}
                    </div>
                    <span className="text-[#1A1A1A] text-[11px] md:text-sm leading-relaxed pb-3 md:pb-4">{takeaway}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Who Each Platform Is Best For */}
          <div className="mb-12 md:mb-20">
            <h2 className="text-xl md:text-3xl font-semibold text-[#1A1A1A] mb-4 md:mb-8 text-center">Who Each Platform Is Best For</h2>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-3 md:gap-6 max-w-4xl mx-auto">
              {platformBestFor.map((item, index) => (
                <div
                  key={index}
                  className={`rounded-xl md:rounded-2xl p-4 md:p-6 ${
                    item.highlight
                      ? "relative overflow-hidden bg-[#0A0A0A] text-white shadow-xl"
                      : "bg-white border border-[#E5E5E5]"
                  }`}
                >
                  {item.highlight && (
                    <div 
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: 'radial-gradient(ellipse 80% 50% at 50% 100%, rgba(59, 130, 246, 0.4), rgba(59, 130, 246, 0.1) 40%, transparent 70%)'
                      }}
                    />
                  )}
                  <div className="relative z-10">
                    <h3 className={`text-sm md:text-xl font-semibold mb-1.5 md:mb-3 ${item.highlight ? "text-white" : "text-[#1A1A1A]"}`}>
                      {item.platform}
                    </h3>
                    <p className={`text-[10px] md:text-sm leading-relaxed ${item.highlight ? "text-gray-300" : "text-[#6A6A6A]"}`}>
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Final Verdict - Desktop Only */}
          <div className="hidden md:block max-w-4xl mx-auto mb-8">
            <div className="bg-[#F9F9F9] rounded-2xl p-8">
              <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-6 text-center">Final Verdict</h2>
              <p className="text-[#6A6A6A] leading-relaxed text-center text-base">
                Reservet offers a cleaner design, transparent pricing, faster booking flows, modern calendar tools, and simpler setup than most competitors. While Fresha, Booksy, and Acuity have established marketplaces and user bases, they often rely on legacy systems, per-staff pricing models, or commission structures that can complicate costs for growing businesses. For professionals who value modern design, intuitive tools, and straightforward pricing, Reservet provides a refreshing alternative built for today's expectations.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* FAQ Section - Mobile Only */}
      <section className="md:hidden py-12 px-5 bg-black relative overflow-hidden">
        {/* Decorative blurred circles */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/3 rounded-full blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-white mb-2">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-400 text-xs">
              Everything you need to know about Reservet
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-2">
            <AccordionItem value="item-1" className="border border-white/10 rounded-xl px-4 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs font-medium py-3">
                What is Reservet?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] pb-3">
                Reservet is a comprehensive booking and business management platform designed for service professionals. It streamlines scheduling, payments, client management, and more in one powerful solution.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="border border-white/10 rounded-xl px-4 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs font-medium py-3">
                How does the booking system work?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] pb-3">
                Customers can easily browse your services, select add-ons, choose their preferred time slots, and complete bookings with instant confirmations. The system integrates seamlessly with your calendar and sends automatic notifications.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="border border-white/10 rounded-xl px-4 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs font-medium py-3">
                What payment methods do you support?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] pb-3">
                We integrate with Stripe to support all major payment methods including credit/debit cards, Klarna, Revolut, and Amazon Pay. You can accept both deposits and full payments securely.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="border border-white/10 rounded-xl px-4 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs font-medium py-3">
                Can I manage multiple locations or staff members?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] pb-3">
                Yes! Reservet supports multi-location businesses and team management. You can assign services to specific staff members, manage individual schedules, and track performance across all your locations.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="border border-white/10 rounded-xl px-4 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs font-medium py-3">
                Is there a free trial available?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] pb-3">
                Yes! We offer a 14-day free trial with full access to all features. No credit card required. Plus, with our holiday special, you can save 25% on annual plans when you're ready to upgrade.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="border border-white/10 rounded-xl px-4 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs font-medium py-3">
                How does smart pricing work?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] pb-3">
                Our smart pricing feature allows you to set dynamic pricing rules based on time of day, day of week, or special dates. Maximize your revenue during peak hours and offer competitive rates during off-peak times automatically.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      <CTASection />
      <NewsletterSection source="about_page" />
      <Footer />
    </div>
  );
}

export default About;
