import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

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
      isScrolled ? 'bg-white border-b border-border' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-brand-primary">Reservet</h1>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            <Button variant="ghost" className="text-brand-primary hover:text-brand-accent font-medium px-4 py-2 bg-white/10 border border-white/20 backdrop-blur-md hover:bg-white/20 transition-all duration-300" asChild>
              <Link to="/business-signin">For business</Link>
            </Button>
            <Button variant="ghost" className="text-brand-primary hover:text-brand-accent font-medium px-4 py-2 bg-white/10 border border-white/20 backdrop-blur-md hover:bg-white/20 transition-all duration-300">
              Pricing
            </Button>
            <Button variant="ghost" size="sm" className="text-brand-primary hover:text-brand-accent px-4 py-2 bg-white/10 border border-white/20 backdrop-blur-md hover:bg-white/20 transition-all duration-300">
              <Menu className="h-4 w-4 mr-1" />
              Menu
            </Button>
          </div>

          {/* Mobile Navigation */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="sm" className="text-brand-primary hover:text-brand-accent px-3 py-2 bg-white/10 border border-white/20 backdrop-blur-md hover:bg-white/20">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] bg-white">
              <div className="flex flex-col space-y-4 mt-8">
                <Button variant="ghost" className="justify-start text-brand-primary hover:text-brand-accent font-medium" asChild onClick={() => setIsOpen(false)}>
                  <Link to="/business-signin">For business</Link>
                </Button>
                <Button variant="ghost" className="justify-start text-brand-primary hover:text-brand-accent font-medium" onClick={() => setIsOpen(false)}>
                  Pricing
                </Button>
                <Button variant="ghost" className="justify-start text-brand-primary hover:text-brand-accent font-medium" onClick={() => setIsOpen(false)}>
                  About
                </Button>
                <Button variant="ghost" className="justify-start text-brand-primary hover:text-brand-accent font-medium" onClick={() => setIsOpen(false)}>
                  Help
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}