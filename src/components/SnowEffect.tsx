import { useEffect, useState } from "react";

interface Snowflake {
  id: number;
  left: number;
  animationDuration: number;
  animationDelay: number;
  size: number;
  opacity: number;
}

export function SnowEffect() {
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);

  useEffect(() => {
    // Create varied snow with different speeds for natural effect
    const flakes: Snowflake[] = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      // Varied animation durations for natural falling
      animationDuration: 8 + Math.random() * 12,
      animationDelay: Math.random() * 8,
      // Smaller, more natural snowflake sizes
      size: 2 + Math.random() * 2,
      opacity: 0.5 + Math.random() * 0.4,
    }));
    setSnowflakes(flakes);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[3]">
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute rounded-full bg-white animate-snow"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.animationDuration}s`,
            animationDelay: `${flake.animationDelay}s`,
            boxShadow: '0 0 2px rgba(255, 255, 255, 0.8)',
          }}
        />
      ))}
    </div>
  );
}
