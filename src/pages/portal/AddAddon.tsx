import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { getUserBusiness, getBusinessAddons, createAddon } from "@/lib/portal-queries";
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
  const addonId = searchParams.get('id');
  
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [applyToAll, setApplyToAll] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<AddonForm>({
    defaultValues: {
      apply_to_all: false,
      duration_min: 0
    }
  });

  useEffect(() => {
    loadData();
  }, [addonId]);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData && addonId) {
        const addonsData = await getBusinessAddons(businessData.id);
        const addon = addonsData.find((a: any) => a.id === addonId);
        
        if (addon) {
          setValue('name', addon.name);
          setValue('description', addon.description || '');
          setValue('price', addon.price);
          setValue('duration_min', addon.duration_min);
          setValue('apply_to_all', addon.apply_to_all);
          setApplyToAll(addon.apply_to_all);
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
    try {
      if (addonId) {
        const { error } = await supabase
          .from('addons')
          .update(data)
          .eq('id', addonId);
        
        if (error) throw error;
        toast.success("Add-on updated successfully");
      } else {
        await createAddon(business.id, data);
        toast.success("Add-on created successfully");
      }
      navigate('/portal/addons');
    } catch (error) {
      console.error('Error saving add-on:', error);
      toast.error("Failed to save add-on");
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/portal/addons')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Add-ons
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-brand-primary">
            {addonId ? 'Edit Add-on' : 'Add New Add-on'}
          </h1>
          <p className="text-muted-foreground">
            {addonId ? 'Update add-on details' : 'Create a new add-on for your services'}
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="bg-card border-card-border shadow-sm max-w-3xl">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <Label htmlFor="name">Add-on Name *</Label>
              <Input
                id="name"
                {...register("name", { required: "Add-on name is required" })}
                placeholder="e.g., Hot Towel Treatment"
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
                placeholder="Describe your add-on in detail..."
                rows={4}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Price (£) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  {...register("price", { required: "Price is required", min: 0 })}
                  placeholder="5.00"
                  className="mt-1"
                />
                {errors.price && (
                  <p className="text-sm text-destructive mt-1">{errors.price.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="duration_min">Extra Time (minutes)</Label>
                <Input
                  id="duration_min"
                  type="number"
                  {...register("duration_min", { min: 0 })}
                  placeholder="0"
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Additional time this add-on requires
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={applyToAll}
                  onCheckedChange={(checked) => {
                    setApplyToAll(checked);
                    setValue("apply_to_all", checked);
                  }}
                />
                <Label htmlFor="apply_to_all" className="text-sm font-normal">
                  Apply to all services by default
                </Label>
              </div>
              <p className="text-xs text-muted-foreground">
                If enabled, this add-on will be available for all your services automatically
              </p>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/portal/addons')}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-primary text-primary-foreground">
                {addonId ? 'Update Add-on' : 'Save Add-on'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
