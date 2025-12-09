import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { OnboardingProvider } from "@/hooks/useOnboarding";
import OnboardingCompletionModal from "./OnboardingCompletionModal";
import OnboardingBanner from "./OnboardingBanner";
import OnboardingSetupMenu from "./OnboardingSetupMenu";
import OnboardingTooltipManager from "./OnboardingTooltipManager";
import {
  LayoutDashboard, 
  Calendar as CalendarIcon, 
  Wrench,
  Plus,
  PoundSterling,
  Clock,
  Coffee,
  CreditCard,
  Star,
  Building2,
  Settings,
  LogOut,
  Bell,
  User,
  ChevronDown,
  Megaphone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import PlanBadge from "./PlanBadge";
import QuickBookingDialog from "./QuickBookingDialog";
import { NotificationBell } from "./NotificationBell";
import { toast } from "sonner";

const sidebarGroups = [
  {
    label: "OVERVIEW",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/portal/dashboard" },
      { id: "calendar", label: "Calendar", icon: CalendarIcon, path: "/portal/calendar" },
      { id: "bookings", label: "Bookings", icon: Clock, path: "/portal/bookings" },
    ]
  },
  {
    label: "SERVICES",
    items: [
      { id: "services", label: "Services", icon: Wrench, path: "/portal/services" },
      { id: "addons", label: "Add-ons", icon: Plus, path: "/portal/addons" },
    ]
  },
  {
    label: "SCHEDULING",
    items: [
      { 
        id: "pricing", 
        label: "Smart Pricing", 
        icon: PoundSterling, 
        path: "/portal/pricing",
        badge: { text: "Beta", variant: "default" as const, className: "bg-green-100 text-green-800 border-green-200" }
      },
      { id: "timings", label: "Opening Hours", icon: Clock, path: "/portal/timings" },
      { id: "breaks", label: "Holidays & Days Off", icon: Coffee, path: "/portal/breaks" },
      { id: "shoutouts", label: "Shoutouts", icon: Megaphone, path: "/portal/shoutouts" },
    ]
  },
  {
    label: "BUSINESS",
    items: [
      { id: "payments", label: "Payments", icon: CreditCard, path: "/portal/payments" },
      { 
        id: "reviews", 
        label: "Reviews", 
        icon: Star, 
        path: "/portal/reviews",
        badge: { text: "Beta", variant: "default" as const, className: "bg-green-100 text-green-800 border-green-200" }
      },
      { id: "profile", label: "Profile", icon: Building2, path: "/portal/profile" },
      { id: "settings", label: "Settings", icon: Settings, path: "/portal/settings" },
    ]
  }
];

function AppSidebar({ business, onCreateBooking }: { business: any, onCreateBooking: (date: Date, time?: string) => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, setOpenMobile, isMobile } = useSidebar();
  const isCollapsed = state === "collapsed";

  const currentPath = location.pathname;
  
  const handleNavigation = (path: string) => {
    navigate(path);
    // Auto-collapse sidebar on mobile after navigation
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border min-w-[60px] z-50">
      <SidebarHeader className="pt-[calc(env(safe-area-inset-top,0px)+8px)]">
        <div className="flex items-center gap-1.5">
          <img 
            src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/logo.svg" 
            alt="Reservet Logo" 
            className={isCollapsed ? "h-7 w-auto" : "h-9 w-auto"}
          />
          {!isCollapsed && (
            <span className="font-semibold text-sidebar-foreground text-lg">Business</span>
          )}
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        {sidebarGroups.map((group, groupIndex) => (
          <SidebarGroup key={group.label}>
            {!isCollapsed && (
              <SidebarGroupLabel className="text-xs text-muted-foreground font-medium px-2">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPath === item.path;
                  
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={isCollapsed ? item.label : undefined}
                        className={isActive ? "bg-blue-50 text-primary hover:bg-blue-100" : ""}
                      >
                        <button onClick={() => handleNavigation(item.path)} className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 ${isActive ? "text-primary" : ""}`} />
                            {!isCollapsed && (
                              <span className={isActive ? "text-primary font-medium" : ""}>{item.label}</span>
                            )}
                          </div>
                          {!isCollapsed && (item as any).badge && (
                            <Badge className={(item as any).badge.className}>
                              {(item as any).badge.text}
                            </Badge>
                          )}
                        </button>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        {business && <PlanBadge plan={business.subscription_plan} isCollapsed={isCollapsed} />}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip={isCollapsed ? "Logout" : undefined}
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <button 
                onClick={async () => {
                  await supabase.auth.signOut();
                  navigate("/browse");
                }}
              >
                <LogOut className="text-destructive" />
                {!isCollapsed && <span>Logout</span>}
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export default function PortalLayout() {
  const [business, setBusiness] = useState<any>(null);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [pendingShopInvites, setPendingShopInvites] = useState<any[]>([]);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [showSetupMenu, setShowSetupMenu] = useState(false);
  const [bookingDate, setBookingDate] = useState<Date>(new Date());
  const [bookingTime, setBookingTime] = useState<string>("09:00");
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, needsPasswordChange, initialized } = useAuth();

  // Enable push notifications for the business
  usePushNotifications({ businessId: business?.id, enabled: !!business?.id });

  const currentPath = location.pathname;
  const totalNotifications = recentBookings.length + pendingShopInvites.length;

  // Load business data, recent bookings, and shop invites
  useEffect(() => {
    const loadBusinessData = async () => {
      if (user && !needsPasswordChange) {
        try {
          const { getUserBusiness, getBusinessAppointments, getPendingShopInvites } = await import("@/lib/portal-queries");
          const { business: businessData } = await getUserBusiness();
          setBusiness(businessData);
          
          if (businessData) {
            const [appointments, invites] = await Promise.all([
              getBusinessAppointments(businessData.id, 5),
              getPendingShopInvites(businessData.id)
            ]);
            setRecentBookings(appointments);
            setPendingShopInvites(invites);
          }
        } catch (error) {
          console.error('Error loading business:', error);
        }
      }
    };

    loadBusinessData();
  }, [user, needsPasswordChange]);

  // Real-time subscription for shop member changes
  useEffect(() => {
    if (!business?.id) return;

    const channel = supabase
      .channel('portal-shop-members')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shop_members',
          filter: `business_id=eq.${business.id}`
        },
        async () => {
          // Reload pending invites when shop_members changes
          const { getPendingShopInvites } = await import("@/lib/portal-queries");
          const invites = await getPendingShopInvites(business.id);
          setPendingShopInvites(invites);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [business?.id]);

  // Redirect to password change if needed
  useEffect(() => {
    if (!loading && needsPasswordChange && currentPath !== "/portal/password-change") {
      navigate("/portal/password-change");
    }
  }, [loading, needsPasswordChange, currentPath, navigate]);

  // Redirect to login if not authenticated (only after initialization)
  useEffect(() => {
    if (initialized && !loading && !user) {
      navigate("/business/sign-in");
    }
  }, [initialized, loading, user, navigate]);

  // Show loading while checking auth (wait for initialization)
  if (loading || !initialized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[hsl(213_100%_98%)] via-background to-[hsl(220_91%_96%)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render portal if user needs password change
  if (needsPasswordChange) {
    return null;
  }

  const handleCreateBooking = (date: Date, time?: string) => {
    setBookingDate(date);
    if (time) setBookingTime(time);
    setShowBookingDialog(true);
    toast.success("Opening booking dialog...");
  };

  const mobileNavItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/portal/dashboard" },
    { id: "calendar", label: "Calendar", icon: CalendarIcon, path: "/portal/calendar" },
    { id: "payments", label: "Payments", icon: CreditCard, path: "/portal/payments" },
    { id: "profile", label: "Profile", icon: Building2, path: "/portal/profile" },
    { id: "settings", label: "Settings", icon: Settings, path: "/portal/settings" },
  ];

  return (
    <OnboardingProvider businessId={business?.id || null}>
      <SidebarProvider defaultOpen={true}>
        <div className="min-h-screen bg-gradient-to-br from-[hsl(213_100%_98%)] via-background to-[hsl(220_91%_96%)] w-full flex">
          <AppSidebar business={business} onCreateBooking={handleCreateBooking} />
          <SidebarInset>
            {/* Safe area spacer for iOS PWA - matches header background */}
            <div 
              className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md"
              style={{ height: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
            />
            {/* Top Bar with Onboarding Banner */}
            <header 
              className="bg-background/80 backdrop-blur-md border-b border-border sticky z-40"
              style={{ top: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
            >
              {/* Onboarding Banner - inside sticky header */}
              <OnboardingBanner onClick={() => setShowSetupMenu(true)} />
            
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center space-x-2">
                <SidebarTrigger className="lg:flex" />
                
                {/* Notifications Bell - Show next to sidebar button on mobile */}
                <div className="md:hidden">
                  {business?.id && <NotificationBell businessId={business.id} />}
                </div>
                
                <div className="hidden md:block">
                  <h1 className="text-xl font-semibold text-brand-primary">
                    {currentPath === "/portal/upgrade" 
                      ? "Manage Plan" 
                      : sidebarGroups.flatMap(g => g.items).find(item => item.path === currentPath)?.label || "Dashboard"}
                  </h1>
                </div>
              </div>

              <div className="flex items-center space-x-2 md:space-x-3">
                {/* Notifications Bell - Desktop only (mobile is next to sidebar) */}
                <div className="hidden md:block">
                  {business?.id && <NotificationBell businessId={business.id} />}
                </div>

                {/* Profile Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center space-x-2 hover:bg-sidebar-accent h-auto py-2 px-2 md:px-3">
                      <Avatar className="w-8 h-8 md:w-9 md:h-9 border-2 border-border">
                        <AvatarImage 
                          src={business?.logo_url ? `${business.logo_url}?t=${Date.now()}` : ''} 
                          alt={business?.name || "Business logo"} 
                        />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs md:text-sm font-semibold">
                          {business?.name?.charAt(0) || 'B'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-left max-w-[120px] sm:max-w-[140px] md:max-w-none">
                        <p className="text-xs md:text-sm font-medium leading-tight truncate">{business?.name || 'Business'}</p>
                        <p className="text-[10px] md:text-xs text-muted-foreground leading-tight truncate">{user?.email}</p>
                      </div>
                      <ChevronDown className="w-3 h-3 md:w-4 md:h-4 text-muted-foreground hidden sm:block" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-background">
                    <div className="px-2 py-2 border-b">
                      <p className="text-sm font-medium">{business?.name || 'Business'}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                    <DropdownMenuItem onClick={() => navigate("/portal/profile")}>
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/portal/settings")}>
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={async () => {
                        await supabase.auth.signOut();
                        navigate("/browse");
                      }}
                      className="text-destructive focus:text-destructive focus:bg-destructive/10"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          {/* Content Area - pt accounts for safe area + header height, pb for mobile nav */}
          <main className="flex-1 overflow-auto pb-24 lg:pb-6 pt-[calc(env(safe-area-inset-top,0px)+12px)]">
            <Outlet />
          </main>

          {/* Mobile Bottom Tab Bar - Only visible on mobile */}
          <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border pb-[env(safe-area-inset-bottom)]">
            <div className="flex items-center justify-around px-2 py-2">
              {mobileNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                      isActive 
                        ? 'text-primary bg-primary/10' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
                    <span className={`text-[10px] font-medium ${isActive ? 'text-primary' : ''}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </SidebarInset>
      </div>

        {/* Quick Booking Dialog */}
        <QuickBookingDialog
          open={showBookingDialog}
          onOpenChange={setShowBookingDialog}
          initialDate={bookingDate}
          initialTime={bookingTime}
        />
        
        {/* Onboarding Setup Menu */}
        <OnboardingSetupMenu open={showSetupMenu} onClose={() => setShowSetupMenu(false)} />
        
        {/* Onboarding Tooltips */}
        <OnboardingTooltipManager />
        
        {/* Onboarding Completion Modal */}
        <OnboardingCompletionModal />
      </SidebarProvider>
    </OnboardingProvider>
  );
}