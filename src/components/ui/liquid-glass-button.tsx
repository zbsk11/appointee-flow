import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const liquidGlassVariants = cva(
  "relative inline-flex items-center justify-center px-4 py-2 text-sm font-medium transition-all duration-300 ease-out overflow-hidden rounded-full backdrop-blur-md border shadow-lg",
  {
    variants: {
      variant: {
        default: "bg-white/15 text-gray-700 border-white/25 hover:bg-white/25 hover:text-gray-800 hover:border-white/35 shadow-black/10",
        active: "bg-white/35 text-gray-900 border-white/50 shadow-white/15 shadow-xl backdrop-blur-xl font-semibold",
      },
      size: {
        default: "px-4 py-2",
        sm: "px-3 py-1.5 text-xs",
        lg: "px-6 py-3 text-base",
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface LiquidGlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof liquidGlassVariants> {
  children: React.ReactNode;
}

const LiquidGlassButton = React.forwardRef<HTMLButtonElement, LiquidGlassButtonProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    return (
      <button
        className={cn(liquidGlassVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        {/* Glass shine effect */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500 transform -skew-x-12 translate-x-[-100%] hover:translate-x-[100%]" />
        
        {/* Content */}
        <span className="relative z-10 whitespace-nowrap">
          {children}
        </span>
      </button>
    );
  }
);

LiquidGlassButton.displayName = "LiquidGlassButton";

export { LiquidGlassButton, liquidGlassVariants };