import { Check, X } from "lucide-react";
import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { FAQSection } from "@/components/FAQSection";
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
      reservet: "Free",
      fresha: "£14.95 per month",
      booksy: "£40 per month",
      acuity: "£12 per month",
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
      <div className="pt-[calc(6rem+env(safe-area-inset-top))] md:pt-32 pb-12 md:pb-20 px-5 md:px-6 lg:px-8">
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
                        <img 
                          src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/logo.svg" 
                          alt="Reservet logo" 
                          className="h-4 md:h-6 w-auto object-contain"
                        />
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
                          <span className={row.feature === "Pricing Model" ? "text-[#4CAF50] font-semibold" : "text-[#1A1A1A]"}>{row.reservet}</span>
                        )}
                      </td>
                      <td className="py-3 md:py-4 px-2 md:px-4 text-[10px] md:text-sm text-center">
                        {row.isIcon ? (
                          <div className="flex justify-center">
                            {row.fresha ? <Check className="w-4 md:w-5 h-4 md:h-5 text-[#4CAF50]" /> : <X className="w-4 md:w-5 h-4 md:h-5 text-[#EF4444]" />}
                          </div>
                        ) : (
                          <span className={row.feature === "Pricing Model" ? "text-[#F97316] font-semibold" : "text-[#6A6A6A]"}>{row.fresha}</span>
                        )}
                      </td>
                      <td className="py-3 md:py-4 px-2 md:px-4 text-[10px] md:text-sm text-center">
                        {row.isIcon ? (
                          <div className="flex justify-center">
                            {row.booksy ? <Check className="w-4 md:w-5 h-4 md:h-5 text-[#4CAF50]" /> : <X className="w-4 md:w-5 h-4 md:h-5 text-[#EF4444]" />}
                          </div>
                        ) : (
                          <span className={row.feature === "Pricing Model" ? "text-[#EF4444] font-semibold" : "text-[#6A6A6A]"}>{row.booksy}</span>
                        )}
                      </td>
                      <td className="py-3 md:py-4 px-2 md:px-4 text-[10px] md:text-sm text-center">
                        {row.isIcon ? (
                          <div className="flex justify-center">
                            {row.acuity ? <Check className="w-4 md:w-5 h-4 md:h-5 text-[#4CAF50]" /> : <X className="w-4 md:w-5 h-4 md:h-5 text-[#EF4444]" />}
                          </div>
                        ) : (
                          <span className={row.feature === "Pricing Model" ? "text-[#F97316] font-semibold" : "text-[#6A6A6A]"}>{row.acuity}</span>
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

      {/* FAQ Section */}
      <FAQSection />

      <CTASection />
      <NewsletterSection source="about_page" />
      <Footer />
    </div>
  );
}

export default About;
