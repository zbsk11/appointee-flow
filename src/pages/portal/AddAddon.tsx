import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, PoundSterling, Clock, FileText, Tag, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { getUserBusiness, createAddon, getBusinessAddons, getBusinessServices, getAddonServices, updateAddonServices } from "@/lib/portal-queries";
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
  const [addons, setAddons] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("all");
  
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<AddonForm>({
    defaultValues: {
      apply_to_all: false
    }
  });

  const applyToAll = watch("apply_to_all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const [addonsData, servicesData] = await Promise.all([
          getBusinessAddons(businessData.id),
          getBusinessServices(businessData.id)
        ]);
        setAddons(addonsData);
        setServices(servicesData.filter(s => s.active));

        if (addonId) {
          // Fetch existing addon data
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

            // Fetch associated services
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

    // Validate service selection
    if (!data.apply_to_all && selectedServices.length === 0) {
      toast.error("Please select at least one service or enable 'Apply to all services'");
      return;
    }

    try {
      let savedAddonId = addonId;

      if (addonId) {
        // Update existing addon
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
        // Create new addon
        const newAddon = await createAddon(business.id, data);
        savedAddonId = newAddon.id;
      }

      // Update service associations if not apply_to_all
      if (!data.apply_to_all && savedAddonId) {
        await updateAddonServices(savedAddonId, selectedServices);
      } else if (data.apply_to_all && savedAddonId) {
        // Clear service associations if apply_to_all is true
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

  const applyToAllAddons = addons.filter(addon => addon.apply_to_all);
  const serviceSpecificAddons = addons.filter(addon => !addon.apply_to_all);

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
            onClick={() => navigate("/portal/addons")}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <h1 className={isMobile ? "text-xl font-bold" : "text-3xl font-bold"}>
              {addonId ? "Edit Add-on" : "Add New Add-on"}
            </h1>
            {!isMobile && (
              <p className="text-muted-foreground mt-1">
                {addonId ? "Update add-on details" : "Create a new add-on for your services"}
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
                Add-on Details
              </CardTitle>
            </CardHeader>
            <CardContent className={isMobile ? "p-4 pt-0" : "p-5 pt-0"}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Name */}
                <div>
                  <label htmlFor="name" className="text-sm font-semibold mb-2 block">Add-on Name *</label>
                  <div className="relative">
                    <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="name"
                      {...register("name", { required: "Name is required" })}
                      placeholder="Enter add-on name"
                      className="h-11 pl-10"
                    />
                  </div>
                  {errors.name && (
                    <p className="text-sm text-destructive mt-1.5">{errors.name.message}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="text-sm font-semibold mb-2 block">Description (Optional)</label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Describe the add-on..."
                    rows={isMobile ? 3 : 4}
                    className="resize-none"
                  />
                </div>

                {/* Price and Duration on same row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="price" className="text-sm font-semibold mb-2 block">Price (£) *</label>
                    <div className="relative">
                      <PoundSterling className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        {...register("price", {
                          required: "Price is required",
                          min: { value: 0, message: "Price must be positive" }
                        })}
                        placeholder="0.00"
                        className="h-11 pl-10"
                      />
                    </div>
                    {errors.price && (
                      <p className="text-sm text-destructive mt-1.5">{errors.price.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="duration_min" className="text-sm font-semibold mb-2 block">Extra Time (mins)</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="duration_min"
                        type="number"
                        {...register("duration_min", {
                          min: { value: 0, message: "Duration must be positive" }
                        })}
                        placeholder="0"
                        className="h-11 pl-10"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Optional extra time
                    </p>
                  </div>
                </div>

                {/* Apply to All Services Switch */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold">Availability</label>
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 font-medium text-sm">
                        <Tag className="w-4 h-4" />
                        Apply to All Services
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Make available for all services
                      </p>
                    </div>
                    <Switch
                      id="apply_to_all"
                      checked={applyToAll}
                      onCheckedChange={(checked) => {
                        setValue("apply_to_all", checked);
                        if (checked) {
                          setSelectedServices([]);
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Service Selection (only show if not apply_to_all) */}
                {!applyToAll && (
                  <div className="space-y-3">
                    <label className="text-sm font-semibold flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      Select Services *
                    </label>
                    <div className="border rounded-lg p-4 space-y-2 max-h-64 overflow-y-auto bg-muted/20">
                      {services.length > 0 ? (
                        services.map((service) => (
                          <div key={service.id} className="flex items-center space-x-2 p-2 hover:bg-background/80 rounded transition-colors">
                            <Checkbox
                              id={`service-${service.id}`}
                              checked={selectedServices.includes(service.id)}
                              onCheckedChange={() => toggleServiceSelection(service.id)}
                            />
                            <label
                              htmlFor={`service-${service.id}`}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                            >
                              {service.name}
                              {service.service_categories && (
                                <span className="text-xs text-muted-foreground ml-2">
                                  ({service.service_categories.name})
                                </span>
                              )}
                            </label>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          No active services found. Create services first.
                        </p>
                      )}
                    </div>
                    {!applyToAll && selectedServices.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {selectedServices.map(serviceId => {
                          const service = services.find(s => s.id === serviceId);
                          return service ? (
                            <Badge key={serviceId} variant="secondary">
                              {service.name}
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className={isMobile ? "flex flex-col gap-3 pt-4 border-t" : "flex justify-end gap-3 pt-4 border-t"}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/portal/addons")}
                    className={isMobile ? "w-full" : ""}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className={isMobile ? "w-full" : ""}>
                    {addonId ? "Update Add-on" : "Save Add-on"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Right: Existing Add-ons Preview */}
          <Card className="border-border hover:shadow-md transition-shadow lg:col-span-1 lg:h-fit lg:sticky lg:top-6">
            <CardHeader className={isMobile ? "px-4 py-4" : "p-5"}>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="w-5 h-5" />
                Existing Add-ons
                <Badge variant="secondary" className="ml-auto text-xs">{addons.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className={isMobile ? "p-0" : "p-5 pt-0"}>
              {addons.length > 0 && (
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
                    <Button
                      variant={activeTab === "apply-to-all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setActiveTab("apply-to-all")}
                      className="whitespace-nowrap"
                    >
                      Global
                    </Button>
                    <Button
                      variant={activeTab === "specific" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setActiveTab("specific")}
                      className="whitespace-nowrap"
                    >
                      Specific
                    </Button>
                  </div>
                </div>
              )}

              <div className={isMobile ? "px-4 pb-4 space-y-3" : "space-y-3 max-h-[500px] overflow-y-auto"}>
                {activeTab === "all" && (
                  <>
                    {addons.map((addon) => (
                      <div key={addon.id} className="p-3 border border-border rounded-lg hover:shadow-sm transition-all space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-sm">{addon.name}</h4>
                          <Badge variant="outline" className="text-xs shrink-0">
                            {addon.apply_to_all ? "All Services" : `${addon.service_addons?.length || 0} services`}
                          </Badge>
                        </div>
                        {addon.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {addon.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 pt-1">
                          <span className="text-sm font-bold">£{addon.price}</span>
                          {addon.duration_min > 0 && (
                            <span className="text-xs text-muted-foreground">+{addon.duration_min} min</span>
                          )}
                        </div>
                      </div>
                    ))}
                    {addons.length === 0 && (
                      <div className="text-center py-8">
                        <Package className="w-10 h-10 mx-auto mb-3 text-muted-foreground/30" />
                        <p className="text-sm text-muted-foreground">No add-ons yet</p>
                      </div>
                    )}
                  </>
                )}

                {activeTab === "apply-to-all" && (
                  <>
                    {applyToAllAddons.map((addon) => (
                      <div key={addon.id} className="p-3 border border-border rounded-lg hover:shadow-sm transition-all space-y-2">
                        <h4 className="font-semibold text-sm">{addon.name}</h4>
                        {addon.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {addon.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 pt-1">
                          <span className="text-sm font-bold">£{addon.price}</span>
                          {addon.duration_min > 0 && (
                            <span className="text-xs text-muted-foreground">+{addon.duration_min} min</span>
                          )}
                        </div>
                      </div>
                    ))}
                    {applyToAllAddons.length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-sm text-muted-foreground">No global add-ons</p>
                      </div>
                    )}
                  </>
                )}

                {activeTab === "specific" && (
                  <>
                    {serviceSpecificAddons.map((addon) => (
                      <div key={addon.id} className="p-3 border border-border rounded-lg hover:shadow-sm transition-all space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-sm">{addon.name}</h4>
                          <Badge variant="outline" className="text-xs shrink-0">
                            {addon.service_addons?.length || 0} services
                          </Badge>
                        </div>
                        {addon.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {addon.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 pt-1">
                          <span className="text-sm font-bold">£{addon.price}</span>
                          {addon.duration_min > 0 && (
                            <span className="text-xs text-muted-foreground">+{addon.duration_min} min</span>
                          )}
                        </div>
                      </div>
                    ))}
                    {serviceSpecificAddons.length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-sm text-muted-foreground">No service-specific add-ons</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
