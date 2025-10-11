import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus, Clock, DollarSign, Tag, List, FileText } from "lucide-react";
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
      <div className={isMobile ? "space-y-4" : "grid grid-cols-1 lg:grid-cols-3 gap-6"}>
        {/* Left: Form */}
        <Card className="bg-card border-card-border shadow-sm lg:col-span-2">
        <CardHeader className={isMobile ? "px-4 py-4" : ""}>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="w-5 h-5" />
            Service Details
          </CardTitle>
        </CardHeader>
        <CardContent className={isMobile ? "p-4 pt-0" : "p-6 pt-0"}>
          <form onSubmit={handleSubmit(onSubmit)} className={isMobile ? "space-y-5" : "space-y-6"}>
            <div>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="name"
                  {...register("name", { required: "Service name is required" })}
                  placeholder="Service Name *"
                  className={isMobile ? "h-11 pl-10" : "pl-10"}
                />
              </div>
              {errors.name && (
                <p className="text-sm text-destructive mt-1.5">{errors.name.message}</p>
              )}
            </div>

            <div>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Description (optional)"
                rows={isMobile ? 3 : 4}
                className={isMobile ? "min-h-[100px]" : ""}
              />
            </div>

            <div className={isMobile ? "space-y-4" : "grid grid-cols-2 gap-4"}>
              <div>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    {...register("price", { required: "Price is required", min: 0 })}
                    placeholder="Price (£) *"
                    className={isMobile ? "h-11 pl-10" : "pl-10"}
                  />
                </div>
                {errors.price && (
                  <p className="text-sm text-destructive mt-1.5">{errors.price.message}</p>
                )}
              </div>

              <div>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="duration_min"
                    type="number"
                    {...register("duration_min", { required: "Duration is required", min: 1 })}
                    placeholder="Duration (minutes) *"
                    className={isMobile ? "h-11 pl-10" : "pl-10"}
                  />
                </div>
                {errors.duration_min && (
                  <p className="text-sm text-destructive mt-1.5">{errors.duration_min.message}</p>
                )}
              </div>
            </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium">Category</p>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size={isMobile ? "sm" : "sm"}
                    disabled={loading || !business?.id}
                    onClick={() => navigate('/portal/services/add-category')}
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
        <Card className="bg-card border-card-border shadow-sm lg:col-span-1 lg:h-fit lg:sticky lg:top-6">
          <CardHeader className={isMobile ? "px-4 py-4" : ""}>
            <CardTitle className="flex items-center gap-2 text-lg">
              <List className="w-5 h-5" />
              Existing Services
              <Badge variant="secondary" className="ml-auto">{services.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className={isMobile ? "p-0" : "p-6 pt-0"}>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              {isMobile ? (
                <div className="px-4 pb-3">
                  <TabsList className="w-full h-auto p-1 flex overflow-x-auto gap-1">
                    <TabsTrigger value="all" className="text-xs px-3 py-2 shrink-0">
                      All
                    </TabsTrigger>
                    {categories.map((cat) => (
                      <TabsTrigger key={cat.id} value={cat.id} className="text-xs px-3 py-2 shrink-0">
                        {cat.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
              ) : (
                <TabsList className="w-full grid grid-flow-col auto-cols-fr mb-4">
                  <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                  {categories.map((cat) => (
                    <TabsTrigger key={cat.id} value={cat.id} className="text-xs">
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              )}

              <TabsContent 
                value={activeTab} 
                className={isMobile 
                  ? "mt-0 px-4 pb-4 space-y-3" 
                  : "mt-0 space-y-3 max-h-[600px] overflow-y-auto pr-2"
                }
              >
                {filteredServices.length === 0 ? (
                  <div className="text-center py-12 text-sm text-muted-foreground">
                    <List className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>No services found</p>
                  </div>
                ) : (
                  filteredServices.map((service) => (
                    <div
                      key={service.id}
                      className="p-4 border border-border rounded-lg hover:border-primary/50 hover:bg-accent/50 transition-all space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-sm leading-tight">{service.name}</h4>
                        {service.service_categories && (
                          <Badge variant="category" className="text-xs shrink-0">
                            {service.service_categories.name}
                          </Badge>
                        )}
                      </div>
                      {service.description && (
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                          {service.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 pt-1">
                        <div className="flex items-center gap-1.5 text-xs font-medium">
                          <DollarSign className="w-3.5 h-3.5 text-primary" />
                          <span>£{service.price}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{service.duration_min} min</span>
                        </div>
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
