import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { 
  LayoutDashboard, 
  Calendar as CalendarIcon, 
  Wrench,
  Plus,
  DollarSign,
  Clock,
  Coffee,
  CreditCard,
  Star,
  Building2,
  Settings,
  LogOut,
  Bell,
  User,
  ChevronDown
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
import SidebarCalendar from "./SidebarCalendar";
import PlanBadge from "./PlanBadge";
import QuickBookingDialog from "./QuickBookingDialog";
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
      { id: "pricing", label: "Smart Pricing", icon: DollarSign, path: "/portal/pricing" },
      { id: "timings", label: "Opening Hours", icon: Clock, path: "/portal/timings" },
      { id: "breaks", label: "Breaks & Days Off", icon: Coffee, path: "/portal/breaks" },
    ]
  },
  {
    label: "BUSINESS",
    items: [
      { id: "payments", label: "Payments", icon: CreditCard, path: "/portal/payments" },
      { id: "reviews", label: "Reviews", icon: Star, path: "/portal/reviews" },
      { id: "profile", label: "Business Profile", icon: Building2, path: "/portal/profile" },
      { id: "settings", label: "Settings", icon: Settings, path: "/portal/settings" },
    ]
  }
];

function AppSidebar({ business, onCreateBooking }: { business: any, onCreateBooking: (date: Date, time?: string) => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const currentPath = location.pathname;
  
  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-sm font-bold text-primary-foreground">R</span>
          </div>
          {!isCollapsed && (
            <div>
              <h2 className="font-bold text-sidebar-foreground text-sm">Reservet</h2>
              <p className="text-xs text-muted-foreground">Business Portal</p>
            </div>
          )}
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        {sidebarGroups.map((group, groupIndex) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-xs text-muted-foreground font-medium px-2">
              {group.label}
            </SidebarGroupLabel>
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
                      >
                        <button onClick={() => handleNavigation(item.path)}>
                          <Icon className={isActive ? "text-primary" : ""} />
                          <span>{item.label}</span>
                        </button>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {!isCollapsed && (
          <>
            <Separator className="my-2" />
            <SidebarGroup>
              <SidebarGroupContent className="px-0 space-y-3">
                <SidebarCalendar onDateSelect={(date) => navigate("/portal/calendar")} />
                <PlanBadge plan="free" />
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip={isCollapsed ? "Logout" : undefined}
            >
              <button 
                onClick={async () => {
                  await supabase.auth.signOut();
                  navigate("/");
                }}
              >
                <LogOut />
                <span>Logout</span>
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
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [bookingDate, setBookingDate] = useState<Date>(new Date());
  const [bookingTime, setBookingTime] = useState<string>("09:00");
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, needsPasswordChange } = useAuth();

  const currentPath = location.pathname;

  // Load business data
  useEffect(() => {
    const loadBusinessData = async () => {
      if (user && !needsPasswordChange) {
        try {
          const { getUserBusiness } = await import("@/lib/portal-queries");
          const { business: businessData } = await getUserBusiness();
          setBusiness(businessData);
        } catch (error) {
          console.error('Error loading business:', error);
        }
      }
    };

    loadBusinessData();
  }, [user, needsPasswordChange]);

  // Redirect to password change if needed
  useEffect(() => {
    if (!loading && needsPasswordChange && currentPath !== "/portal/password-change") {
      navigate("/portal/password-change");
    }
  }, [loading, needsPasswordChange, currentPath, navigate]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [loading, user, navigate]);

  // Show loading while checking auth
  if (loading) {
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

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen bg-gradient-to-br from-[hsl(213_100%_98%)] via-background to-[hsl(220_91%_96%)] w-full flex">
        <AppSidebar business={business} onCreateBooking={handleCreateBooking} />
        <SidebarInset>
          {/* Top Bar */}
          <header className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-40">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center space-x-4">
                <SidebarTrigger className="lg:flex" />
                
                <div>
                  <h1 className="text-xl font-semibold text-brand-primary">
                    {sidebarGroups.flatMap(g => g.items).find(item => item.path === currentPath)?.label || "Dashboard"}
                  </h1>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                {/* Notifications */}
                <Button variant="ghost" size="sm" className="relative">
                  <Bell className="w-5 h-5" />
                  <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 text-xs bg-destructive text-destructive-foreground">
                    3
                  </Badge>
                </Button>

                {/* Profile Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center space-x-2 hover:bg-sidebar-accent">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                          {business?.name?.charAt(0) || 'B'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="hidden md:block text-left">
                        <p className="text-sm font-medium">{business?.name || 'Business'}</p>
                        <p className="text-xs text-muted-foreground">Business Owner</p>
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem>
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={async () => {
                      await supabase.auth.signOut();
                      navigate("/");
                    }}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </SidebarInset>
      </div>

      {/* Quick Booking Dialog */}
      <QuickBookingDialog
        open={showBookingDialog}
        onOpenChange={setShowBookingDialog}
        initialDate={bookingDate}
        initialTime={bookingTime}
      />
    </SidebarProvider>
  );
}