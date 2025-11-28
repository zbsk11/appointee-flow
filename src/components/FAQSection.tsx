import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function FAQSection() {
  return (
    <section className="py-12 md:py-24 px-5 md:px-8 bg-black relative overflow-hidden">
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
              Is Reservet free to use?
            </AccordionTrigger>
            <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
              Yes! Reservet offers a free Standard plan with essential booking features. You can upgrade to Premium (£20/month or £200/year) which includes advanced features like drag-and-drop calendar rescheduling, smart pricing rules, shop creation for multi-professional spaces, customizable booking pages, deposit support, unlimited services, and priority support.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-2" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
              What is Reservet?
            </AccordionTrigger>
            <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
              Reservet is a modern booking and business management platform designed specifically for beauty and self-care professionals like barbers, salons, and stylists. We streamline scheduling, payments, client management, and more in one powerful solution with a clean, intuitive interface.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-3" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
              How do customers book?
            </AccordionTrigger>
            <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
              Every business gets a unique booking link (e.g., reservet.co.uk/your-business) that you can share with customers via social media, your website, or anywhere else. Customers follow a simple 4-step booking flow: browse your services, select optional add-ons, choose their preferred date and time, and enter their details. They receive instant confirmations via email, and the booking automatically appears in your calendar. No customer account or login required.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-4" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
              What payment methods do you support?
            </AccordionTrigger>
            <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
              We integrate with Stripe to support all major payment methods including credit/debit cards, Apple Pay, Google Pay, Klarna, Revolut, and Amazon Pay. You can accept both full payments and deposits securely, with funds going directly to your Stripe account.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-5" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
              How does smart pricing work?
            </AccordionTrigger>
            <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
              Smart pricing (Premium feature) allows you to automatically adjust service prices based on time of day, day of week, or specific dates. For example, charge premium rates during peak hours or offer discounts during quiet periods. Rules are applied automatically to maximize revenue.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-6" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
              Can I accept deposits for bookings?
            </AccordionTrigger>
            <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
              Yes! Premium users can require deposits for bookings. Set a fixed deposit amount (e.g., £10) that customers pay upfront to secure their appointment. This helps reduce no-shows and ensures commitment from your clients.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-7" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
              Do I need a Stripe account?
            </AccordionTrigger>
            <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
              Only if you want to accept online payments. You can use Reservet for free with pay-at-venue bookings. To accept card payments, you'll need to connect a Stripe account (free to create). Stripe charges standard processing fees - Reservet takes no commission on your bookings.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-8" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
              What are Shops and who can create them?
            </AccordionTrigger>
            <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
              Shops are shared spaces where multiple professionals work together (like salons or barbershops). Premium users can create and manage shops, invite other professionals to join, and showcase all services in one place. Each professional keeps their own bookings and payments separate while sharing a unified storefront.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-9" className="border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <AccordionTrigger className="text-white hover:text-gray-300 text-left text-xs md:text-base font-medium py-3 md:py-4">
              Is Reservet available on the App Store?
            </AccordionTrigger>
            <AccordionContent className="text-gray-400 text-[11px] md:text-sm pb-3 md:pb-4">
              Reservet is coming soon to the Apple App Store and Google Play Store! While native apps are in development, our web platform is extremely mobile-optimized for the best user experience on all devices. You can access your full business dashboard and customers can book seamlessly from any mobile browser without downloading anything.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
