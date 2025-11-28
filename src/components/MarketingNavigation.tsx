import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { UserPlus, Menu, HelpCircle, ArrowRight, Globe, LogOut, User } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MobileMenuSheet } from "@/components/MobileMenuSheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useBusinessProfile } from "@/hooks/useBusinessProfile";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export function MarketingNavigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const isLandingPage = location.pathname === "/";
  const { businessName, isAuthenticated, loading } = useBusinessProfile();

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success("Signed out successfully");
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
      toast.error("Failed to sign out");
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-500 ${
      isMobile 
        ? 'bg-white border-b border-gray-200'
        : `backdrop-blur-xl bg-transparent ${isScrolled ? 'bg-white/80 backdrop-blur-xl shadow-[0_2px_30px_rgba(0,0,0,0.08)]' : ''}`
    }`}>
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 md:h-20">
          {/* Logo and Left Links */}
          <div className="flex items-center gap-16">
            <Link to="/">
              <h1 className="text-xl md:text-2xl font-bold text-[#1A1A1A]">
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
              <>
                {!loading && (
                  <>
                    {isAuthenticated && businessName ? (
                      <Link to="/portal/dashboard">
                        <Button 
                          className="rounded-full px-4 h-8 font-medium text-white hover:bg-[rgb(120,165,235)] inline-flex items-center gap-1 text-xs"
                          style={{ backgroundColor: 'rgb(139, 184, 255)' }}
                        >
                          <User className="h-3 w-3" />
                          <span>Continue</span>
                        </Button>
                      </Link>
                    ) : (
                      <Link to="/enroll/basics">
                        <Button 
                          className="rounded-full px-4 h-8 font-medium bg-[#1A1A1A] text-white hover:bg-[#111111] inline-flex items-center gap-1 text-xs"
                        >
                          <span>Sign Up</span>
                        </Button>
                      </Link>
                    )}
                  </>
                )}
                <Button 
                  variant="ghost" 
                  onClick={() => setIsMenuOpen(true)}
                  className="text-[#1A1A1A] hover:bg-transparent rounded-full w-8 h-8 p-0 flex items-center justify-center"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </>
            ) : (
              <>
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
                        Help and support
                      </Link>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      English
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator className="my-2" />
                    
                    {/* Continue as Business / Login */}
                    {!loading && (
                      <>
                        {isAuthenticated && businessName ? (
                          <DropdownMenuItem asChild className="cursor-pointer rounded-lg">
                            <Link 
                              to="/portal/dashboard" 
                              className="w-full flex items-center gap-2 bg-[rgb(139,184,255)] hover:bg-[rgb(120,165,235)] text-white font-medium px-3 py-2"
                            >
                              <User className="h-4 w-4" />
                              Continue as {businessName}
                            </Link>
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                            <Link to="/business-signin" className="w-full" style={{ color: 'rgb(139, 184, 255)' }}>
                              Login or signup
                            </Link>
                          </DropdownMenuItem>
                        )}
                      </>
                    )}
                    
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
                    
                    <DropdownMenuSeparator className="my-2" />
                    
                    {/* Sign out option - Only show when authenticated */}
                    {isAuthenticated && (
                      <>
                        <DropdownMenuItem 
                          onClick={handleSignOut}
                          className="cursor-pointer hover:bg-red-50 rounded-lg text-red-600 font-medium"
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Sign out
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-2" />
                      </>
                    )}
                    
                    <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                      <Link to={isLandingPage ? "/browse" : "/"} className="w-full flex items-center justify-between">
                        <span>{isLandingPage ? "For customers" : "For businesses"}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* CTA Button - Desktop only */}
                {!loading && (
                  <>
                    {isAuthenticated && businessName ? (
                      <Link to="/portal/dashboard">
                        <Button 
                          className="rounded-full px-6 py-2.5 font-medium text-white hover:bg-[rgb(120,165,235)] inline-flex items-center gap-2 text-sm"
                          style={{ backgroundColor: 'rgb(139, 184, 255)' }}
                        >
                          <User className="h-4 w-4" />
                          <span>Continue as {businessName}</span>
                        </Button>
                      </Link>
                    ) : (
                      <Link to="/enroll/basics">
                        <Button 
                          className="rounded-full px-6 py-2.5 font-medium bg-[#1A1A1A] text-white hover:bg-[#111111] inline-flex items-center gap-2 text-sm"
                        >
                          <UserPlus className="h-4 w-4" />
                          <span>Sign Up for Free</span>
                        </Button>
                      </Link>
                    )}
                  </>
                )}
              </>
            )}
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
