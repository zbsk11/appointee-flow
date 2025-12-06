import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm, Controller } from "react-hook-form";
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

const DURATION_OPTIONS = [
  { value: "15", label: "15min" },
  { value: "30", label: "30min" },
  { value: "45", label: "45min" },
  { value: "60", label: "1h" },
  { value: "75", label: "1h 15min" },
  { value: "90", label: "1h 30min" },
  { value: "105", label: "1h 45min" },
  { value: "120", label: "2h" },
  { value: "150", label: "2h 30min" },
  { value: "180", label: "3h" },
  { value: "240", label: "4h" },
];

export default function AddService() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const serviceId = searchParams.get('id');
  const isMobile = useIsMobile();
  
  const [business, setBusiness] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, setValue, control, watch, formState: { errors } } = useForm<ServiceForm>({
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      duration_min: 60,
      category_id: "",
    }
  });

  const nameValue = watch("name");
  const descriptionValue = watch("description");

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

        if (serviceId) {
          const servicesData = await getBusinessServices(businessData.id);
          const service = servicesData.find((s: any) => s.id === serviceId);
          
          if (service) {
            setValue('name', service.name);
            setValue('description', service.description || '');
            setValue('price', service.price);
            setValue('duration_min', service.duration_min);
            if (service.service_categories) {
              setValue('category_id', service.service_categories.id);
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
      const submitData = {
        ...data,
        category_id: data.category_id || null,
      };
      
      if (serviceId) {
        await updateService(serviceId, submitData);
        toast.success("Service updated successfully");
      } else {
        await createService(business.id, submitData);
        toast.success("Service created successfully");
      }
      navigate('/portal/services');
    } catch (error) {
      console.error('Error saving service:', error);
      toast.error("Failed to save service");
    }
  };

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
    <div className={isMobile ? "flex flex-col min-h-full" : "p-6 w-full"}>
      <div className={isMobile ? "flex-1 p-4 pb-44 space-y-6" : "max-w-2xl mx-auto space-y-8"}>
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/portal/services')}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className={isMobile ? "text-xl font-semibold" : "text-2xl font-semibold"}>
            {serviceId ? 'Edit Service' : 'Add New Service'}
          </h1>
        </div>

        <form id="service-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Details Section */}
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-foreground">Basic details</h2>
            
            {/* Service Name */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="name" className="text-sm font-medium text-foreground">
                  Service name
                </label>
                <span className="text-xs text-muted-foreground">
                  {nameValue?.length || 0}/255
                </span>
              </div>
              <Input
                id="name"
                {...register("name", { required: "Service name is required", maxLength: 255 })}
                placeholder="e.g. Haircut / Manicure"
                className="h-11 border-border"
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-foreground">
                  Service category
                </label>
                <Button 
                  type="button" 
                  variant="link" 
                  size="sm"
                  className="h-auto p-0 text-primary"
                  onClick={() => navigate('/portal/services/add-category?returnTo=/portal/services/add')}
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add category
                </Button>
              </div>
              <Controller
                name="category_id"
                control={control}
                render={({ field }) => (
                  <Select 
                    value={field.value || "none"} 
                    onValueChange={(val) => field.onChange(val === "none" ? "" : val)}
                  >
                    <SelectTrigger className="h-11 border-border">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="none">
                        <span className="text-muted-foreground">No category</span>
                      </SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full shrink-0" 
                              style={{ backgroundColor: category.color || '#a5b4fc' }}
                            />
                            {category.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <p className="text-xs text-muted-foreground">
                The category displayed to you, and to clients online
              </p>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="description" className="text-sm font-medium text-foreground">
                  Description <span className="text-muted-foreground font-normal">(Optional)</span>
                </label>
                <span className="text-xs text-muted-foreground">
                  {descriptionValue?.length || 0}/1000
                </span>
              </div>
              <Textarea
                id="description"
                {...register("description", { maxLength: 1000 })}
                placeholder="Add a short description"
                rows={3}
                className="resize-none border-border"
              />
            </div>
          </div>

          {/* Pricing and Duration Section */}
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-foreground">Pricing and duration</h2>
            
            <div className={isMobile ? "space-y-4" : "grid grid-cols-2 gap-6"}>
              {/* Price */}
              <div className="space-y-1.5">
                <label htmlFor="price" className="text-sm font-medium text-foreground">
                  Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                    £
                  </span>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    {...register("price", { required: "Price is required", min: 0 })}
                    placeholder="0.00"
                    className="h-11 pl-7 border-border"
                  />
                </div>
                {errors.price && (
                  <p className="text-sm text-destructive">{errors.price.message}</p>
                )}
              </div>

              {/* Duration */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Duration
                </label>
                <Controller
                  name="duration_min"
                  control={control}
                  rules={{ required: "Duration is required" }}
                  render={({ field }) => (
                    <Select 
                      value={String(field.value)} 
                      onValueChange={(val) => field.onChange(Number(val))}
                    >
                      <SelectTrigger className="h-11 border-border">
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        {DURATION_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.duration_min && (
                  <p className="text-sm text-destructive">{errors.duration_min.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions - Desktop only */}
          {!isMobile && (
            <div className="flex justify-end gap-3 pt-6 border-t border-border">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/portal/services')}
              >
                Cancel
              </Button>
              <Button type="submit">
                {serviceId ? 'Save Changes' : 'Create Service'}
              </Button>
            </div>
          )}
        </form>
      </div>

      {/* Sticky Footer - Mobile only */}
      {isMobile && (
        <div className="fixed bottom-14 left-0 right-0 p-4 bg-background border-t border-border space-y-2 z-40">
          <Button 
            type="submit"
            form="service-form"
            className="w-full"
          >
            {serviceId ? 'Save Changes' : 'Create Service'}
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => navigate('/portal/services')}
            className="w-full"
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
