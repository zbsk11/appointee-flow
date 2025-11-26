import { Check, X, Minus } from "lucide-react";
import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { NewsletterSection } from "@/components/NewsletterSection";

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
      <div className="pt-32 pb-20 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-semibold text-[#1A1A1A] mb-6">
              Reservet vs Other Platforms
            </h1>
            <p className="text-[#6A6A6A] text-base md:text-lg max-w-2xl mx-auto font-light">
              A modern booking platform built to give professionals a cleaner design, transparent pricing, and tools competitors overlook.
            </p>
          </div>

          {/* Quick Comparison Table */}
          <div className="mb-16">
            <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-8 text-center">Quick Comparison Table</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E5E5]">
                    <th className="text-left py-4 px-4 text-[#6A6A6A] font-medium text-sm">Feature</th>
                    <th className="text-left py-4 px-4 text-[#1A1A1A] font-semibold text-sm bg-blue-50 border-x border-blue-100">Reservet</th>
                    <th className="text-left py-4 px-4 text-[#6A6A6A] font-medium text-sm">Fresha</th>
                    <th className="text-left py-4 px-4 text-[#6A6A6A] font-medium text-sm">Booksy</th>
                    <th className="text-left py-4 px-4 text-[#6A6A6A] font-medium text-sm">Acuity</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonData.map((row, index) => (
                    <tr key={index} className="border-b border-[#E5E5E5]">
                      <td className="py-4 px-4 text-[#1A1A1A] font-medium text-sm">{row.feature}</td>
                      <td className="py-4 px-4 text-sm bg-blue-50 border-x border-blue-100">
                        {row.isIcon ? (
                          row.reservet ? <Check className="w-5 h-5 text-[#4CAF50]" /> : <X className="w-5 h-5 text-[#EF4444]" />
                        ) : (
                          <span className="text-[#1A1A1A]">{row.reservet}</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-sm">
                        {row.isIcon ? (
                          row.fresha ? <Check className="w-5 h-5 text-[#4CAF50]" /> : <X className="w-5 h-5 text-[#EF4444]" />
                        ) : (
                          <span className="text-[#6A6A6A]">{row.fresha}</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-sm">
                        {row.isIcon ? (
                          row.booksy ? <Check className="w-5 h-5 text-[#4CAF50]" /> : <X className="w-5 h-5 text-[#EF4444]" />
                        ) : (
                          <span className="text-[#6A6A6A]">{row.booksy}</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-sm">
                        {row.isIcon ? (
                          row.acuity ? <Check className="w-5 h-5 text-[#4CAF50]" /> : <X className="w-5 h-5 text-[#EF4444]" />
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
          <div className="max-w-4xl mx-auto mb-20">
            <div className="bg-[#F9F9F9] rounded-2xl p-8">
              <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-6">Key Takeaways</h2>
              <div className="space-y-4">
                {keyTakeaways.map((takeaway, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-5 h-5 rounded-full bg-[#E8F5E9] flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-[#4CAF50]" />
                      </div>
                      {index < keyTakeaways.length - 1 && (
                        <div className="w-px h-6 bg-[#E5E5E5] mt-1" />
                      )}
                    </div>
                    <span className="text-[#1A1A1A] text-sm leading-relaxed">{takeaway}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Who Each Platform Is Best For */}
          <div className="mb-20">
            <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-8 text-center">Who Each Platform Is Best For</h2>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {platformBestFor.map((item, index) => (
                <div
                  key={index}
                  className={`rounded-2xl p-6 ${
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
                    <h3 className={`text-xl font-semibold mb-3 ${item.highlight ? "text-white" : "text-[#1A1A1A]"}`}>
                      {item.platform}
                    </h3>
                    <p className={`text-sm leading-relaxed ${item.highlight ? "text-gray-300" : "text-[#6A6A6A]"}`}>
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Final Verdict */}
          <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-[#F9F9F9] rounded-2xl p-8">
              <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-6 text-center">Final Verdict</h2>
              <p className="text-[#6A6A6A] leading-relaxed text-center">
                Reservet offers a cleaner design, transparent pricing, faster booking flows, modern calendar tools, and simpler setup than most competitors. While Fresha, Booksy, and Acuity have established marketplaces and user bases, they often rely on legacy systems, per-staff pricing models, or commission structures that can complicate costs for growing businesses. For professionals who value modern design, intuitive tools, and straightforward pricing, Reservet provides a refreshing alternative built for today's expectations.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CTASection />
      <NewsletterSection source="about_page" />
      <Footer />
    </div>
  );
}

export default About;
