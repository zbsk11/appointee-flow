import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus, Clock, DollarSign, Tag, List, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { getUserBusiness, getBusinessServices, getBusinessServiceCategories, createService, updateService } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
  
  const [business, setBusiness] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("all");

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

  const onCreateCategory = async (categoryName: string) => {
    if (!categoryName.trim()) {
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
            name: categoryName.trim(),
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
      resetCategory();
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
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="space-y-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/portal/services')}
          className="w-fit"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Services
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-brand-primary">
            {serviceId ? 'Edit Service' : 'Add New Service'}
          </h1>
          <p className="text-muted-foreground">
            {serviceId ? 'Update service details' : 'Create a new service for your business'}
          </p>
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
        <CardContent className="p-6 pt-0">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <Label htmlFor="name" className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Service Name *
              </Label>
              <Input
                id="name"
                {...register("name", { required: "Service name is required" })}
                placeholder="e.g., Haircut & Style"
                className="mt-1"
              />
              {errors.name && (
                <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Describe your service in detail..."
                rows={4}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price" className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Price (£) *
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  {...register("price", { required: "Price is required", min: 0 })}
                  placeholder="25.00"
                  className="mt-1"
                />
                {errors.price && (
                  <p className="text-sm text-destructive mt-1">{errors.price.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="duration_min" className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Duration (minutes) *
                </Label>
                <Input
                  id="duration_min"
                  type="number"
                  {...register("duration_min", { required: "Duration is required", min: 1 })}
                  placeholder="60"
                  className="mt-1"
                />
                {errors.duration_min && (
                  <p className="text-sm text-destructive mt-1">{errors.duration_min.message}</p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Category</Label>
                <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
                  <DialogTrigger asChild>
                    <Button type="button" variant="outline" size="sm" disabled={loading || !business?.id}>
                      <Plus className="w-4 h-4 mr-2" />
                      New Category
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Create New Category</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="category_name">Category Name</Label>
                        <Input
                          id="category_name"
                          {...registerCategory("name", { required: "Category name is required" })}
                          placeholder="e.g., Hair Services"
                          className="mt-1"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const value = (e.target as HTMLInputElement).value;
                              onCreateCategory(value);
                            }
                          }}
                        />
                        {categoryErrors.name && (
                          <p className="text-sm text-destructive mt-1">{categoryErrors.name.message}</p>
                        )}
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => {
                          setCategoryDialogOpen(false);
                          resetCategory();
                        }}>
                          Cancel
                        </Button>
                        <Button type="button" onClick={() => {
                          const input = document.getElementById('category_name') as HTMLInputElement;
                          if (input?.value) {
                            onCreateCategory(input.value);
                          }
                        }}>
                          Create Category
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              {categories.length === 0 ? (
                <div className="p-4 border border-dashed border-muted-foreground/30 rounded-lg text-center text-sm text-muted-foreground">
                  No categories yet. Click "New Category" to create one.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Button
                      key={category.id}
                      type="button"
                      variant={selectedCategoryId === category.id ? "default" : "outline"}
                      onClick={() => {
                        setSelectedCategoryId(category.id);
                        setValue("category_id", category.id);
                      }}
                      className="h-auto py-2"
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/portal/services')}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-primary text-primary-foreground">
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
    </div>
  );
}
