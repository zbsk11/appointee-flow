import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Edit, Trash2, MoreVertical, ArrowLeft, Wrench, Link2 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getUserBusiness, getBusinessServices, getBusinessServiceCategories, updateService, deleteService, deleteCategory, createCategory, updateCategoryColor } from "@/lib/portal-queries";
import { toast } from "sonner";
import OnboardingGuide from "@/components/portal/OnboardingGuide";
import { useOnboarding } from "@/hooks/useOnboarding";

const PASTEL_COLORS = [
  { name: "Lavender", value: "#c4b5fd" },
  { name: "Rose", value: "#fda4af" },
  { name: "Peach", value: "#fdba74" },
  { name: "Mint", value: "#86efac" },
  { name: "Sky", value: "#7dd3fc" },
  { name: "Lilac", value: "#d8b4fe" },
  { name: "Blush", value: "#fbb6ce" },
  { name: "Sage", value: "#a7f3d0" },
  { name: "Periwinkle", value: "#a5b4fc" },
  { name: "Coral", value: "#fca5a5" },
];

export default function Services() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { markStepComplete } = useOnboarding();
  const [business, setBusiness] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'service' | 'category', id: string, name: string } | null>(null);
  const [createCategoryOpen, setCreateCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState<string | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("all");
  const [submitting, setSubmitting] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [selectedCategoryForColor, setSelectedCategoryForColor] = useState<any>(null);
  const categoryRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // Get colors already used by existing categories
  const usedColors = categories.map(c => c.color).filter(Boolean);
  const isColorUsed = (color: string) => usedColors.includes(color);
  const showServicesSection = newCategoryName.trim() && newCategoryColor;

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
        
        // Mark onboarding step complete if has services
        if (servicesData.length > 0) {
          markStepComplete('first-service');
        }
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
    setNewCategoryColor(null);
    setSelectedServices([]);
    setActiveTab("all");
    setCreateCategoryOpen(true);
  };

  const handleSubmitCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Please enter a category name");
      return;
    }
    if (!newCategoryColor) {
      toast.error("Please select a color");
      return;
    }
    if (selectedServices.length === 0) {
      toast.error("Please select at least one service");
      return;
    }

    setSubmitting(true);
    try {
      const newCategory = await createCategory(business.id, newCategoryName);
      
      // Update color
      await updateCategoryColor(newCategory.id, newCategoryColor);
      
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

  const handleColorSelect = async (color: string) => {
    if (!selectedCategoryForColor) return;
    
    try {
      await updateCategoryColor(selectedCategoryForColor.id, color);
      toast.success("Category color updated");
      setColorPickerOpen(false);
      setSelectedCategoryForColor(null);
      loadData();
    } catch (error) {
      console.error('Error updating color:', error);
      toast.error("Failed to update color");
    }
  };

  const openColorPicker = (category: any) => {
    setSelectedCategoryForColor(category);
    setColorPickerOpen(true);
  };

  const filteredServicesByTab = activeTab === "all" 
    ? services 
    : services.filter(s => s.service_categories?.id === activeTab);

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.color || '#a5b4fc';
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

  return (
    <div className={isMobile ? "p-3 pb-24 w-full" : "p-6 w-full"}>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Onboarding Guide */}
        <OnboardingGuide stepId="first-service">
          <p>Click the <strong>"Add Service"</strong> button to create your first bookable service. Include the name, duration, price, and a description to help customers understand what you offer.</p>
        </OnboardingGuide>

        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className={isMobile ? "text-xl font-bold" : "text-3xl font-bold"}>Service menu</h1>
            {!isMobile && <p className="text-muted-foreground mt-1">View and manage the services offered by your business</p>}
          </div>
          <Button data-onboarding="add-service" onClick={() => navigate('/portal/services/add')} size={isMobile ? "sm" : "default"}>
            <Plus className="w-4 h-4 mr-2" />
            {isMobile ? "Add" : "Add Service"}
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className={isMobile ? "absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" : "absolute left-3 top-3 w-4 h-4 text-muted-foreground"} />
          <Input
            placeholder="Search service name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={isMobile ? "pl-8 h-9 text-sm" : "pl-10"}
          />
        </div>

        {/* Main Content - Sidebar + Services */}
        <div className={isMobile ? "space-y-6" : "flex gap-8"}>
          {/* Categories Sidebar */}
          <div className={isMobile ? "space-y-2" : "w-64 shrink-0"}>
            <div className={isMobile ? "" : "sticky top-4"}>
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-semibold text-sm mb-3">Categories</h3>
                <div className="space-y-1">
                  {/* All categories */}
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
                    <span>All categories</span>
                    <span className="text-muted-foreground text-xs">{services.length}</span>
                  </button>

                  {/* Category list */}
                  {categories.map((category) => {
                    const count = getCategoryServiceCount(category.id);
                    return (
                      <div key={category.id} className="flex items-center gap-2">
                        <button
                          onClick={() => openColorPicker(category)}
                          className="w-3 h-3 rounded-full shrink-0 hover:scale-125 transition-transform"
                          style={{ backgroundColor: category.color || '#a5b4fc' }}
                          title="Change color"
                        />
                        <button
                          onClick={() => scrollToCategory(category.id)}
                          className={`flex-1 flex items-center justify-between px-2 py-2 rounded-md text-sm transition-colors ${
                            activeCategory === category.id 
                              ? "bg-primary/10 text-primary font-medium" 
                              : "hover:bg-muted text-foreground"
                          }`}
                        >
                          <span className="truncate">{category.name}</span>
                          <span className="text-muted-foreground text-xs">{count}</span>
                        </button>
                      </div>
                    );
                  })}

                  {/* Uncategorized */}
                  {uncategorizedServices.length > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full shrink-0 bg-muted-foreground/30" />
                      <button
                        onClick={() => scrollToCategory("uncategorized")}
                        className={`flex-1 flex items-center justify-between px-2 py-2 rounded-md text-sm transition-colors ${
                          activeCategory === "uncategorized" 
                            ? "bg-primary/10 text-primary font-medium" 
                            : "hover:bg-muted text-foreground"
                        }`}
                      >
                        <span>Other</span>
                        <span className="text-muted-foreground text-xs">{uncategorizedServices.length}</span>
                      </button>
                    </div>
                  )}

                  {/* Add category */}
                  <button
                    onClick={handleCreateCategory}
                    className="w-full text-left px-3 py-2 text-sm text-primary hover:underline"
                  >
                    Add category
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Services List */}
          <div className="flex-1 min-w-0">
            {filteredServices.length > 0 ? (
              <div className="space-y-8">
                {/* Categorized Services */}
                {categories.map((category) => {
                  const categoryServices = groupedServices[category.id];
                  if (!categoryServices || categoryServices.length === 0) return null;
                  const categoryColor = category.color || '#a5b4fc';

                  return (
                    <div 
                      key={category.id} 
                      ref={(el) => (categoryRefs.current[category.id] = el)}
                      className="space-y-3"
                    >
                      {/* Category Header */}
                      <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-foreground">
                          {category.name}
                        </h2>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                              Actions
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-popover">
                            <DropdownMenuItem onClick={() => openColorPicker(category)}>
                              Change color
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDeleteClick('category', category.id, category.name)}
                              disabled={categoryServices.length > 0}
                              className="text-destructive"
                            >
                              Delete category
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Category Services */}
                      <div className="space-y-2">
                        {categoryServices.map((service) => (
                          <div
                            key={service.id}
                            className="flex items-start gap-4 p-4 bg-card border border-border rounded-lg hover:shadow-sm transition-shadow"
                            style={{ borderLeftWidth: '4px', borderLeftColor: categoryColor }}
                          >
                            {/* Service Details */}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-foreground">
                                {service.name}
                              </h3>
                              <p className="text-sm text-muted-foreground mt-0.5">
                                {formatDuration(service.duration_min)}
                              </p>
                              {service.description && (
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                  {service.description}
                                </p>
                              )}
                            </div>

                            {/* Price & Actions */}
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-medium text-foreground">
                                {service.price > 0 ? `from £${service.price}` : 'Free'}
                              </span>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="bg-popover">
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
                          </div>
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
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-foreground">
                        Other Services
                      </h2>
                    </div>
                    <div className="space-y-2">
                      {uncategorizedServices.map((service) => (
                        <div
                          key={service.id}
                          className="flex items-start gap-4 p-4 bg-card border border-border rounded-lg hover:shadow-sm transition-shadow"
                          style={{ borderLeftWidth: '4px', borderLeftColor: '#9ca3af' }}
                        >
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-foreground">
                              {service.name}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-0.5">
                              {formatDuration(service.duration_min)}
                            </p>
                            {service.description && (
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                {service.description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-medium text-foreground">
                              {service.price > 0 ? `£${service.price}` : 'Free'}
                            </span>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-popover">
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
                        </div>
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
          </div>
        </div>

        {/* Color Picker Dialog */}
        <Dialog open={colorPickerOpen} onOpenChange={setColorPickerOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Choose category color</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-5 gap-3 py-4">
              {PASTEL_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => handleColorSelect(color.value)}
                  className={`w-12 h-12 rounded-full transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary ${
                    selectedCategoryForColor?.color === color.value ? 'ring-2 ring-offset-2 ring-primary' : ''
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>
          </DialogContent>
        </Dialog>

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
                    Name your category, choose a color, then select services to add
                  </p>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                <div className={isMobile ? "p-4 space-y-6" : "p-6 max-w-3xl mx-auto space-y-6"}>
                  {isMobile && (
                    <p className="text-sm text-muted-foreground">
                      Name your category, choose a color, then select services to add
                    </p>
                  )}

                  {/* Category Name */}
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

                  {/* Color Selection */}
                  <div className="space-y-3">
                    <div>
                      <Label className={isMobile ? "text-base" : "text-base font-semibold"}>Category Color</Label>
                      <p className={isMobile ? "text-xs text-muted-foreground mt-1" : "text-sm text-muted-foreground mt-1"}>
                        Choose a color for this category
                      </p>
                    </div>

                    {/* Available colors - filter out used ones */}
                    {(() => {
                      const availableColors = PASTEL_COLORS.filter(c => !isColorUsed(c.value));
                      return availableColors.length > 0 ? (
                        <div className={isMobile ? "flex flex-wrap gap-3" : "flex flex-wrap gap-2"}>
                          {availableColors.map((color) => (
                            <button
                              key={color.value}
                              onClick={() => setNewCategoryColor(color.value)}
                              className={`${isMobile ? 'w-11 h-11' : 'w-10 h-10'} rounded-full transition-all focus:outline-none hover:scale-110 ${
                                newCategoryColor === color.value 
                                  ? 'ring-2 ring-offset-2 ring-primary scale-110' 
                                  : ''
                              }`}
                              style={{ backgroundColor: color.value }}
                              title={color.name}
                            />
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">All colors are in use. Delete a category to free up a color.</p>
                      );
                    })()}

                    {/* Legend - Existing categories */}
                    {categories.length > 0 && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs font-medium text-muted-foreground mb-2">Existing categories:</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                          {categories.map((cat) => (
                            <div key={cat.id} className="flex items-center gap-1.5">
                              <div 
                                className="w-3 h-3 rounded-full shrink-0" 
                                style={{ backgroundColor: cat.color || '#a5b4fc' }}
                              />
                              <span className="text-xs text-muted-foreground">{cat.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Select Services - Only shown after name and color are set */}
                  {showServicesSection && (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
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
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="border-t p-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className={isMobile ? "space-y-2" : "flex gap-3 justify-end max-w-3xl mx-auto"}>
                  <Button
                    variant="outline"
                    onClick={() => setCreateCategoryOpen(false)}
                    disabled={submitting}
                    className={isMobile ? "w-full" : ""}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitCategory}
                    disabled={submitting || !newCategoryName.trim() || !newCategoryColor || selectedServices.length === 0}
                    className={isMobile ? "w-full" : ""}
                  >
                    {submitting ? "Creating..." : "Create Category"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
