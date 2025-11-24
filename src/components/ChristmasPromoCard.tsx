import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export function ChristmasPromoCard() {
  return (
    <Link to="/landing" className="block md:hidden mb-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-600 to-red-700 shadow-lg">
        {/* White floor */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-white rounded-b-2xl" />
        
        {/* Content */}
        <div className="relative z-10 p-6 pb-20">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              {/* Sparkle decorations */}
              <div className="absolute top-2 right-16 text-white text-2xl">✨</div>
              <div className="absolute top-8 right-32 text-white text-xl">⭐</div>
              <div className="absolute top-12 right-24 text-white text-lg">✨</div>
              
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
          </div>
        </div>
        
        {/* Decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
      </div>
    </Link>
  );
}
