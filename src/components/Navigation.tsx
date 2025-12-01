import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, LogIn, HelpCircle, Globe, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { MobileMenuSheet } from "@/components/MobileMenuSheet";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
            <Link to="/" className="flex items-center gap-2">
              <img 
                src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/rsvtLogo.svg" 
                alt="Reservet Logo" 
                className="h-8 md:h-10 w-auto"
              />
              <h1 className="text-xl md:text-2xl font-semibold text-[#1A1A1A]">
                Reservet
              </h1>
            </Link>
          </div>
          
          {/* Right side navigation */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Menu - Mobile shows sheet, Desktop shows dropdown */}
            {isMobile ? (
              <Button 
                variant="ghost" 
                onClick={() => setIsMenuOpen(true)}
                className="rounded-full hover:bg-white/10"
              >
                <Menu className="h-5 w-5" />
              </Button>
            ) : (
              <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 rounded-full px-4 py-2 font-medium text-sm"
                  >
                    Menu
                    <Menu className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-white border border-gray-200 rounded-xl z-50 p-2">
                  <div className="px-2 py-2">
                    <h3 className="text-lg font-bold text-gray-900">For customers</h3>
                  </div>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/help" className="w-full flex items-center gap-2">
                      Help and support
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    English
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/faqs" className="w-full">
                      FAQs
                    </Link>
                  </DropdownMenuItem>
                  
                  <div className="my-2 border-t border-gray-200"></div>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/" className="w-full flex items-center justify-between">
                      <span>For businesses</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Log In Button */}
            <Link to="/business-signin" className="hidden md:block">
              <Button 
                className="bg-gray-900 text-white hover:bg-gray-800 border-0 rounded-full font-medium text-sm px-3 py-1.5 md:px-4 md:py-2"
              >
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