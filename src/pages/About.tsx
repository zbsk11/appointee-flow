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
    },
    {
      feature: "Booking Flow",
      reservet: "Fast 4-step modern flow",
      fresha: "Multi-page traditional flow",
      booksy: "Multi-page traditional flow",
      acuity: "Multi-page form-based flow",
    },
    {
      feature: "Calendar",
      reservet: "Drag-to-reschedule",
      fresha: "Basic slot-based",
      booksy: "Basic slot-based",
      acuity: "Basic slot-based",
    },
    {
      feature: "UI Design",
      reservet: "Modern & minimal",
      fresha: "Functional but dated",
      booksy: "Busy interface",
      acuity: "Utilitarian design",
    },
    {
      feature: "Shops & Teams",
      reservet: "Digital shops with multiple pros",
      fresha: "Team management available",
      booksy: "Team features with extra cost",
      acuity: "Limited team features",
    },
    {
      feature: "Payments",
      reservet: "Stripe with deposits built-in",
      fresha: "Built-in with fees",
      booksy: "Built-in with fees",
      acuity: "Requires external setup",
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

          {/* Key Takeaways */}
          <div className="max-w-4xl mx-auto mb-20">
            <div className="bg-[#F9F9F9] rounded-2xl p-8">
              <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-6">Key Takeaways</h2>
              <div className="space-y-4">
                {keyTakeaways.map((takeaway, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#E8F5E9] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-[#4CAF50]" />
                    </div>
                    <span className="text-[#1A1A1A] text-sm leading-relaxed">{takeaway}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Comparison Table */}
          <div className="mb-20">
            <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-8 text-center">Quick Comparison Table</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E5E5]">
                    <th className="text-left py-4 px-4 text-[#6A6A6A] font-medium text-sm">Feature</th>
                    <th className="text-left py-4 px-4 text-[#1A1A1A] font-semibold text-sm bg-[#F9F9F9]">Reservet</th>
                    <th className="text-left py-4 px-4 text-[#6A6A6A] font-medium text-sm">Fresha</th>
                    <th className="text-left py-4 px-4 text-[#6A6A6A] font-medium text-sm">Booksy</th>
                    <th className="text-left py-4 px-4 text-[#6A6A6A] font-medium text-sm">Acuity</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonData.map((row, index) => (
                    <tr key={index} className="border-b border-[#E5E5E5]">
                      <td className="py-4 px-4 text-[#1A1A1A] font-medium text-sm">{row.feature}</td>
                      <td className="py-4 px-4 text-[#1A1A1A] text-sm bg-[#F9F9F9]">{row.reservet}</td>
                      <td className="py-4 px-4 text-[#6A6A6A] text-sm">{row.fresha}</td>
                      <td className="py-4 px-4 text-[#6A6A6A] text-sm">{row.booksy}</td>
                      <td className="py-4 px-4 text-[#6A6A6A] text-sm">{row.acuity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed Comparison Sections */}
          <div className="space-y-16 mb-20">
            {/* Pricing Comparison */}
            <section>
              <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-6">Pricing Comparison</h2>
              <div className="prose prose-lg max-w-none">
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Reservet</strong> offers straightforward, transparent pricing with no hidden fees or per-staff charges. Our free tier includes unlimited bookings, while our premium tier unlocks advanced features like smart pricing and online payments.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Fresha</strong> starts with a free tier but charges £9.95 per additional staff calendar. Some marketplace bookings may also incur commission fees, making costs unpredictable for growing businesses.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Booksy</strong> charges $29.99/month for a single user, with additional fees for each team member. This per-seat pricing can quickly add up for salons and barbershops with multiple staff.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed">
                  <strong className="text-[#1A1A1A]">Acuity Scheduling</strong> starts at $20/month but requires third-party integrations for payment processing, adding complexity and potential additional costs.
                </p>
              </div>
            </section>

            {/* Feature Comparison */}
            <section>
              <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-6">Feature Comparison</h2>
              <div className="prose prose-lg max-w-none">
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Reservet</strong> includes smart pricing rules that let you adjust prices based on time slots, days, or demand. Our drag-to-reschedule calendar makes managing appointments intuitive, and customisable shop pages help you stand out.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Fresha</strong> provides solid core features but lacks advanced pricing tools. Their calendar is functional but uses a traditional slot-based approach that can feel limiting.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Booksy</strong> focuses heavily on marketplace discovery but their feature set for individual businesses can feel bloated with unnecessary complexity.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed">
                  <strong className="text-[#1A1A1A]">Acuity Scheduling</strong> offers basic scheduling features but many advanced tools require upgrading to higher tiers or integrating external services.
                </p>
              </div>
            </section>

            {/* Customer Experience */}
            <section>
              <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-6">Customer Experience</h2>
              <div className="prose prose-lg max-w-none">
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Reservet's</strong> 4-step booking flow is designed for speed and simplicity. Customers can book in under a minute, with a clean interface that works beautifully on mobile devices.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Fresha</strong> and <strong className="text-[#1A1A1A]">Booksy</strong> both rely on multi-page booking flows that can feel dated compared to modern expectations. While functional, they require more clicks and time from customers.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed">
                  <strong className="text-[#1A1A1A]">Acuity</strong> uses form-based booking that prioritises data collection over user experience, which can lead to higher abandonment rates.
                </p>
              </div>
            </section>

            {/* Business Tools and Calendar */}
            <section>
              <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-6">Business Tools and Calendar Functionality</h2>
              <div className="prose prose-lg max-w-none">
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Reservet's</strong> calendar features drag-to-reschedule functionality, making it easy to move appointments around without multiple clicks. Combined with smart pricing and break management, you have complete control over your schedule.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Fresha</strong> provides a serviceable calendar but lacks the intuitive drag-and-drop functionality that modern professionals expect.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Booksy</strong> offers calendar features but the interface can feel cluttered, especially for businesses managing multiple services and staff.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed">
                  <strong className="text-[#1A1A1A]">Acuity</strong> provides basic calendar views but rescheduling typically requires more steps than necessary.
                </p>
              </div>
            </section>

            {/* Payments and Deposits */}
            <section>
              <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-6">Payments and Deposits</h2>
              <div className="prose prose-lg max-w-none">
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Reservet</strong> integrates directly with Stripe, offering built-in deposit collection and seamless payment processing. No additional setup or third-party tools required.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Fresha</strong> has built-in payments but may charge additional processing fees or commissions on certain booking types.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed mb-4">
                  <strong className="text-[#1A1A1A]">Booksy</strong> offers payment processing but with fees that can eat into your margins, especially for businesses with high transaction volumes.
                </p>
                <p className="text-[#6A6A6A] leading-relaxed">
                  <strong className="text-[#1A1A1A]">Acuity</strong> requires connecting external payment processors like Stripe or Square separately, adding setup complexity and potential integration issues.
                </p>
              </div>
            </section>
          </div>

          {/* Who Each Platform Is Best For */}
          <div className="mb-20">
            <h2 className="text-3xl font-semibold text-[#1A1A1A] mb-8 text-center">Who Each Platform Is Best For</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {platformBestFor.map((item, index) => (
                <div
                  key={index}
                  className={`rounded-2xl p-6 ${
                    item.highlight
                      ? "bg-[#1A1A1A] text-white"
                      : "bg-white border border-[#E5E5E5]"
                  }`}
                >
                  <h3 className={`text-xl font-semibold mb-3 ${item.highlight ? "text-white" : "text-[#1A1A1A]"}`}>
                    {item.platform}
                  </h3>
                  <p className={`text-sm leading-relaxed ${item.highlight ? "text-[#9A9A9A]" : "text-[#6A6A6A]"}`}>
                    {item.description}
                  </p>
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
