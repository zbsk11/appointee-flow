import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Building2, Upload, Search, Crown, Settings, Camera, X, ShieldCheck, Save } from "lucide-react";
import { ShopGalleryImageSelector } from "./ShopGalleryImageSelector";
import {
  getUserShop,
  getShopMembership,
  leaveShop,
  createShop,
  uploadShopLogo,
  uploadShopCoverImage,
  uploadShopGalleryImage,
  searchBusinessesForShop,
  getBusinessCategories,
  getAllBusinessesWithShopStatus,
  sendShopInvite,
  getPendingShopInvites,
  respondToShopInvite,
  getShopImageUrl,
  getShopMemberPermissions,
  updateShopMemberPermissions,
  updateShopDetails,
  getShopPendingOutgoingInvites,
  removeShopMember,
  uploadBusinessProfileImage
} from "@/lib/portal-queries";

// Category color mappings matching the landing page
const getCategoryBgColor = (category?: string) => {
  const colors: Record<string, string> = {
    "barber": "#e8f4f8",
    "hair": "#f3e8f8",
    "nails": "#fce8f3",
    "lashes": "#f8e8eb",
    "beauty": "#fff4e8",
  };
  return colors[category?.toLowerCase() || ""] || "#f5f5f5";
};

const getCategoryTextColor = (category?: string) => {
  return "#000000";
};

const getCategoryBorderColor = (category?: string) => {
  return getCategoryBgColor(category);
};

interface ShopManagementProps {
  business: any;
  onShopCreated?: () => void;
}

export default function ShopManagement({ business, onShopCreated }: ShopManagementProps) {
  const navigate = useNavigate();
  const [shop, setShop] = useState<any>(null);
  const [memberShop, setMemberShop] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pendingInvites, setPendingInvites] = useState<any[]>([]);
  const [pendingOutgoingInvites, setPendingOutgoingInvites] = useState<any[]>([]);
  
  // Search states
  const [searchTerm, setSearchTerm] = useState("");
  const [allBusinesses, setAllBusinesses] = useState<any[]>([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [excludedBusinessIds, setExcludedBusinessIds] = useState<string[]>([]);

  // Form states
  const [formData, setFormData] = useState({
    shopDetails: {
      name: "",
      line1: "",
      line2: "",
      city: "",
      postcode: "",
      country: "GB"
    },
    contactInfo: {
      email: "",
      phone: "",
      website: ""
    },
    basicInfo: {
      description: "",
      category: ""
    }
  });

  const [originalFormData, setOriginalFormData] = useState({
    shopDetails: {
      name: "",
      line1: "",
      line2: "",
      city: "",
      postcode: "",
      country: "GB"
    },
    contactInfo: {
      email: "",
      phone: "",
      website: ""
    },
    basicInfo: {
      description: "",
      category: ""
    }
  });

  // Image upload states
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingImage1, setUploadingImage1] = useState(false);
  const [uploadingImage2, setUploadingImage2] = useState(false);
  const [uploadingImage3, setUploadingImage3] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  
  // Gallery image selector state
  const [galleryImageSelectorOpen, setGalleryImageSelectorOpen] = useState(false);
  const [selectedGalleryImageNumber, setSelectedGalleryImageNumber] = useState(1);

  // Permissions state
  const [memberPermissions, setMemberPermissions] = useState<Record<string, any>>({});

  // Unsaved changes tracking
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const isPremium = business?.subscription_plan?.toLowerCase().includes('premium') || 
                    business?.subscription_plan?.toLowerCase().includes('advanced');
  const isOwner = shop?.owner_business_id === business?.id;
  const isCurrentUserOwner = isOwner && shop;
  const isMember = !!memberShop && !shop; // Member of a shop but not the owner
  const displayShop = shop || memberShop; // Show either owned shop or member shop

  // Load businesses when shop is approved
  useEffect(() => {
    console.log('[ShopManagement] Effect: shop approved status changed', {
      shopId: shop?.id,
      approved: shop?.approved_by_admin,
      businessId: business?.id
    });
    
    if (shop?.id && shop?.approved_by_admin && business?.id) {
      console.log('[ShopManagement] Effect: Calling loadAllBusinesses');
      loadAllBusinesses();
    }
  }, [shop?.id, shop?.approved_by_admin, business?.id]);

  useEffect(() => {
    loadShopData();
    loadCategories();

    // Set up real-time subscriptions
    const channels: any[] = [];

    // Subscribe to changes for invites the business receives (only when business id is available)
    if (business?.id) {
      const inviteChannel = supabase
        .channel(`business-${business.id}-invites`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'shop_members',
            filter: `business_id=eq.${business.id}`
          },
          () => {
            loadShopData();
          }
        )
        .subscribe();
      channels.push(inviteChannel);
    }

    // If user owns a shop, subscribe to member changes
    if (shop?.id) {
      const ownerChannel = supabase
        .channel(`shop-${shop.id}-members`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'shop_members',
            filter: `shop_id=eq.${shop.id}`
          },
          () => {
            loadShopData();
          }
        )
        .subscribe();
      channels.push(ownerChannel);
    }

    return () => {
      channels.forEach(channel => supabase.removeChannel(channel));
    };
  }, [business?.id, shop?.id]);

  // Real-time subscription for shop member changes
  useEffect(() => {
    if (!business?.id) return;

    const channel = supabase.channel('shop-members-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shop_members',
          filter: `business_id=eq.${business.id}`
        },
        () => {
          loadShopData();
        }
      );

    // Also listen for changes within the current shop when available
    if (shop?.id) {
      channel.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shop_members',
          filter: `shop_id=eq.${shop.id}`
        },
        () => {
          loadShopData();
        }
      );
    }

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [business?.id, shop?.id]);

  const loadShopData = async () => {
    if (!business?.id) return;
    
    try {
      setLoading(true);
      const [shopData, membershipData, invites] = await Promise.all([
        getUserShop(business.id),
        getShopMembership(business.id),
        getPendingShopInvites(business.id)
      ]);
      
      setShop(shopData);
      setMemberShop(membershipData);
      setPendingInvites(invites);
      
      // Load pending outgoing invites if user owns a shop
      if (shopData?.id) {
        const outgoing = await getShopPendingOutgoingInvites(shopData.id);
        setPendingOutgoingInvites(outgoing);
      }
      
      if (shopData) {
        const newShopDetails = {
          name: shopData.name || "",
          line1: "",
          line2: "",
          city: "",
          postcode: "",
          country: "GB"
        };
        
        // Get location from shop_locations
        const locations = (shopData as any).shop_locations || [];
        if (locations.length > 0) {
          const primaryLocation = locations[0];
          newShopDetails.line1 = primaryLocation.line1 || "";
          newShopDetails.line2 = primaryLocation.line2 || "";
          newShopDetails.city = primaryLocation.city || "";
          newShopDetails.postcode = primaryLocation.postcode || "";
          newShopDetails.country = primaryLocation.country || "GB";
        }

        setFormData(prev => ({ ...prev, shopDetails: newShopDetails }));
        setOriginalFormData(prev => ({ ...prev, shopDetails: newShopDetails }));
        setHasUnsavedChanges(false);
        setShowSaveDialog(false);
        
        // Get image URLs
        if (shopData.logo_path) {
          setLogoUrl(getShopImageUrl(shopData.logo_path));
        }
        if (shopData.cover_image_path) {
          setCoverUrl(getShopImageUrl(shopData.cover_image_path));
        }

        // Load permissions for all members
        const shopMembers = (shopData as any)?.shop_members;
        if (shopMembers) {
          const permissionsMap: Record<string, any> = {};
          for (const member of shopMembers) {
            if (member.status === 'approved') {
              const perms = await getShopMemberPermissions(shopData.id, member.business_id);
              permissionsMap[member.business_id] = perms || {
                can_edit_logo: false,
                can_edit_images: false,
                can_edit_details: false
              };
            }
          }
          setMemberPermissions(permissionsMap);
        }
      }
    } catch (error) {
      console.error('Error loading shop:', error);
      toast.error('Failed to load shop data');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const cats = await getBusinessCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadAllBusinesses = async () => {
    if (!business?.id) {
      console.log('[ShopManagement] loadAllBusinesses: No business ID available');
      return;
    }
    
    console.log('[ShopManagement] loadAllBusinesses: Starting to load businesses for', business.id);
    
    try {
      setLoadingBusinesses(true);
      const businesses = await getAllBusinessesWithShopStatus(business.id);
      console.log('[ShopManagement] loadAllBusinesses: Loaded businesses:', businesses.length, businesses);
      setAllBusinesses(businesses);
    } catch (error) {
      console.error('[ShopManagement] Error loading businesses:', error);
      toast.error('Failed to load businesses');
    } finally {
      setLoadingBusinesses(false);
    }
  };

  const handleCreateShop = async () => {
    if (!isPremium) {
      toast.error('Only premium plan businesses can create shops');
      return;
    }

    if (!formData.shopDetails.name || !formData.shopDetails.line1 || !formData.shopDetails.city || !formData.shopDetails.postcode) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      const newShop = await createShop(business.id, formData.shopDetails);
      
      setShop(newShop);
      toast.success('Shop created successfully! Pending admin approval.');
      onShopCreated?.();
    } catch (error: any) {
      console.error('Error creating shop:', error);
      toast.error(error.message || 'Failed to create shop');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !shop?.id) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo must be smaller than 2MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    try {
      setUploadingLogo(true);
      const url = await uploadShopLogo(shop.id, file);
      setLogoUrl(url);
      toast.success('Logo uploaded successfully');
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast.error('Failed to upload logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !shop?.id) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Cover image must be smaller than 5MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    try {
      setUploadingCover(true);
      const url = await uploadShopCoverImage(shop.id, file);
      setCoverUrl(url);
      toast.success('Cover image uploaded successfully');
    } catch (error) {
      console.error('Error uploading cover:', error);
      toast.error('Failed to upload cover image');
    } finally {
      setUploadingCover(false);
    }
  };

  const filteredBusinesses = allBusinesses.filter(business => {
    const matchesSearch = searchTerm === "" || business.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || business.category === selectedCategory;
    const notExcluded = !excludedBusinessIds.includes(business.id);
    
    console.log('[ShopManagement] Filtering business:', {
      name: business.name,
      matchesSearch,
      matchesCategory,
      notExcluded,
      category: business.category,
      selectedCategory
    });
    
    return matchesSearch && matchesCategory && notExcluded;
  });

  console.log('[ShopManagement] Filtered businesses:', {
    total: allBusinesses.length,
    filtered: filteredBusinesses.length,
    searchTerm,
    selectedCategory
  });

  const handleSendInvite = async (businessId: string) => {
    if (!shop?.id) return;
    
    try {
      await sendShopInvite(shop.id, businessId);
      toast.success('Invitation sent successfully');
      setExcludedBusinessIds(prev => [...prev, businessId]);
      loadShopData();
      loadAllBusinesses();
    } catch (error: any) {
      console.error('Error sending invite:', error);
      toast.error(error.message || 'Failed to send invitation');
    }
  };

  const handleRespondToInvite = async (shopId: string, businessId: string, accept: boolean) => {
    try {
      await respondToShopInvite(shopId, businessId, accept);
      toast.success(accept ? 'Invitation accepted' : 'Invitation declined');
      await loadShopData();
      
      // If accepted, reload the entire page to show the shop UI
      if (accept) {
        window.location.reload();
      }
    } catch (error: any) {
      console.error('Error responding to invite:', error);
      toast.error(error.message || 'Failed to respond to invitation');
    }
  };

  const handlePermissionToggle = async (businessId: string, permission: string, value: boolean) => {
    if (!shop?.id) return;
    
    try {
      const currentPerms = memberPermissions[businessId] || {
        can_edit_logo: false,
        can_edit_images: false,
        can_edit_details: false
      };
      
      const updatedPerms = { ...currentPerms, [permission]: value };
      
      await updateShopMemberPermissions(shop.id, businessId, updatedPerms);
      
      setMemberPermissions(prev => ({
        ...prev,
        [businessId]: updatedPerms
      }));
      
      toast.success('Permissions updated');
    } catch (error) {
      console.error('Error updating permissions:', error);
      toast.error('Failed to update permissions');
    }
  };

  const handleUpdateShopDetails = async () => {
    if (!shop?.id) return;
    
    try {
      setSaving(true);
      await updateShopDetails(shop.id, formData.shopDetails);
      
      // Update original details after successful save
      setOriginalFormData(formData);
      setHasUnsavedChanges(false);
      setShowSaveDialog(false);
      
      toast.success('Shop details updated');
      loadShopData();
    } catch (error) {
      console.error('Error updating shop:', error);
      toast.error('Failed to update shop details');
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    setFormData(originalFormData);
    setHasUnsavedChanges(false);
    setShowSaveDialog(false);
    toast.info("Changes discarded");
  };

  const handleRemoveMember = async (businessId: string, businessName: string) => {
    if (!shop?.id || !window.confirm(`Are you sure you want to remove ${businessName} from the shop?`)) return;
    
    try {
      await removeShopMember(shop.id, businessId);
      toast.success('Member removed successfully');
      loadShopData();
    } catch (error) {
      console.error('Error removing member:', error);
      toast.error('Failed to remove member');
    }
  };

  // Detect unsaved changes
  useEffect(() => {
    const hasChanges = JSON.stringify(formData) !== JSON.stringify(originalFormData);
    setHasUnsavedChanges(hasChanges);
    setShowSaveDialog(hasChanges);
  }, [formData, originalFormData]);

  if (loading) {
    return (
      <Card className="bg-card border-0 shadow-none">
        <CardContent className="p-0">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Handle leave shop
  const handleLeaveShop = async () => {
    if (!memberShop?.id || !business?.id) return;
    
    if (!confirm('Are you sure you want to leave this shop?')) return;
    
    try {
      setSaving(true);
      await leaveShop(memberShop.id, business.id);
      toast.success('Left shop successfully');
      loadShopData();
    } catch (error) {
      console.error('Error leaving shop:', error);
      toast.error('Failed to leave shop');
    } finally {
      setSaving(false);
    }
  };

  // Show create shop form if no shop exists and not a member
  if (!shop && !memberShop) {
    return (
      <Card className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-slate-700 text-white overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-violet-500/5 to-transparent rounded-full blur-3xl" />
        
        <CardHeader className="relative pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                <Building2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-base md:text-lg font-bold text-white">Create a Shop</CardTitle>
                <CardDescription className="text-xs md:text-sm text-slate-300">
                  Collaborate with other businesses at the same location
                </CardDescription>
              </div>
            </div>
            {isPremium && (
              <Badge className="bg-gradient-to-r from-purple-500 to-violet-500 text-white border-0 px-2 py-0.5 text-xs">
                <Crown className="w-3 h-3 mr-1" />
                Premium
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4 relative pt-4">
          {!isPremium ? (
            <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-4 md:p-6 backdrop-blur-sm">
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/20">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-2">Unlock Shop Creation</h3>
                  <p className="text-sm text-slate-300 mb-4">
                    Shop creation is available exclusively on our Premium plan. 
                    Upgrade to create shops and manage multi-provider locations.
                  </p>
                  <Button 
                    onClick={() => navigate('/portal/upgrade')}
                    className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white border-0 shadow-lg shadow-purple-500/25"
                  >
                    <Crown className="w-4 h-4 mr-2" />
                    Upgrade to Premium
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 space-y-4">
                <div>
                  <Label htmlFor="shopName" className="text-slate-200 text-sm">Shop Name *</Label>
                  <Input
                    id="shopName"
                    value={formData.shopDetails.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, name: e.target.value } }))}
                    placeholder="e.g., Beauty Hub London"
                    className="mt-1.5 bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500 focus:ring-purple-500/20"
                  />
                </div>

                <div>
                  <Label htmlFor="line1" className="text-slate-200 text-sm">Address Line 1 *</Label>
                  <Input
                    id="line1"
                    value={formData.shopDetails.line1}
                    onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, line1: e.target.value } }))}
                    placeholder="Street address"
                    className="mt-1.5 bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500 focus:ring-purple-500/20"
                  />
                </div>

                <div>
                  <Label htmlFor="line2" className="text-slate-200 text-sm">Address Line 2</Label>
                  <Input
                    id="line2"
                    value={formData.shopDetails.line2}
                    onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, line2: e.target.value } }))}
                    placeholder="Apartment, suite, etc."
                    className="mt-1.5 bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500 focus:ring-purple-500/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city" className="text-slate-200 text-sm">City *</Label>
                    <Input
                      id="city"
                      value={formData.shopDetails.city}
                      onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, city: e.target.value } }))}
                      className="mt-1.5 bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500 focus:ring-purple-500/20"
                    />
                  </div>
                  <div>
                    <Label htmlFor="postcode" className="text-slate-200 text-sm">Postcode *</Label>
                    <Input
                      id="postcode"
                      value={formData.shopDetails.postcode}
                      onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, postcode: e.target.value } }))}
                      className="mt-1.5 bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500 focus:ring-purple-500/20"
                    />
                  </div>
                </div>
              </div>

              <Button
                onClick={handleCreateShop}
                disabled={saving}
                className="w-full bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white border-0 shadow-lg shadow-purple-500/25 h-11"
              >
                <Building2 className="w-4 h-4 mr-2" />
                {saving ? 'Creating...' : 'Create Shop'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Show shop interface (owner or member view)
  return (
    <div className="space-y-6">
      <Card className="bg-card border-0 shadow-none">
        <CardHeader className="px-0">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-sm md:text-lg">
                <Building2 className="h-5 w-5" />
                {displayShop.name}
                {isCurrentUserOwner && (
                  <Badge variant="owner" className="ml-2">
                    <Crown className="h-3 w-3 mr-1" />
                    Owner
                  </Badge>
                )}
                {isMember && (
                  <Badge variant="outline" className="ml-2">
                    Member
                  </Badge>
                )}
              </CardTitle>
              {(displayShop as any).shop_locations?.[0] && (
                <CardDescription className="text-xs md:text-sm mt-3 sm:mt-2 md:mt-1">
                  {(displayShop as any).shop_locations[0].line1}, {(displayShop as any).shop_locations[0].city}, {(displayShop as any).shop_locations[0].postcode}
                </CardDescription>
              )}
            </div>
            {!displayShop.approved_by_admin && (
              <Badge variant="outline" className="bg-yellow-50 text-xs">
                Pending Approval
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="px-0">
          <Tabs defaultValue="members" className="space-y-4">
            <TabsList className={`grid w-full ${isMember ? 'grid-cols-1' : 'grid-cols-4'}`}>
              <TabsTrigger value="members" type="button">Members</TabsTrigger>
              {!isMember && <TabsTrigger value="images" type="button">Images</TabsTrigger>}
              {!isMember && <TabsTrigger value="invite" type="button">Invite</TabsTrigger>}
              {isCurrentUserOwner && <TabsTrigger value="settings" type="button">Settings</TabsTrigger>}
            </TabsList>

            {/* Members Tab */}
            <TabsContent value="members" className="space-y-4">
              {isMember && (
                <div className="flex justify-end mb-4">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleLeaveShop}
                    disabled={saving}
                  >
                    Leave Shop
                  </Button>
                </div>
              )}
              
              {/* Show owner first */}
              {(displayShop as any)?.owner_business && (() => {
                const ownerBusiness = (displayShop as any).owner_business;
                const isLoggedInUser = ownerBusiness.id === business?.id;
                
                const profileImageUrl = ownerBusiness.logo_url || null;
                
                return (
                  <Card key={ownerBusiness.id} className="relative overflow-hidden">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3 sm:gap-4">
                        <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                          <div className="relative group flex-shrink-0">
                            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2">
                              {profileImageUrl ? (
                                <img
                                  src={profileImageUrl}
                                  alt={ownerBusiness.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20 flex items-center justify-center">
                                  <span className="text-lg font-bold text-primary/60">
                                    {ownerBusiness.name?.charAt(0) || '?'}
                                  </span>
                                </div>
                              )}
                            </div>
                            {/* Allow logged-in user (owner) to upload their own image */}
                            {isLoggedInUser && (
                              <>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    
                                    if (file.size > 2 * 1024 * 1024) {
                                      toast.error('Image must be smaller than 2MB');
                                      return;
                                    }
                                    
                                    try {
                                      await uploadBusinessProfileImage(ownerBusiness.id, file);
                                      toast.success('Profile image uploaded successfully');
                                      loadShopData();
                                    } catch (error) {
                                      console.error('Error uploading profile image:', error);
                                      toast.error('Failed to upload profile image');
                                    }
                                  }}
                                  className="hidden"
                                  id={`profile-upload-owner-${ownerBusiness.id}`}
                                />
                                <button
                                  type="button"
                                  onClick={() => document.getElementById(`profile-upload-owner-${ownerBusiness.id}`)?.click()}
                                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex items-center justify-center"
                                >
                                  <Camera className="w-6 h-6 text-white" />
                                </button>
                              </>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold truncate">{ownerBusiness.name}</h4>
                              {isLoggedInUser && (
                                <Badge variant="outline" className="text-xs flex-shrink-0 w-fit">
                                  You
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{ownerBusiness.email}</p>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              <Badge variant="owner" className="text-xs flex-shrink-0 w-fit">
                                <Crown className="h-3 w-3 mr-1" />
                                Owner
                              </Badge>
                              <Badge 
                                variant="category" 
                                className="text-xs w-fit"
                                style={{
                                  backgroundColor: getCategoryBgColor(ownerBusiness.category),
                                  color: getCategoryTextColor(ownerBusiness.category),
                                  borderColor: getCategoryBorderColor(ownerBusiness.category)
                                }}
                              >
                                {ownerBusiness.category || 'Uncategorized'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })()}
              
              {/* Show all other members (excluding owner since they're shown above) */}
              {((displayShop as any)?.shop_members || [])
                .filter((m: any) => m.status === 'approved' && m.business_id !== displayShop.owner_business_id)
                .map((member: any) => {
                const memberBusiness = member.businesses;
                const isShopOwner = displayShop.owner_business_id === memberBusiness?.id;
                const perms = memberPermissions[memberBusiness?.id] || {};
                const isLoggedInUser = memberBusiness?.id === business?.id;
                
                const profileImageUrl = memberBusiness?.logo_url || null;
                
                return (
                  <Card key={memberBusiness?.id} className="relative overflow-hidden">
                    <CardContent className="pt-6 pr-10 sm:pr-6">
                       <div className="flex items-start gap-3 sm:gap-4">
                        <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                          <div className="relative group flex-shrink-0">
                            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2">
                              {profileImageUrl ? (
                                <img
                                  src={profileImageUrl}
                                  alt={memberBusiness.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20 flex items-center justify-center">
                                  <span className="text-lg font-bold text-primary/60">
                                    {memberBusiness?.name?.charAt(0) || '?'}
                                  </span>
                                </div>
                              )}
                            </div>
                            {/* Allow logged-in user to upload their own image, and shop owner to upload any member's image */}
                            {(isLoggedInUser || (isCurrentUserOwner && !isMember)) && (
                              <>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    
                                    if (file.size > 2 * 1024 * 1024) {
                                      toast.error('Image must be smaller than 2MB');
                                      return;
                                    }
                                    
                                    try {
                                      await uploadBusinessProfileImage(memberBusiness.id, file);
                                      toast.success('Profile image uploaded successfully');
                                      loadShopData();
                                    } catch (error) {
                                      console.error('Error uploading profile image:', error);
                                      toast.error('Failed to upload profile image');
                                    }
                                  }}
                                  className="hidden"
                                  id={`profile-upload-${memberBusiness.id}`}
                                />
                                <button
                                  type="button"
                                  onClick={() => document.getElementById(`profile-upload-${memberBusiness.id}`)?.click()}
                                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex items-center justify-center"
                                >
                                  <Camera className="w-6 h-6 text-white" />
                                </button>
                              </>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold truncate">{memberBusiness?.name}</h4>
                              {isLoggedInUser && !isShopOwner && (
                                <Badge variant="outline" className="text-xs flex-shrink-0 w-fit">
                                  You
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{memberBusiness?.email}</p>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              {isShopOwner && (
                                <Badge variant="owner" className="text-xs flex-shrink-0 w-fit">
                                  <Crown className="h-3 w-3 mr-1" />
                                  Owner
                                </Badge>
                              )}
                              <Badge 
                                variant="category" 
                                className="text-xs w-fit"
                                style={{
                                  backgroundColor: getCategoryBgColor(memberBusiness?.category),
                                  color: getCategoryTextColor(memberBusiness?.category),
                                  borderColor: getCategoryBorderColor(memberBusiness?.category)
                                }}
                              >
                                {memberBusiness?.category || 'Uncategorized'}
                              </Badge>
                            </div>
                            {isCurrentUserOwner && !isShopOwner && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigate(`/portal/permissions/${memberBusiness.id}`)}
                                className="flex-shrink-0"
                              >
                                <Settings className="h-4 w-4 mr-1" />
                                Permissions
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                      {isCurrentUserOwner && !isShopOwner && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveMember(memberBusiness.id, memberBusiness.name)}
                          className="absolute top-2 right-2 h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </TabsContent>

            {/* Images Tab - Only for shop owners */}
            {!isMember && <TabsContent value="images" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {/* Logo Upload */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Shop Logo</CardTitle>
                    <CardDescription className="text-xs">Circular logo for your shop</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-center">
                      {logoUrl ? (
                        <img
                          src={logoUrl}
                          alt="Shop logo"
                          className="w-32 h-32 rounded-full object-cover border-2"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20 border-2 border-border flex items-center justify-center">
                          <Building2 className="w-12 h-12 text-primary/60" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        disabled={uploadingLogo || (!isCurrentUserOwner && !memberPermissions[business?.id]?.can_edit_logo)}
                        className="hidden"
                        id="shop-logo-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('shop-logo-upload')?.click()}
                        disabled={uploadingLogo || (!isCurrentUserOwner && !memberPermissions[business?.id]?.can_edit_logo)}
                        className="w-full"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        {uploadingLogo ? "Uploading..." : "Change Logo"}
                      </Button>
                      <p className="text-xs text-muted-foreground text-center">
                        Max 2MB. Recommended: Square, 500x500px
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Cover Image Upload */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Cover Image</CardTitle>
                    <CardDescription className="text-xs">Banner image for your shop</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="aspect-video rounded-lg overflow-hidden border-2 border-border">
                      {coverUrl ? (
                        <img
                          src={coverUrl}
                          alt="Shop cover"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-r from-primary/10 via-accent/10 to-primary/5 flex items-center justify-center">
                          <Camera className="w-12 h-12 text-primary/60" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        disabled={uploadingCover || (!isCurrentUserOwner && !memberPermissions[business?.id]?.can_edit_images)}
                        className="hidden"
                        id="shop-cover-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('shop-cover-upload')?.click()}
                        disabled={uploadingCover || (!isCurrentUserOwner && !memberPermissions[business?.id]?.can_edit_images)}
                        className="w-full"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        {uploadingCover ? "Uploading..." : "Upload Cover"}
                      </Button>
                      <p className="text-xs text-muted-foreground text-center">
                        Max 5MB. Recommended: 1200x400px landscape
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Shop Gallery - 3 Additional Images */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Shop Gallery</CardTitle>
                  <CardDescription className="text-xs">Showcase your shop with additional images</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[1, 2, 3].map((index) => {
                      const imageKey = `image_${index}_path`;
                      const imageUrl = (shop as any)[imageKey] ? getShopImageUrl((shop as any)[imageKey]) : null;
                      const isUploading = index === 1 ? uploadingImage1 : index === 2 ? uploadingImage2 : uploadingImage3;
                      
                      return (
                        <div key={index} className="space-y-2">
                          <div className="aspect-video rounded-lg overflow-hidden border-2 border-border">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={`Shop image ${index}`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-primary/5 via-accent/5 to-primary/10 flex items-center justify-center">
                                <Camera className="w-8 h-8 text-primary/40" />
                              </div>
                            )}
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedGalleryImageNumber(index);
                              setGalleryImageSelectorOpen(true);
                            }}
                            disabled={isUploading || (!isCurrentUserOwner && !memberPermissions[business?.id]?.can_edit_images)}
                            className="w-full"
                          >
                            <Camera className="w-3 h-3 mr-2" />
                            {imageUrl ? 'Change Image' : 'Add Image'}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    Select from your members' images or upload new ones (max 5MB each)
                  </p>
                </CardContent>
              </Card>

              {/* Gallery Image Selector Dialog */}
              <ShopGalleryImageSelector
                open={galleryImageSelectorOpen}
                onOpenChange={setGalleryImageSelectorOpen}
                shopId={shop.id}
                imageNumber={selectedGalleryImageNumber}
                shopMembers={(shop as any)?.shop_members || []}
                currentImagePath={(shop as any)[`image_${selectedGalleryImageNumber}_path`]}
                onImageSelected={loadShopData}
                canEdit={isCurrentUserOwner || !!memberPermissions[business?.id]?.can_edit_images}
              />
            </TabsContent>}

            {/* Invite Tab - Only for shop owners */}
            {!isMember && <TabsContent value="invite" className="space-y-4">
              {!displayShop.approved_by_admin ? (
                <Alert>
                  <AlertDescription className="text-xs">
                    Your shop must be approved by an admin before you can invite members.
                  </AlertDescription>
                </Alert>
              ) : (
                <>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Search businesses..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="text-sm"
                    />
                  </div>

                  {categories.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        type="button"
                        variant={selectedCategory === "all" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCategory("all")}
                      >
                        All
                      </Button>
                      {categories.map((cat) => (
                        <Button
                          key={cat}
                          type="button"
                          variant={selectedCategory === cat ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedCategory(cat)}
                        >
                          {cat}
                        </Button>
                      ))}
                    </div>
                  )}

                  {/* Pending Outgoing Invites */}
                  {pendingOutgoingInvites.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-muted-foreground">Pending Invitations</h3>
                      {pendingOutgoingInvites.map((invite) => (
                        <Card key={invite.business_id} className="border-orange-100 bg-orange-50/30">
                          <CardContent className="pt-4 pb-4">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                                {invite.businesses?.logo_url ? (
                                  <img
                                    src={invite.businesses.logo_url}
                                    alt={invite.businesses.name}
                                    className="w-10 h-10 rounded-full object-cover border flex-shrink-0"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 border flex items-center justify-center">
                                    <Building2 className="w-5 h-5 text-muted-foreground" />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-medium text-sm truncate">{invite.businesses?.name}</h4>
                                  <p className="text-xs text-muted-foreground" title={invite.businesses?.email}>
                                    {invite.businesses?.email?.length > 21 ? `${invite.businesses.email.slice(0, 21)}...` : invite.businesses?.email}
                                  </p>
                                  {invite.businesses?.category && (
                                    <Badge 
                                      variant="category" 
                                      className="mt-1 text-xs"
                                      style={{
                                        backgroundColor: getCategoryBgColor(invite.businesses?.category),
                                        color: getCategoryTextColor(invite.businesses?.category),
                                        borderColor: getCategoryBorderColor(invite.businesses?.category)
                                      }}
                                    >
                                      {invite.businesses.category}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <Badge className="bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-100 text-[10px] sm:text-xs px-1.5 sm:px-2.5 py-0.5 flex-shrink-0 whitespace-nowrap">
                                <span className="hidden sm:inline">Awaiting Response</span>
                                <span className="sm:hidden">Pending</span>
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* All Businesses */}
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      {selectedCategory === "all" ? "All Businesses" : `${selectedCategory} Businesses`}
                    </h3>
                    {loadingBusinesses ? (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        Loading businesses...
                      </div>
                    ) : filteredBusinesses.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        No businesses found in this category.
                      </div>
                    ) : (
                      <>
                        {/* Businesses in a shop */}
                        {filteredBusinesses.filter(r => r.inShop).length > 0 && (
                          <div className="space-y-3 mb-4">
                            {Object.entries(
                              filteredBusinesses
                                .filter(r => r.inShop)
                                .reduce((acc: Record<string, typeof filteredBusinesses>, result) => {
                                  const shopName = result.shopName || 'Unknown Shop';
                                  if (!acc[shopName]) acc[shopName] = [];
                                  acc[shopName].push(result);
                                  return acc;
                                }, {})
                            ).map(([shopName, businesses]) => (
                              <div key={shopName} className="space-y-2">
                                <p className="text-xs text-muted-foreground font-medium">In {shopName}</p>
                                {(businesses as typeof filteredBusinesses).map((result) => (
                                  <Card key={result.id} className="border-green-500">
                                    <CardContent className="pt-4 pb-4">
                                      <div className="flex items-center gap-3">
                                        {result.logo_url ? (
                                          <img
                                            src={result.logo_url}
                                            alt={result.name}
                                            className="w-10 h-10 rounded-full object-cover border flex-shrink-0"
                                          />
                                        ) : (
                                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                                            <Building2 className="w-5 h-5 text-muted-foreground" />
                                          </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                          <h4 className="font-medium text-sm truncate">{result.name}</h4>
                                        <p className="text-xs text-muted-foreground" title={result.email}>
                                          {result.email?.length > 21 ? `${result.email.slice(0, 21)}...` : result.email}
                                        </p>
                                          {result.category && (
                                            <Badge 
                                              variant="category" 
                                              className="mt-1 text-xs"
                                              style={{
                                                backgroundColor: getCategoryBgColor(result.category),
                                                color: getCategoryTextColor(result.category),
                                                borderColor: getCategoryBorderColor(result.category)
                                              }}
                                            >
                                              {result.category}
                                            </Badge>
                                          )}
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Available businesses */}
                        {filteredBusinesses.filter(r => !r.inShop).map((result) => (
                          <Card key={result.id}>
                            <CardContent className="pt-4 pb-4">
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  {result.logo_url ? (
                                    <img
                                      src={result.logo_url}
                                      alt={result.name}
                                      className="w-10 h-10 rounded-full object-cover border flex-shrink-0"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                                      <Building2 className="w-5 h-5 text-muted-foreground" />
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <h4 className="font-medium text-sm truncate">{result.name}</h4>
                                  <p className="text-xs text-muted-foreground" title={result.email}>
                                    {result.email?.length > 21 ? `${result.email.slice(0, 21)}...` : result.email}
                                  </p>
                                    {result.category && (
                                      <Badge 
                                        variant="category" 
                                        className="mt-1 text-xs"
                                        style={{
                                          backgroundColor: getCategoryBgColor(result.category),
                                          color: getCategoryTextColor(result.category),
                                          borderColor: getCategoryBorderColor(result.category)
                                        }}
                                      >
                                        {result.category}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <Button
                                  type="button"
                                  onClick={() => handleSendInvite(result.id)}
                                  size="sm"
                                  className="flex-shrink-0"
                                >
                                  Invite
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </>
                    )}
                  </div>
                </>
              )}
            </TabsContent>}

            {/* Settings Tab (Owner Only) */}
            {isCurrentUserOwner && (
              <TabsContent value="settings" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Shop Details</CardTitle>
                    <CardDescription className="text-xs">Update your shop information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="edit-shopName" className="text-sm">Shop Name</Label>
                      <Input
                        id="edit-shopName"
                        value={formData.shopDetails.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, name: e.target.value } }))}
                        className="text-sm"
                      />
                    </div>

                    <div>
                      <Label htmlFor="edit-line1" className="text-sm">Address Line 1</Label>
                      <Input
                        id="edit-line1"
                        value={formData.shopDetails.line1}
                        onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, line1: e.target.value } }))}
                        className="text-sm"
                      />
                    </div>

                    <div>
                      <Label htmlFor="edit-line2" className="text-sm">Address Line 2</Label>
                      <Input
                        id="edit-line2"
                        value={formData.shopDetails.line2}
                        onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, line2: e.target.value } }))}
                        className="text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit-city" className="text-sm">City</Label>
                        <Input
                          id="edit-city"
                          value={formData.shopDetails.city}
                          onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, city: e.target.value } }))}
                          className="text-sm"
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-postcode" className="text-sm">Postcode</Label>
                        <Input
                          id="edit-postcode"
                          value={formData.shopDetails.postcode}
                          onChange={(e) => setFormData(prev => ({ ...prev, shopDetails: { ...prev.shopDetails, postcode: e.target.value } }))}
                          className="text-sm"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>
        </CardContent>
      </Card>

      {/* Permissions Modal */}
      {/* Save Changes Dialog - Floating */}
      {showSaveDialog && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-3 animate-in slide-in-from-bottom-5">
            <div className="flex items-center justify-between gap-6">
              <div className="flex-1 min-w-0">
                <h3 className="text-gray-900 dark:text-white font-semibold text-sm whitespace-nowrap">You have unsaved changes</h3>
                <p className="text-gray-600 dark:text-gray-400 text-xs whitespace-nowrap">Save your changes</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  onClick={handleDiscardChanges}
                  disabled={saving}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-300 dark:border-red-800 text-sm h-8 px-3 whitespace-nowrap"
                >
                  <X className="w-4 h-4 mr-1" />
                  Discard
                </Button>
                <Button
                  onClick={handleUpdateShopDetails}
                  disabled={saving}
                  className="bg-blue-500 hover:bg-blue-600 text-white text-sm h-8 px-3 whitespace-nowrap"
                >
                  <Save className="w-4 h-4 mr-1" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}