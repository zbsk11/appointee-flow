import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { Link } from "react-router-dom";

export function MarketingNavigation() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-500 ${
      isScrolled 
        ? 'bg-white/80 backdrop-blur-xl shadow-[0_2px_30px_rgba(0,0,0,0.08)]' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/">
            <h1 className={`text-2xl font-bold transition-colors duration-300 ${
              isScrolled ? 'text-[#1A1A1A]' : 'text-[#1A1A1A]'
            }`}>
              Reservet
            </h1>
          </Link>
          
          {/* Center Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/features">
              <button className={`font-medium transition-colors duration-300 ${
                isScrolled ? 'text-[#1A1A1A] hover:text-[#6D6D6D]' : 'text-[#1A1A1A] hover:text-[#6D6D6D]'
              }`}>
                Features
              </button>
            </Link>
            <Link to="/pricing">
              <button className={`font-medium transition-colors duration-300 ${
                isScrolled ? 'text-[#1A1A1A] hover:text-[#6D6D6D]' : 'text-[#1A1A1A] hover:text-[#6D6D6D]'
              }`}>
                Pricing
              </button>
            </Link>
            <Link to="/about">
              <button className={`font-medium transition-colors duration-300 ${
                isScrolled ? 'text-[#1A1A1A] hover:text-[#6D6D6D]' : 'text-[#1A1A1A] hover:text-[#6D6D6D]'
              }`}>
                About
              </button>
            </Link>
            <Link to="/contact">
              <button className={`font-medium transition-colors duration-300 ${
                isScrolled ? 'text-[#1A1A1A] hover:text-[#6D6D6D]' : 'text-[#1A1A1A] hover:text-[#6D6D6D]'
              }`}>
                Contact
              </button>
            </Link>
          </div>

          {/* CTA Button */}
          <Button 
            className={`rounded-full px-6 py-2.5 font-medium transition-all duration-300 inline-flex items-center gap-2 ${
              isScrolled 
                ? 'bg-[#1A1A1A] text-white hover:bg-[#111111]' 
                : 'bg-[#1A1A1A] text-white hover:bg-[#111111]'
            }`}
          >
            <Download className="h-4 w-4" />
            Download Free App
          </Button>
        </div>
      </div>
    </nav>
  );
}
