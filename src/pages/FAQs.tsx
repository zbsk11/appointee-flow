import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { TutorialCard } from "@/components/pricing/TutorialCard";
import { FAQSection } from "@/components/FAQSection";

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
      <FAQSection />

      <CTASection />
      <NewsletterSection source="faqs_page" />
      <Footer />
    </div>
  );
}