import { ArrowRight } from "lucide-react";
import christmasGift from "@/assets/christmas-gift-promo.png";
import { Link } from "react-router-dom";

export function ChristmasPromoCard() {
  return (
    <Link to="/landing" className="block md:hidden mb-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-600 via-red-700 to-green-700 p-6 shadow-lg">
        {/* Sparkle decorations */}
        <div className="absolute top-2 right-16 text-yellow-300 text-2xl animate-pulse">✨</div>
        <div className="absolute top-8 right-32 text-yellow-400 text-xl animate-pulse" style={{ animationDelay: '0.5s' }}>⭐</div>
        <div className="absolute bottom-4 right-24 text-yellow-300 text-lg animate-pulse" style={{ animationDelay: '1s' }}>✨</div>
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-white text-xl font-bold mb-2">
              Get 2 months free
            </h3>
            <p className="text-white/90 text-sm mb-4">
              Holiday offer for businesses
            </p>
            <div className="inline-flex items-center gap-2 text-white font-semibold">
              <span>Claim now</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
          
          {/* Gift image */}
          <div className="relative w-28 h-28 flex-shrink-0">
            <img 
              src={christmasGift} 
              alt="Christmas Gift" 
              className="w-full h-full object-contain drop-shadow-2xl animate-float"
            />
          </div>
        </div>
        
        {/* Decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
      </div>
    </Link>
  );
}
