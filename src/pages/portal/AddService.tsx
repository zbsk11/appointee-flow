import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus, Clock, DollarSign, Tag, List, FileText, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { getUserBusiness, getBusinessServices, getBusinessServiceCategories, createService, updateService } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";

interface ServiceForm {
  name: string;
  description: string;
  price: number;
  duration_min: number;
  category_id: string;
}

interface CategoryForm {
  name: string;
}

export default function AddService() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const serviceId = searchParams.get('id');
  const isMobile = useIsMobile();
  
  const [business, setBusiness] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [newCategoryName, setNewCategoryName] = useState("");

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ServiceForm>();
  const { register: registerCategory, handleSubmit: handleCategorySubmit, reset: resetCategory, formState: { errors: categoryErrors } } = useForm<CategoryForm>();

  useEffect(() => {
    loadData();
  }, [serviceId]);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const categoriesData = await getBusinessServiceCategories(businessData.id);
        setCategories(categoriesData);

        // Load all services for the preview panel
        const servicesData = await getBusinessServices(businessData.id);
        setServices(servicesData);

        // If editing, load service data
        if (serviceId) {
          const service = servicesData.find((s: any) => s.id === serviceId);
          
          if (service) {
            setValue('name', service.name);
            setValue('description', service.description || '');
            setValue('price', service.price);
            setValue('duration_min', service.duration_min);
            if (service.service_categories) {
              setValue('category_id', service.service_categories.id);
              setSelectedCategoryId(service.service_categories.id);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ServiceForm) => {
    try {
      if (serviceId) {
        await updateService(serviceId, data);
        toast.success("Service updated successfully");
      } else {
        await createService(business.id, data);
        toast.success("Service created successfully");
      }
      navigate('/portal/services');
    } catch (error) {
      console.error('Error saving service:', error);
      toast.error("Failed to save service");
    }
  };

  const onCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Category name is required");
      return;
    }

    if (!business?.id) {
      toast.error("Business not loaded yet. Please wait a moment and try again.");
      return;
    }

    try {
      const { data: newCategory, error } = await supabase
        .from('service_categories')
        .insert([
          {
            name: newCategoryName.trim(),
            business_id: business.id,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      if (!newCategory) throw new Error('Failed to create category');

      toast.success('Category created successfully');
      setCategories((prev) => [...prev, newCategory]);
      setSelectedCategoryId(newCategory.id);
      setValue('category_id', newCategory.id);
      setCategoryDialogOpen(false);
      setNewCategoryName("");
    } catch (error) {
      console.error('Error creating category:', error);
      toast.error('Failed to create category');
    }
  };

  const filteredServices = activeTab === "all" 
    ? services 
    : services.filter(s => s.service_categories?.id === activeTab);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-96 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={isMobile ? "p-3 space-y-3" : "p-6 space-y-4"}>
      {/* Header */}
      <div className="space-y-3">
        <Button
          variant="outline"
          size={isMobile ? "sm" : "sm"}
          onClick={() => navigate('/portal/services')}
          className="w-fit"
        >
          <ArrowLeft className={isMobile ? "w-3 h-3 mr-1.5" : "w-4 h-4 mr-2"} />
          Back to Services
        </Button>
        <div>
          <h1 className={isMobile ? "text-xl font-bold" : "text-3xl font-bold"}>
            {serviceId ? 'Edit Service' : 'Add New Service'}
          </h1>
          {!isMobile && (
            <p className="text-muted-foreground">
              {serviceId ? 'Update service details' : 'Create a new service for your business'}
            </p>
          )}
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Form */}
        <Card className="bg-card border-card-border shadow-sm lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Service Details
          </CardTitle>
        </CardHeader>
        <CardContent className={isMobile ? "p-4 pt-0" : "p-6 pt-0"}>
          <form onSubmit={handleSubmit(onSubmit)} className={isMobile ? "space-y-5" : "space-y-6"}>
            <div>
              <Label htmlFor="name" className="flex items-center gap-2 mb-2">
                <Tag className="w-4 h-4" />
                Service Name *
              </Label>
              <Input
                id="name"
                {...register("name", { required: "Service name is required" })}
                placeholder="e.g., Haircut & Style"
                className={isMobile ? "h-11" : ""}
              />
              {errors.name && (
                <p className="text-sm text-destructive mt-1.5">{errors.name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="description" className="mb-2 block">Description</Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Describe your service in detail..."
                rows={isMobile ? 3 : 4}
                className={isMobile ? "min-h-[100px]" : ""}
              />
            </div>

            <div className={isMobile ? "space-y-4" : "grid grid-cols-2 gap-4"}>
              <div>
                <Label htmlFor="price" className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4" />
                  Price (£) *
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  {...register("price", { required: "Price is required", min: 0 })}
                  placeholder="25.00"
                  className={isMobile ? "h-11" : ""}
                />
                {errors.price && (
                  <p className="text-sm text-destructive mt-1.5">{errors.price.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="duration_min" className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4" />
                  Duration (minutes) *
                </Label>
                <Input
                  id="duration_min"
                  type="number"
                  {...register("duration_min", { required: "Duration is required", min: 1 })}
                  placeholder="60"
                  className={isMobile ? "h-11" : ""}
                />
                {errors.duration_min && (
                  <p className="text-sm text-destructive mt-1.5">{errors.duration_min.message}</p>
                )}
              </div>
            </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-base">Category</Label>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size={isMobile ? "sm" : "sm"}
                    disabled={loading || !business?.id}
                    onClick={() => setCategoryDialogOpen(true)}
                  >
                    <Plus className="w-4 h-4 mr-1.5" />
                    New Category
                  </Button>
                </div>
              
              {categories.length === 0 ? (
                <div className={isMobile ? "p-4 border border-dashed border-muted-foreground/30 rounded-lg text-center text-sm text-muted-foreground" : "p-4 border border-dashed border-muted-foreground/30 rounded-lg text-center text-sm text-muted-foreground"}>
                  No categories yet. Click "New Category" to create one.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {categories.map((category) => (
                    <Button
                      key={category.id}
                      type="button"
                      variant={selectedCategoryId === category.id ? "default" : "outline"}
                      onClick={() => {
                        setSelectedCategoryId(category.id);
                        setValue("category_id", category.id);
                      }}
                      className={isMobile ? "h-auto py-2.5 px-4 text-sm" : "h-auto py-2 px-4"}
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>
              )}
            </div>

            <div className={isMobile ? "flex flex-col-reverse gap-3 pt-5 border-t mt-6" : "flex justify-end space-x-3 pt-4 border-t"}>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/portal/services')}
                className={isMobile ? "w-full" : ""}
                size={isMobile ? "lg" : "default"}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className={isMobile ? "w-full" : "bg-primary text-primary-foreground"}
                size={isMobile ? "lg" : "default"}
              >
                {serviceId ? 'Update Service' : 'Save Service'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

        {/* Right: Existing Services Preview */}
        <Card className="bg-card border-card-border shadow-sm lg:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <List className="w-5 h-5" />
              Existing Services
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full grid grid-flow-col auto-cols-fr">
                <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                {categories.map((cat) => (
                  <TabsTrigger key={cat.id} value={cat.id} className="text-xs">
                    {cat.name}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={activeTab} className="mt-4 space-y-3 max-h-[600px] overflow-y-auto">
                {filteredServices.length === 0 ? (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    No services found
                  </div>
                ) : (
                  filteredServices.map((service) => (
                    <div
                      key={service.id}
                      className="p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-medium text-sm line-clamp-1">{service.name}</h4>
                        {service.service_categories && (
                          <Badge variant="secondary" className="text-xs shrink-0">
                            {service.service_categories.name}
                          </Badge>
                        )}
                      </div>
                      {service.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {service.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          £{service.price}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {service.duration_min} min
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Create Category Full Page Modal */}
      {categoryDialogOpen && (
        <div className="fixed inset-0 z-50 bg-background">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCategoryDialogOpen(false)}
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <h2 className={isMobile ? "text-lg font-semibold" : "text-xl font-semibold"}>Create New Category</h2>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCategoryDialogOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <div className={isMobile ? "p-4 space-y-6" : "p-6 max-w-2xl mx-auto space-y-6"}>
                <p className={isMobile ? "text-sm text-muted-foreground" : "text-muted-foreground"}>
                  Create a category to organize your services
                </p>

                <div className="space-y-2">
                  <Label htmlFor="new_category_name" className={isMobile ? "text-base" : "text-base font-semibold"}>
                    Category Name
                  </Label>
                  <Input
                    id="new_category_name"
                    placeholder="e.g., Hair Services, Nail Services..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className={isMobile ? "h-11 text-base" : "h-12"}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        onCreateCategory();
                      }
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t p-4 space-y-2 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <Button
                onClick={onCreateCategory}
                disabled={!newCategoryName.trim()}
                className="w-full"
                size={isMobile ? "lg" : "lg"}
              >
                Create Category
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setCategoryDialogOpen(false);
                  setNewCategoryName("");
                }}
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
  );
}
