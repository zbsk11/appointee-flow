import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Edit, Trash2, Tag, Link2, Wrench, DollarSign, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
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
import { getUserBusiness, getBusinessServices, getBusinessServiceCategories, updateService, deleteService, deleteCategory, createCategory } from "@/lib/portal-queries";
import { toast } from "sonner";

export default function Services() {
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'service' | 'category', id: string, name: string } | null>(null);
  const [createCategoryOpen, setCreateCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("all");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const [servicesData, categoriesData] = await Promise.all([
          getBusinessServices(businessData.id),
          getBusinessServiceCategories(businessData.id)
        ]);
        setServices(servicesData);
        setCategories(categoriesData);
      }
    } catch (error) {
      console.error('Error loading services:', error);
      toast.error("Failed to load services");
    } finally {
      setLoading(false);
    }
  };

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleServiceStatus = async (service: any) => {
    try {
      await updateService(service.id, { active: !service.active });
      toast.success(`Service ${service.active ? 'deactivated' : 'activated'}`);
      loadData();
    } catch (error) {
      console.error('Error updating service:', error);
      toast.error("Failed to update service");
    }
  };

  const handleDetachCategory = async (serviceId: string) => {
    try {
      await updateService(serviceId, { category_id: null as any });
      toast.success("Service detached from category");
      loadData();
    } catch (error) {
      console.error('Error detaching service:', error);
      toast.error("Failed to detach service");
    }
  };

  const handleDeleteClick = (type: 'service' | 'category', id: string, name: string) => {
    setItemToDelete({ type, id, name });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    try {
      if (itemToDelete.type === 'service') {
        await deleteService(itemToDelete.id);
        toast.success("Service deleted successfully");
      } else {
        const servicesInCategory = services.filter(s => s.service_categories?.id === itemToDelete.id);
        if (servicesInCategory.length > 0) {
          toast.error("Cannot delete category with services attached");
          setDeleteDialogOpen(false);
          return;
        }
        await deleteCategory(itemToDelete.id);
        toast.success("Category deleted successfully");
      }
      loadData();
    } catch (error) {
      console.error('Error deleting:', error);
      toast.error(`Failed to delete ${itemToDelete.type}`);
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const getCategoryServiceCount = (categoryId: string) => {
    return services.filter(s => s.service_categories?.id === categoryId).length;
  };

  const handleCreateCategory = () => {
    setNewCategoryName("");
    setSelectedServices([]);
    setActiveTab("all");
    setCreateCategoryOpen(true);
  };

  const handleSubmitCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Please enter a category name");
      return;
    }
    if (selectedServices.length === 0) {
      toast.error("Please select at least one service");
      return;
    }

    setSubmitting(true);
    try {
      const newCategory = await createCategory(business.id, newCategoryName);
      
      // Update all selected services to have this category
      await Promise.all(
        selectedServices.map(serviceId => 
          updateService(serviceId, { category_id: newCategory.id })
        )
      );

      toast.success("Category created successfully");
      setCreateCategoryOpen(false);
      loadData();
    } catch (error) {
      console.error('Error creating category:', error);
      toast.error("Failed to create category");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleServiceSelection = (serviceId: string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId) 
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const filteredServicesByTab = activeTab === "all" 
    ? services 
    : services.filter(s => s.service_categories?.id === activeTab);

  const activeServices = services.filter(s => s.active);
  const totalRevenue = services.reduce((acc, s) => acc + Number(s.price), 0);
  const avgDuration = services.length > 0 
    ? Math.round(services.reduce((acc, s) => acc + s.duration_min, 0) / services.length)
    : 0;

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
    <div className="p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Services</h1>
            <p className="text-muted-foreground mt-1">Manage your business services and pricing</p>
          </div>
          <Button onClick={() => navigate('/portal/services/add')}>
            <Plus className="w-4 h-4 mr-2" />
            Add Service
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                    {services.length}
                  </div>
                  <div className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    Total Services
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
                  <Wrench className="w-6 h-6 text-blue-700 dark:text-blue-300" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950/20 dark:to-emerald-900/20 border-emerald-200 dark:border-emerald-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-300">
                    {activeServices.length}
                  </div>
                  <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    Active Services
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
                    {categories.length}
                  </div>
                  <div className="text-sm font-medium text-violet-600 dark:text-violet-400">
                    Categories
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-violet-200 dark:bg-violet-800 flex items-center justify-center">
                  <Tag className="w-6 h-6 text-violet-700 dark:text-violet-300" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Categories Section */}
        <Card className="border-border">
          <CardHeader className="bg-gradient-to-r from-blue-50/50 to-transparent dark:from-blue-950/20 dark:to-transparent">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center text-lg">
                <Tag className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
                Service Categories
              </CardTitle>
              <Button onClick={handleCreateCategory} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Category
              </Button>
            </div>
          </CardHeader>
          {categories.length > 0 && (
            <CardContent className="p-6">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((category) => {
                  const serviceCount = getCategoryServiceCount(category.id);
                  return (
                    <div
                      key={category.id}
                      className="flex items-center justify-between p-3 border border-border rounded-lg bg-card hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                          <Tag className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="font-medium">{category.name}</span>
                        <Badge variant="secondary" className="ml-2">
                          {serviceCount}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteClick('category', category.id, category.name)}
                        disabled={serviceCount > 0}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Search */}
        <Card className="border-border">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Services List */}
        {filteredServices.length > 0 ? (
          <div className="grid gap-4">
            {filteredServices.map((service) => (
              <Card key={service.id} className="border-border hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="text-lg font-semibold">
                          {service.name}
                        </h3>
                        <Badge variant={service.active ? "default" : "secondary"} className={service.active ? "bg-emerald-500" : ""}>
                          {service.active ? "Active" : "Inactive"}
                        </Badge>
                        {service.service_categories && (
                          <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800">
                            {service.service_categories.name}
                          </Badge>
                        )}
                      </div>
                      
                      {service.description && (
                        <p className="text-muted-foreground mb-3 text-sm">
                          {service.description}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-md">
                          <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                            £{service.price}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/30 rounded-md">
                          <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <span className="font-medium text-blue-700 dark:text-blue-300">
                            {service.duration_min} min
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      {service.service_categories && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDetachCategory(service.id)}
                          title="Detach from category"
                          className="h-8 w-8 p-0"
                        >
                          <Link2 className="w-4 h-4" />
                        </Button>
                      )}
                      <div className="flex items-center gap-2 px-2">
                        <Switch
                          checked={service.active}
                          onCheckedChange={() => toggleServiceStatus(service)}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/portal/services/add?id=${service.id}`)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteClick('service', service.id, service.name)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-50 dark:bg-blue-950/30 rounded-full flex items-center justify-center">
                <Wrench className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-medium mb-2">
                No services found
              </h3>
              <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                {searchTerm ? "No services match your search." : "Get started by adding your first service."}
              </p>
              {!searchTerm && (
                <Button onClick={() => navigate('/portal/services/add')}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Service
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                {itemToDelete?.type === 'category' 
                  ? `This will permanently delete the category "${itemToDelete.name}". This action cannot be undone.`
                  : `This will permanently delete the service "${itemToDelete?.name}". This action cannot be undone.`
                }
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

        {/* Create Category Dialog */}
        <Dialog open={createCategoryOpen} onOpenChange={setCreateCategoryOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Category</DialogTitle>
              <DialogDescription>
                Name your category and select at least one service to add to it
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="categoryName">Category Name</Label>
                <Input
                  id="categoryName"
                  placeholder="Enter category name..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Select Services</Label>
                <p className="text-sm text-muted-foreground">
                  Choose services to add to this category (minimum 1 required)
                </p>

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="w-full justify-start overflow-x-auto">
                    <TabsTrigger value="all">All Services</TabsTrigger>
                    {categories.map((category) => (
                      <TabsTrigger key={category.id} value={category.id}>
                        {category.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  <TabsContent value={activeTab} className="space-y-2 mt-4">
                    {filteredServicesByTab.length > 0 ? (
                      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                        {filteredServicesByTab.map((service) => (
                          <div
                            key={service.id}
                            className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                          >
                            <Checkbox
                              checked={selectedServices.includes(service.id)}
                              onCheckedChange={() => toggleServiceSelection(service.id)}
                              id={`service-${service.id}`}
                            />
                            <div className="flex-1 min-w-0">
                              <label
                                htmlFor={`service-${service.id}`}
                                className="font-medium cursor-pointer"
                              >
                                {service.name}
                              </label>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-sm text-muted-foreground">
                                  £{service.price} • {service.duration_min} min
                                </span>
                                {service.service_categories && (
                                  <Badge variant="outline" className="text-xs">
                                    Current: {service.service_categories.name}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        No services in this category
                      </div>
                    )}
                  </TabsContent>
                </Tabs>

                {selectedServices.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {selectedServices.length} service{selectedServices.length !== 1 ? 's' : ''} selected
                  </p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateCategoryOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button onClick={handleSubmitCategory} disabled={submitting || !newCategoryName.trim() || selectedServices.length === 0}>
                {submitting ? "Creating..." : "Create Category"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}