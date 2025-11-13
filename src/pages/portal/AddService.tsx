import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus, Clock, PoundSterling, Tag, List, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { getUserBusiness, getBusinessServices, getBusinessServiceCategories, createService, updateService } from "@/lib/portal-queries";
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
    <div className={isMobile ? "p-3 w-full" : "p-6 w-full"}>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/portal/services')}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <h1 className={isMobile ? "text-xl font-bold" : "text-3xl font-bold"}>
              {serviceId ? 'Edit Service' : 'Add New Service'}
            </h1>
            {!isMobile && (
              <p className="text-muted-foreground mt-1">
                {serviceId ? 'Update service details' : 'Create a new service for your business'}
              </p>
            )}
          </div>
        </div>

        {/* Two Column Layout */}
        <div className={isMobile ? "space-y-4" : "grid grid-cols-1 lg:grid-cols-3 gap-6"}>
          {/* Left: Form */}
          <Card className="border-border hover:shadow-md transition-shadow lg:col-span-2">
            <CardHeader className={isMobile ? "px-4 py-4" : "p-5"}>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="w-5 h-5" />
                Service Details
              </CardTitle>
            </CardHeader>
            <CardContent className={isMobile ? "p-4 pt-0" : "p-5 pt-0"}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label htmlFor="name" className="text-sm font-semibold mb-2 block">Service Name *</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="name"
                      {...register("name", { required: "Service name is required" })}
                      placeholder="Enter service name"
                      className={isMobile ? "h-11 pl-10" : "h-11 pl-10"}
                    />
                  </div>
                  {errors.name && (
                    <p className="text-sm text-destructive mt-1.5">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="description" className="text-sm font-semibold mb-2 block">Description (Optional)</label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Describe the service..."
                    rows={isMobile ? 3 : 4}
                    className="resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="price" className="text-sm font-semibold mb-2 block">Price (£) *</label>
                    <div className="relative">
                      <PoundSterling className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        {...register("price", { required: "Price is required", min: 0 })}
                        placeholder="0.00"
                        className={isMobile ? "h-11 pl-10" : "h-11 pl-10"}
                      />
                    </div>
                    {errors.price && (
                      <p className="text-sm text-destructive mt-1.5">{errors.price.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="duration_min" className="text-sm font-semibold mb-2 block">Duration (mins) *</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="duration_min"
                        type="number"
                        {...register("duration_min", { required: "Duration is required", min: 1 })}
                        placeholder="30"
                        className={isMobile ? "h-11 pl-10" : "h-11 pl-10"}
                      />
                    </div>
                    {errors.duration_min && (
                      <p className="text-sm text-destructive mt-1.5">{errors.duration_min.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold">Category (Optional)</label>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate('/portal/services/add-category')}
                    >
                      <Plus className="w-3 h-3 mr-1.5" />
                      New
                    </Button>
                  </div>
                
                  {categories.length === 0 ? (
                    <div className="p-4 border-2 border-dashed border-border rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">
                        No categories yet. Create one to organize services.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant={!selectedCategoryId ? "default" : "outline"}
                        onClick={() => {
                          setSelectedCategoryId("");
                          setValue("category_id", "");
                        }}
                        size="sm"
                      >
                        None
                      </Button>
                      {categories.map((category) => (
                        <Button
                          key={category.id}
                          type="button"
                          variant={selectedCategoryId === category.id ? "default" : "outline"}
                          onClick={() => {
                            setSelectedCategoryId(category.id);
                            setValue("category_id", category.id);
                          }}
                          size="sm"
                        >
                          {category.name}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>

                <div className={isMobile ? "flex flex-col gap-3 pt-4 border-t" : "flex justify-end gap-3 pt-4 border-t"}>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => navigate('/portal/services')}
                    className={isMobile ? "w-full" : ""}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className={isMobile ? "w-full" : ""}
                  >
                    {serviceId ? 'Update Service' : 'Save Service'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Right: Existing Services Preview */}
          <Card className="border-border hover:shadow-md transition-shadow lg:col-span-1 lg:h-fit lg:sticky lg:top-6">
            <CardHeader className={isMobile ? "px-4 py-4" : "p-5"}>
              <CardTitle className="flex items-center gap-2 text-base">
                <List className="w-5 h-5" />
                Existing Services
                <Badge variant="secondary" className="ml-auto text-xs">{services.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className={isMobile ? "p-0" : "p-5 pt-0"}>
              {categories.length > 0 && (
                <div className={isMobile ? "mb-3 overflow-x-auto pb-2 px-4" : "mb-3 overflow-x-auto pb-2"}>
                  <div className="flex gap-2">
                    <Button
                      variant={activeTab === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setActiveTab("all")}
                      className="whitespace-nowrap"
                    >
                      All
                    </Button>
                    {categories.map((cat) => (
                      <Button
                        key={cat.id}
                        variant={activeTab === cat.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setActiveTab(cat.id)}
                        className="whitespace-nowrap"
                      >
                        {cat.name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className={isMobile ? "px-4 pb-4 space-y-3" : "space-y-3 max-h-[500px] overflow-y-auto"}>
                {filteredServices.length === 0 ? (
                  <div className="text-center py-8">
                    <List className="w-10 h-10 mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground">No services found</p>
                  </div>
                ) : (
                  filteredServices.map((service) => (
                    <div
                      key={service.id}
                      className="p-3 border border-border rounded-lg hover:shadow-sm transition-all space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-sm">{service.name}</h4>
                        {service.service_categories && (
                          <Badge variant="outline" className="text-xs shrink-0">
                            {service.service_categories.name}
                          </Badge>
                        )}
                      </div>
                      {service.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {service.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3 pt-1">
                        <span className="text-sm font-bold">£{service.price}</span>
                        <span className="text-xs text-muted-foreground">{service.duration_min} min</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
