import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, Home, Store, Tag, HelpCircle, LogIn } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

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
            {/* Menu Dropdown */}
            <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 rounded-full px-3 py-1.5 md:px-4 md:py-2 font-medium text-sm"
                >
                  Menu
                  <ChevronDown 
                    className={`h-3 w-3 md:h-4 md:w-4 ml-1.5 md:ml-2 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`} 
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-white border border-gray-200 rounded-xl z-50 p-2">
                <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                  <Link to="/help" className="w-full flex items-center gap-2">
                    <HelpCircle className="h-4 w-4" />
                    Help and support
                  </Link>
                </DropdownMenuItem>
                
                <div className="my-2 border-t border-gray-200"></div>
                
                <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                  <Link to="/landing" className="w-full flex items-center gap-2">
                    <Store className="h-4 w-4" />
                    For businesses
                  </Link>
                </DropdownMenuItem>
                
                <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                  <Link to="/pricing" className="w-full flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Pricing
                  </Link>
                </DropdownMenuItem>
                
                <DropdownMenuItem asChild className="cursor-pointer text-gray-900 hover:bg-gray-50 rounded-lg">
                  <Link to="/business-signin" className="w-full flex items-center gap-2">
                    <LogIn className="h-4 w-4" />
                    Login
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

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
    </nav>
  );
}