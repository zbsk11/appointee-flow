import { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  Calendar as CalendarIcon,
  Sparkles,
  Scissors,
  Star,
  Check,
  ArrowRight,
  BadgeCheck,
  MoreHorizontal,
  User,
  Baby,
  Palette,
  Smile,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { BusinessWithReviews } from "@/types/reservet";
import { getNewBusinesses } from "@/lib/supabase-queries";
import barberHero from "@/assets/barber-hero.jpg";
import barberHeroAsset from "@/assets/barber-hero-new.png.asset.json";

const services = [
  { label: "Haircut", icon: Scissors },
  { label: "Beard Trim", icon: User },
  { label: "Shave", icon: Scissors },
  { label: "Kids Cut", icon: Baby },
  { label: "Hair Colour", icon: Palette },
  { label: "Facial", icon: Smile },
  { label: "More", icon: MoreHorizontal },
];

function formatAddress(b: BusinessWithReviews) {
  return [b.line1, b.city, b.postcode].filter(Boolean).join(", ");
}

export function ReservetLanding() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [recommended, setRecommended] = useState<BusinessWithReviews[]>([]);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getNewBusinesses(12)
      .then(setRecommended)
      .catch((e) => console.error("Error loading businesses:", e));
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.append("q", query.trim());
    navigate(`/search?${params.toString()}`);
  };

  const goToBusiness = (b: BusinessWithReviews) => {
    const url = b.slug ? `/p/${b.slug}` : `/business/${b.id}`;
    window.location.href = url;
  };

  const scrollNext = () => {
    carouselRef.current?.scrollBy({ left: 340, behavior: "smooth" });
  };

  return (
    <div
      className="min-h-screen relative"
      style={{
        background:
          "radial-gradient(ellipse 900px 700px at 85% 10%, #E6E2FA 0%, transparent 60%), radial-gradient(ellipse 800px 600px at 10% 30%, #EFEBFB 0%, transparent 55%), linear-gradient(180deg, #FBFAFF 0%, #F5F2FC 100%)",
      }}
    >
      {/* NAV */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/40 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 md:h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div
              className="h-8 w-8 md:h-9 md:w-9 rounded-lg flex items-center justify-center text-white font-extrabold text-lg"
              style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
            >
              R
            </div>
            <span className="text-xl md:text-2xl font-extrabold tracking-tight" style={{ color: "#15152B" }}>
              Reservet
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-10 text-[15px] font-medium" style={{ color: "#15152B" }}>
            <Link to="/" className="hover:text-[#6366F1] transition-colors">For customers</Link>
            <Link to="/" className="hover:text-[#6366F1] transition-colors">For businesses</Link>
            <Link to="/" className="hover:text-[#6366F1] transition-colors">Gift cards</Link>
            <Link to="/about" className="hover:text-[#6366F1] transition-colors">About us</Link>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <Link to="/business-signin">
              <Button
                variant="ghost"
                className="bg-white border border-gray-200 hover:bg-white rounded-full font-semibold text-sm h-10 px-5"
                style={{ color: "#15152B" }}
              >
                Log in
              </Button>
            </Link>
            <Link to="/business-enrollment" className="hidden sm:block">
              <Button
                className="rounded-full font-semibold text-sm h-10 px-5 text-white hover:opacity-90"
                style={{ backgroundColor: "#15152B" }}
              >
                List your business
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative max-w-7xl mx-auto px-5 md:px-8 pt-6 md:pt-10 pb-12 md:pb-16">
        {/* Desktop full-bleed image (absolute, extends to viewport right edge) */}
        <div
          className="hidden lg:block absolute top-0 bottom-0 pointer-events-none"
          style={{
            right: "calc(50% - 50vw)",
            left: "50%",
          }}
        >
          <div className="relative w-full h-full">
            <img
              src={barberHeroAsset.url}
              alt="Professional barber giving a haircut"
              className="absolute inset-0 w-full h-full object-cover"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.5) 18%, black 48%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.5) 18%, black 48%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, rgba(139,92,246,0.12) 0%, rgba(139,92,246,0) 60%)",
                maskImage:
                  "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.5) 18%, black 48%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.5) 18%, black 48%)",
              }}
            />

            {/* Floating join card */}
            <div className="pointer-events-auto absolute top-16 right-10 bg-white rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3">
              <div className="flex -space-x-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-8 w-8 rounded-full border-2 border-white"
                    style={{
                      background: `linear-gradient(135deg, hsl(${250 + i * 20}, 70%, 65%), hsl(${260 + i * 20}, 70%, 75%))`,
                    }}
                  />
                ))}
              </div>
              <div className="leading-tight">
                <div className="text-sm font-extrabold" style={{ color: "#15152B" }}>
                  Join 100,000+
                </div>
                <div className="text-xs" style={{ color: "#6B7280" }}>
                  happy customers
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div className="pointer-events-auto absolute bottom-10 right-10 space-y-2">
              {["Top rated barbers", "Instant booking", "Easy rescheduling"].map((t) => (
                <div key={t} className="flex items-center gap-2 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full shadow-sm">
                  <div
                    className="h-5 w-5 rounded-full flex items-center justify-center flex-none"
                    style={{ backgroundColor: "#15152B" }}
                  >
                    <Check className="h-3 w-3 text-white" strokeWidth={3} />
                  </div>
                  <span className="text-sm font-medium" style={{ color: "#15152B" }}>
                    {t}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          {/* LEFT */}
          <div>
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm mb-6"
              style={{ backgroundColor: "#EDEAFC" }}
            >
              <Sparkles className="h-4 w-4" style={{ color: "#6366F1" }} />
              <span className="font-bold" style={{ color: "#15152B" }}>The smarter</span>
              <span style={{ color: "#6B7280" }}>way to book your next cut</span>
            </div>

            <h1
              className="font-extrabold tracking-tight leading-[1.05] text-[44px] sm:text-[56px] lg:text-[68px] mb-5"
              style={{ color: "#15152B", letterSpacing: "-0.03em" }}
            >
              Book your perfect barber{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
              >
                experience
              </span>
            </h1>

            <p className="text-base md:text-lg max-w-md mb-8" style={{ color: "#6B7280" }}>
              Discover top-rated barbershops near you and book instantly with ease.
            </p>

            {/* SEARCH PILL */}
            <div className="bg-white rounded-full shadow-[0_10px_40px_-10px_rgba(99,102,241,0.25)] p-2 flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-0 mb-10 max-w-2xl">
              <div className="flex items-center gap-2 md:gap-3 px-3 md:px-4 flex-1 min-w-0">
                <Search className="h-4 w-4 flex-none" style={{ color: "#6B7280" }} />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Search barbershops, services..."
                  className="border-0 bg-transparent h-11 p-0 text-sm focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-gray-400"
                />
              </div>
              <div className="hidden md:block w-px h-7 bg-gray-200" />
              <div className="hidden md:flex items-center gap-2 px-4 text-sm flex-none" style={{ color: "#6B7280" }}>
                <MapPin className="h-4 w-4" />
                <span>Current location</span>
              </div>
              <div className="hidden md:block w-px h-7 bg-gray-200" />
              <div className="hidden md:flex items-center gap-2 px-4 text-sm flex-none" style={{ color: "#6B7280" }}>
                <CalendarIcon className="h-4 w-4" />
                <span>Anytime</span>
              </div>
              <Button
                onClick={handleSearch}
                className="rounded-full h-11 px-6 font-semibold text-white hover:opacity-90 flex-none"
                style={{ backgroundColor: "#15152B" }}
              >
                Search
              </Button>
            </div>

            {/* POPULAR SERVICES */}
            <div>
              <h3 className="text-sm font-bold mb-4" style={{ color: "#15152B" }}>
                Popular services
              </h3>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                {services.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => navigate(`/search?q=${encodeURIComponent(s.label)}`)}
                    className="flex-none w-[88px] h-[88px] bg-white border border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-[#8B5CF6] hover:shadow-md transition-all"
                  >
                    <s.icon className="h-5 w-5" style={{ color: "#15152B" }} strokeWidth={1.5} />
                    <span className="text-xs font-medium" style={{ color: "#15152B" }}>
                      {s.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* MOBILE IMAGE (stacked below text, full-width with top fade) */}
          <div className="relative lg:hidden -mx-5 md:-mx-8">
            <div className="relative aspect-[4/5] overflow-hidden">
              <img
                src={barberHeroAsset.url}
                alt="Professional barber giving a haircut"
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  maskImage: "linear-gradient(to bottom, transparent, black 40%)",
                  WebkitMaskImage: "linear-gradient(to bottom, transparent, black 40%)",
                }}
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to bottom, rgba(139,92,246,0.12) 0%, rgba(139,92,246,0) 60%)",
                  maskImage: "linear-gradient(to bottom, transparent, black 40%)",
                  WebkitMaskImage: "linear-gradient(to bottom, transparent, black 40%)",
                }}
              />
              <div className="absolute top-12 right-4 bg-white rounded-2xl shadow-xl px-3 py-2 flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-7 w-7 rounded-full border-2 border-white"
                      style={{
                        background: `linear-gradient(135deg, hsl(${250 + i * 20}, 70%, 65%), hsl(${260 + i * 20}, 70%, 75%))`,
                      }}
                    />
                  ))}
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-extrabold" style={{ color: "#15152B" }}>Join 100,000+</div>
                  <div className="text-[10px]" style={{ color: "#6B7280" }}>happy customers</div>
                </div>
              </div>
              <div className="absolute bottom-4 right-4 space-y-1.5">
                {["Top rated barbers", "Instant booking", "Easy rescheduling"].map((t) => (
                  <div key={t} className="flex items-center gap-2 bg-white/85 backdrop-blur px-2.5 py-1 rounded-full shadow-sm">
                    <div className="h-4 w-4 rounded-full flex items-center justify-center flex-none" style={{ backgroundColor: "#15152B" }}>
                      <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                    </div>
                    <span className="text-xs font-medium" style={{ color: "#15152B" }}>{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RECOMMENDED */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 pb-16 md:pb-24">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight" style={{ color: "#15152B" }}>
            Recommended for you
          </h2>
          <Link
            to="/search"
            className="flex items-center gap-1 text-sm font-semibold"
            style={{ color: "#15152B" }}
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative">
          <div
            ref={carouselRef}
            className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-4"
          >
            {recommended.map((b) => {
              const img = b.cover_image_url || b.imageUrl || b.logo_url || "/placeholder-business.png";
              return (
                <div
                  key={b.id}
                  onClick={() => goToBusiness(b)}
                  className="flex-none w-[260px] md:w-[300px] snap-start bg-white rounded-2xl overflow-hidden shadow-[0_6px_24px_-12px_rgba(21,21,43,0.18)] cursor-pointer hover:shadow-[0_12px_32px_-12px_rgba(99,102,241,0.3)] transition-shadow"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={img}
                      alt={b.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "/placeholder-business.png";
                      }}
                    />
                    {b.avg_rating > 0 && (
                      <div
                        className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-white text-xs font-bold"
                        style={{ backgroundColor: "rgba(21,21,43,0.85)" }}
                      >
                        <Star className="h-3 w-3 fill-red-500 text-red-500" />
                        {b.avg_rating.toFixed(1)}
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <h3 className="font-bold text-[15px]" style={{ color: "#15152B" }}>
                        {b.name}
                      </h3>
                      <BadgeCheck className="h-4 w-4" style={{ color: "#6366F1" }} />
                    </div>
                    <div className="flex items-start gap-1.5 mb-3">
                      <MapPin className="h-3.5 w-3.5 mt-0.5 flex-none" style={{ color: "#6B7280" }} />
                      <span className="text-xs line-clamp-1" style={{ color: "#6B7280" }}>
                        {formatAddress(b)}
                      </span>
                    </div>
                    {b.category && (
                      <span
                        className="inline-block px-3 py-1 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: "#E8F0FE", color: "#1E40AF" }}
                      >
                        {b.category.charAt(0).toUpperCase() + b.category.slice(1)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {recommended.length > 0 && (
            <button
              onClick={scrollNext}
              className="hidden md:flex absolute -right-2 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white shadow-lg items-center justify-center hover:scale-105 transition-transform"
              aria-label="Next"
            >
              <ArrowRight className="h-5 w-5" style={{ color: "#15152B" }} />
            </button>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}