import { useEffect, useState } from "react";

export function ChristmasHeroBackground() {
  const [snowflakes, setSnowflakes] = useState<Array<{ id: number; left: number; delay: number; duration: number; size: number }>>([]);

  useEffect(() => {
    // Generate random snowflakes
    const flakes = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 5 + Math.random() * 10,
      size: 2 + Math.random() * 4,
    }));
    setSnowflakes(flakes);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Christmas gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-holiday-red via-holiday-red-dark to-holiday-red-darker" />
      
      {/* Animated snowflakes */}
      <div className="absolute inset-0">
        {snowflakes.map((flake) => (
          <div
            key={flake.id}
            className="absolute rounded-full bg-white/80 animate-snowfall"
            style={{
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              animationDelay: `${flake.delay}s`,
              animationDuration: `${flake.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Christmas trees at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-32 md:h-48">
        {/* Snow hills */}
        <svg
          className="absolute bottom-0 w-full h-24 md:h-32"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,60 Q150,20 300,60 T600,60 T900,60 T1200,60 L1200,120 L0,120 Z"
            fill="rgba(255,255,255,0.9)"
            className="animate-pulse"
            style={{ animationDuration: '4s' }}
          />
        </svg>
        
        {/* Decorative trees */}
        <div className="absolute bottom-8 left-[10%] w-8 md:w-12 h-12 md:h-16 opacity-80">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-4 bg-amber-900/60" />
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[16px] md:border-l-[24px] border-r-[16px] md:border-r-[24px] border-b-[20px] md:border-b-[28px] border-l-transparent border-r-transparent border-b-emerald-800/70" />
          <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[20px] md:border-l-[28px] border-r-[20px] md:border-r-[28px] border-b-[24px] md:border-b-[32px] border-l-transparent border-r-transparent border-b-emerald-700/70" />
        </div>
        
        <div className="absolute bottom-6 right-[15%] w-6 md:w-10 h-10 md:h-14 opacity-70">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-3 bg-amber-900/60" />
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[12px] md:border-l-[20px] border-r-[12px] md:border-r-[20px] border-b-[16px] md:border-b-[24px] border-l-transparent border-r-transparent border-b-emerald-800/70" />
          <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[16px] md:border-l-[24px] border-r-[16px] md:border-r-[24px] border-b-[20px] md:border-b-[28px] border-l-transparent border-r-transparent border-b-emerald-700/70" />
        </div>

        <div className="absolute bottom-4 left-[25%] w-5 md:w-8 h-8 md:h-12 opacity-60">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-2 bg-amber-900/60" />
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] md:border-l-[16px] border-r-[10px] md:border-r-[16px] border-b-[12px] md:border-b-[20px] border-l-transparent border-r-transparent border-b-emerald-800/70" />
          <div className="absolute bottom-3 md:bottom-5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[14px] md:border-l-[20px] border-r-[14px] md:border-r-[20px] border-b-[16px] md:border-b-[24px] border-l-transparent border-r-transparent border-b-emerald-700/70" />
        </div>

        <div className="absolute bottom-10 right-[35%] w-7 md:w-10 h-10 md:h-14 opacity-75">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-3 bg-amber-900/60" />
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[14px] md:border-l-[20px] border-r-[14px] md:border-r-[20px] border-b-[18px] md:border-b-[24px] border-l-transparent border-r-transparent border-b-emerald-800/70" />
          <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[18px] md:border-l-[24px] border-r-[18px] md:border-r-[24px] border-b-[22px] md:border-b-[28px] border-l-transparent border-r-transparent border-b-emerald-700/70" />
        </div>
      </div>

      {/* Sparkle/star decorations */}
      <div className="absolute top-[15%] left-[15%] w-2 h-2 bg-yellow-200/80 rounded-full animate-pulse" style={{ animationDuration: '2s' }} />
      <div className="absolute top-[25%] right-[20%] w-1.5 h-1.5 bg-yellow-100/70 rounded-full animate-pulse" style={{ animationDuration: '3s', animationDelay: '1s' }} />
      <div className="absolute top-[35%] left-[30%] w-2 h-2 bg-white/60 rounded-full animate-pulse" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
      <div className="absolute top-[20%] right-[35%] w-1 h-1 bg-yellow-200/80 rounded-full animate-pulse" style={{ animationDuration: '3s', animationDelay: '1.5s' }} />
    </div>
  );
}
