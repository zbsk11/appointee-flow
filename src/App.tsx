import { Toaster } from "@/components/ui/toaster";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ScrollToTop } from "./components/ScrollToTop";
import { PWARedirectHandler } from "./components/PWARedirectHandler";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SearchResults from "./pages/SearchResults";
import Help from "./pages/Help";
import ContactSupport from "./pages/ContactSupport";
import { MarketingLanding } from "./components/MarketingLanding";
import { ReservetLanding } from "./components/ReservetLanding";
import { Pricing } from "./pages/Pricing";
import { About } from "./pages/About";
import { Features } from "./pages/Features";
import { FAQs } from "./pages/FAQs";
import { Contact } from "./pages/Contact";
import ContactEnquiry from "./pages/ContactEnquiry";
import BookingPage from "./pages/BookingPage";
import BusinessSignIn from "./pages/BusinessSignIn";
import BusinessEnrollment from "./pages/BusinessEnrollment";
import { BusinessDetail } from "./components/BusinessDetail";
import { ShopDetail } from "./components/ShopDetail";
import BusinessPortalLoading from "./pages/BusinessPortalLoading";
import PortalLayout from "./components/portal/PortalLayout";
import Dashboard from "./pages/portal/Dashboard";
import Calendar from "./pages/portal/Calendar";
import Bookings from "./pages/portal/Bookings";
import BookingSearchResults from "./pages/portal/BookingSearchResults";
import Services from "./pages/portal/Services";
import AddService from "./pages/portal/AddService";
import AddCategory from "./pages/portal/AddCategory";
import Addons from "./pages/portal/Addons";
import AddAddon from "./pages/portal/AddAddon";
import Timings from "./pages/portal/Timings";
import Profile from "./pages/portal/Profile";
import Reviews from "./pages/portal/Reviews";
import Payments from "./pages/portal/Payments";
import Breaks from "./pages/portal/Breaks";
import AddBreak from "./pages/portal/AddBreak";
import SmartPricing from "./pages/portal/SmartPricing";
import AddSmartPricingRule from "./pages/portal/AddSmartPricingRule";
import SubscriptionPricing from "./pages/portal/SubscriptionPricing";
import SubscriptionUpgrade from "./pages/portal/SubscriptionUpgrade";
import Settings from "./pages/portal/Settings";
import PasswordChange from "./pages/portal/PasswordChange";
import Shoutouts from "./pages/portal/Shoutouts";
import Permissions from "./pages/portal/Permissions";
import SetupBusinessUsers from "./pages/SetupBusinessUsers";
import CustomerBookingManage from "./pages/CustomerBookingManage";
import Install from "./pages/Install";
import { AuthProvider } from "./hooks/useAuth";
import AdminPortalLayout from "./components/admin/AdminPortalLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBusinesses from "./pages/admin/AdminBusinesses";
import AdminShops from "./pages/admin/AdminShops";
import AdminSliders from "./pages/admin/AdminSliders";
import AdminSupport from "./pages/admin/AdminSupport";
import AdminFinancials from "./pages/admin/AdminFinancials";
import AdminActivity from "./pages/admin/AdminActivity";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <SpeedInsights />
        <BrowserRouter>
          <ScrollToTop />
          <PWARedirectHandler />
          <Routes>
            <Route path="/" element={<MarketingLanding />} />
            <Route path="/browse" element={<ReservetLanding />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/features" element={<Features />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faqs" element={<FAQs />} />
            <Route path="/help" element={<Help />} />
            <Route path="/contact-support" element={<ContactSupport />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/contact-enquiry" element={<ContactEnquiry />} />
            <Route path="/business-signin" element={<BusinessSignIn />} />
            <Route path="/enroll/:step" element={<BusinessEnrollment />} />
            <Route path="/p/:slug" element={<BusinessDetail />} />
            <Route path="/business/:businessId" element={<BusinessDetail />} />
            <Route path="/shop/:shopSlug" element={<ShopDetail />} />
            <Route path="/shop/:shopId" element={<ShopDetail />} />
            <Route path="/book/:businessId" element={<BookingPage />} />
            <Route path="/book/:businessId/service/:serviceId" element={<BookingPage />} />
            <Route path="/reschedule-approve/:changeId" element={<CustomerBookingManage />} />
            <Route path="/booking/:appointmentId" element={<CustomerBookingManage />} />
            <Route path="/reschedule/:appointmentId" element={<CustomerBookingManage />} />
            <Route path="/setup-users" element={<SetupBusinessUsers />} />
            <Route path="/install" element={<Install />} />
            <Route path="/portal/loading" element={<BusinessPortalLoading />} />
            <Route path="/portal/password-change" element={<PasswordChange />} />
            <Route path="/portal" element={<PortalLayout />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="bookings/search" element={<BookingSearchResults />} />
              <Route path="services" element={<Services />} />
              <Route path="services/add" element={<AddService />} />
              <Route path="services/add-category" element={<AddCategory />} />
              <Route path="addons" element={<Addons />} />
              <Route path="addons/add" element={<AddAddon />} />
              <Route path="pricing" element={<SmartPricing />} />
              <Route path="pricing/add" element={<AddSmartPricingRule />} />
              <Route path="subscription" element={<SubscriptionPricing />} />
              <Route path="upgrade" element={<SubscriptionUpgrade />} />
              <Route path="timings" element={<Timings />} />
              <Route path="breaks" element={<Breaks />} />
              <Route path="breaks/add" element={<AddBreak />} />
              <Route path="payments" element={<Payments />} />
              <Route path="reviews" element={<Reviews />} />
              <Route path="profile" element={<Profile />} />
              <Route path="permissions/:businessId" element={<Permissions />} />
              <Route path="settings" element={<Settings />} />
              <Route path="shoutouts" element={<Shoutouts />} />
              <Route index element={<Dashboard />} />
            </Route>
            <Route path="/admin" element={<AdminPortalLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="businesses" element={<AdminBusinesses />} />
              <Route path="shops" element={<AdminShops />} />
              <Route path="sliders" element={<AdminSliders />} />
              <Route path="support" element={<AdminSupport />} />
              <Route path="financials" element={<AdminFinancials />} />
              <Route path="activity" element={<AdminActivity />} />
              <Route index element={<AdminDashboard />} />
            </Route>
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
