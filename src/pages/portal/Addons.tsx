import { useState, useEffect } from "react";
import { Plus, Search, Edit, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { getUserBusiness, getBusinessAddons, createAddon } from "@/lib/portal-queries";
import { toast } from "sonner";

interface AddonForm {
  name: string;
  description: string;
  price: number;
  duration_min: number;
  apply_to_all: boolean;
}

export default function Addons() {
  const [business, setBusiness] = useState<any>(null);
  const [addons, setAddons] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<AddonForm>({
    defaultValues: {
      apply_to_all: false,
      duration_min: 0
    }
  });

  const applyToAll = watch("apply_to_all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const addonsData = await getBusinessAddons(businessData.id);
        setAddons(addonsData);
      }
    } catch (error) {
      console.error('Error loading addons:', error);
      toast.error("Failed to load addons");
    } finally {
      setLoading(false);
    }
  };

  const filteredAddons = addons.filter(addon =>
    addon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    addon.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onSubmit = async (data: AddonForm) => {
    try {
      await createAddon(business.id, data);
      toast.success("Add-on created successfully");
      setDialogOpen(false);
      reset();
      loadData();
    } catch (error) {
      console.error('Error creating addon:', error);
      toast.error("Failed to create add-on");
    }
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-brand-primary">Add-ons</h1>
          <p className="text-muted-foreground">Manage optional extras for your services</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-primary text-primary-foreground"
              onClick={() => reset()}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Add-on
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Add-on</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="name">Add-on Name</Label>
                <Input
                  id="name"
                  {...register("name", { required: "Add-on name is required" })}
                  placeholder="e.g., Hot Towel Treatment"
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
                  placeholder="Describe your add-on..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price (£)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    {...register("price", { required: "Price is required", min: 0 })}
                    placeholder="5.00"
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
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={applyToAll}
                  onCheckedChange={(checked) => setValue("apply_to_all", checked)}
                />
                <Label htmlFor="apply_to_all" className="text-sm">
                  Apply to all services by default
                </Label>
              </div>
              <p className="text-xs text-muted-foreground">
                If enabled, this add-on will be available for all your services automatically.
              </p>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Create Add-on
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card className="bg-card border-card-border shadow-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search add-ons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Add-ons List */}
      {filteredAddons.length > 0 ? (
        <div className="grid gap-4">
          {filteredAddons.map((addon) => (
            <Card key={addon.id} className="bg-card border-card-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-card-foreground">
                        {addon.name}
                      </h3>
                      <Badge variant={addon.active ? "default" : "secondary"}>
                        {addon.active ? "Active" : "Inactive"}
                      </Badge>
                      {addon.apply_to_all && (
                        <Badge variant="outline" className="flex items-center space-x-1">
                          <Globe className="w-3 h-3" />
                          <span>All Services</span>
                        </Badge>
                      )}
                    </div>
                    
                    {addon.description && (
                      <p className="text-muted-foreground mb-3">
                        {addon.description}
                      </p>
                    )}
                    
                    <div className="flex items-center space-x-6 text-sm">
                      <div className="flex items-center space-x-1">
                        <span className="text-muted-foreground">Price:</span>
                        <span className="font-medium text-green-600">
                          £{addon.price}
                        </span>
                      </div>
                      {addon.duration_min > 0 && (
                        <div className="flex items-center space-x-1">
                          <span className="text-muted-foreground">Extra Time:</span>
                          <span className="font-medium">
                            +{addon.duration_min} minutes
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <Button variant="ghost" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-card-foreground mb-2">
              No add-ons found
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm ? "No add-ons match your search." : "Boost your revenue by offering optional extras."}
            </p>
            {!searchTerm && (
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Add-on
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}