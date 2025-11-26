import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TutorialCard } from "@/components/pricing/TutorialCard";

export function FAQs() {
  return (
    <div className="min-h-screen bg-white">
      <MarketingNavigation />
      
      {/* Main Content */}
      <div className="pt-24 md:pt-32 pb-12 md:pb-20 px-5 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8 md:mb-16">
            <h1 className="text-2xl md:text-5xl lg:text-6xl font-semibold text-[#1A1A1A] mb-3 md:mb-6">
              Learn how to use Reservet
            </h1>
            <p className="text-[#6A6A6A] text-xs md:text-base lg:text-lg max-w-2xl mx-auto font-light">
              Step-by-step guides to help you get the most out of your business management platform
            </p>
          </div>

          {/* Tutorial Grid */}
          <div className="grid md:grid-cols-2 gap-4 md:gap-8 lg:gap-10">
            <TutorialCard
              title="How to Set Up Breaks"
              demoType="breaks"
              steps={[
                { text: "Select the date for your break from the calendar picker" },
                { text: "Choose your start and end times for the break period" },
                { text: "Add an optional reason to help identify the break later" },
                { text: "Click 'Save Break' to add it to your schedule" }
              ]}
            />

            <TutorialCard
              title="How to Create Recurring Breaks"
              demoType="recurring"
              steps={[
                { text: "Select which days of the week you want the break to repeat", highlight: "Mon-Fri" },
                { text: "Set the start and end times for your recurring break" },
                { text: "Review the pattern confirmation message" },
                { text: "Click 'Create Pattern' to apply to all selected weekdays" }
              ]}
            />

            <TutorialCard
              title="How to Add a New Service"
              demoType="service"
              steps={[
                { text: "Enter a clear, descriptive name for your service" },
                { text: "Set the price and duration that customers will see" },
                { text: "Choose or create a category to organize your services" },
                { text: "Click 'Add Service' to make it available for booking" }
              ]}
            />

            <TutorialCard
              title="How to Configure Smart Pricing"
              demoType="pricing"
              steps={[
                { text: "Select a pricing rule type like peak hours or special dates" },
                { text: "Define the time window when the rule should apply" },
                { text: "Set your price adjustment as a percentage increase" },
                { text: "Preview how the rule affects your service prices", highlight: "Auto-calculated" }
              ]}
            />

            <TutorialCard
              title="How to Set Opening Hours"
              demoType="hours"
              steps={[
                { text: "Toggle each day on or off based on your availability" },
                { text: "Set your opening and closing times for each active day" },
                { text: "Review all days to ensure your schedule is correct" },
                { text: "Click 'Save Hours' to update your business availability" }
              ]}
            />

            <TutorialCard
              title="How to Manage Bookings"
              demoType="bookings"
              steps={[
                { text: "View your daily appointment list in chronological order" },
                { text: "Click on any booking to see full customer details" },
                { text: "Update booking status from pending to confirmed" },
                { text: "Send automatic confirmations to customers via email", highlight: "Automated" }
              ]}
            />
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <section id="faqs" className="py-12 md:py-24 px-5 md:px-8 bg-black relative overflow-hidden">
        {/* Decorative blurred circles */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/3 rounded-full blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-5xl font-semibold text-white mb-2 md:mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-400 text-xs md:text-base">
              Everything you need to know about Reservet
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-2 md:space-y-4">
            <AccordionItem value="item-1" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
                What is Reservet?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
                Reservet is a comprehensive booking and business management platform designed for service professionals. It streamlines scheduling, payments, client management, and more in one powerful solution.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
                How does the booking system work?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
                Customers can easily browse your services, select add-ons, choose their preferred time slots, and complete bookings with instant confirmations. The system integrates seamlessly with your calendar and sends automatic notifications.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
                What payment methods do you support?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
                We integrate with Stripe to support all major payment methods including credit/debit cards, Klarna, Revolut, and Amazon Pay. You can accept both deposits and full payments securely.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
                Can I manage multiple locations or staff members?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
                Yes! Reservet supports multi-location businesses and team management. You can assign services to specific staff members, manage individual schedules, and track performance across all your locations.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
                Is there a free trial available?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
                Yes! We offer a 14-day free trial with full access to all features. No credit card required. Plus, with our holiday special, you can save 25% on annual plans when you're ready to upgrade.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
                How does smart pricing work?
              </AccordionTrigger>
              <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
                Our smart pricing feature allows you to set dynamic pricing rules based on time of day, day of week, or special dates. Maximize your revenue during peak hours and offer competitive rates during off-peak times automatically.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      <CTASection />
      <NewsletterSection source="faqs_page" />
      <Footer />
    </div>
  );
}