import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { getUserBusiness, createAddon, getBusinessServices, getAddonServices, updateAddonServices } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";

interface AddonForm {
  name: string;
  description: string;
  price: number;
  duration_min: number;
  apply_to_all: boolean;
}

export default function AddAddon() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const addonId = searchParams.get("id");
  const isMobile = useIsMobile();
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<any[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<AddonForm>({
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      duration_min: 0,
      apply_to_all: false
    }
  });

  const applyToAll = watch("apply_to_all");
  const nameValue = watch("name");
  const descriptionValue = watch("description");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const servicesData = await getBusinessServices(businessData.id);
        setServices(servicesData.filter(s => s.active));

        if (addonId) {
          const { data: addon } = await supabase
            .from('addons')
            .select('*')
            .eq('id', addonId)
            .eq('business_id', businessData.id)
            .single();

          if (addon) {
            setValue('name', addon.name);
            setValue('description', addon.description || '');
            setValue('price', addon.price);
            setValue('duration_min', addon.duration_min || 0);
            setValue('apply_to_all', addon.apply_to_all);

            if (!addon.apply_to_all) {
              const serviceIds = await getAddonServices(addonId);
              setSelectedServices(serviceIds);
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

  const onSubmit = async (data: AddonForm) => {
    if (!business) return;

    if (!data.apply_to_all && selectedServices.length === 0) {
      toast.error("Please select at least one service or enable 'Apply to all services'");
      return;
    }

    try {
      let savedAddonId = addonId;

      if (addonId) {
        const { error } = await supabase
          .from('addons')
          .update({
            name: data.name,
            description: data.description,
            price: data.price,
            duration_min: data.duration_min,
            apply_to_all: data.apply_to_all
          })
          .eq('id', addonId);

        if (error) throw error;
      } else {
        const newAddon = await createAddon(business.id, data);
        savedAddonId = newAddon.id;
      }

      if (!data.apply_to_all && savedAddonId) {
        await updateAddonServices(savedAddonId, selectedServices);
      } else if (data.apply_to_all && savedAddonId) {
        await updateAddonServices(savedAddonId, []);
      }

      toast.success(addonId ? "Add-on updated successfully" : "Add-on created successfully");
      navigate("/portal/addons");
    } catch (error) {
      console.error('Error saving addon:', error);
      toast.error("Failed to save add-on");
    }
  };

  const toggleServiceSelection = (serviceId: string) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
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
            onClick={() => navigate("/portal/addons")}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className={isMobile ? "text-xl font-semibold" : "text-2xl font-semibold"}>
            {addonId ? "Edit Add-on" : "Add New Add-on"}
          </h1>
        </div>

        <form id="addon-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Details Section */}
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-foreground">Basic details</h2>
            
            {/* Add-on Name */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="name" className="text-sm font-medium text-foreground">
                  Add-on name
                </label>
                <span className="text-xs text-muted-foreground">
                  {nameValue?.length || 0}/255
                </span>
              </div>
              <Input
                id="name"
                {...register("name", { required: "Add-on name is required", maxLength: 255 })}
                placeholder="e.g. Deep conditioning treatment"
                className="h-11 border-border"
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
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

          {/* Pricing Section */}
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
                <label htmlFor="duration_min" className="text-sm font-medium text-foreground">
                  Extra time <span className="text-muted-foreground font-normal">(mins)</span>
                </label>
                <Input
                  id="duration_min"
                  type="number"
                  {...register("duration_min", { min: 0 })}
                  placeholder="0"
                  className="h-11 border-border"
                />
                <p className="text-xs text-muted-foreground">
                  Added to service duration when selected
                </p>
              </div>
            </div>
          </div>

          {/* Availability Section */}
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-foreground">Availability</h2>
            
            {/* Apply to All Switch */}
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Apply to all services</p>
                <p className="text-xs text-muted-foreground">
                  Make this add-on available for all services
                </p>
              </div>
              <Switch
                checked={applyToAll}
                onCheckedChange={(checked) => {
                  setValue("apply_to_all", checked);
                  if (checked) {
                    setSelectedServices([]);
                  }
                }}
              />
            </div>

            {/* Service Selection */}
            {!applyToAll && (
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">
                  Select services
                </label>
                <div className="border border-border rounded-lg divide-y divide-border max-h-64 overflow-y-auto">
                  {services.length > 0 ? (
                    services.map((service) => (
                      <div 
                        key={service.id} 
                        className="flex items-center gap-3 p-3 hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => toggleServiceSelection(service.id)}
                      >
                        <Checkbox
                          id={`service-${service.id}`}
                          checked={selectedServices.includes(service.id)}
                          onCheckedChange={() => toggleServiceSelection(service.id)}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{service.name}</p>
                          {service.service_categories && (
                            <p className="text-xs text-muted-foreground">
                              {service.service_categories.name}
                            </p>
                          )}
                        </div>
                        <span className="text-sm text-muted-foreground">£{service.price}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      No active services found
                    </p>
                  )}
                </div>
                {selectedServices.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {selectedServices.length} service{selectedServices.length !== 1 ? 's' : ''} selected
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Form Actions - Desktop only */}
          {!isMobile && (
            <div className="flex justify-end gap-3 pt-6 border-t border-border">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate("/portal/addons")}
              >
                Cancel
              </Button>
              <Button type="submit">
                {addonId ? "Save Changes" : "Create Add-on"}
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
            form="addon-form"
            className="w-full"
          >
            {addonId ? "Save Changes" : "Create Add-on"}
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => navigate("/portal/addons")}
            className="w-full"
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
