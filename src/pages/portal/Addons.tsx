import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Tag, Trash2, Package, DollarSign, Clock } from "lucide-react";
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
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg truncate">{addon.name}</h3>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <Badge variant={addon.active ? "default" : "secondary"} className={addon.active ? "bg-emerald-500" : ""}>
                  {addon.active ? "Active" : "Inactive"}
                </Badge>
                {addon.apply_to_all ? (
                  <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    All Services
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800 flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    {addon.service_addons?.length || 0} Service(s)
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          {addon.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{addon.description}</p>
          )}
          
          {addon.service_addons && addon.service_addons.length > 0 && !addon.apply_to_all && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Applies to:</p>
              <div className="flex flex-wrap gap-1">
                {addon.service_addons.slice(0, 3).map((sa: any) => (
                  <Badge key={sa.service_id} variant="secondary" className="text-xs">
                    {sa.services?.name}
                  </Badge>
                ))}
                {addon.service_addons.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{addon.service_addons.length - 3} more
                  </Badge>
                )}
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 px-2 py-1 bg-emerald-50 dark:bg-emerald-950/30 rounded-md">
                <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">£{addon.price}</span>
              </div>
              {addon.duration_min > 0 && (
                <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 dark:bg-blue-950/30 rounded-md">
                  <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300">+{addon.duration_min}min</span>
                </div>
              )}
            </div>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/portal/addons/add?id=${addon.id}`)}
                className="h-8"
              >
                Edit
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" className="h-8 w-8 p-0">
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
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Add-ons</h1>
            <p className="text-muted-foreground mt-1">Manage optional extras for your services</p>
          </div>
          <Button onClick={() => navigate('/portal/addons/add')}>
            <Plus className="w-4 h-4 mr-2" />
            Add Add-on
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                    {addons.length}
                  </div>
                  <div className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    Total Add-ons
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
                  <Package className="w-6 h-6 text-blue-700 dark:text-blue-300" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950/20 dark:to-emerald-900/20 border-emerald-200 dark:border-emerald-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-300">
                    {activeAddons.length}
                  </div>
                  <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    Active Add-ons
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-emerald-200 dark:bg-emerald-800 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-emerald-700 dark:text-emerald-300" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-violet-50 to-violet-100 dark:from-violet-950/20 dark:to-violet-900/20 border-violet-200 dark:border-violet-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-violet-700 dark:text-violet-300">
                    {applyToAllAddons.length}
                  </div>
                  <div className="text-sm font-medium text-violet-600 dark:text-violet-400">
                    Apply to All
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-violet-200 dark:bg-violet-800 flex items-center justify-center">
                  <Tag className="w-6 h-6 text-violet-700 dark:text-violet-300" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="border-border">
          <CardContent className="p-4">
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
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full max-w-2xl grid-cols-3">
            <TabsTrigger value="all">All ({filteredAddons.length})</TabsTrigger>
            <TabsTrigger value="apply-to-all">Apply to All ({applyToAllAddons.length})</TabsTrigger>
            <TabsTrigger value="service-specific">Service Specific ({serviceSpecificAddons.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            {filteredAddons.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredAddons.map(renderAddonCard)}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-blue-50 dark:bg-blue-950/30 rounded-full flex items-center justify-center">
                    <Package className="w-8 h-8 text-blue-600 dark:text-blue-400" />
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

          <TabsContent value="apply-to-all" className="mt-6">
            {applyToAllAddons.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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

          <TabsContent value="service-specific" className="mt-6">
            {serviceSpecificAddons.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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