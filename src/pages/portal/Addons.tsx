import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Tag, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      loadData(); // Reload the data
    } catch (error) {
      console.error('Error deleting addon:', error);
      toast.error("Failed to delete add-on");
    }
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

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Add-ons</h1>
          <p className="text-muted-foreground">Manage optional extras for your services</p>
        </div>
        <Button 
          onClick={() => navigate('/portal/addons/add')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Add-on
        </Button>
      </div>

      {/* Search */}
      <Card className="bg-card border-card-border shadow-sm">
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
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="all">All ({filteredAddons.length})</TabsTrigger>
          <TabsTrigger value="apply-to-all">Apply to All ({applyToAllAddons.length})</TabsTrigger>
          <TabsTrigger value="service-specific">Service Specific ({serviceSpecificAddons.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {filteredAddons.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredAddons.map((addon) => (
                <Card key={addon.id} className="bg-card border-card-border shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{addon.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant={addon.active ? "default" : "secondary"}>
                              {addon.active ? "Active" : "Inactive"}
                            </Badge>
                            {addon.apply_to_all ? (
                              <Badge variant="outline" className="flex items-center gap-1">
                                <Tag className="w-3 h-3" />
                                All Services
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="flex items-center gap-1">
                                <Tag className="w-3 h-3" />
                                {addon.service_addons?.length || 0} Service(s)
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      {addon.description && (
                        <p className="text-sm text-muted-foreground">{addon.description}</p>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">£{addon.price}</p>
                          {addon.duration_min > 0 && (
                            <p className="text-xs text-muted-foreground">+{addon.duration_min} min</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/portal/addons/add?id=${addon.id}`)}
                          >
                            Edit
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm">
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
              ))}
            </div>
          ) : (
            <Card className="bg-card border-card-border shadow-sm">
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground mb-4">No add-ons found</p>
                <Button onClick={() => navigate("/portal/addons/add")}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Add-on
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="apply-to-all" className="mt-6">
          {applyToAllAddons.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {applyToAllAddons.map((addon) => (
                <Card key={addon.id} className="bg-card border-card-border shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{addon.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant={addon.active ? "default" : "secondary"}>
                              {addon.active ? "Active" : "Inactive"}
                            </Badge>
                            <Badge variant="outline" className="flex items-center gap-1">
                              <Tag className="w-3 h-3" />
                              All Services
                            </Badge>
                          </div>
                        </div>
                      </div>
                      {addon.description && (
                        <p className="text-sm text-muted-foreground">{addon.description}</p>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">£{addon.price}</p>
                          {addon.duration_min > 0 && (
                            <p className="text-xs text-muted-foreground">+{addon.duration_min} min</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/portal/addons/add?id=${addon.id}`)}
                          >
                            Edit
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm">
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
              ))}
            </div>
          ) : (
            <Card className="bg-card border-card-border shadow-sm">
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">No add-ons that apply to all services</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="service-specific" className="mt-6">
          {serviceSpecificAddons.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {serviceSpecificAddons.map((addon) => (
                <Card key={addon.id} className="bg-card border-card-border shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{addon.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant={addon.active ? "default" : "secondary"}>
                              {addon.active ? "Active" : "Inactive"}
                            </Badge>
                            <Badge variant="outline" className="flex items-center gap-1">
                              <Tag className="w-3 h-3" />
                              {addon.service_addons?.length || 0} Service(s)
                            </Badge>
                          </div>
                        </div>
                      </div>
                      {addon.description && (
                        <p className="text-sm text-muted-foreground">{addon.description}</p>
                      )}
                      {addon.service_addons && addon.service_addons.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Applies to:</p>
                          <div className="flex flex-wrap gap-1">
                            {addon.service_addons.map((sa: any) => (
                              <Badge key={sa.service_id} variant="secondary" className="text-xs">
                                {sa.services?.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">£{addon.price}</p>
                          {addon.duration_min > 0 && (
                            <p className="text-xs text-muted-foreground">+{addon.duration_min} min</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/portal/addons/add?id=${addon.id}`)}
                          >
                            Edit
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm">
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
              ))}
            </div>
          ) : (
            <Card className="bg-card border-card-border shadow-sm">
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">No service-specific add-ons</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
