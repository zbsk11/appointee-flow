import { useEffect } from "react";
import { usePWAAppMode } from "@/hooks/usePWAAppMode";

/**
 * This component handles PWA redirects globally.
 * It should be placed near the top of the app tree, inside BrowserRouter.
 * The actual redirect logic is in usePWAAppMode hook.
 */
export function PWARedirectHandler() {
  const { isStandalone, appMode, isInitialized } = usePWAAppMode();

  useEffect(() => {
    if (isStandalone && isInitialized) {
      console.log("[PWA] App mode:", appMode);
    }
  }, [isStandalone, appMode, isInitialized]);

  // This component doesn't render anything - it just handles redirects
  return null;
}
