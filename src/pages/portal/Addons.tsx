import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Tag, Trash2, Package, DollarSign, Clock } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    <Card key={addon.id} className="border-border hover:shadow-md transition-shadow">
      <CardContent className={isMobile ? "p-4" : "p-6"}>
        <div className="flex items-start justify-between gap-4">
          {/* Left: Addon Info */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className={isMobile ? "text-base font-bold" : "text-xl font-bold"}>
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
              {addon.description && (
                <p className="text-sm text-muted-foreground">
                  {addon.description}
                </p>
              )}
            </div>
            
            <div className="flex items-center gap-4 flex-wrap text-sm">
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">Price:</span>
                <span className="font-bold">£{addon.price}</span>
              </div>
              {addon.duration_min > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="font-semibold">+{addon.duration_min} min</span>
                </div>
              )}
              {addon.service_addons && addon.service_addons.length > 0 && !addon.apply_to_all && (
                <div className="flex items-center gap-1.5">
                  <span className="text-muted-foreground">Services:</span>
                  <span className="font-medium">
                    {addon.service_addons.slice(0, 2).map((sa: any) => sa.services?.name).join(', ')}
                    {addon.service_addons.length > 2 && ` +${addon.service_addons.length - 2} more`}
                  </span>
                </div>
              )}
            </div>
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
                  <AlertDialogAction onClick={() => handleDeleteAddon(addon.id, addon.name)}>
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
    <div className={isMobile ? "w-full" : "p-6 w-full"}>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className={`flex items-center justify-between ${isMobile ? 'px-4 pt-4' : ''}`}>
          <div>
            <h1 className={isMobile ? "text-2xl font-bold" : "text-3xl font-bold"}>Add-ons</h1>
            <p className="text-muted-foreground mt-1 text-sm">Optional extras for services</p>
          </div>
          <Button onClick={() => navigate('/portal/addons/add')} size={isMobile ? "sm" : "default"}>
            <Plus className="w-4 h-4 mr-2" />
            {isMobile ? "Add" : "Add Add-on"}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-3 ${isMobile ? 'px-4' : ''}`}>
          <Card className="border-border hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-foreground">
                    {addons.length}
                  </div>
                  <div className="text-sm font-medium text-muted-foreground">
                    Total Add-ons
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  <Package className="w-6 h-6 text-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-800 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                    {activeAddons.length}
                  </div>
                  <div className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    Active Add-ons
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-700 dark:text-blue-300" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-800 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                    {applyToAllAddons.length}
                  </div>
                  <div className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    Apply to All
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
                  <Tag className="w-6 h-6 text-blue-700 dark:text-blue-300" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className={`border-border ${isMobile ? 'mx-4' : ''}`}>
          <CardContent className={isMobile ? "p-3" : "p-4"}>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search add-ons..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Add-ons */}
        <Tabs defaultValue="all" className={`w-full ${isMobile ? 'px-4' : ''}`}>
          <TabsList className={`grid w-full grid-cols-3 ${isMobile ? 'overflow-x-auto' : 'max-w-2xl'}`}>
            <TabsTrigger value="all" className={isMobile ? "text-xs shrink-0" : ""}>All ({filteredAddons.length})</TabsTrigger>
            <TabsTrigger value="apply-to-all" className={isMobile ? "text-xs shrink-0" : ""}>All Svcs ({applyToAllAddons.length})</TabsTrigger>
            <TabsTrigger value="service-specific" className={isMobile ? "text-xs shrink-0" : ""}>Specific ({serviceSpecificAddons.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className={isMobile ? "mt-4" : "mt-6"}>
            {filteredAddons.length > 0 ? (
              <div className="space-y-3">
                {filteredAddons.map(renderAddonCard)}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                    <Package className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">No add-ons found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm ? "No add-ons match your search." : "Create add-ons to offer extras with your services."}
                  </p>
                  {!searchTerm && (
                    <Button onClick={() => navigate("/portal/addons/add")}>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Your First Add-on
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="apply-to-all" className={isMobile ? "mt-4" : "mt-6"}>
            {applyToAllAddons.length > 0 ? (
              <div className="space-y-3">
                {applyToAllAddons.map(renderAddonCard)}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">No add-ons that apply to all services</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="service-specific" className={isMobile ? "mt-4" : "mt-6"}>
            {serviceSpecificAddons.length > 0 ? (
              <div className="space-y-3">
                {serviceSpecificAddons.map(renderAddonCard)}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">No service-specific add-ons</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}