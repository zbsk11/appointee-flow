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
const BUSINESS_PAGES = [
  "/",
  "/pricing",
  "/about",
  "/features",
  "/contact",
  "/faqs",
  "/help",
  "/contact-support",
  "/contact-enquiry",
  "/business-signin",
  "/install",
];

const isBusinessPage = (pathname: string): boolean => {
  if (BUSINESS_PAGES.includes(pathname)) return true;
  if (pathname.startsWith("/enroll")) return true;
  if (pathname.startsWith("/portal")) return true;
  if (pathname.startsWith("/admin")) return true;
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
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: authLoading, initialized: authInitialized } = useAuth();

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

    // Only proceed with PWA logic once auth is initialized
    if (!authInitialized) return;

    const initializePWAMode = async () => {
      const storedMode = localStorage.getItem("pwa_app_mode") as AppMode;
      const storedSlug = localStorage.getItem("pwa_customer_business_slug");
      const pathname = location.pathname;

      // If we already have a stored mode, use it
      if (storedMode) {
        setAppMode(storedMode);
        setCustomerBusinessSlug(storedSlug);

        // Handle redirects based on stored mode
        if (storedMode === "business") {
          // Business app: redirect to portal if logged in, else sign-in
          if (!isBusinessPage(pathname) && !pathname.startsWith("/portal")) {
            if (user) {
              navigate("/portal/dashboard", { replace: true });
            } else {
              navigate("/business-signin", { replace: true });
            }
          } else if (user && pathname === "/business-signin") {
            navigate("/portal/dashboard", { replace: true });
          } else if (!user && pathname.startsWith("/portal")) {
            navigate("/business-signin", { replace: true });
          }
        } else if (storedMode === "customer" && storedSlug) {
          // Customer app: verify business exists and redirect appropriately
          if (isBookingFormPage(pathname)) {
            // If on booking form, redirect to business details
            navigate(`/p/${storedSlug}`, { replace: true });
          } else if (!isCustomerBookingPage(pathname) && !isBookingFormPage(pathname)) {
            // Verify business still exists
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
        } else if (storedMode === "browse") {
          // Browse app: redirect to browse if not already there
          if (pathname !== "/browse" && pathname !== "/search" && !isCustomerBookingPage(pathname) && !isBookingFormPage(pathname)) {
            navigate("/browse", { replace: true });
          }
        }

        setIsInitialized(true);
        return;
      }

      // First time in standalone - determine mode based on current page
      if (isBusinessPage(pathname)) {
        // Business-side page: set as business app
        localStorage.setItem("pwa_app_mode", "business");
        setAppMode("business");

        if (user) {
          navigate("/portal/dashboard", { replace: true });
        } else {
          navigate("/business-signin", { replace: true });
        }
      } else if (isCustomerBookingPage(pathname)) {
        // Customer booking page: set as customer app for this business
        const slug = pathname.split("/p/")[1]?.split("/")[0];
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
          } else {
            // Business doesn't exist, use browse mode
            localStorage.setItem("pwa_app_mode", "browse");
            setAppMode("browse");
            navigate("/browse", { replace: true });
          }
        }
      } else if (isBookingFormPage(pathname)) {
        // Booking form page: extract business ID and get slug, save as customer app
        const businessId = pathname.split("/book/")[1]?.split("/")[0];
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
        localStorage.setItem("pwa_app_mode", "browse");
        setAppMode("browse");
        navigate("/browse", { replace: true });
      }

      setIsInitialized(true);
    };

    initializePWAMode();
  }, [location.pathname, navigate, user, authInitialized]);

  return {
    isStandalone,
    appMode,
    customerBusinessSlug,
    isInitialized,
  };
}
