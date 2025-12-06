import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OnboardingTooltipProps {
  targetSelector: string;
  message: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  onDismiss: () => void;
  show: boolean;
}

export default function OnboardingTooltip({
  targetSelector,
  message,
  position = 'bottom',
  onDismiss,
  show,
}: OnboardingTooltipProps) {
  const [coords, setCoords] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!show) return;

    const updatePosition = () => {
      const target = document.querySelector(targetSelector);
      if (target) {
        const rect = target.getBoundingClientRect();
        // Use viewport-relative coords (no scroll offset) so tooltip stays fixed to element
        setCoords({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        });
      }
    };

    // Initial position
    const timeout = setTimeout(updatePosition, 100);

    // Update on scroll/resize - use requestAnimationFrame for smooth updates
    const handleUpdate = () => {
      requestAnimationFrame(updatePosition);
    };

    window.addEventListener('scroll', handleUpdate, true);
    window.addEventListener('resize', handleUpdate);

    // Also use interval as backup for dynamic content
    const interval = setInterval(updatePosition, 200);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
      window.removeEventListener('scroll', handleUpdate, true);
      window.removeEventListener('resize', handleUpdate);
    };
  }, [targetSelector, show]);

  if (!show || !coords) return null;

  const getPositionStyles = (): React.CSSProperties => {
    const tooltipWidth = tooltipRef.current?.offsetWidth || 200;
    const gap = 12;
    
    switch (position) {
      case 'top':
        return {
          top: coords.top - gap,
          left: Math.max(16, Math.min(coords.left + coords.width / 2, window.innerWidth - tooltipWidth / 2 - 16)),
          transform: 'translateX(-50%) translateY(-100%)',
        };
      case 'bottom':
        return {
          top: coords.top + coords.height + gap,
          left: Math.max(16, Math.min(coords.left + coords.width / 2, window.innerWidth - tooltipWidth / 2 - 16)),
          transform: 'translateX(-50%)',
        };
      case 'left':
        return {
          top: coords.top + coords.height / 2,
          left: coords.left - gap,
          transform: 'translateX(-100%) translateY(-50%)',
        };
      case 'right':
        return {
          top: coords.top + coords.height / 2,
          left: coords.left + coords.width + gap,
          transform: 'translateY(-50%)',
        };
      default:
        return {};
    }
  };

  const getArrowStyles = () => {
    switch (position) {
      case 'bottom':
        return 'top-0 left-1/2 -translate-x-1/2 -translate-y-full border-l-transparent border-r-transparent border-t-transparent border-b-blue-500';
      case 'top':
        return 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-l-transparent border-r-transparent border-b-transparent border-t-blue-500';
      case 'left':
        return 'right-0 top-1/2 translate-x-full -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent border-l-blue-500';
      case 'right':
        return 'left-0 top-1/2 -translate-x-full -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent border-r-blue-500';
      default:
        return '';
    }
  };

  return (
    <div
      ref={tooltipRef}
      className="fixed z-[100] animate-scale-in"
      style={getPositionStyles()}
    >
      <div className="relative bg-blue-500 text-white rounded-2xl shadow-xl max-w-[250px]">
        {/* Arrow */}
        <div
          className={cn(
            "absolute w-0 h-0 border-8",
            getArrowStyles()
          )}
        />
        
        {/* Content */}
        <div className="p-4 pr-10">
          <p className="text-sm font-medium leading-relaxed">{message}</p>
        </div>
        
        {/* Close button */}
        <button
          onClick={onDismiss}
          className="absolute top-2 right-2 p-1.5 hover:bg-white/20 rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
