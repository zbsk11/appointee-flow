import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

type AppMode = "business" | "customer" | "browse" | null;

interface PWAAppModeResult {
  isStandalone: boolean;
  appMode: AppMode;
  customerBusinessSlug: string | null;
  isInitialized: boolean;
}

// Business-side pages that should open the business portal app
// ONLY these specific pages trigger business app mode
const BUSINESS_ONLY_PAGES = [
  "/business-signin",
];

const isBusinessOnlyPage = (pathname: string): boolean => {
  if (BUSINESS_ONLY_PAGES.includes(pathname)) return true;
  if (pathname.startsWith("/portal")) return true;
  if (pathname.startsWith("/admin")) return true;
  return false;
};

// Marketing pages that should ALSO trigger business app mode when installed
const isMarketingPage = (pathname: string): boolean => {
  const marketingPages = ["/", "/pricing", "/about", "/features", "/contact", "/faqs", "/help", "/contact-support", "/contact-enquiry", "/install"];
  if (marketingPages.includes(pathname)) return true;
  if (pathname.startsWith("/enroll")) return true;
  return false;
};

const isCustomerBookingPage = (pathname: string): boolean => {
  return pathname.startsWith("/p/");
};

const isBookingFormPage = (pathname: string): boolean => {
  return pathname.startsWith("/book/");
};

export function usePWAAppMode(): PWAAppModeResult {
  const [isStandalone, setIsStandalone] = useState(false);
  const [appMode, setAppMode] = useState<AppMode>(null);
  const [customerBusinessSlug, setCustomerBusinessSlug] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, initialized: authInitialized } = useAuth();

  useEffect(() => {
    // Check if running as installed PWA (standalone mode)
    const standaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes("android-app://");

    setIsStandalone(standaloneMode);

    if (!standaloneMode) {
      setIsInitialized(true);
      return;
    }

    // Only proceed with PWA logic once auth is initialized AND only run once
    if (!authInitialized || hasRun) return;

    const initializePWAMode = async () => {
      setHasRun(true);
      const storedMode = localStorage.getItem("pwa_app_mode") as AppMode;
      const storedSlug = localStorage.getItem("pwa_customer_business_slug");
      const pathname = location.pathname;

      console.log("[PWA] Initializing. Stored mode:", storedMode, "Path:", pathname);

      // If we already have a stored mode, use it
      if (storedMode) {
        setAppMode(storedMode);
        setCustomerBusinessSlug(storedSlug);

        // Handle redirects based on stored mode
        if (storedMode === "business") {
          // Business app: redirect to portal if logged in, else sign-in
          // But ONLY if not already on a business page
          if (pathname.startsWith("/portal") && !user) {
            navigate("/business-signin", { replace: true });
          } else if (pathname === "/business-signin" && user) {
            navigate("/portal/dashboard", { replace: true });
          } else if (!isBusinessOnlyPage(pathname) && !isMarketingPage(pathname)) {
            // User is on a non-business page in a business app - redirect them
            if (user) {
              navigate("/portal/dashboard", { replace: true });
            } else {
              navigate("/business-signin", { replace: true });
            }
          }
        } else if (storedMode === "customer" && storedSlug) {
          // Customer app: stay on business page or redirect to it
          if (isBookingFormPage(pathname)) {
            // If on booking form, that's fine - let them continue
            // But verify the business is correct
            const businessId = pathname.split("/book/")[1]?.split("/")[0];
            const { data: business } = await supabase
              .from("businesses")
              .select("id, slug")
              .eq("id", businessId)
              .maybeSingle();

            if (!business || business.slug !== storedSlug) {
              // Wrong business, redirect to stored business
              navigate(`/p/${storedSlug}`, { replace: true });
            }
          } else if (!isCustomerBookingPage(pathname)) {
            // Not on booking page, redirect to stored business
            const { data: business } = await supabase
              .from("businesses")
              .select("id, slug")
              .eq("slug", storedSlug)
              .maybeSingle();

            if (business) {
              navigate(`/p/${storedSlug}`, { replace: true });
            } else {
              // Business no longer exists, clear and go to browse
              localStorage.removeItem("pwa_app_mode");
              localStorage.removeItem("pwa_customer_business_slug");
              setAppMode("browse");
              navigate("/browse", { replace: true });
            }
          }
          // If already on /p/:slug, do nothing - stay there
        } else if (storedMode === "browse") {
          // Browse app: redirect to browse if not on a customer-facing page
          if (!pathname.startsWith("/browse") && !pathname.startsWith("/search") && 
              !isCustomerBookingPage(pathname) && !isBookingFormPage(pathname)) {
            navigate("/browse", { replace: true });
          }
        }

        setIsInitialized(true);
        return;
      }

      // First time in standalone - determine mode based on current page
      console.log("[PWA] First time setup. Checking path:", pathname);

      if (isBusinessOnlyPage(pathname)) {
        // Business portal/signin page: set as business app
        console.log("[PWA] Setting business mode (business-only page)");
        localStorage.setItem("pwa_app_mode", "business");
        setAppMode("business");

        if (user && pathname === "/business-signin") {
          navigate("/portal/dashboard", { replace: true });
        } else if (!user && pathname.startsWith("/portal")) {
          navigate("/business-signin", { replace: true });
        }
        // Otherwise stay on current page
      } else if (isMarketingPage(pathname)) {
        // Marketing page: set as business app
        console.log("[PWA] Setting business mode (marketing page)");
        localStorage.setItem("pwa_app_mode", "business");
        setAppMode("business");

        if (user) {
          navigate("/portal/dashboard", { replace: true });
        } else {
          navigate("/business-signin", { replace: true });
        }
      } else if (isCustomerBookingPage(pathname)) {
        // Customer booking page (/p/:slug): set as customer app for this business
        const slug = pathname.split("/p/")[1]?.split("/")[0]?.split("?")[0];
        console.log("[PWA] Setting customer mode for slug:", slug);
        
        if (slug) {
          // Verify business exists
          const { data: business } = await supabase
            .from("businesses")
            .select("id, slug")
            .eq("slug", slug)
            .maybeSingle();

          if (business) {
            localStorage.setItem("pwa_app_mode", "customer");
            localStorage.setItem("pwa_customer_business_slug", slug);
            setAppMode("customer");
            setCustomerBusinessSlug(slug);
            // Stay on current page - don't redirect!
          } else {
            // Business doesn't exist, use browse mode
            console.log("[PWA] Business not found, using browse mode");
            localStorage.setItem("pwa_app_mode", "browse");
            setAppMode("browse");
            navigate("/browse", { replace: true });
          }
        }
      } else if (isBookingFormPage(pathname)) {
        // Booking form page (/book/:id): get business slug and save as customer app
        const businessId = pathname.split("/book/")[1]?.split("/")[0];
        console.log("[PWA] On booking form, getting business for ID:", businessId);
        
        if (businessId) {
          const { data: business } = await supabase
            .from("businesses")
            .select("id, slug")
            .eq("id", businessId)
            .maybeSingle();

          if (business?.slug) {
            localStorage.setItem("pwa_app_mode", "customer");
            localStorage.setItem("pwa_customer_business_slug", business.slug);
            setAppMode("customer");
            setCustomerBusinessSlug(business.slug);
            // Redirect to business details page instead of booking form
            navigate(`/p/${business.slug}`, { replace: true });
          } else {
            // Business doesn't exist, use browse mode
            localStorage.setItem("pwa_app_mode", "browse");
            setAppMode("browse");
            navigate("/browse", { replace: true });
          }
        }
      } else {
        // Any other page: set as browse app
        console.log("[PWA] Setting browse mode (other page)");
        localStorage.setItem("pwa_app_mode", "browse");
        setAppMode("browse");
        navigate("/browse", { replace: true });
      }

      setIsInitialized(true);
    };

    initializePWAMode();
  }, [location.pathname, navigate, user, authInitialized, hasRun]);

  return {
    isStandalone,
    appMode,
    customerBusinessSlug,
    isInitialized,
  };
}
