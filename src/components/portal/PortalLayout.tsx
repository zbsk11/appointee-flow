import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { 
  LayoutDashboard, 
  Calendar, 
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
  Menu,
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
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import CalendarSidebar from "./CalendarSidebar";
import QuickBookingDialog from "./QuickBookingDialog";
import { toast } from "sonner";

const sidebarItems = [
  { 
    id: "dashboard", 
    label: "Dashboard", 
    icon: LayoutDashboard, 
    path: "/portal/dashboard" 
  },
  { 
    id: "bookings", 
    label: "Bookings", 
    icon: Calendar, 
    path: "/portal/bookings" 
  },
  { 
    id: "services", 
    label: "Services", 
    icon: Wrench, 
    path: "/portal/services" 
  },
  { 
    id: "addons", 
    label: "Add-ons", 
    icon: Plus, 
    path: "/portal/addons" 
  },
  { 
    id: "pricing", 
    label: "Smart Pricing", 
    icon: DollarSign, 
    path: "/portal/pricing" 
  },
  { 
    id: "timings", 
    label: "Opening Hours", 
    icon: Clock, 
    path: "/portal/timings" 
  },
  { 
    id: "breaks", 
    label: "Breaks & Days Off", 
    icon: Coffee, 
    path: "/portal/breaks" 
  },
  { 
    id: "payments", 
    label: "Payments", 
    icon: CreditCard, 
    path: "/portal/payments" 
  },
  { 
    id: "reviews", 
    label: "Reviews", 
    icon: Star, 
    path: "/portal/reviews" 
  },
  { 
    id: "profile", 
    label: "Business Profile", 
    icon: Building2, 
    path: "/portal/profile" 
  },
  { 
    id: "settings", 
    label: "Settings", 
    icon: Settings, 
    path: "/portal/settings" 
  },
];

export default function PortalLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  const handleNavigation = (path: string) => {
    navigate(path);
    setSidebarOpen(false);
  };

  const handleCreateBooking = (date: Date, time?: string) => {
    setBookingDate(date);
    if (time) setBookingTime(time);
    setShowBookingDialog(true);
    toast.success("Opening booking dialog...");
  };

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <span className="text-lg font-bold text-primary-foreground">R</span>
          </div>
          <div>
            <h2 className="font-bold text-sidebar-foreground">Reservet</h2>
            <p className="text-xs text-muted-foreground">Business Portal</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.path)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group ${
                isActive 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <Icon className={`w-5 h-5 transition-colors ${
                isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
              }`} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-sidebar-border">
        <button 
          onClick={async () => {
            await supabase.auth.signOut();
            navigate("/");
          }}
          className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-left text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 text-muted-foreground group-hover:text-sidebar-accent-foreground" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[hsl(213_100%_98%)] via-background to-[hsl(220_91%_96%)]">
      <div className="flex h-screen">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-50">
          <div className="flex flex-col flex-grow bg-sidebar border-r border-sidebar-border shadow-sm">
            <Sidebar />
          </div>
        </div>

        {/* Mobile Sidebar */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="p-0 w-64">
            <div className="bg-sidebar h-full">
              <Sidebar mobile />
            </div>
          </SheetContent>
        </Sheet>

        {/* Main Content */}
        <div className="flex-1 lg:pl-64">
          {/* Top Bar */}
          <header className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-40">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center space-x-4">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="lg:hidden"
                      onClick={() => setSidebarOpen(true)}
                    >
                      <Menu className="w-5 h-5" />
                    </Button>
                  </SheetTrigger>
                </Sheet>
                
                <div>
                  <h1 className="text-xl font-semibold text-brand-primary">
                    {sidebarItems.find(item => item.path === currentPath)?.label || "Dashboard"}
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
          <div className="flex min-h-[calc(100vh-73px)]">
            {/* Main Content */}
            <main className="flex-1 overflow-auto">
              <Outlet />
            </main>

            {/* Calendar Sidebar */}
            <div className="hidden xl:block w-80 border-l border-border bg-muted/30 p-4">
              <CalendarSidebar onCreateBooking={handleCreateBooking} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Booking Dialog */}
      <QuickBookingDialog
        open={showBookingDialog}
        onOpenChange={setShowBookingDialog}
        initialDate={bookingDate}
        initialTime={bookingTime}
      />
    </div>
  );
}