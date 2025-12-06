import { Instagram, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

// TikTok icon component
const TikTok = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

// X (Twitter) icon component
const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

export function Footer() {
  const currentYear = new Date().getFullYear();

  const socialLinks = {
    instagram: "https://instagram.com/reservetuk",
    tiktok: "https://tiktok.com/@reservetuk",
    x: "https://x.com/reservetuk"
  };

  return (
    <footer className="bg-background border-t border-border/50">
      <div className="max-w-7xl mx-auto px-5 md:px-6 lg:px-8 py-10 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 space-y-4">
            <div className="flex items-center gap-1 md:gap-2">
              <img 
                src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/logo.svg" 
                alt="Reservet Logo" 
                className="h-8 md:h-10 w-auto"
              />
              <h3 className="text-xl md:text-2xl font-semibold text-brand-primary">Reservet</h3>
            </div>
            <p className="text-[11px] md:text-sm text-muted-foreground font-light leading-relaxed max-w-xs">
              Your next appointment made easy. Book with top-rated professionals near you.
            </p>
            <div className="flex space-x-2">
              <a 
                href={socialLinks.instagram} 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-8 w-8 md:h-9 md:w-9 rounded-full bg-muted/50 hover:bg-brand-primary/10 flex items-center justify-center transition-colors"
              >
                <Instagram className="h-3.5 w-3.5 md:h-4 md:w-4" />
              </a>
              <a 
                href={socialLinks.tiktok} 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-8 w-8 md:h-9 md:w-9 rounded-full bg-muted/50 hover:bg-brand-primary/10 flex items-center justify-center transition-colors"
              >
                <TikTok className="h-3.5 w-3.5 md:h-4 md:w-4" />
              </a>
              <a 
                href={socialLinks.x} 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-8 w-8 md:h-9 md:w-9 rounded-full bg-muted/50 hover:bg-brand-primary/10 flex items-center justify-center transition-colors"
              >
                <XIcon className="h-3.5 w-3.5 md:h-4 md:w-4" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div className="space-y-3 md:space-y-4">
            <h4 className="text-xs md:text-sm font-semibold text-brand-primary uppercase tracking-wider">Product</h4>
            <ul className="space-y-2 md:space-y-3 text-[11px] md:text-sm">
              <li><Link to="/features" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Features</Link></li>
              <li><Link to="/pricing" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Pricing</Link></li>
              <li><Link to="/browse" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Browse</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-3 md:space-y-4">
            <h4 className="text-xs md:text-sm font-semibold text-brand-primary uppercase tracking-wider">Company</h4>
            <ul className="space-y-2 md:space-y-3 text-[11px] md:text-sm">
              <li><Link to="/about" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">About</Link></li>
              <li><Link to="/contact" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Contact</Link></li>
              <li><Link to="/contact-enquiry" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Enquiries</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-3 md:space-y-4">
            <h4 className="text-xs md:text-sm font-semibold text-brand-primary uppercase tracking-wider">Support</h4>
            <ul className="space-y-2 md:space-y-3 text-[11px] md:text-sm">
              <li><Link to="/help" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Help Centre</Link></li>
              <li><Link to="/faqs" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">FAQs</Link></li>
              <li><Link to="/contact-support" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Contact Support</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-10 md:mt-12 pt-6 md:pt-8 border-t border-border/50">
          {/* Mobile: Stacked layout */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
            {/* Contact */}
            <div className="flex items-center gap-2 text-[11px] md:text-sm text-muted-foreground">
              <Mail className="h-3 w-3 md:h-4 md:w-4" />
              <a href="mailto:zubairh@reservet.co.uk" className="hover:text-brand-primary transition-colors">
                zubairh@reservet.co.uk
              </a>
            </div>
            
            {/* Legal Links & Copyright */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] md:text-xs text-muted-foreground">
              <a href="#" className="hover:text-brand-primary transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-brand-primary transition-colors">Terms of Service</a>
              <span>© {currentYear} Reservet. All rights reserved.</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}