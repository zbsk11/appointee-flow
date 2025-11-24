import { useState, useEffect } from "react";
import { 
  Sliders,
  Plus,
  Trash2,
  Edit,
  GripVertical
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  getSliderGroups, 
  getSliderConfig, 
  createSliderGroup,
  updateSliderGroup,
  deleteSliderGroup,
  addToSlider, 
  removeFromSlider, 
  getAllBusinesses, 
  getAllShops 
} from "@/lib/admin-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type SliderGroup = {
  id: string;
  title: string;
  slug: string;
  position: number;
  active: boolean;
};

export default function AdminSliders() {
  const [sliderGroups, setSliderGroups] = useState<SliderGroup[]>([]);
  const [sliderConfig, setSliderConfig] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [shops, setShops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Add slider group dialog
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newGroupTitle, setNewGroupTitle] = useState("");
  
  // Edit slider group dialog
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingGroup, setEditingGroup] = useState<SliderGroup | null>(null);
  const [editGroupTitle, setEditGroupTitle] = useState("");
  
  // Add item to slider
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedItemId, setSelectedItemId] = useState("");
  const [selectedItemType, setSelectedItemType] = useState<'business' | 'shop'>('business');

  const loadData = async () => {
    try {
      const [groups, config, biz, shp] = await Promise.all([
        getSliderGroups(),
        getSliderConfig(),
        getAllBusinesses(),
        getAllShops()
      ]);
      setSliderGroups(groups);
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
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'slider_groups'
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

  const handleCreateGroup = async () => {
    if (!newGroupTitle.trim()) {
      toast.error("Please enter a title");
      return;
    }

    try {
      const slug = newGroupTitle.toLowerCase().replace(/\s+/g, '-');
      await createSliderGroup(newGroupTitle, slug);
      toast.success("Slider group created");
      setNewGroupTitle("");
      setShowCreateDialog(false);
      loadData();
    } catch (error: any) {
      console.error('Error creating slider group:', error);
      toast.error(error.message || "Failed to create slider group");
    }
  };

  const handleUpdateGroup = async () => {
    if (!editingGroup || !editGroupTitle.trim()) {
      toast.error("Please enter a title");
      return;
    }

    try {
      await updateSliderGroup(editingGroup.id, editGroupTitle);
      toast.success("Slider group updated");
      setShowEditDialog(false);
      setEditingGroup(null);
      setEditGroupTitle("");
      loadData();
    } catch (error) {
      console.error('Error updating slider group:', error);
      toast.error("Failed to update slider group");
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (!confirm("Are you sure you want to delete this slider group? All items in this slider will be removed.")) {
      return;
    }

    try {
      await deleteSliderGroup(groupId);
      toast.success("Slider group deleted");
      loadData();
    } catch (error) {
      console.error('Error deleting slider group:', error);
      toast.error("Failed to delete slider group");
    }
  };

  const handleAddItem = async () => {
    if (!selectedGroupId || !selectedItemId) {
      toast.error("Please select a slider group and an item");
      return;
    }

    try {
      await addToSlider(selectedItemId, selectedItemType, selectedGroupId);
      toast.success("Added to slider");
      setSelectedItemId("");
      loadData();
    } catch (error) {
      console.error('Error adding to slider:', error);
      toast.error("Failed to add to slider");
    }
  };

  const handleRemoveItem = async (configId: string) => {
    try {
      await removeFromSlider(configId);
      toast.success("Removed from slider");
      loadData();
    } catch (error) {
      console.error('Error removing from slider:', error);
      toast.error("Failed to remove from slider");
    }
  };

  const openEditDialog = (group: SliderGroup) => {
    setEditingGroup(group);
    setEditGroupTitle(group.title);
    setShowEditDialog(true);
  };

  const SliderGroupCard = ({ group }: { group: SliderGroup }) => {
    const items = sliderConfig.filter(c => c.slider_group_id === group.id);
    
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <GripVertical className="w-4 h-4 text-muted-foreground" />
              {group.title} ({items.length})
            </CardTitle>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => openEditDialog(group)}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDeleteGroup(group.id)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No items in this slider</p>
          ) : (
            <div className="space-y-2">
              {items.map((item) => {
                const shopLogoUrl = item.shops?.logo_path 
                  ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${item.shops.logo_path}`
                  : null;
                const logoUrl = item.businesses?.logo_url || shopLogoUrl;
                
                return (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {logoUrl && (
                        <img 
                          src={logoUrl} 
                          alt=""
                          className="w-10 h-10 rounded object-cover"
                        />
                      )}
                      {!logoUrl && (
                        <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center font-medium">
                          {item.business_id ? "B" : "S"}
                        </div>
                      )}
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
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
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
            Manage custom slider groups and their content
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Slider Group
        </Button>
      </div>

      {/* Add Item to Slider */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add Business/Shop to Slider
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
              <SelectTrigger>
                <SelectValue placeholder="Select slider group" />
              </SelectTrigger>
              <SelectContent>
                {sliderGroups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    {group.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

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

            <Button onClick={handleAddItem}>
              <Plus className="w-4 h-4 mr-2" />
              Add to Slider
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Slider Groups */}
      <div className="space-y-4">
        {sliderGroups.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-muted-foreground">
                <Sliders className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No slider groups yet</p>
                <p className="text-sm mb-4">Create your first slider group to get started</p>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Slider Group
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          sliderGroups.map((group) => (
            <SliderGroupCard key={group.id} group={group} />
          ))
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Slider Group</DialogTitle>
            <DialogDescription>
              Add a new slider group that will appear on the browse page
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Slider Title</Label>
              <Input
                id="title"
                placeholder="e.g., Recommended for you"
                value={newGroupTitle}
                onChange={(e) => setNewGroupTitle(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateGroup}>
              Create Slider Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Slider Group</DialogTitle>
            <DialogDescription>
              Update the slider group title
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Slider Title</Label>
              <Input
                id="edit-title"
                placeholder="e.g., Recommended for you"
                value={editGroupTitle}
                onChange={(e) => setEditGroupTitle(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateGroup}>
              Update Slider Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
