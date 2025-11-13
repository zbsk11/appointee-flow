import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Tag, Trash2, Package, PoundSterling, Clock } from "lucide-react";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getUserBusiness, getBusinessAddons, deleteAddon } from "@/lib/portal-queries";
import { toast } from "sonner";

export default function Addons() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [business, setBusiness] = useState<any>(null);
  const [addons, setAddons] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const categoryRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const addonsData = await getBusinessAddons(businessData.id);
        setAddons(addonsData);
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

  const scrollToCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    const element = categoryRefs.current[categoryId];
    if (element) {
      const yOffset = -100;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleDeleteAddon = async (addonId: string, addonName: string) => {
    try {
      await deleteAddon(addonId);
      toast.success(`Deleted "${addonName}"`);
      loadData();
    } catch (error) {
      console.error('Error deleting addon:', error);
      toast.error("Failed to delete add-on");
    }
  };

  const activeAddons = addons.filter(a => a.active);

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

  const renderAddonCard = (addon: any) => (
    <Card key={addon.id} className="border-border hover:shadow-lg transition-all">
      <CardContent className={isMobile ? "p-4" : "p-5"}>
        <div className="flex items-start justify-between gap-4">
          {/* Left: Addon Info */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className={isMobile ? "text-base font-bold" : "text-lg font-bold"}>
                {addon.name}
              </h3>
              {addon.apply_to_all ? (
                <Badge variant="outline" className="text-xs font-normal">
                  All Services
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs font-normal">
                  {addon.service_addons?.length || 0} Service{addon.service_addons?.length !== 1 ? 's' : ''}
                </Badge>
              )}
            </div>
            
            <p className="text-sm text-muted-foreground">
              {addon.duration_min > 0 ? `${addon.duration_min} mins` : 'No duration'}
            </p>
            
            <p className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>
              £{addon.price}
            </p>
            
            {addon.description && (
              <p className="text-sm text-muted-foreground pt-1">
                {addon.description}
              </p>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/portal/addons/add?id=${addon.id}`)}
              className="h-9"
            >
              Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-9 w-9 p-0 text-destructive hover:text-destructive hover:bg-destructive/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Add-on</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{addon.name}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDeleteAddon(addon.id, addon.name)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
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
            {!isMobile && <p className="text-muted-foreground mt-1">Optional extras for your services</p>}
          </div>
          <Button onClick={() => navigate('/portal/addons/add')} size={isMobile ? "sm" : "default"}>
            <Plus className="w-4 h-4 mr-2" />
            {isMobile ? "Add" : "Add Add-on"}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className={isMobile ? "grid grid-cols-3 gap-2" : "grid grid-cols-1 md:grid-cols-3 gap-4"}>
          <Card className="border-border hover:shadow-md transition-shadow">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-foreground" : "text-3xl font-bold text-foreground"}>
                    {addons.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-muted-foreground" : "text-sm font-medium text-muted-foreground"}>
                    {isMobile ? "Add-ons" : "Total Add-ons"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-800 hover:shadow-md transition-shadow">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-blue-700 dark:text-blue-300" : "text-3xl font-bold text-blue-700 dark:text-blue-300"}>
                    {activeAddons.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-blue-600 dark:text-blue-400" : "text-sm font-medium text-blue-600 dark:text-blue-400"}>
                    Active
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-800 hover:shadow-md transition-shadow">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-blue-700 dark:text-blue-300" : "text-3xl font-bold text-blue-700 dark:text-blue-300"}>
                    {applyToAllAddons.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-blue-600 dark:text-blue-400" : "text-sm font-medium text-blue-600 dark:text-blue-400"}>
                    {isMobile ? "All Svcs" : "Apply to All"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className={isMobile ? "absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" : "absolute left-3 top-3 w-4 h-4 text-muted-foreground"} />
          <Input
            placeholder="Search add-ons..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={isMobile ? "pl-8 h-9 text-sm" : "pl-10"}
          />
        </div>

        {/* Category Tabs */}
        <div className="sticky top-0 z-10 bg-background pb-2 border-b border-border">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <Button
              variant={activeCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setActiveCategory("all");
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="whitespace-nowrap"
            >
              All ({filteredAddons.length})
            </Button>
            {applyToAllAddons.length > 0 && (
              <Button
                variant={activeCategory === "apply-to-all" ? "default" : "outline"}
                size="sm"
                onClick={() => scrollToCategory("apply-to-all")}
                className="whitespace-nowrap"
              >
                All Services ({applyToAllAddons.length})
              </Button>
            )}
            {serviceSpecificAddons.length > 0 && (
              <Button
                variant={activeCategory === "service-specific" ? "default" : "outline"}
                size="sm"
                onClick={() => scrollToCategory("service-specific")}
                className="whitespace-nowrap"
              >
                Service-Specific ({serviceSpecificAddons.length})
              </Button>
            )}
          </div>
        </div>

        {/* Add-ons List Grouped */}
        {filteredAddons.length > 0 ? (
          <div className="space-y-8">
            {/* Apply to All Add-ons */}
            {applyToAllAddons.length > 0 && (
              <div 
                ref={(el) => (categoryRefs.current["apply-to-all"] = el)}
                className="space-y-3"
              >
                <h2 className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
                  All Services
                </h2>
                <div className="space-y-3">
                  {applyToAllAddons.map(renderAddonCard)}
                </div>
              </div>
            )}

            {/* Service-Specific Add-ons */}
            {serviceSpecificAddons.length > 0 && (
              <div 
                ref={(el) => (categoryRefs.current["service-specific"] = el)}
                className="space-y-3"
              >
                <h2 className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
                  Service-Specific Add-ons
                </h2>
                <div className="space-y-3">
                  {serviceSpecificAddons.map(renderAddonCard)}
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
  );
}