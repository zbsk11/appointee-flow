import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Trash2, Package, MoreVertical, Edit } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getUserBusiness, getBusinessAddons, getBusinessServices, deleteAddon } from "@/lib/portal-queries";
import { toast } from "sonner";

export default function Addons() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [business, setBusiness] = useState<any>(null);
  const [addons, setAddons] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string, name: string } | null>(null);
  const categoryRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const [addonsData, servicesData] = await Promise.all([
          getBusinessAddons(businessData.id),
          getBusinessServices(businessData.id)
        ]);
        setAddons(addonsData);
        setServices(servicesData);
      }
    } catch (error) {
      console.error('Error loading addons:', error);
      toast.error("Failed to load addons");
    } finally {
      setLoading(false);
    }
  };

  const filteredAddons = addons.filter(addon =>
    addon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    addon.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const applyToAllAddons = filteredAddons.filter(addon => addon.apply_to_all);
  const serviceSpecificAddons = filteredAddons.filter(addon => !addon.apply_to_all);

  // Group service-specific addons by service
  const getAddonsByService = () => {
    const grouped: { [serviceId: string]: { service: any, addons: any[] } } = {};
    
    serviceSpecificAddons.forEach(addon => {
      if (addon.service_addons && addon.service_addons.length > 0) {
        addon.service_addons.forEach((sa: any) => {
          const service = services.find(s => s.id === sa.service_id);
          if (service) {
            if (!grouped[service.id]) {
              grouped[service.id] = { service, addons: [] };
            }
            if (!grouped[service.id].addons.find(a => a.id === addon.id)) {
              grouped[service.id].addons.push(addon);
            }
          }
        });
      }
    });
    
    return grouped;
  };

  const addonsByService = getAddonsByService();

  const scrollToCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    const element = categoryRefs.current[categoryId];
    if (element) {
      const yOffset = -100;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleDeleteClick = (addon: any) => {
    setItemToDelete({ id: addon.id, name: addon.name });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    
    try {
      await deleteAddon(itemToDelete.id);
      toast.success(`Deleted "${itemToDelete.name}"`);
      setDeleteDialogOpen(false);
      setItemToDelete(null);
      loadData();
    } catch (error) {
      console.error('Error deleting addon:', error);
      toast.error("Failed to delete add-on");
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
    }
    return `${minutes}min`;
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const renderAddonCard = (addon: any, isServiceSpecific: boolean = false) => (
    <Card 
      key={addon.id} 
      className={`group transition-all hover:shadow-md ${
        isServiceSpecific 
          ? 'border-l-4 border-l-sky-300 bg-sky-50/30 dark:bg-sky-950/10' 
          : 'border-l-4 border-l-violet-300 bg-violet-50/30 dark:bg-violet-950/10'
      }`}
    >
      <CardContent className={isMobile ? "p-3" : "p-4"}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className={isMobile ? "font-semibold text-sm" : "font-semibold"}>{addon.name}</h3>
              {!isServiceSpecific && (
                <Badge variant="secondary" className="text-[10px] h-5 bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300">
                  All Services
                </Badge>
              )}
            </div>
            
            <div className={isMobile ? "flex items-center gap-2 text-xs text-muted-foreground" : "flex items-center gap-3 text-sm text-muted-foreground"}>
              <span className="font-medium text-foreground">£{addon.price}</span>
              {addon.duration_min > 0 && (
                <>
                  <span>•</span>
                  <span>{formatDuration(addon.duration_min)}</span>
                </>
              )}
            </div>
            
            {addon.description && (
              <p className={isMobile ? "text-xs text-muted-foreground mt-1 line-clamp-2" : "text-sm text-muted-foreground mt-1.5 line-clamp-2"}>
                {addon.description}
              </p>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover">
              <DropdownMenuItem onClick={() => navigate(`/portal/addons/add?id=${addon.id}`)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => handleDeleteClick(addon)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className={isMobile ? "p-3 w-full" : "p-6 w-full"}>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className={isMobile ? "text-xl font-bold" : "text-3xl font-bold"}>Add-ons</h1>
            {!isMobile && <p className="text-muted-foreground mt-1">Optional extras customers can add to their bookings</p>}
          </div>
          <Button onClick={() => navigate('/portal/addons/add')} size={isMobile ? "sm" : "default"}>
            <Plus className="w-4 h-4 mr-2" />
            {isMobile ? "Add" : "Add Add-on"}
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className={isMobile ? "absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" : "absolute left-3 top-3 w-4 h-4 text-muted-foreground"} />
          <Input
            placeholder="Search add-on name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={isMobile ? "pl-8 h-9 text-sm" : "pl-10"}
          />
        </div>

        {/* Main Content - Sidebar + Addons */}
        <div className={isMobile ? "space-y-6" : "flex gap-8"}>
          {/* Categories Sidebar */}
          <div className={isMobile ? "space-y-2" : "w-64 shrink-0"}>
            <div className={isMobile ? "" : "sticky top-4"}>
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-semibold text-sm mb-3">Categories</h3>
                <div className="space-y-1">
                  {/* All addons */}
                  <button
                    onClick={() => {
                      setActiveCategory("all");
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                      activeCategory === "all" 
                        ? "bg-primary/10 text-primary font-medium" 
                        : "hover:bg-muted text-foreground"
                    }`}
                  >
                    <span>All add-ons</span>
                    <span className="text-muted-foreground text-xs">{filteredAddons.length}</span>
                  </button>

                  {/* All Services */}
                  {applyToAllAddons.length > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full shrink-0 bg-violet-300" />
                      <button
                        onClick={() => scrollToCategory("all-services")}
                        className={`flex-1 flex items-center justify-between px-2 py-2 rounded-md text-sm transition-colors ${
                          activeCategory === "all-services" 
                            ? "bg-primary/10 text-primary font-medium" 
                            : "hover:bg-muted text-foreground"
                        }`}
                      >
                        <span className="truncate">All Services</span>
                        <span className="text-muted-foreground text-xs">{applyToAllAddons.length}</span>
                      </button>
                    </div>
                  )}

                  {/* Service-specific grouped */}
                  {Object.entries(addonsByService).map(([serviceId, { service, addons: serviceAddons }]) => (
                    <div key={serviceId} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full shrink-0 bg-sky-300" />
                      <button
                        onClick={() => scrollToCategory(`service-${serviceId}`)}
                        className={`flex-1 flex items-center justify-between px-2 py-2 rounded-md text-sm transition-colors ${
                          activeCategory === `service-${serviceId}` 
                            ? "bg-primary/10 text-primary font-medium" 
                            : "hover:bg-muted text-foreground"
                        }`}
                      >
                        <span className="truncate">{service.name}</span>
                        <span className="text-muted-foreground text-xs">{serviceAddons.length}</span>
                      </button>
                    </div>
                  ))}

                  {/* Unlinked service-specific */}
                  {serviceSpecificAddons.filter(a => !a.service_addons || a.service_addons.length === 0).length > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full shrink-0 bg-muted-foreground/30" />
                      <button
                        onClick={() => scrollToCategory("unlinked")}
                        className={`flex-1 flex items-center justify-between px-2 py-2 rounded-md text-sm transition-colors ${
                          activeCategory === "unlinked" 
                            ? "bg-primary/10 text-primary font-medium" 
                            : "hover:bg-muted text-foreground"
                        }`}
                      >
                        <span>Unlinked</span>
                        <span className="text-muted-foreground text-xs">
                          {serviceSpecificAddons.filter(a => !a.service_addons || a.service_addons.length === 0).length}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Addons List */}
          <div className="flex-1 min-w-0">
            {filteredAddons.length > 0 ? (
              <div className="space-y-8">
                {/* All Services Addons */}
                {applyToAllAddons.length > 0 && (
                  <div 
                    ref={(el) => (categoryRefs.current["all-services"] = el)}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-violet-300" />
                      <h2 className="text-sm font-semibold text-foreground">All Services</h2>
                      <span className="text-xs text-muted-foreground">({applyToAllAddons.length})</span>
                    </div>
                    <div className="space-y-2">
                      {applyToAllAddons.map(addon => renderAddonCard(addon, false))}
                    </div>
                  </div>
                )}

                {/* Service-Specific Addons grouped by service */}
                {Object.entries(addonsByService).map(([serviceId, { service, addons: serviceAddons }]) => (
                  <div 
                    key={serviceId}
                    ref={(el) => (categoryRefs.current[`service-${serviceId}`] = el)}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-sky-300" />
                      <h2 className="text-sm font-semibold text-foreground">{service.name}</h2>
                      <span className="text-xs text-muted-foreground">({serviceAddons.length})</span>
                    </div>
                    <div className="space-y-2">
                      {serviceAddons.map(addon => renderAddonCard(addon, true))}
                    </div>
                  </div>
                ))}

                {/* Unlinked service-specific addons */}
                {serviceSpecificAddons.filter(a => !a.service_addons || a.service_addons.length === 0).length > 0 && (
                  <div 
                    ref={(el) => (categoryRefs.current["unlinked"] = el)}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-muted-foreground/30" />
                      <h2 className="text-sm font-semibold text-foreground">Unlinked</h2>
                      <span className="text-xs text-muted-foreground">
                        ({serviceSpecificAddons.filter(a => !a.service_addons || a.service_addons.length === 0).length})
                      </span>
                    </div>
                    <div className="space-y-2">
                      {serviceSpecificAddons
                        .filter(a => !a.service_addons || a.service_addons.length === 0)
                        .map(addon => renderAddonCard(addon, true))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Card className="border-border">
                <CardContent className="p-12 text-center">
                  <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No add-ons found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm ? 'Try adjusting your search' : 'Create add-ons to offer extras with your services'}
                  </p>
                  <Button onClick={() => navigate('/portal/addons/add')}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Add-on
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the add-on "{itemToDelete?.name}". This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
