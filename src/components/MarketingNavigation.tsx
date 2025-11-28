import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { UserPlus, Menu, HelpCircle, ArrowRight, Globe } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { MobileMenuSheet } from "@/components/MobileMenuSheet";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function MarketingNavigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const isMobile = useIsMobile();
  const isLandingPage = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-500 backdrop-blur-xl bg-[rgba(22,22,23,0.8)] md:bg-transparent md:backdrop-blur-none ${
      isScrolled 
        ? 'md:bg-white/80 md:backdrop-blur-xl shadow-[0_2px_30px_rgba(0,0,0,0.08)]' 
        : ''
    }`}>
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 md:h-20">
          {/* Logo and Left Links */}
          <div className="flex items-center gap-16">
            <Link to="/">
              <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-b from-[#F5F5F5] via-[#E0E0E0] to-[#D0D0D0] md:from-[#1A1A1A] md:via-[#1A1A1A] md:to-[#1A1A1A] bg-clip-text text-transparent md:text-[#1A1A1A]">
                Reservet
              </h1>
            </Link>
            
            {/* Left Nav Links */}
            <div className="hidden lg:flex items-center space-x-6">
              <Link to="/features">
                <button className="font-medium text-[#1A1A1A] hover:text-[#6D6D6D] transition-colors duration-300">
                  Features
                </button>
              </Link>
              <Link to="/pricing">
                <button className="font-medium text-[#1A1A1A] hover:text-[#6D6D6D] transition-colors duration-300">
                  Pricing
                </button>
              </Link>
              <Link to="/about">
                <button className="font-medium text-[#1A1A1A] hover:text-[#6D6D6D] transition-colors duration-300">
                  About
                </button>
              </Link>
              <Link to="/contact">
                <button className="font-medium text-[#1A1A1A] hover:text-[#6D6D6D] transition-colors duration-300">
                  Contact
                </button>
              </Link>
            </div>
          </div>

          {/* Right Side - CTA and Menu */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Menu - Mobile shows sheet, Desktop shows dropdown */}
            {isMobile ? (
              <Button 
                variant="ghost" 
                onClick={() => setIsMenuOpen(true)}
                className="bg-gradient-to-b from-[#F5F5F5] via-[#E8E8E8] to-[#DEDEDE] border border-[#AAA]/30 text-[#1A1A1A] hover:opacity-90 rounded-full px-2.5 py-1 font-medium text-[10px]"
              >
                <span className="hidden sm:inline">Menu</span>
                <Menu className="h-3 w-3 sm:ml-2" />
              </Button>
            ) : (
              <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="bg-white border border-gray-200 text-[#1A1A1A] hover:bg-gray-50 rounded-full px-4 py-2 font-medium text-sm"
                  >
                    <span>Menu</span>
                    <Menu className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-white border border-gray-200 rounded-xl z-50 p-2">
                  <div className="px-2 py-2">
                    <h3 className="text-lg font-bold text-gray-900">For businesses</h3>
                  </div>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/help" className="w-full flex items-center gap-2">
                      <HelpCircle className="h-4 w-4" />
                      Help and support
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    English
                  </DropdownMenuItem>
                  
                  <div className="my-2 border-t border-gray-200"></div>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/contact" className="w-full">
                      Contact
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/about" className="w-full">
                      About
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/features" className="w-full">
                      Features
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/pricing" className="w-full">
                      Pricing
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/faqs" className="w-full">
                      FAQs
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/business-signin" className="w-full" style={{ color: '#A5C8FF' }}>
                      Login or signup
                    </Link>
                  </DropdownMenuItem>
                  
                  <div className="my-2 border-t border-gray-200"></div>
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to={isLandingPage ? "/browse" : "/"} className="w-full flex items-center justify-between">
                      <span>{isLandingPage ? "For customers" : "For businesses"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* CTA Button */}
            <Link to="/enroll/basics">
              <Button 
                className="rounded-full px-2.5 py-1 md:px-6 md:py-2.5 font-medium bg-gradient-to-b from-[#F5F5F5] via-[#E8E8E8] to-[#DEDEDE] md:bg-[#1A1A1A] md:from-[#1A1A1A] md:via-[#1A1A1A] md:to-[#1A1A1A] text-[#1A1A1A] md:text-white hover:opacity-90 md:hover:bg-[#111111] inline-flex items-center gap-1 md:gap-2 text-[10px] md:text-sm border border-[#AAA]/30 md:border-transparent"
              >
                <UserPlus className="h-3 w-3 md:h-4 md:w-4" />
                <span className="hidden sm:inline">Sign Up for Free</span>
                <span className="sm:hidden">Sign Up</span>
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
          variant="business"
        />
      )}
    </nav>
  );
}
