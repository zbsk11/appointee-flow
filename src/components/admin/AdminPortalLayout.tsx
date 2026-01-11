import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  LayoutDashboard, 
  Building2,
  Store,
  Sliders,
  LogOut,
  ChevronDown,
  Shield,
  DollarSign,
  MessageSquare,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { isUserAdmin } from "@/lib/admin-queries";

const adminSidebarGroups = [
  {
    label: "OVERVIEW",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
      { id: "businesses", label: "Businesses", icon: Building2, path: "/admin/businesses" },
      { id: "shops", label: "Shops", icon: Store, path: "/admin/shops" },
      { id: "sliders", label: "Featured Content", icon: Sliders, path: "/admin/sliders" },
      { id: "activity", label: "Activity", icon: Activity, path: "/admin/activity" },
    ]
  },
  {
    label: "OPERATIONS",
    items: [
      { id: "financials", label: "Financials", icon: DollarSign, path: "/admin/financials" },
      { id: "support", label: "Support Tickets", icon: MessageSquare, path: "/admin/support" },
    ]
  }
];

// Mobile bottom navigation items
const mobileNavItems = [
  { id: "dashboard", label: "Home", icon: LayoutDashboard, path: "/admin/dashboard" },
  { id: "businesses", label: "Business", icon: Building2, path: "/admin/businesses" },
  { id: "shops", label: "Shops", icon: Store, path: "/admin/shops" },
  { id: "activity", label: "Activity", icon: Activity, path: "/admin/activity" },
  { id: "financials", label: "Finance", icon: DollarSign, path: "/admin/financials" },
];

function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const currentPath = location.pathname;

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-destructive rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-destructive-foreground" />
          </div>
          {!isCollapsed && (
            <div>
              <h2 className="font-bold text-sidebar-foreground text-sm">Reservet</h2>
              <p className="text-xs text-muted-foreground">Admin Portal</p>
            </div>
          )}
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        {adminSidebarGroups.map((group) => (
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
                        className={isActive ? "bg-destructive/5 border-r-4 border-destructive text-destructive hover:bg-destructive/10" : ""}
                      >
                        <button onClick={() => navigate(item.path)} className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 ${isActive ? "text-destructive" : ""}`} />
                            <span className={isActive ? "text-destructive font-medium" : ""}>{item.label}</span>
                          </div>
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
        <div className="p-3 bg-destructive/10 rounded-lg mb-2">
          <Badge variant="destructive" className="w-full justify-center">
            <Shield className="w-3 h-3 mr-1" />
            {!isCollapsed && "Admin Access"}
          </Badge>
        </div>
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

function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border z-50 md:hidden safe-area-bottom">
      <div className="flex items-center justify-around py-2">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;
          
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center py-2 px-3 min-w-[60px] ${
                isActive ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-destructive" : ""}`} />
              <span className={`text-[10px] mt-1 ${isActive ? "font-medium" : ""}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default function AdminPortalLayout() {
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const isMobile = useIsMobile();
  const currentPath = location.pathname;

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (user) {
        const adminStatus = await isUserAdmin();
        setIsAdmin(adminStatus);
        
        if (!adminStatus) {
          navigate("/");
        }
      }
    };

    if (!loading) {
      checkAdminStatus();
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [loading, user, navigate]);

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-destructive/5 via-background to-destructive/10 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-12 h-12 text-destructive mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  // Mobile layout - clean app-like experience
  if (isMobile) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        {/* Minimal mobile header */}
        <header className="bg-background border-b border-border sticky top-0 z-40 safe-area-top">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-destructive rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-destructive-foreground" />
              </div>
              <h1 className="text-lg font-semibold text-destructive">
                {adminSidebarGroups.flatMap(g => g.items).find(item => item.path === currentPath)?.label || "Dashboard"}
              </h1>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <Avatar className="w-8 h-8 border-2 border-destructive">
                    <AvatarFallback className="bg-destructive text-destructive-foreground text-xs font-semibold">
                      A
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-background">
                <div className="px-2 py-2 border-b">
                  <p className="text-sm font-medium">Administrator</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => navigate("/admin/support")}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Support Tickets
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => navigate("/admin/sliders")}
                >
                  <Sliders className="mr-2 h-4 w-4" />
                  Featured Content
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
        </header>

        {/* Main content with bottom padding for nav */}
        <main className="flex-1 overflow-auto pb-20">
          <Outlet />
        </main>

        {/* Mobile bottom navigation */}
        <MobileBottomNav />
      </div>
    );
  }

  // Desktop layout with sidebar
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen bg-gradient-to-br from-destructive/5 via-background to-destructive/10 w-full flex">
        <AdminSidebar />
        <SidebarInset>
          <header className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-40">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center space-x-4">
                <SidebarTrigger className="lg:flex" />
                <div>
                  <h1 className="text-xl font-semibold text-destructive">
                    {adminSidebarGroups.flatMap(g => g.items).find(item => item.path === currentPath)?.label || "Dashboard"}
                  </h1>
                </div>
              </div>

              <div className="flex items-center space-x-2 md:space-x-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center space-x-2 hover:bg-sidebar-accent h-auto py-2 px-2 md:px-3">
                      <Avatar className="w-8 h-8 md:w-9 md:h-9 border-2 border-destructive">
                        <AvatarFallback className="bg-destructive text-destructive-foreground text-xs md:text-sm font-semibold">
                          A
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-left max-w-[120px] sm:max-w-[140px] md:max-w-none">
                        <p className="text-xs md:text-sm font-medium leading-tight truncate">Admin</p>
                        <p className="text-[10px] md:text-xs text-muted-foreground leading-tight truncate">{user?.email}</p>
                      </div>
                      <ChevronDown className="w-3 h-3 md:w-4 md:h-4 text-muted-foreground hidden sm:block" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-background">
                    <div className="px-2 py-2 border-b">
                      <p className="text-sm font-medium">Administrator</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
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

          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
