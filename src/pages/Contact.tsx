import { useState } from "react";
import { User, Mail, Phone, Building2, MessageSquare, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string()
    .trim()
    .min(1, "Please enter your full name")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters")
    .regex(/^[a-zA-Z\s'-]+$/, "Name can only contain letters, spaces, hyphens and apostrophes"),
  email: z.string()
    .trim()
    .min(1, "Please enter your email address")
    .email("Please enter a valid email address")
    .max(255, "Email must be less than 255 characters"),
  phone: z.string()
    .trim()
    .optional()
    .refine((val) => !val || val.length >= 10, "Phone number must be at least 10 digits")
    .refine((val) => !val || val.length <= 20, "Phone number must be less than 20 characters"),
  businessName: z.string()
    .trim()
    .min(1, "Please enter your business name")
    .min(2, "Business name must be at least 2 characters")
    .max(100, "Business name must be less than 100 characters"),
  userType: z.string()
    .min(1, "Please select who you are"),
  message: z.string()
    .trim()
    .min(1, "Please enter your message")
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must be less than 1000 characters"),
});

export function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    businessName: "",
    userType: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, userType: value }));
    if (errors.userType) {
      setErrors(prev => ({ ...prev, userType: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      const validatedData = contactSchema.parse(formData);
      setIsSubmitting(true);

      const { error } = await supabase
        .from("landing_page_enquiries")
        .insert({
          name: validatedData.name,
          email: validatedData.email,
          phone: validatedData.phone || null,
          business_name: validatedData.businessName,
          user_type: validatedData.userType,
          message: validatedData.message,
        });

      if (error) {
        console.error("Database error:", error);
        throw new Error("Failed to submit enquiry");
      }

      setIsSuccess(true);
      toast.success("Message sent successfully!");
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            newErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(newErrors);
      } else {
        toast.error("Failed to send message. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <MarketingNavigation />
      
      {/* Main Content */}
      <div className="pt-24 md:pt-32 pb-12 md:pb-20 px-5 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8 md:mb-12">
            <h1 className="text-2xl md:text-5xl lg:text-6xl font-semibold text-[#1A1A1A] mb-3 md:mb-6">
              Get in Touch
            </h1>
            <p className="text-[#6A6A6A] text-xs md:text-base lg:text-lg max-w-xl mx-auto font-light">
              Have questions about Reservet? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
            </p>
          </div>

          {isSuccess ? (
            <div className="bg-white border border-[#E5E5E5] rounded-2xl p-8 md:p-12 text-center animate-fade-in">
              <div className="w-12 md:w-16 h-12 md:h-16 rounded-full bg-[#E8F5E9] flex items-center justify-center mx-auto mb-4 md:mb-6">
                <CheckCircle className="w-6 md:w-8 h-6 md:h-8 text-[#4CAF50]" />
              </div>
              <h2 className="text-xl md:text-2xl font-semibold text-[#1A1A1A] mb-2 md:mb-3">Message Sent!</h2>
              <p className="text-[#6A6A6A] text-sm md:text-base mb-4 md:mb-6">
                Thank you for reaching out. We'll get back to you within 24 hours.
              </p>
              <Button 
                onClick={() => {
                  setIsSuccess(false);
                  setFormData({
                    name: "",
                    email: "",
                    phone: "",
                    businessName: "",
                    userType: "",
                    message: "",
                  });
                }}
                variant="outline"
                className="rounded-full px-6 md:px-8 text-xs md:text-sm"
              >
                Send Another Message
              </Button>
            </div>
          ) : (
            <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 md:p-8 lg:p-12">
              <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
                {/* User Type */}
                <div className="space-y-1.5 md:space-y-2">
                  <Label htmlFor="userType" className="text-xs md:text-sm font-medium text-[#1A1A1A]">
                    I am a... *
                  </Label>
                  <Select value={formData.userType} onValueChange={handleSelectChange}>
                    <SelectTrigger 
                      className={cn(
                        "h-10 md:h-12 rounded-lg text-xs md:text-sm",
                        errors.userType ? "border-red-500 focus:ring-red-200" : "border-[#E5E5E5]"
                      )}
                    >
                      <SelectValue placeholder="Select who you are" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-[#E5E5E5] shadow-lg z-50">
                      <SelectItem value="barber">Barber</SelectItem>
                      <SelectItem value="hair_stylist">Hair Stylist</SelectItem>
                      <SelectItem value="nail_tech">Nail Technician</SelectItem>
                      <SelectItem value="lash_tech">Lash Technician</SelectItem>
                      <SelectItem value="makeup_artist">Makeup Artist</SelectItem>
                      <SelectItem value="esthetician">Esthetician / Skincare</SelectItem>
                      <SelectItem value="massage_therapist">Massage Therapist</SelectItem>
                      <SelectItem value="tattoo_artist">Tattoo Artist</SelectItem>
                      <SelectItem value="salon_owner">Salon / Spa Owner</SelectItem>
                      <SelectItem value="business_owner">Business Owner</SelectItem>
                      <SelectItem value="chain_enterprise">Chain / Enterprise</SelectItem>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.userType && (
                    <p className="text-xs md:text-sm text-red-500 animate-fade-in">{errors.userType}</p>
                  )}
                </div>

                {/* Name & Business Name Row - Side by side on all screens */}
                <div className="grid grid-cols-2 gap-3 md:gap-6">
                  <div className="space-y-1.5 md:space-y-2">
                    <Label htmlFor="name" className="text-xs md:text-sm font-medium text-[#1A1A1A]">
                      Full Name *
                    </Label>
                    <div className="relative">
                      <User className="absolute left-2.5 md:left-3 top-1/2 -translate-y-1/2 h-4 md:h-5 w-4 md:w-5 text-gray-400" />
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="John Smith"
                        value={formData.name}
                        onChange={handleChange}
                        className={cn(
                          "pl-8 md:pl-10 h-10 md:h-12 rounded-lg text-xs md:text-sm",
                          errors.name ? "border-red-500 focus:ring-red-200" : "border-[#E5E5E5]"
                        )}
                      />
                    </div>
                    {errors.name && (
                      <p className="text-xs text-red-500 animate-fade-in">{errors.name}</p>
                    )}
                  </div>

                  <div className="space-y-1.5 md:space-y-2">
                    <Label htmlFor="businessName" className="text-xs md:text-sm font-medium text-[#1A1A1A]">
                      Business Name *
                    </Label>
                    <div className="relative">
                      <Building2 className="absolute left-2.5 md:left-3 top-1/2 -translate-y-1/2 h-4 md:h-5 w-4 md:w-5 text-gray-400" />
                      <Input
                        id="businessName"
                        name="businessName"
                        type="text"
                        placeholder="Your Business"
                        value={formData.businessName}
                        onChange={handleChange}
                        className={cn(
                          "pl-8 md:pl-10 h-10 md:h-12 rounded-lg text-xs md:text-sm",
                          errors.businessName ? "border-red-500 focus:ring-red-200" : "border-[#E5E5E5]"
                        )}
                      />
                    </div>
                    {errors.businessName && (
                      <p className="text-xs text-red-500 animate-fade-in">{errors.businessName}</p>
                    )}
                  </div>
                </div>

                {/* Email & Phone Row - Side by side on all screens */}
                <div className="grid grid-cols-2 gap-3 md:gap-6">
                  <div className="space-y-1.5 md:space-y-2">
                    <Label htmlFor="email" className="text-xs md:text-sm font-medium text-[#1A1A1A]">
                      Email *
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-2.5 md:left-3 top-1/2 -translate-y-1/2 h-4 md:h-5 w-4 md:w-5 text-gray-400" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        className={cn(
                          "pl-8 md:pl-10 h-10 md:h-12 rounded-lg text-xs md:text-sm",
                          errors.email ? "border-red-500 focus:ring-red-200" : "border-[#E5E5E5]"
                        )}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-xs text-red-500 animate-fade-in">{errors.email}</p>
                    )}
                  </div>

                  <div className="space-y-1.5 md:space-y-2">
                    <Label htmlFor="phone" className="text-xs md:text-sm font-medium text-[#1A1A1A]">
                      Phone <span className="text-[#9A9A9A] hidden md:inline">(optional)</span>
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-2.5 md:left-3 top-1/2 -translate-y-1/2 h-4 md:h-5 w-4 md:w-5 text-gray-400" />
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="+44 7700 900000"
                        value={formData.phone}
                        onChange={handleChange}
                        className="pl-8 md:pl-10 h-10 md:h-12 rounded-lg border-[#E5E5E5] text-xs md:text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-1.5 md:space-y-2">
                  <Label htmlFor="message" className="text-xs md:text-sm font-medium text-[#1A1A1A]">
                    Your Message *
                  </Label>
                  <div className="relative">
                    <MessageSquare className="absolute left-2.5 md:left-3 top-2.5 md:top-3 h-4 md:h-5 w-4 md:w-5 text-gray-400" />
                    <Textarea
                      id="message"
                      name="message"
                      placeholder="Tell us about your business needs..."
                      value={formData.message}
                      onChange={handleChange}
                      rows={4}
                      className={cn(
                        "pl-8 md:pl-10 pt-2.5 md:pt-3 rounded-lg resize-none text-xs md:text-sm",
                        errors.message ? "border-red-500 focus:ring-red-200" : "border-[#E5E5E5]"
                      )}
                    />
                  </div>
                  {errors.message && (
                    <p className="text-xs text-red-500 animate-fade-in">{errors.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full py-4 md:py-6 bg-[#1A1A1A] text-white hover:bg-[#2A2A2A] font-medium disabled:opacity-50 text-xs md:text-sm"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3 md:w-4 h-3 md:h-4 animate-spin mr-2" />
                      Sending...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </Button>

                <p className="text-[10px] md:text-xs text-center text-[#6A6A6A]">
                  We typically respond within 24 hours
                </p>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* FAQ Section */}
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
      <NewsletterSection source="contact_page" />
      <Footer />
    </div>
  );
}

export default Contact;