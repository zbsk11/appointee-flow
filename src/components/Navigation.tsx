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
    <nav className={`fixed top-0 w-full z-50 nav-scroll transition-all duration-300 ${
      isScrolled || isOpen ? 'bg-white border-b border-border' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-brand-primary">Reservet</h1>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <Button variant="ghost" className="text-brand-primary hover:text-brand-accent font-medium">
              Pricing
            </Button>
            <Button variant="ghost" className="text-brand-primary hover:text-brand-accent font-medium">
              About
            </Button>
            <Button variant="ghost" className="text-brand-primary hover:text-brand-accent font-medium">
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
                className="text-brand-primary px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-full"
              >
                Menu
                <ChevronDown 
                  className={`h-4 w-4 ml-2 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-white border border-gray-200 rounded-xl z-50 p-2">
              <DropdownMenuItem className="cursor-pointer text-brand-primary hover:text-brand-accent hover:bg-gray-50 rounded-lg">
                Pricing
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