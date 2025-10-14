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
      { id: "breaks", label: "Holidays & Days Off", icon: Coffee, path: "/portal/breaks" },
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
    // Block reviews page
    if (path === "/portal/reviews") {
      toast.info("Reviews feature coming soon!");
      return;
    }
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
                        className={isActive ? "bg-primary/5 border-r-4 border-primary text-primary hover:bg-primary/10" : ""}
                      >
                        <button onClick={() => handleNavigation(item.path)} className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 ${isActive ? "text-primary" : ""}`} />
                            <span className={isActive ? "text-primary font-medium" : ""}>{item.label}</span>
                          </div>
                          {item.id === "reviews" && !isCollapsed && (
                            <Badge className="ml-2 bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs">Soon</Badge>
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
                  navigate("/");
                }}
              >
                <LogOut className="text-destructive" />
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
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [pendingShopInvites, setPendingShopInvites] = useState<any[]>([]);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [bookingDate, setBookingDate] = useState<Date>(new Date());
  const [bookingTime, setBookingTime] = useState<string>("09:00");
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, needsPasswordChange } = useAuth();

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

              <div className="flex items-center space-x-2 md:space-x-3">
                {/* Notifications Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="w-5 h-5" />
                      {totalNotifications > 0 && (
                        <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs bg-destructive text-destructive-foreground">
                          {totalNotifications > 9 ? '9+' : totalNotifications}
                        </Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80 bg-background">
                    <div className="p-4 border-b">
                      <h3 className="font-semibold text-sm">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {(recentBookings.length > 0 || pendingShopInvites.length > 0) ? (
                        <>
                          {/* Shop Invitations */}
                          {pendingShopInvites.length > 0 && (
                            <>
                              <div className="p-2">
                                <p className="text-xs font-medium text-muted-foreground px-2 py-1">Shop Invitations</p>
                                {pendingShopInvites.map((invite: any) => (
                                  <DropdownMenuItem 
                                    key={invite.shop_id} 
                                    className="flex items-start p-3 cursor-pointer hover:bg-orange-50/50"
                                    onClick={() => navigate("/portal/profile")}
                                  >
                                    <Avatar className="w-8 h-8 mr-3">
                                      <AvatarFallback className="bg-orange-100 text-orange-700 text-xs">
                                        {invite.shops?.name?.charAt(0) || 'S'}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium truncate">
                                        {invite.shops?.name}
                                      </p>
                                      <p className="text-xs text-muted-foreground truncate">
                                        Invited you to join their shop
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        {invite.shops?.city}
                                      </p>
                                    </div>
                                    <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-xs">
                                      Pending
                                    </Badge>
                                  </DropdownMenuItem>
                                ))}
                              </div>
                              {recentBookings.length > 0 && <DropdownMenuSeparator />}
                            </>
                          )}

                          {/* Recent Bookings */}
                          {recentBookings.length > 0 && (
                            <>
                              <div className="p-2">
                                <p className="text-xs font-medium text-muted-foreground px-2 py-1">Recent Bookings</p>
                                {recentBookings.slice(0, 5).map((booking: any) => (
                                  <DropdownMenuItem key={booking.id} className="flex items-start p-3 cursor-pointer">
                                    <Avatar className="w-8 h-8 mr-3">
                                      <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                        {booking.customers?.full_name?.charAt(0) || 'C'}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium truncate">
                                        {booking.customers?.full_name || 'Unknown Customer'}
                                      </p>
                                      <p className="text-xs text-muted-foreground truncate">
                                        {booking.services?.name}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        {new Date(booking.start_at).toLocaleDateString()}
                                      </p>
                                    </div>
                                    <Badge className={`text-xs ${
                                      booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-gray-100 text-gray-800'
                                    }`}>
                                      {booking.status}
                                    </Badge>
                                  </DropdownMenuItem>
                                ))}
                              </div>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="justify-center text-primary" onClick={() => navigate("/portal/bookings")}>
                                View all bookings
                              </DropdownMenuItem>
                            </>
                          )}
                        </>
                      ) : (
                        <div className="p-8 text-center">
                          <Bell className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">No notifications</p>
                        </div>
                      )}
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>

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
                        navigate("/");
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