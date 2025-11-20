import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 w-full z-50 nav-scroll transition-all duration-300 ${
      isScrolled || isOpen ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm shadow-sm'
    }`}>
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/">
              <h1 className={`text-2xl font-bold transition-colors duration-300 cursor-pointer ${
                isScrolled || isOpen ? 'text-brand-primary' : 'text-white'
              }`}>Reservet</h1>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/pricing">
              <Button variant="ghost" className={`font-medium transition-colors duration-300 ${
                isScrolled || isOpen ? 'text-brand-primary hover:text-brand-accent' : 'text-white hover:text-white/80'
              }`}>
                Pricing
              </Button>
            </Link>
            <Button variant="ghost" className={`font-medium transition-colors duration-300 ${
              isScrolled || isOpen ? 'text-brand-primary hover:text-brand-accent' : 'text-white hover:text-white/80'
            }`}>
              About
            </Button>
            <Button variant="ghost" className={`font-medium transition-colors duration-300 ${
              isScrolled || isOpen ? 'text-brand-primary hover:text-brand-accent' : 'text-white hover:text-white/80'
            }`}>
              Help
            </Button>
            <Link to="/business-signin">
              <Button className="bg-white text-brand-primary hover:bg-gray-50 border border-gray-200 rounded-full font-medium">
                For businesses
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
                  isScrolled || isOpen 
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
                <Link to="/pricing" className="w-full">
                  Pricing
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-brand-primary hover:text-brand-accent hover:bg-gray-50 rounded-lg">
                About
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-brand-primary hover:text-brand-accent hover:bg-gray-50 rounded-lg">
                Help
              </DropdownMenuItem>
              <div className="my-2 border-t border-gray-200"></div>
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to="/business-signin" className="w-full text-brand-primary hover:text-brand-accent hover:bg-gray-50 rounded-lg flex items-center justify-between font-medium">
                  <span>For businesses</span>
                  <ChevronDown className="h-4 w-4 -rotate-90" />
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}