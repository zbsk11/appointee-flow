import { useState, useEffect } from "react";
import { 
  Sliders,
  Plus,
  Trash2,
  TrendingUp,
  Users,
  MapPin
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getSliderConfig, addToSlider, removeFromSlider, getAllBusinesses, getAllShops } from "@/lib/admin-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function AdminSliders() {
  const [sliderConfig, setSliderConfig] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [shops, setShops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [selectedItemType, setSelectedItemType] = useState<'business' | 'shop'>('business');
  const [selectedSliderType, setSelectedSliderType] = useState<'recommended' | 'popular' | 'near_you'>('recommended');

  const loadData = async () => {
    try {
      const [config, biz, shp] = await Promise.all([
        getSliderConfig(),
        getAllBusinesses(),
        getAllShops()
      ]);
      setSliderConfig(config);
      setBusinesses(biz);
      setShops(shp);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error("Failed to load slider configuration");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Real-time updates
  useEffect(() => {
    const channel = supabase
      .channel('admin-sliders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'slider_config'
        },
        () => {
          loadData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleAdd = async () => {
    if (!selectedItemId) {
      toast.error("Please select an item");
      return;
    }

    try {
      await addToSlider(selectedItemId, selectedItemType, selectedSliderType);
      toast.success("Added to slider");
      setSelectedItemId("");
      loadData();
    } catch (error) {
      console.error('Error adding to slider:', error);
      toast.error("Failed to add to slider");
    }
  };

  const handleRemove = async (configId: string) => {
    try {
      await removeFromSlider(configId);
      toast.success("Removed from slider");
      loadData();
    } catch (error) {
      console.error('Error removing from slider:', error);
      toast.error("Failed to remove from slider");
    }
  };

  const getSliderIcon = (type: string) => {
    switch(type) {
      case 'recommended': return <TrendingUp className="w-4 h-4" />;
      case 'popular': return <Users className="w-4 h-4" />;
      case 'near_you': return <MapPin className="w-4 h-4" />;
      default: return <Sliders className="w-4 h-4" />;
    }
  };

  const SliderList = ({ type, title }: { type: string, title: string }) => {
    const items = sliderConfig.filter(c => c.slider_type === type);
    
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getSliderIcon(type)}
            {title} ({items.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No items in this slider</p>
          ) : (
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                      {item.business_id ? "B" : "S"}
                    </div>
                    <div>
                      <p className="font-medium">
                        {item.businesses?.name || item.shops?.name}
                      </p>
                      <Badge variant="outline" className="text-xs mt-1">
                        {item.business_id ? "Business" : "Shop"}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRemove(item.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">Featured Content</h2>
          <p className="text-sm md:text-base text-muted-foreground mt-1">
            Manage recommended, popular, and nearby sliders
          </p>
        </div>
      </div>

      {/* Add to Slider */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add to Slider
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <Select value={selectedItemType} onValueChange={(v: any) => setSelectedItemType(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="shop">Shop</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedItemId} onValueChange={setSelectedItemId}>
              <SelectTrigger>
                <SelectValue placeholder="Select item" />
              </SelectTrigger>
              <SelectContent>
                {(selectedItemType === 'business' ? businesses : shops).map((item: any) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSliderType} onValueChange={(v: any) => setSelectedSliderType(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Slider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recommended">Recommended</SelectItem>
                <SelectItem value="popular">Popular</SelectItem>
                <SelectItem value="near_you">Near You</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-2" />
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Slider Lists */}
      <div className="grid gap-4 lg:grid-cols-3">
        <SliderList type="recommended" title="Recommended" />
        <SliderList type="popular" title="Popular" />
        <SliderList type="near_you" title="Near You" />
      </div>
    </div>
  );
}
