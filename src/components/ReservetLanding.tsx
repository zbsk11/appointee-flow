import { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  Calendar as CalendarIcon,
  Star,
  ArrowRight,
  BadgeCheck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Footer } from "./Footer";
import { Navigation } from "./Navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { BusinessWithReviews } from "@/types/reservet";
import { getNewBusinesses } from "@/lib/supabase-queries";

function formatLocation(b: BusinessWithReviews) {
  return [b.line1, b.city].filter(Boolean).join(", ");
}

export function ReservetLanding() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [businesses, setBusinesses] = useState<BusinessWithReviews[]>([]);
  const [loading, setLoading] = useState(true);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getNewBusinesses(12)
      .then(setBusinesses)
      .catch((e) => console.error("Error loading businesses:", e))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.append("q", query.trim());
    navigate(`/search?${params.toString()}`);
  };

  const goToBusiness = (b: BusinessWithReviews) => {
    navigate(b.slug ? `/p/${b.slug}` : `/business/${b.id}`);
  };

  const scrollNext = () => {
    carouselRef.current?.scrollBy({ left: 340, behavior: "smooth" });
  };

  const renderCard = (b: BusinessWithReviews) => {
    const img = b.cover_image_url || b.imageUrl || b.logo_url || "/placeholder-business.png";
    return (
      <div
        key={b.id}
        onClick={() => goToBusiness(b)}
        className="flex-none w-[240px] md:w-auto snap-start cursor-pointer group"
      >
        <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-muted">
          <img
            src={img}
            alt={b.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/placeholder-business.png";
            }}
          />
        </div>
        <div className="pt-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-[15px] text-[#1A1A1A] flex items-center gap-1 leading-snug">
              <span className="line-clamp-1">{b.name}</span>
              {b.verified && <BadgeCheck className="h-4 w-4 flex-none text-[#4F46E5]" />}
            </h3>
            {b.avg_rating > 0 && (
              <span className="flex items-center gap-1 text-sm font-semibold text-[#1A1A1A] flex-none">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {b.avg_rating.toFixed(1)}
              </span>
            )}
          </div>
          <p className="text-sm text-[#6D6D6D] mt-0.5 line-clamp-1">{formatLocation(b)}</p>
          <p className="text-sm text-[#6D6D6D] mt-0.5 line-clamp-1">
            {[
              b.category ? b.category.charAt(0).toUpperCase() + b.category.slice(1) : null,
              b.reviews_count > 0
                ? `${b.reviews_count} ${b.reviews_count === 1 ? "review" : "reviews"}`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* HERO */}
      <section
        className="relative pt-28 md:pt-36 pb-16 md:pb-24"
        style={{
          background:
            "radial-gradient(ellipse 900px 600px at 15% 0%, #E4E0FA 0%, transparent 60%), radial-gradient(ellipse 900px 700px at 85% 60%, #FBE4F4 0%, transparent 60%), linear-gradient(180deg, #F7F5FE 0%, #FDF6FB 100%)",
        }}
      >
        <div className="max-w-4xl mx-auto px-5 md:px-8 text-center">
          <h1 className="font-extrabold tracking-tight text-[#1A1A1A] text-[38px] sm:text-[52px] lg:text-[64px] leading-[1.05]">
            Book local selfcare services
          </h1>
          <p className="mt-4 text-base md:text-lg text-[#4A4A4A] max-w-2xl mx-auto">
            Discover top-rated barbers, salons and beauty experts near you and book instantly.
          </p>

          {/* SEARCH */}
          <div className="mt-8 bg-white rounded-3xl md:rounded-full shadow-[0_10px_40px_-12px_rgba(26,26,26,0.18)] p-2 flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-0 text-left">
            <div className="flex items-center gap-3 px-4 flex-1 min-w-0">
              <Search className="h-4 w-4 flex-none text-[#6D6D6D]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="All treatments"
                className="border-0 bg-transparent h-11 p-0 text-sm focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-[#6D6D6D]"
              />
            </div>
            <div className="hidden md:block w-px h-7 bg-gray-200" />
            <div className="hidden md:flex items-center gap-2 px-4 text-sm flex-none text-[#6D6D6D]">
              <MapPin className="h-4 w-4" />
              <span>Current location</span>
            </div>
            <div className="hidden md:block w-px h-7 bg-gray-200" />
            <div className="hidden md:flex items-center gap-2 px-4 text-sm flex-none text-[#6D6D6D]">
              <CalendarIcon className="h-4 w-4" />
              <span>Any time</span>
            </div>
            <Button
              onClick={handleSearch}
              className="rounded-full h-11 px-7 font-semibold text-white bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 flex-none"
            >
              Search
            </Button>
          </div>
        </div>
      </section>

      {/* RECOMMENDED */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-12 md:py-16">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#1A1A1A]">
            Recommended
          </h2>
          <Link to="/search" className="flex items-center gap-1 text-sm font-semibold text-[#1A1A1A]">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="rounded-2xl aspect-[4/3] bg-muted" />
                <div className="h-4 bg-muted rounded mt-3 w-2/3" />
                <div className="h-3 bg-muted rounded mt-2 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Mobile: swipeable row */}
            <div
              ref={carouselRef}
              className="flex md:hidden gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory -mx-5 px-5 pb-2"
            >
              {businesses.map(renderCard)}
            </div>
            {/* Desktop: grid */}
            <div className="hidden md:grid grid-cols-3 lg:grid-cols-4 gap-6">
              {businesses.slice(0, 8).map(renderCard)}
            </div>
          </>
        )}

        {!loading && businesses.length > 4 && (
          <div className="hidden md:flex justify-end mt-6">
            <button
              onClick={scrollNext}
              className="hidden"
              aria-hidden
            />
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
