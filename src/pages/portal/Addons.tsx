import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Edit, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getUserBusiness, getBusinessAddons } from "@/lib/portal-queries";
import { toast } from "sonner";

export default function Addons() {
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [addons, setAddons] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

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
        <Button 
          className="bg-primary text-primary-foreground"
          onClick={() => navigate('/portal/addons/add')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Add-on
        </Button>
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

                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => navigate(`/portal/addons/add?id=${addon.id}`)}
                  >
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
              <Button onClick={() => navigate('/portal/addons/add')}>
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