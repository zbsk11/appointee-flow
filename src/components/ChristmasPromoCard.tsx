import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export function ChristmasPromoCard() {
  return (
    <Link to="/landing" className="block md:hidden mb-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black to-gray-900 shadow-lg h-[136px]">
        {/* Irregular white floor (snow) - elevated on left, dips on right */}
        <div className="absolute bottom-0 left-0 right-0 h-20">
          <svg
            className="absolute bottom-0 w-full h-full"
            viewBox="0 0 400 80"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0,60 Q50,55 100,50 Q150,45 200,35 Q250,25 300,20 Q350,18 400,15 L400,80 L0,80 Z"
              fill="white"
            />
          </svg>
        </div>
        
        {/* White dot snow decorations - different sizes */}
        <div className="absolute top-4 right-12 w-3 h-3 bg-white rounded-full opacity-80"></div>
        <div className="absolute top-6 right-28 w-2 h-2 bg-white rounded-full opacity-70"></div>
        <div className="absolute top-10 right-16 w-2.5 h-2.5 bg-white rounded-full opacity-90"></div>
        <div className="absolute top-3 right-40 w-3.5 h-3.5 bg-white rounded-full opacity-60"></div>
        <div className="absolute top-8 right-36 w-1.5 h-1.5 bg-white rounded-full opacity-75"></div>
        <div className="absolute top-5 right-6 w-2 h-2 bg-white rounded-full opacity-85"></div>
        <div className="absolute top-7 right-48 w-2 h-2 bg-white rounded-full opacity-65"></div>
        <div className="absolute top-4 right-20 w-1.5 h-1.5 bg-white rounded-full opacity-80"></div>
        
        {/* Content */}
        <div className="relative z-10 p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-white text-xl font-bold mb-1">
                Get 2 months free
              </h3>
              <p className="text-white/90 text-sm mb-3">
                Holiday offer for businesses
              </p>
              <div className="inline-flex items-center gap-2 text-white font-semibold text-sm">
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
