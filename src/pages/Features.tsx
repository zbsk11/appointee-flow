import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { AppleCarousel } from "@/components/AppleCarousel";
import { Calendar, Store, Megaphone, Clock, Mail, RefreshCw, CreditCard, UserX, Star } from "lucide-react";

export function Features() {
  const businessFeatures = [
    {
      icon: Calendar,
      title: "Smart Calendar",
      description: "Drag-to-reschedule events with a modern, intuitive calendar. Move appointments effortlessly with real-time updates and conflict detection.",
      large: true,
    },
    {
      icon: Store,
      title: "Shops & Staff Management",
      description: "Create shops, add staff members, and manage permissions with granular control over who can do what.",
      large: false,
    },
    {
      icon: Megaphone,
      title: "Shoutouts",
      description: "Broadcast important announcements to customers—time off, special offers, or any updates they need to know.",
      large: false,
    },
    {
      icon: Clock,
      title: "Time Off & Breaks",
      description: "Easily schedule breaks, holidays, and time off. Your calendar updates automatically to block unavailable slots.",
      large: true,
    },
  ];

  const customerFeatures = [
    {
      icon: UserX,
      title: "No Login Required",
      description: "Customers can book instantly without creating accounts. Frictionless booking that respects their time.",
      large: true,
    },
    {
      icon: CreditCard,
      title: "Stripe Payments",
      description: "Secure, seamless payments through Stripe integration. Accept deposits or full payments at booking.",
      large: true,
    },
    {
      icon: RefreshCw,
      title: "Easy Rescheduling",
      description: "Customers can request reschedules directly from their confirmation email—no phone calls needed.",
      large: false,
    },
    {
      icon: Mail,
      title: "Email Confirmations",
      description: "Automatic email confirmations with all booking details, calendar invites, and easy access to manage appointments.",
      large: false,
    },
  ];

  // Business cards without images for carousel
  const businessCarouselCards = [
    {
      id: 'reviews',
      content: (
        <div className="bg-white h-full p-5 flex flex-col rounded-2xl border border-[#E5E5E5]">
          <div className="w-10 h-10 rounded-xl bg-[#F5F5F5] flex items-center justify-center mb-4">
            <Star className="w-5 h-5 text-[#1A1A1A]" />
          </div>
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">Reviews</h3>
          <p className="text-[#6A6A6A] text-[11px] leading-relaxed">
            Customers can leave reviews after their bookings. Approve which reviews appear on your profile for full control.
          </p>
        </div>
      )
    },
    {
      id: 'shops',
      content: (
        <div className="bg-white h-full p-5 flex flex-col rounded-2xl border border-[#E5E5E5]">
          <div className="w-10 h-10 rounded-xl bg-[#F5F5F5] flex items-center justify-center mb-4">
            <Store className="w-5 h-5 text-[#1A1A1A]" />
          </div>
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">{businessFeatures[1].title}</h3>
          <p className="text-[#6A6A6A] text-[11px] leading-relaxed">
            {businessFeatures[1].description}
          </p>
        </div>
      )
    },
    {
      id: 'shoutouts',
      content: (
        <div className="bg-white h-full p-5 flex flex-col rounded-2xl border border-[#E5E5E5]">
          <div className="w-10 h-10 rounded-xl bg-[#F5F5F5] flex items-center justify-center mb-4">
            <Megaphone className="w-5 h-5 text-[#1A1A1A]" />
          </div>
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">{businessFeatures[2].title}</h3>
          <p className="text-[#6A6A6A] text-[11px] leading-relaxed">
            {businessFeatures[2].description}
          </p>
        </div>
      )
    }
  ];

  // Customer cards without images for carousel
  const customerCarouselCards = [
    {
      id: 'rescheduling',
      content: (
        <div className="bg-[#FAFAFA] h-full p-5 flex flex-col rounded-2xl border border-[#E5E5E5]">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center mb-4">
            <RefreshCw className="w-5 h-5 text-[#1A1A1A]" />
          </div>
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">{customerFeatures[2].title}</h3>
          <p className="text-[#6A6A6A] text-[11px] leading-relaxed">
            {customerFeatures[2].description}
          </p>
        </div>
      )
    },
    {
      id: 'email',
      content: (
        <div className="bg-[#FAFAFA] h-full p-5 flex flex-col rounded-2xl border border-[#E5E5E5]">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center mb-4">
            <Mail className="w-5 h-5 text-[#1A1A1A]" />
          </div>
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">{customerFeatures[3].title}</h3>
          <p className="text-[#6A6A6A] text-[11px] leading-relaxed">
            {customerFeatures[3].description}
          </p>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      <MarketingNavigation />
      
      {/* Hero Section */}
      <div className="pt-[calc(6rem+env(safe-area-inset-top))] md:pt-32 pb-12 md:pb-16 px-5 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-[10px] md:text-xs font-semibold tracking-[0.2em] text-[#6A6A6A] uppercase mb-3 md:mb-4">
            Key Features
          </p>
          <h1 className="text-2xl md:text-5xl lg:text-6xl font-semibold text-[#1A1A1A] mb-3 md:mb-6">
            Everything You Need to Succeed
          </h1>
          <p className="text-[#6A6A6A] text-xs md:text-base lg:text-lg max-w-2xl mx-auto font-light">
            Powerful tools for businesses and a seamless experience for customers. Built for modern service professionals.
          </p>
        </div>
      </div>

      {/* For Businesses Section */}
      <section className="py-10 md:py-16 px-5 md:px-6 lg:px-8 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 md:mb-12">
            <p className="text-[10px] md:text-xs font-semibold tracking-[0.2em] text-[#6A6A6A] uppercase mb-2 md:mb-3">
              For Businesses
            </p>
            <h2 className="text-xl md:text-3xl lg:text-4xl font-semibold text-[#1A1A1A]">
              Tools That Work as Hard as You Do
            </h2>
          </div>

          {/* Mobile Carousel for cards without images */}
          <div className="md:hidden mb-6">
            <AppleCarousel cards={businessCarouselCards} autoPlayInterval={4000} />
          </div>

          {/* Desktop Row of three cards */}
          <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Reviews card */}
            <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8">
              <div className="w-12 h-12 rounded-xl bg-[#F5F5F5] flex items-center justify-center mb-6">
                <Star className="w-6 h-6 text-[#1A1A1A]" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-[#1A1A1A] mb-3">
                Reviews
              </h3>
              <p className="text-[#6A6A6A] text-xs md:text-sm leading-relaxed">
                Customers can leave reviews after their bookings. Approve which reviews appear on your profile for full control over your business reputation.
              </p>
            </div>

            {/* Small card - Shops */}
            <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8">
              <div className="w-12 h-12 rounded-xl bg-[#F5F5F5] flex items-center justify-center mb-6">
                <Store className="w-6 h-6 text-[#1A1A1A]" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-[#1A1A1A] mb-3">
                {businessFeatures[1].title}
              </h3>
              <p className="text-[#6A6A6A] text-xs md:text-sm leading-relaxed">
                {businessFeatures[1].description}
              </p>
            </div>

            {/* Small card - Shoutouts */}
            <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8">
              <div className="w-12 h-12 rounded-xl bg-[#F5F5F5] flex items-center justify-center mb-6">
                <Megaphone className="w-6 h-6 text-[#1A1A1A]" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-[#1A1A1A] mb-3">
                {businessFeatures[2].title}
              </h3>
              <p className="text-[#6A6A6A] text-xs md:text-sm leading-relaxed">
                {businessFeatures[2].description}
              </p>
            </div>
          </div>

          {/* Smart Calendar - Full width row (image left, text right) */}
          <div className="mt-6 bg-white rounded-2xl border border-[#E5E5E5] p-5 md:p-8 pb-0 md:pl-0 overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
              <div className="flex-1 flex items-end justify-start -mb-0 order-2 md:order-1">
                <img 
                  src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/calendar3.png" 
                  alt="Smart Calendar interface"
                  className="w-full max-w-2xl object-cover object-top rounded-t-lg md:rounded-tr-lg md:rounded-tl-none"
                />
              </div>
              <div className="md:max-w-sm md:pl-0 md:pr-8 order-1 md:order-2">
                <div className="w-10 md:w-12 h-10 md:h-12 rounded-xl bg-[#F5F5F5] flex items-center justify-center mb-4 md:mb-6">
                  <Calendar className="w-5 md:w-6 h-5 md:h-6 text-[#1A1A1A]" />
                </div>
                <h3 className="text-base md:text-xl font-semibold text-[#1A1A1A] mb-2 md:mb-3">
                  {businessFeatures[0].title}
                </h3>
                <p className="text-[#6A6A6A] text-xs md:text-sm leading-relaxed">
                  {businessFeatures[0].description}
                </p>
              </div>
            </div>
          </div>

          {/* Time Off & Breaks - Full width row */}
          <div className="mt-6 bg-white rounded-2xl border border-[#E5E5E5] p-5 md:p-8 pb-0 md:pr-0 overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
              <div className="md:max-w-sm md:pr-0">
                <div className="w-10 md:w-12 h-10 md:h-12 rounded-xl bg-[#F5F5F5] flex items-center justify-center mb-4 md:mb-6">
                  <Clock className="w-5 md:w-6 h-5 md:h-6 text-[#1A1A1A]" />
                </div>
                <h3 className="text-base md:text-xl font-semibold text-[#1A1A1A] mb-2 md:mb-3">
                  {businessFeatures[3].title}
                </h3>
                <p className="text-[#6A6A6A] text-xs md:text-sm leading-relaxed">
                  {businessFeatures[3].description}
                </p>
              </div>
              <div className="flex-1 flex items-end justify-end -mb-0">
                <img 
                  src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/breaks.png" 
                  alt="Time Off & Breaks interface"
                  className="w-full max-w-2xl object-cover object-top rounded-t-lg md:rounded-tl-lg md:rounded-tr-none"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* For Customers Section */}
      <section className="py-10 md:py-16 px-5 md:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 md:mb-12 md:text-right">
            <p className="text-[10px] md:text-xs font-semibold tracking-[0.2em] text-[#6A6A6A] uppercase mb-2 md:mb-3">
              For Customers
            </p>
            <h2 className="text-xl md:text-3xl lg:text-4xl font-semibold text-[#1A1A1A]">
              A Booking Experience They'll Love
            </h2>
          </div>

          {/* Mobile: Carousel first, then image cards */}
          <div className="md:hidden">
            {/* Carousel for cards without images */}
            <div className="mb-6">
              <AppleCarousel cards={customerCarouselCards} autoPlayInterval={4000} />
            </div>

            {/* Cards with images stacked */}
            <div className="space-y-4">
              {/* No Login Required */}
              <div className="bg-[#FAFAFA] rounded-2xl border border-[#E5E5E5] p-5 pb-0 overflow-hidden">
                <div className="mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center mb-4">
                    <UserX className="w-5 h-5 text-[#1A1A1A]" />
                  </div>
                  <h3 className="text-base font-semibold text-[#1A1A1A] mb-2">
                    {customerFeatures[0].title}
                  </h3>
                  <p className="text-[#6A6A6A] text-xs leading-relaxed">
                    {customerFeatures[0].description}
                  </p>
                </div>
                <div className="flex justify-center">
                  <img 
                    src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/booking.png" 
                    alt="No Login Required booking interface"
                    className="w-full max-w-[240px] object-cover object-top rounded-t-lg"
                  />
                </div>
              </div>

              {/* Stripe Payments */}
              <div className="bg-[#FAFAFA] rounded-2xl border border-[#E5E5E5] p-5 pb-0 overflow-hidden">
                <div className="mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center mb-4">
                    <CreditCard className="w-5 h-5 text-[#1A1A1A]" />
                  </div>
                  <h3 className="text-base font-semibold text-[#1A1A1A] mb-2">
                    {customerFeatures[1].title}
                  </h3>
                  <p className="text-[#6A6A6A] text-xs leading-relaxed">
                    {customerFeatures[1].description}
                  </p>
                </div>
                <div className="flex justify-center">
                  <img 
                    src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/payment.png" 
                    alt="Stripe Payments interface"
                    className="w-full max-w-[240px] object-cover object-top rounded-t-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Desktop: Bento Grid */}
          <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Large horizontal card - No Login */}
            <div className="lg:col-span-2 bg-[#FAFAFA] rounded-2xl border border-[#E5E5E5] p-8 pb-0 overflow-hidden flex flex-col">
              <div className="flex flex-col md:flex-row gap-6 flex-grow">
                <div className="flex-1 flex flex-col order-1 md:order-2">
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center mb-6">
                    <UserX className="w-6 h-6 text-[#1A1A1A]" />
                  </div>
                  <h3 className="text-lg md:text-xl font-semibold text-[#1A1A1A] mb-3">
                    {customerFeatures[0].title}
                  </h3>
                  <p className="text-[#6A6A6A] text-xs md:text-sm leading-relaxed">
                    {customerFeatures[0].description}
                  </p>
                </div>
                <div className="flex-1 flex items-end justify-center order-2 md:order-1">
                  <img 
                    src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/booking.png" 
                    alt="No Login Required booking interface"
                    className="w-full max-w-[280px] object-cover object-top rounded-t-lg"
                  />
                </div>
              </div>
            </div>

            {/* Tall card - Stripe Payments */}
            <div className="lg:row-span-2 bg-[#FAFAFA] rounded-2xl border border-[#E5E5E5] p-8 pb-0 flex flex-col overflow-hidden">
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center mb-6">
                <CreditCard className="w-6 h-6 text-[#1A1A1A]" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-[#1A1A1A] mb-3">
                {customerFeatures[1].title}
              </h3>
              <p className="text-[#6A6A6A] text-xs md:text-sm leading-relaxed">
                {customerFeatures[1].description}
              </p>
              <div className="mt-6 flex-grow flex items-end">
                <img 
                  src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/payment.png" 
                  alt="Stripe Payments interface"
                  className="w-full object-cover object-top rounded-t-lg"
                />
              </div>
            </div>

            {/* Small card - Rescheduling */}
            <div className="bg-[#FAFAFA] rounded-2xl border border-[#E5E5E5] p-8">
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center mb-6">
                <RefreshCw className="w-6 h-6 text-[#1A1A1A]" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-[#1A1A1A] mb-3">
                {customerFeatures[2].title}
              </h3>
              <p className="text-[#6A6A6A] text-xs md:text-sm leading-relaxed">
                {customerFeatures[2].description}
              </p>
            </div>

            {/* Small card - Email */}
            <div className="bg-[#FAFAFA] rounded-2xl border border-[#E5E5E5] p-8">
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center mb-6">
                <Mail className="w-6 h-6 text-[#1A1A1A]" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-[#1A1A1A] mb-3">
                {customerFeatures[3].title}
              </h3>
              <p className="text-[#6A6A6A] text-xs md:text-sm leading-relaxed">
                {customerFeatures[3].description}
              </p>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
      <NewsletterSection source="features_page" />
      <Footer />
    </div>
  );
}

export default Features;