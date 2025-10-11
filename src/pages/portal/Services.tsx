import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Edit, Trash2, Tag, Link2, Wrench, DollarSign, Clock, MoreVertical, ArrowLeft } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getUserBusiness, getBusinessServices, getBusinessServiceCategories, updateService, deleteService, deleteCategory, createCategory } from "@/lib/portal-queries";
import { toast } from "sonner";

export default function Services() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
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
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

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

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (categoryFilter === "all") return matchesSearch;
    if (categoryFilter === "uncategorized") return matchesSearch && !service.service_categories;
    return matchesSearch && service.service_categories?.id === categoryFilter;
  });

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
    <div className={isMobile ? "p-3 w-full" : "p-6 w-full"}>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className={isMobile ? "text-xl font-bold" : "text-3xl font-bold"}>Services</h1>
            {!isMobile && <p className="text-muted-foreground mt-1">Manage your business services and pricing</p>}
          </div>
          <Button onClick={() => navigate('/portal/services/add')} size={isMobile ? "sm" : "default"}>
            <Plus className="w-4 h-4 mr-2" />
            {!isMobile && "Add Service"}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className={isMobile ? "grid grid-cols-3 gap-2" : "grid grid-cols-1 md:grid-cols-3 gap-4"}>
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-900">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-blue-700 dark:text-blue-300" : "text-3xl font-bold text-blue-700 dark:text-blue-300"}>
                    {services.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-blue-600 dark:text-blue-400" : "text-sm font-medium text-blue-600 dark:text-blue-400"}>
                    {isMobile ? "Services" : "Total Services"}
                  </div>
                </div>
                {!isMobile && (
                  <div className="w-12 h-12 rounded-full bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
                    <Wrench className="w-6 h-6 text-blue-700 dark:text-blue-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950/20 dark:to-emerald-900/20 border-emerald-200 dark:border-emerald-900">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-emerald-700 dark:text-emerald-300" : "text-3xl font-bold text-emerald-700 dark:text-emerald-300"}>
                    {activeServices.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-emerald-600 dark:text-emerald-400" : "text-sm font-medium text-emerald-600 dark:text-emerald-400"}>
                    Active
                  </div>
                </div>
                {!isMobile && (
                  <div className="w-12 h-12 rounded-full bg-emerald-200 dark:bg-emerald-800 flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-emerald-700 dark:text-emerald-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-violet-50 to-violet-100 dark:from-violet-950/20 dark:to-violet-900/20 border-violet-200 dark:border-violet-900">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-violet-700 dark:text-violet-300" : "text-3xl font-bold text-violet-700 dark:text-violet-300"}>
                    {categories.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-violet-600 dark:text-violet-400" : "text-sm font-medium text-violet-600 dark:text-violet-400"}>
                    {isMobile ? "Categories" : "Categories"}
                  </div>
                </div>
                {!isMobile && (
                  <div className="w-12 h-12 rounded-full bg-violet-200 dark:bg-violet-800 flex items-center justify-center">
                    <Tag className="w-6 h-6 text-violet-700 dark:text-violet-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Category Tabs (Mobile & Desktop) */}
        <Card className="border-border">
          <CardContent className={isMobile ? "p-2" : "p-4"}>
            <div className="space-y-3">
              {/* Add Category Button */}
              <div className="flex items-center justify-between">
                <h3 className={isMobile ? "text-sm font-semibold flex items-center" : "text-base font-semibold flex items-center"}>
                  <Tag className={isMobile ? "w-3 h-3 mr-1.5 text-blue-600 dark:text-blue-400" : "w-4 h-4 mr-2 text-blue-600 dark:text-blue-400"} />
                  Filter by Category
                </h3>
                <Button onClick={handleCreateCategory} size={isMobile ? "sm" : "sm"} variant="outline">
                  <Plus className="w-3 h-3 mr-1" />
                  {isMobile ? "New" : "Add Category"}
                </Button>
              </div>

              {/* Category Filter Tabs */}
              <Tabs value={categoryFilter} onValueChange={setCategoryFilter} className="w-full">
                <TabsList className={isMobile ? "w-full h-auto flex-wrap justify-start gap-1 p-1 bg-muted" : "w-full justify-start overflow-x-auto flex-wrap"}>
                  <TabsTrigger value="all" className={isMobile ? "text-xs px-2 py-1 h-7" : "text-sm"}>
                    All ({services.length})
                  </TabsTrigger>
                  {categories.map((category) => {
                    const count = getCategoryServiceCount(category.id);
                    return (
                      <TabsTrigger key={category.id} value={category.id} className={isMobile ? "text-xs px-2 py-1 h-7" : "text-sm"}>
                        {category.name} ({count})
                      </TabsTrigger>
                    );
                  })}
                  <TabsTrigger value="uncategorized" className={isMobile ? "text-xs px-2 py-1 h-7" : "text-sm"}>
                    Uncategorized ({services.filter(s => !s.service_categories).length})
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              {/* Search */}
              <div className="relative">
                <Search className={isMobile ? "absolute left-2 top-2 w-3 h-3 text-muted-foreground" : "absolute left-3 top-3 w-4 h-4 text-muted-foreground"} />
                <Input
                  placeholder="Search services..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={isMobile ? "pl-7 h-8 text-sm" : "pl-10"}
                />
              </div>

              {/* Category Management Info for Desktop */}
              {!isMobile && categoryFilter !== "all" && categoryFilter !== "uncategorized" && (
                <div className="flex items-center justify-between p-2 bg-blue-50 dark:bg-blue-950/30 rounded-md">
                  <span className="text-sm text-muted-foreground">
                    Viewing: <span className="font-semibold text-foreground">{categories.find(c => c.id === categoryFilter)?.name}</span>
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const category = categories.find(c => c.id === categoryFilter);
                      if (category) handleDeleteClick('category', category.id, category.name);
                    }}
                    disabled={getCategoryServiceCount(categoryFilter) > 0}
                    className="h-7 text-xs"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Delete Category
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Services List */}
        {filteredServices.length > 0 ? (
          <div className={isMobile ? "space-y-2" : "grid gap-4"}>
            {filteredServices.map((service) => (
              <Card key={service.id} className="border-border hover:shadow-md transition-shadow">
                <CardContent className={isMobile ? "p-3" : "p-6"}>
                  {isMobile ? (
                    // Mobile Layout
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold leading-tight mb-1">
                            {service.name}
                          </h3>
                          {service.service_categories && (
                            <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 text-[10px] h-4 px-1.5">
                              {service.service_categories.name}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <Switch
                            checked={service.active}
                            onCheckedChange={() => toggleServiceStatus(service)}
                          />
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40 bg-background">
                              <DropdownMenuItem onClick={() => navigate(`/portal/services/add?id=${service.id}`)}>
                                <Edit className="w-3 h-3 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              {service.service_categories && (
                                <DropdownMenuItem onClick={() => handleDetachCategory(service.id)}>
                                  <Link2 className="w-3 h-3 mr-2" />
                                  Detach Category
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem 
                                onClick={() => handleDeleteClick('service', service.id, service.name)}
                                className="text-destructive"
                              >
                                <Trash2 className="w-3 h-3 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      
                      {service.description && (
                        <p className="text-muted-foreground text-xs leading-snug line-clamp-2">
                          {service.description}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-2 text-xs">
                        <div className="flex items-center gap-1 px-2 py-1 bg-emerald-50 dark:bg-emerald-950/30 rounded">
                          <DollarSign className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                            £{service.price}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 dark:bg-blue-950/30 rounded">
                          <Clock className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                          <span className="font-medium text-blue-700 dark:text-blue-300">
                            {service.duration_min}m
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Desktop Layout
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h3 className="text-lg font-semibold">
                            {service.name}
                          </h3>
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
                  )}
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

        {/* Create Category Full Page Modal */}
        {createCategoryOpen && (
          <div className="fixed inset-0 z-50 bg-background">
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setCreateCategoryOpen(false)}
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <h2 className={isMobile ? "text-lg font-semibold" : "text-xl font-semibold"}>Create New Category</h2>
                  </div>
                </div>
                {!isMobile && (
                  <p className="text-sm text-muted-foreground px-4 pb-4">
                    Name your category and select at least one service to add to it
                  </p>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                <div className={isMobile ? "p-4 space-y-6" : "p-6 max-w-3xl mx-auto space-y-6"}>
                  {isMobile && (
                    <p className="text-sm text-muted-foreground">
                      Name your category and select at least one service to add to it
                    </p>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="categoryName" className={isMobile ? "text-base" : "text-base font-semibold"}>Category Name</Label>
                    <Input
                      id="categoryName"
                      placeholder="Enter category name..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className={isMobile ? "h-11 text-base" : "h-12"}
                    />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <Label className={isMobile ? "text-base" : "text-base font-semibold"}>Select Services</Label>
                      <p className={isMobile ? "text-xs text-muted-foreground mt-1" : "text-sm text-muted-foreground mt-1"}>
                        Choose services to add to this category (minimum 1 required)
                      </p>
                    </div>

                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                      <TabsList className={isMobile ? "w-full h-auto flex-wrap justify-start gap-1 p-1" : "w-full justify-start overflow-x-auto"}>
                        <TabsTrigger value="all" className={isMobile ? "text-xs px-3 py-1.5 h-8" : ""}>All Services</TabsTrigger>
                        {categories.map((category) => (
                          <TabsTrigger key={category.id} value={category.id} className={isMobile ? "text-xs px-3 py-1.5 h-8" : ""}>
                            {category.name}
                          </TabsTrigger>
                        ))}
                      </TabsList>

                      <TabsContent value={activeTab} className="mt-4">
                        {filteredServicesByTab.length > 0 ? (
                          <div className="space-y-2">
                            {filteredServicesByTab.map((service) => (
                              <Card
                                key={service.id}
                                className={`cursor-pointer transition-all ${
                                  selectedServices.includes(service.id)
                                    ? "border-primary bg-primary/5 shadow-sm"
                                    : "hover:border-primary/50 hover:shadow-sm"
                                }`}
                                onClick={() => toggleServiceSelection(service.id)}
                              >
                                <CardContent className={isMobile ? "p-3" : "p-4"}>
                                  <div className="flex items-start gap-3">
                                    <Checkbox
                                      checked={selectedServices.includes(service.id)}
                                      className="mt-1"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <h4 className={isMobile ? "font-medium text-sm mb-1" : "font-medium mb-1"}>{service.name}</h4>
                                      <div className={isMobile ? "flex items-center gap-1.5 flex-wrap text-xs text-muted-foreground" : "flex items-center gap-2 text-sm text-muted-foreground"}>
                                        <span>£{service.price}</span>
                                        <span>•</span>
                                        <span>{service.duration_min} min</span>
                                        {service.service_categories && (
                                          <>
                                            <span>•</span>
                                            <Badge variant="outline" className={isMobile ? "text-[10px] h-4" : "text-xs"}>
                                              Current: {service.service_categories.name}
                                            </Badge>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className={isMobile ? "text-center py-8 text-xs text-muted-foreground" : "text-center py-12 text-muted-foreground"}>
                            No services in this category
                          </div>
                        )}
                      </TabsContent>
                    </Tabs>

                    {selectedServices.length > 0 && (
                      <p className={isMobile ? "text-xs text-muted-foreground" : "text-sm text-muted-foreground"}>
                        {selectedServices.length} service{selectedServices.length !== 1 ? 's' : ''} selected
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t p-4 space-y-2 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <Button
                  onClick={handleSubmitCategory}
                  disabled={submitting || !newCategoryName.trim() || selectedServices.length === 0}
                  className="w-full"
                  size={isMobile ? "lg" : "lg"}
                >
                  {submitting ? "Creating..." : "Create Category"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCreateCategoryOpen(false)}
                  disabled={submitting}
                  className="w-full"
                  size={isMobile ? "default" : "default"}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}