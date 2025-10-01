import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Edit, Trash2, Tag, Link2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
import { getUserBusiness, getBusinessServices, getBusinessServiceCategories, updateService, deleteService, deleteCategory } from "@/lib/portal-queries";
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
          <h1 className="text-3xl font-bold text-brand-primary">Services</h1>
          <p className="text-muted-foreground">Manage your business services and pricing</p>
        </div>
        <Button 
          className="bg-primary text-primary-foreground"
          onClick={() => navigate('/portal/services/add')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Service
        </Button>
      </div>

      {/* Categories Section */}
      {categories.length > 0 && (
        <Card className="bg-card border-card-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Tag className="w-5 h-5 mr-2" />
              Service Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => {
                const serviceCount = getCategoryServiceCount(category.id);
                return (
                  <div
                    key={category.id}
                    className="flex items-center justify-between p-3 border border-border rounded-lg bg-background"
                  >
                    <div className="flex items-center space-x-2">
                      <Tag className="w-4 h-4 text-muted-foreground" />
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
        </Card>
      )}

      {/* Search */}
      <Card className="bg-card border-card-border shadow-sm">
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
            <Card key={service.id} className="bg-card border-card-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-card-foreground">
                        {service.name}
                      </h3>
                      <Badge variant={service.active ? "default" : "secondary"}>
                        {service.active ? "Active" : "Inactive"}
                      </Badge>
                      {service.service_categories && (
                        <Badge variant="outline">
                          {service.service_categories.name}
                        </Badge>
                      )}
                    </div>
                    
                    {service.description && (
                      <p className="text-muted-foreground mb-3">
                        {service.description}
                      </p>
                    )}
                    
                    <div className="flex items-center space-x-6 text-sm">
                      <div className="flex items-center space-x-1">
                        <span className="text-muted-foreground">Price:</span>
                        <span className="font-medium text-green-600">
                          £{service.price}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className="text-muted-foreground">Duration:</span>
                        <span className="font-medium">
                          {service.duration_min} minutes
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {service.service_categories && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDetachCategory(service.id)}
                        title="Detach from category"
                      >
                        <Link2 className="w-4 h-4" />
                      </Button>
                    )}
                    <Switch
                      checked={service.active}
                      onCheckedChange={() => toggleServiceStatus(service)}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/portal/services/add?id=${service.id}`)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteClick('service', service.id, service.name)}
                      className="text-destructive hover:text-destructive"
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
        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-card-foreground mb-2">
              No services found
            </h3>
            <p className="text-muted-foreground mb-4">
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
    </div>
  );
}