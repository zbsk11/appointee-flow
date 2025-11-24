import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export function ChristmasPromoCard() {
  return (
    <Link to="/landing" className="block md:hidden mb-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-600 to-red-700 shadow-lg">
        {/* White floor */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-white rounded-b-2xl" />
        
        {/* Static snow decorations */}
        <div className="absolute top-3 right-12 text-white text-3xl opacity-80">❄️</div>
        <div className="absolute top-8 right-28 text-white text-xl opacity-70">❄️</div>
        <div className="absolute top-14 right-16 text-white text-lg opacity-90">❄️</div>
        <div className="absolute top-5 right-40 text-white text-2xl opacity-60">❄️</div>
        <div className="absolute top-20 right-36 text-white text-base opacity-75">❄️</div>
        <div className="absolute top-16 right-6 text-white text-sm opacity-85">❄️</div>
        
        {/* Content */}
        <div className="relative z-10 p-6 pb-20">
          <div className="flex items-center justify-between">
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
          </div>
        </div>
        
        {/* Decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
      </div>
    </Link>
  );
}
