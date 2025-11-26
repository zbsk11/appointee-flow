import { useState } from "react";
import { CheckCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface NewsletterSectionProps {
  source?: string;
}

export function NewsletterSection({ source = "website" }: NewsletterSectionProps) {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");

    if (!email.trim()) {
      setEmailError("Please enter your email address");
      return;
    }

    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from("mailing_list")
        .insert({ email: email.trim(), source });

      if (error) {
        if (error.code === "23505") {
          setEmailError("This email is already subscribed");
        } else {
          setEmailError("Something went wrong. Please try again.");
        }
        return;
      }

      setIsSuccess(true);
      setEmail("");
    } catch (err) {
      setEmailError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-16 px-6 md:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left: Branding */}
          <div>
            <h3 className="text-2xl font-semibold text-[#1A1A1A] mb-4">Reservet</h3>
            <p className="text-sm text-[#6A6A6A] leading-relaxed max-w-md">
              Reservet is a new-age booking system designed to give businesses full control and customers a seamless experience.
            </p>
          </div>

          {/* Right: Subscribe Form */}
          <div>
            <h4 className="text-lg font-medium text-[#1A1A1A] mb-4">Subscribe</h4>
            
            {isSuccess ? (
              <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg animate-fade-in">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-green-800">Successfully subscribed!</p>
                  <p className="text-sm text-green-600">Thank you for joining our mailing list.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribe}>
                <div className="flex gap-3 mb-2">
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError("");
                    }}
                    placeholder="Enter Your Email" 
                    className={cn(
                      "flex-1 px-5 py-3 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 placeholder:text-gray-400 transition-all duration-200",
                      emailError 
                        ? "border-red-500 focus:ring-red-200" 
                        : "border-gray-200 focus:ring-gray-300"
                    )}
                    disabled={isSubmitting}
                  />
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-gradient-to-br from-[#1A1A1A] to-[#2D2D2D] hover:from-[#2A2A2A] hover:to-[#3D3D3D] text-white px-8 py-3 rounded-lg font-medium text-sm shadow-md hover:shadow-lg transition-all duration-300 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Subscribing...
                      </>
                    ) : (
                      "Get Started"
                    )}
                  </button>
                </div>
                {emailError && (
                  <p className="text-sm text-red-500 mb-2 animate-fade-in">{emailError}</p>
                )}
                <p className="text-xs text-[#6A6A6A]">
                  By subscribing you agree to with our{" "}
                  <a href="#" className="text-blue-500 hover:underline">Privacy Policy</a>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}