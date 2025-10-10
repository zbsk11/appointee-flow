import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-t from-hero-gradient-end to-background border-t border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 space-y-3 md:space-y-4">
            <h3 className="text-xl md:text-2xl font-bold text-brand-primary">Reservet</h3>
            <p className="text-xs md:text-sm text-muted-foreground font-light leading-relaxed">
              Your next appointment made easy. Book with top-rated professionals near you.
            </p>
            <div className="flex space-x-2 md:space-x-3">
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0 hover:bg-brand-primary/10">
                <Facebook className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0 hover:bg-brand-primary/10">
                <Twitter className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0 hover:bg-brand-primary/10">
                <Instagram className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0 hover:bg-brand-primary/10">
                <Linkedin className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Services */}
          <div className="space-y-3 md:space-y-4">
            <h4 className="text-sm md:text-base font-semibold text-brand-primary">Services</h4>
            <ul className="space-y-2 md:space-y-3 text-xs md:text-sm">
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Beauty Salons</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Barber Shops</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Nail Studios</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Wellness Centers</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Massage Therapy</a></li>
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-3 md:space-y-4">
            <h4 className="text-sm md:text-base font-semibold text-brand-primary">Company</h4>
            <ul className="space-y-2 md:space-y-3 text-xs md:text-sm">
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">About Us</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Careers</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Press</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Blog</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Help Center</a></li>
            </ul>
          </div>

          {/* For Business */}
          <div className="space-y-3 md:space-y-4">
            <h4 className="text-sm md:text-base font-semibold text-brand-primary">For Business</h4>
            <ul className="space-y-2 md:space-y-3 text-xs md:text-sm">
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">List Your Business</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Pricing</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Business App</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Marketing Tools</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-brand-primary transition-colors font-light">Support</a></li>
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border/50 flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0">
          <div className="flex flex-col md:flex-row items-center md:space-x-6 space-y-2 md:space-y-0 text-xs md:text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <Mail className="h-3 h-3 md:h-4 md:w-4" />
              <span>hello@reservet.com</span>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="h-3 w-3 md:h-4 md:w-4" />
              <span>+44 020 7123 4567</span>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center md:space-x-6 space-y-2 md:space-y-0 text-xs md:text-sm text-muted-foreground text-center">
            <a href="#" className="hover:text-brand-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-brand-primary transition-colors">Terms</a>
            <span className="text-[10px] md:text-xs">© {currentYear} Reservet</span>
          </div>
        </div>
      </div>
    </footer>
  );
}