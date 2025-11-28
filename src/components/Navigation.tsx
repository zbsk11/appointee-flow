import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import { MobileMenuSheet } from "@/components/MobileMenuSheet";
import { useIsMobile } from "@/hooks/use-mobile";

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center">
            <Link to="/">
              <h1 className="text-2xl font-bold text-gray-900 cursor-pointer">
                Reservet
              </h1>
            </Link>
          </div>
          
          {/* Right side navigation */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Menu Button */}
            <Button 
              variant="ghost" 
              onClick={() => setIsMenuOpen(true)}
              className="rounded-full hover:bg-white/10"
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Log In Button */}
            <Link to="/business-signin" className="hidden md:block">
              <Button className="bg-gray-900 text-white hover:bg-gray-800 border-0 rounded-full font-medium text-sm px-3 py-1.5 md:px-4 md:py-2">
                <LogIn className="h-3 w-3 md:h-4 md:w-4 md:mr-2" />
                <span className="hidden md:inline">Log In</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Menu Sheet */}
      {isMobile && (
        <MobileMenuSheet
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          variant="customer"
        />
      )}
    </nav>
  );
}