import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, LogIn, HelpCircle, Globe, ArrowRight, LogOut, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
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

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isMobile = useIsMobile();
  const navigate = useNavigate();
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
                  
                  {/* Continue as Business Name - Only show when authenticated */}
                  {isAuthenticated && businessName && (
                    <>
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg">
                        <Link 
                          to="/portal/dashboard" 
                          className="w-full flex items-center gap-2 bg-[rgb(139,184,255)] hover:bg-[rgb(120,165,235)] text-white font-medium px-3 py-2"
                        >
                          <User className="h-4 w-4" />
                          Continue as {businessName}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="my-2" />
                    </>
                  )}
                  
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
                  
                  <DropdownMenuSeparator className="my-2" />
                  
                  {/* Sign out option - Only show when authenticated */}
                  {isAuthenticated && (
                    <DropdownMenuItem 
                      onClick={handleSignOut}
                      className="cursor-pointer hover:bg-red-50 rounded-lg text-red-600 font-medium"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign out
                    </DropdownMenuItem>
                  )}
                  
                  <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                    <Link to="/" className="w-full flex items-center justify-between">
                      <span>For businesses</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Log In / Continue Button */}
            {!loading && (
              <>
                {isAuthenticated && businessName ? (
                  <Link to="/portal/dashboard" className="hidden md:block">
                    <Button 
                      className="bg-[rgb(139,184,255)] text-white hover:bg-[rgb(120,165,235)] border-0 rounded-full font-medium text-sm px-3 py-1.5 md:px-4 md:py-2"
                    >
                      <User className="h-3 w-3 md:h-4 md:w-4 md:mr-2" />
                      <span className="hidden md:inline">Continue as {businessName}</span>
                    </Button>
                  </Link>
                ) : (
                  <Link to="/business-signin" className="hidden md:block">
                    <Button 
                      className="bg-gray-900 text-white hover:bg-gray-800 border-0 rounded-full font-medium text-sm px-3 py-1.5 md:px-4 md:py-2"
                    >
                      <LogIn className="h-3 w-3 md:h-4 md:w-4 md:mr-2" />
                      <span className="hidden md:inline">Log In</span>
                    </Button>
                  </Link>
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
          variant="customer"
        />
      )}
    </nav>
  );
}