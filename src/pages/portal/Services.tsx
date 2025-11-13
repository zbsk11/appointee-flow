import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Edit, Trash2, Tag, Link2, Wrench, PoundSterling, Clock, MoreVertical, ArrowLeft, X } from "lucide-react";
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

  // Group services by category
  const groupedServices = categories.reduce((acc, category) => {
    acc[category.id] = filteredServices.filter(s => s.service_categories?.id === category.id);
    return acc;
  }, {} as Record<string, any[]>);

  const uncategorizedServices = filteredServices.filter(s => !s.service_categories);

  const scrollToCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    const element = categoryRefs.current[categoryId];
    if (element) {
      const yOffset = -100;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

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
            {isMobile ? "Add" : "Add Service"}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className={isMobile ? "grid grid-cols-3 gap-2" : "grid grid-cols-1 md:grid-cols-3 gap-4"}>
          <Card className="border-border hover:shadow-md transition-shadow">
            <CardContent className={isMobile ? "p-3" : "p-4"}>
              <div className={isMobile ? "text-center" : "flex items-center justify-between"}>
                <div>
                  <div className={isMobile ? "text-xl font-bold text-foreground" : "text-3xl font-bold text-foreground"}>
                    {services.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-muted-foreground" : "text-sm font-medium text-muted-foreground"}>
                    {isMobile ? "Services" : "Total Services"}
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
                    {activeServices.length}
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
                    {categories.length}
                  </div>
                  <div className={isMobile ? "text-[10px] font-medium text-blue-600 dark:text-blue-400" : "text-sm font-medium text-blue-600 dark:text-blue-400"}>
                    {isMobile ? "Categories" : "Categories"}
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
            placeholder="Search services..."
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
              All ({services.length})
            </Button>
            {categories.map((category) => {
              const count = getCategoryServiceCount(category.id);
              return (
                <Button
                  key={category.id}
                  variant={activeCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => scrollToCategory(category.id)}
                  className="whitespace-nowrap"
                >
                  {category.name} ({count})
                </Button>
              );
            })}
            {uncategorizedServices.length > 0 && (
              <Button
                variant={activeCategory === "uncategorized" ? "default" : "outline"}
                size="sm"
                onClick={() => scrollToCategory("uncategorized")}
                className="whitespace-nowrap"
              >
                Other ({uncategorizedServices.length})
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleCreateCategory}
              className="whitespace-nowrap ml-auto"
            >
              <Plus className="w-3 h-3 mr-1" />
              New Category
            </Button>
          </div>
        </div>

        {/* Services List Grouped by Category */}
        {filteredServices.length > 0 ? (
          <div className="space-y-8">
            {/* Categorized Services */}
            {categories.map((category) => {
              const categoryServices = groupedServices[category.id];
              if (!categoryServices || categoryServices.length === 0) return null;

              return (
                <div 
                  key={category.id} 
                  ref={(el) => (categoryRefs.current[category.id] = el)}
                  className="space-y-3"
                >
                  {/* Category Header */}
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
                      {category.name}
                    </h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteClick('category', category.id, category.name)}
                      disabled={categoryServices.length > 0}
                      className="h-7 text-xs text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>

                  {/* Category Services */}
                  <div className="space-y-3">
                    {categoryServices.map((service) => (
                      <Card key={service.id} className="border-border hover:shadow-lg transition-all">
                        <CardContent className={isMobile ? "p-4" : "p-5"}>
                          <div className="flex items-start justify-between gap-4">
                            {/* Left: Service Details */}
                            <div className="flex-1 min-w-0 space-y-2">
                              <h3 className={isMobile ? "text-base font-bold" : "text-lg font-bold"}>
                                {service.name}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {service.duration_min} mins
                              </p>
                              <p className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>
                                £{service.price}
                              </p>
                              {service.description && (
                                <p className="text-sm text-muted-foreground pt-1">
                                  {service.description}
                                </p>
                              )}
                            </div>

                            {/* Right: Actions */}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => navigate(`/portal/services/add?id=${service.id}`)}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDetachCategory(service.id)}>
                                  <Link2 className="w-4 h-4 mr-2" />
                                  Remove from category
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteClick('service', service.id, service.name)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          {/* Bottom: Toggle */}
                          <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-border">
                            <span className="text-xs text-muted-foreground">
                              {service.active ? 'Active' : 'Inactive'}
                            </span>
                            <Switch
                              checked={service.active}
                              onCheckedChange={() => toggleServiceStatus(service)}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Uncategorized Services */}
            {uncategorizedServices.length > 0 && (
              <div 
                ref={(el) => (categoryRefs.current["uncategorized"] = el)}
                className="space-y-3"
              >
                <h2 className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
                  Other Services
                </h2>
                <div className="space-y-3">
                  {uncategorizedServices.map((service) => (
                    <Card key={service.id} className="border-border hover:shadow-lg transition-all">
                      <CardContent className={isMobile ? "p-4" : "p-5"}>
                        <div className="flex items-start justify-between gap-4">
                          {/* Left: Service Details */}
                          <div className="flex-1 min-w-0 space-y-2">
                            <h3 className={isMobile ? "text-base font-bold" : "text-lg font-bold"}>
                              {service.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {service.duration_min} mins
                            </p>
                            <p className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>
                              £{service.price}
                            </p>
                            {service.description && (
                              <p className="text-sm text-muted-foreground pt-1">
                                {service.description}
                              </p>
                            )}
                          </div>

                          {/* Right: Actions */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => navigate(`/portal/services/add?id=${service.id}`)}>
                                <Edit className="w-4 h-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleDeleteClick('service', service.id, service.name)}
                                className="text-destructive"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        {/* Bottom: Toggle */}
                        <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-border">
                          <span className="text-xs text-muted-foreground">
                            {service.active ? 'Active' : 'Inactive'}
                          </span>
                          <Switch
                            checked={service.active}
                            onCheckedChange={() => toggleServiceStatus(service)}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <Card className="border-border">
            <CardContent className="p-12 text-center">
              <Wrench className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No services found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? 'Try adjusting your search' : 'Get started by adding your first service'}
              </p>
              <Button onClick={() => navigate('/portal/services/add')}>
                <Plus className="w-4 h-4 mr-2" />
                Add Service
              </Button>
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