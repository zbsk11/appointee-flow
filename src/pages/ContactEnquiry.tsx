import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MarketingNavigation } from "@/components/MarketingNavigation";
import { Footer } from "@/components/Footer";
import { Phone, Mail, User, Building2, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().min(10, "Phone number must be at least 10 characters").max(20, "Phone number must be less than 20 characters"),
  businessName: z.string().trim().min(2, "Business name must be at least 2 characters").max(100, "Business name must be less than 100 characters"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1000, "Message must be less than 1000 characters"),
});

export default function ContactEnquiry() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    businessName: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);

      // Validate form data
      const validatedData = enquirySchema.parse(formData);

      // Call edge function to send email
      const { error } = await supabase.functions.invoke('send-enquiry-email', {
        body: validatedData,
      });

      if (error) throw error;

      toast.success("Enquiry sent successfully! We'll contact you soon.");
      
      // Reset form
      setFormData({
        name: "",
        email: "",
        phone: "",
        businessName: "",
        message: "",
      });
    } catch (error: any) {
      console.error("Error submitting enquiry:", error);
      
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("Failed to send enquiry. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <MarketingNavigation />
      
      <main className="pt-[calc(6rem+env(safe-area-inset-top))] md:pt-32 pb-12 md:pb-20">
        <div className="max-w-3xl mx-auto px-5 md:px-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground mb-6 md:mb-8">
            <Link to="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground">Business Enquiry</span>
          </div>

          <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-4">Get in Touch</h1>
          <p className="text-xs md:text-base lg:text-lg text-muted-foreground mb-6 md:mb-12">
            Fill out the form below and we'll get back to you shortly to discuss your booking needs
          </p>

          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
            {/* Name */}
            <div>
              <Label htmlFor="name" className="text-xs md:text-base font-semibold mb-2 block">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <User className="absolute left-2.5 md:left-3 top-1/2 -translate-y-1/2 h-4 md:h-5 w-4 md:w-5 text-muted-foreground" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="pl-8 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <Label htmlFor="email" className="text-xs md:text-base font-semibold mb-2 block">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Mail className="absolute left-2.5 md:left-3 top-1/2 -translate-y-1/2 h-4 md:h-5 w-4 md:w-5 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="pl-8 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <Label htmlFor="phone" className="text-xs md:text-base font-semibold mb-2 block">
                Phone Number <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Phone className="absolute left-2.5 md:left-3 top-1/2 -translate-y-1/2 h-4 md:h-5 w-4 md:w-5 text-muted-foreground" />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+44 7700 900000"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="pl-8 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                />
              </div>
            </div>

            {/* Business Name */}
            <div>
              <Label htmlFor="businessName" className="text-xs md:text-base font-semibold mb-2 block">
                Business Name <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Building2 className="absolute left-2.5 md:left-3 top-1/2 -translate-y-1/2 h-4 md:h-5 w-4 md:w-5 text-muted-foreground" />
                <Input
                  id="businessName"
                  name="businessName"
                  type="text"
                  value={formData.businessName}
                  onChange={handleChange}
                  required
                  className="pl-8 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                />
              </div>
            </div>

            {/* Message */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="message" className="text-xs md:text-base font-semibold">
                  Tell us about your needs <span className="text-destructive">*</span>
                </Label>
                <span className="text-xs md:text-sm text-muted-foreground">
                  {formData.message.length}/1000
                </span>
              </div>
              <Textarea
                id="message"
                name="message"
                placeholder="Tell us about your business and what you're looking for..."
                value={formData.message}
                onChange={handleChange}
                required
                className="min-h-24 md:min-h-32 resize-y text-sm md:text-base"
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 md:h-12 text-sm md:text-base"
              size="lg"
            >
              {loading ? "Sending..." : "Send Enquiry"}
            </Button>

            <p className="text-[10px] md:text-sm text-center text-muted-foreground">
              We'll get back to you within 24 hours
            </p>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}