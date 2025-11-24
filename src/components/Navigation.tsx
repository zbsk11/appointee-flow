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
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isBrowsePage = location.pathname === '/browse' || location.pathname === '/';
  const shouldUseDarkText = isScrolled || isOpen || isBrowsePage;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 w-full z-50 nav-scroll transition-all duration-500 ${
      shouldUseDarkText ? 'bg-white shadow-md' : 'bg-transparent'
    }`}>
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/">
              <h1 className={`text-2xl font-bold transition-colors duration-300 cursor-pointer ${
                shouldUseDarkText ? 'text-brand-primary' : 'text-white'
              }`}>Reservet</h1>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/pricing">
              <Button variant="ghost" className={`font-medium transition-colors duration-300 inline-flex items-center gap-2 ${
                shouldUseDarkText ? 'text-brand-primary hover:text-brand-accent' : 'text-white hover:text-white/80'
              }`}>
                <Tag className="h-4 w-4" />
                Pricing
              </Button>
            </Link>
            <Link to="/faq">
              <Button variant="ghost" className={`font-medium transition-colors duration-300 inline-flex items-center gap-2 ${
                shouldUseDarkText ? 'text-brand-primary hover:text-brand-accent' : 'text-white hover:text-white/80'
              }`}>
                <HelpCircle className="h-4 w-4" />
                FAQ
              </Button>
            </Link>
            {location.pathname === '/' ? (
              <Link to="/browse">
                <Button variant="ghost" className={`font-medium transition-colors duration-300 inline-flex items-center gap-2 ${
                  shouldUseDarkText ? 'text-brand-primary hover:text-brand-accent' : 'text-white hover:text-white/80'
                }`}>
                  <Store className="h-4 w-4" />
                  For Businesses
                </Button>
              </Link>
            ) : (
              <Link to="/">
                <Button variant="ghost" className={`font-medium transition-colors duration-300 inline-flex items-center gap-2 ${
                  shouldUseDarkText ? 'text-brand-primary hover:text-brand-accent' : 'text-white hover:text-white/80'
                }`}>
                  <Home className="h-4 w-4" />
                  Home
                </Button>
              </Link>
            )}
            <Link to="/business-signin">
              <Button className={`${shouldUseDarkText ? 'bg-white text-brand-primary hover:bg-gray-50 border-gray-200' : 'bg-white/10 text-white hover:bg-white/20 border-white/20'} border rounded-full font-medium transition-all duration-300 inline-flex items-center gap-2`}>
                <LogIn className="h-4 w-4" />
                Login
              </Button>
            </Link>
          </div>

          {/* Mobile Navigation */}
          <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild className="md:hidden">
              <Button 
                variant="ghost" 
                size="sm" 
                className={`px-4 py-2 border rounded-full transition-colors duration-300 ${
                  shouldUseDarkText
                    ? 'text-brand-primary bg-white border-gray-200 hover:bg-gray-50' 
                    : 'text-white bg-white/10 border-white/20 hover:bg-white/20'
                }`}
              >
                Menu
                <ChevronDown 
                  className={`h-4 w-4 ml-2 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-white border border-gray-200 rounded-xl z-50 p-2">
              <DropdownMenuItem asChild className="cursor-pointer text-brand-primary hover:text-brand-accent hover:bg-gray-50 rounded-lg">
                <Link to="/pricing" className="w-full flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Pricing
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer text-brand-primary hover:text-brand-accent hover:bg-gray-50 rounded-lg">
                <Link to="/faq" className="w-full flex items-center gap-2">
                  <HelpCircle className="h-4 w-4" />
                  FAQ
                </Link>
              </DropdownMenuItem>
              {location.pathname === '/' ? (
                <DropdownMenuItem asChild className="cursor-pointer text-brand-primary hover:text-brand-accent hover:bg-gray-50 rounded-lg">
                  <Link to="/browse" className="w-full flex items-center gap-2">
                    <Store className="h-4 w-4" />
                    For Businesses
                  </Link>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem asChild className="cursor-pointer text-brand-primary hover:text-brand-accent hover:bg-gray-50 rounded-lg">
                  <Link to="/" className="w-full flex items-center gap-2">
                    <Home className="h-4 w-4" />
                    Home
                  </Link>
                </DropdownMenuItem>
              )}
              <div className="my-2 border-t border-gray-200"></div>
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to="/business-signin" className="w-full text-brand-primary hover:text-brand-accent hover:bg-gray-50 rounded-lg flex items-center gap-2 font-medium">
                  <LogIn className="h-4 w-4" />
                  <span>Login</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}