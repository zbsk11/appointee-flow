import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import BookingPage from "./pages/BookingPage";
import BusinessSignIn from "./pages/BusinessSignIn";
import BusinessEnrollment from "./pages/BusinessEnrollment";
import { BusinessDetail } from "./components/BusinessDetail";
import { ShopDetail } from "./components/ShopDetail";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/business-signin" element={<BusinessSignIn />} />
          <Route path="/enroll/:step" element={<BusinessEnrollment />} />
          <Route path="/p/:slug" element={<BusinessDetail />} />
          <Route path="/business/:businessId" element={<BusinessDetail />} />
          <Route path="/shop/:shopSlug" element={<ShopDetail />} />
          <Route path="/shop/:shopId" element={<ShopDetail />} />
          <Route path="/book/:businessId" element={<BookingPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
