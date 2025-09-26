import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { Link } from "react-router-dom";

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className="fixed top-0 w-full z-50 nav-scroll flex justify-center pt-4">
      <div className={`nav-scroll ${
        isScrolled 
          ? 'glass-shine rounded-full px-12 py-3 mx-4 min-w-[600px] max-w-4xl' 
          : 'bg-transparent px-0 py-0 mx-0 w-full'
      }`}>
        <div className={`flex justify-between items-center nav-scroll ${
          isScrolled ? 'h-12' : 'h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full'
        }`}>
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-brand-primary">Reservet</h1>
          </div>
          
          <div className={`flex items-center space-x-4 ${
            isScrolled ? 'hidden md:flex' : 'flex'
          }`}>
            <Button variant="ghost" className="glass-button border-0 text-brand-primary hover:text-brand-accent font-medium px-4 py-2 rounded-full" asChild>
              <Link to="/business-signin">For business</Link>
            </Button>
            <Button variant="ghost" className="glass-button border-0 text-brand-primary hover:text-brand-accent font-medium px-4 py-2 rounded-full">
              Pricing
            </Button>
            <Button variant="ghost" size="sm" className="glass-button border-0 text-brand-primary hover:text-brand-accent px-4 py-2 rounded-full">
              <Menu className="h-4 w-4 mr-1" />
              Menu
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}