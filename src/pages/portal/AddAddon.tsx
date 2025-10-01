import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, DollarSign, Clock, FileText, Tag, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { getUserBusiness, createAddon, getBusinessAddons, getBusinessServices, getAddonServices, updateAddonServices } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/portal/addons")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Add-ons
        </Button>

        <div>
          <h1 className="text-3xl font-bold">
            {addonId ? "Edit Add-on" : "Add New Add-on"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {addonId ? "Update add-on details" : "Create a new add-on for your services"}
          </p>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Form */}
        <div className="lg:col-span-2">
          <Card className="bg-card border-card-border shadow-sm">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    Add-on Name *
                  </Label>
                  <Input
                    id="name"
                    {...register("name", { required: "Name is required" })}
                    placeholder="e.g., Express Service, Gift Wrapping"
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive">{errors.name.message}</p>
                  )}
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description" className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Describe what this add-on includes"
                    rows={3}
                  />
                </div>

                {/* Price */}
                <div className="space-y-2">
                  <Label htmlFor="price" className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Price (£) *
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    {...register("price", {
                      required: "Price is required",
                      min: { value: 0, message: "Price must be positive" }
                    })}
                    placeholder="0.00"
                  />
                  {errors.price && (
                    <p className="text-sm text-destructive">{errors.price.message}</p>
                  )}
                </div>

                {/* Extra Time */}
                <div className="space-y-2">
                  <Label htmlFor="duration_min" className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Extra Time (minutes)
                  </Label>
                  <Input
                    id="duration_min"
                    type="number"
                    {...register("duration_min", {
                      min: { value: 0, message: "Duration must be positive" }
                    })}
                    placeholder="0"
                  />
                  <p className="text-xs text-muted-foreground">
                    Additional time this add-on requires
                  </p>
                </div>

                {/* Apply to All Services Switch */}
                <div className="flex items-center justify-between p-4 border-2 rounded-lg bg-primary/5 border-primary/20">
                  <div className="space-y-0.5">
                    <Label htmlFor="apply_to_all" className="flex items-center gap-2 font-semibold text-primary">
                      <Tag className="w-4 h-4" />
                      Apply to All Services
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Make this add-on available for all services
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

                {/* Service Selection (only show if not apply_to_all) */}
                {!applyToAll && (
                  <div className="space-y-3">
                    <Label className="flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      Select Services *
                    </Label>
                    <div className="border rounded-lg p-4 space-y-2 max-h-64 overflow-y-auto">
                      {services.length > 0 ? (
                        services.map((service) => (
                          <div key={service.id} className="flex items-center space-x-2 p-2 hover:bg-muted/50 rounded">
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
                <div className="flex justify-end space-x-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/portal/addons")}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {addonId ? "Update Add-on" : "Create Add-on"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Existing Add-ons */}
        <div className="lg:col-span-1">
          <Card className="bg-card border-card-border shadow-sm sticky top-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="w-5 h-5" />
                Existing Add-ons
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                  <TabsTrigger value="apply-to-all" className="text-xs">Global</TabsTrigger>
                  <TabsTrigger value="specific" className="text-xs">Specific</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="space-y-3 mt-4">
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {addons.map((addon) => (
                      <div key={addon.id} className="p-3 border rounded-lg space-y-1 hover:bg-muted/50 transition-colors">
                        <div className="flex items-start justify-between">
                          <h4 className="font-medium text-sm">{addon.name}</h4>
                          <Badge variant={addon.apply_to_all ? "default" : "outline"} className="text-xs">
                            {addon.apply_to_all ? "All" : addon.service_addons?.length || 0}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>£{addon.price}</span>
                          {addon.duration_min > 0 && <span>+{addon.duration_min}min</span>}
                        </div>
                      </div>
                    ))}
                    {addons.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-8">No add-ons yet</p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="apply-to-all" className="space-y-3 mt-4">
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {applyToAllAddons.map((addon) => (
                      <div key={addon.id} className="p-3 border rounded-lg space-y-1 hover:bg-muted/50 transition-colors">
                        <h4 className="font-medium text-sm">{addon.name}</h4>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>£{addon.price}</span>
                          {addon.duration_min > 0 && <span>+{addon.duration_min}min</span>}
                        </div>
                      </div>
                    ))}
                    {applyToAllAddons.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-8">No global add-ons</p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="specific" className="space-y-3 mt-4">
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {serviceSpecificAddons.map((addon) => (
                      <div key={addon.id} className="p-3 border rounded-lg space-y-2 hover:bg-muted/50 transition-colors">
                        <div className="flex items-start justify-between">
                          <h4 className="font-medium text-sm">{addon.name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {addon.service_addons?.length || 0}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>£{addon.price}</span>
                          {addon.duration_min > 0 && <span>+{addon.duration_min}min</span>}
                        </div>
                      </div>
                    ))}
                    {serviceSpecificAddons.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-8">No service-specific add-ons</p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
