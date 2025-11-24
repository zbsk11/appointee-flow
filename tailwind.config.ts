import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        'playfair': ['Playfair Display', 'serif'],
        'dm-sans': ['DM Sans', 'sans-serif'],
        'roboto': ['Roboto', 'sans-serif'],
        'poppins': ['Poppins', 'sans-serif'],
        'sans': ['Poppins', 'sans-serif'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        
        // Brand colors for Reservet
        brand: {
          primary: "hsl(var(--brand-primary))",
          accent: "hsl(var(--brand-accent))",
        },
        
        // Hero gradient
        hero: {
          from: "hsl(var(--hero-gradient-from))",
          to: "hsl(var(--hero-gradient-to))",
        },
        
        // Search button
        search: {
          button: "hsl(var(--search-button))",
          "button-foreground": "hsl(var(--search-button-foreground))",
        },
        
        // Tag pills
        tag: {
          nails: "hsl(var(--tag-nails))",
          "nails-foreground": "hsl(var(--tag-nails-foreground))",
          beauty: "hsl(var(--tag-beauty))",
          "beauty-foreground": "hsl(var(--tag-beauty-foreground))",
          barber: "hsl(var(--tag-barber))",
          "barber-foreground": "hsl(var(--tag-barber-foreground))",
          hair: "hsl(var(--tag-hair))",
          "hair-foreground": "hsl(var(--tag-hair-foreground))",
          default: "hsl(var(--tag-default))",
          "default-foreground": "hsl(var(--tag-default-foreground))",
        },
        
        // Status
        verified: {
          badge: "hsl(var(--verified-badge))",
          foreground: "hsl(var(--verified-badge-foreground))",
        },
        rating: {
          star: "hsl(var(--rating-star))",
        },
        
        // Holiday colors
        holiday: {
          red: "hsl(var(--holiday-red))",
          green: "hsl(var(--holiday-green))",
          gold: "hsl(var(--holiday-gold))",
          accent: "hsl(var(--holiday-accent))",
        },
        
        primary: {
          DEFAULT: "hsl(var(--brand-primary))",
          foreground: "hsl(var(--background))",
        },
        secondary: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
          border: "hsl(var(--card-border))",
          shadow: "hsl(var(--card-shadow))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fall": {
          from: { transform: "translateY(-100vh)" },
          to: { transform: "translateY(100vh)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-20px) rotate(180deg)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        "glow": {
          "0%, 100%": { opacity: "0.5", filter: "blur(80px)" },
          "50%": { opacity: "0.8", filter: "blur(100px)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.4s ease-out",
        "fall": "fall 10s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2s infinite",
        "glow": "glow 4s ease-in-out infinite",
        "slow-spin": "slow-spin 60s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
