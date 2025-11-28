import { useState, useEffect, useRef } from "react";
import { Save, Building2, Phone, Mail, Globe, MapPin, Camera, X, Upload, Image as ImageIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getUserBusiness, uploadBusinessLogo, uploadBusinessCoverImage, uploadBusinessImage, getBusinessImages, deleteBusinessImage } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ShopManagement from "@/components/portal/ShopManagement";

export default function Profile() {
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [originalFormData, setOriginalFormData] = useState({
    name: "",
    description: "",
    phone: "",
    email: "",
    line1: "",
    line2: "",
    city: "",
    postcode: "",
    country: ""
  });
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [businessImages, setBusinessImages] = useState<any[]>([]);
  const [userShop, setUserShop] = useState<any>(null);
  const [isShopMember, setIsShopMember] = useState(false);
  const [pendingInvites, setPendingInvites] = useState<any[]>([]);
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    phone: "",
    email: "",
    line1: "",
    line2: "",
    city: "",
    postcode: "",
    country: ""
  });

  useEffect(() => {
    loadData();

    // Only subscribe once we know the business id
    let channel: any = null;
    if (business?.id) {
      channel = supabase
        .channel('profile-shop-updates')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'shop_members',
            filter: `business_id=eq.${business.id}`
          },
          () => {
            loadData();
          }
        )
        .subscribe();
    }

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [business?.id]);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);
      
      if (businessData) {
        // Check if business is part of a shop
        const { data: shopMembership } = await supabase
          .from('shop_members')
          .select('*, shops(id, name, slug, logo_path, cover_image_path, approved_by_admin, owner_business_id, shop_locations(*))')
          .eq('business_id', businessData.id)
          .eq('status', 'approved')
          .maybeSingle();
        
        if (shopMembership?.shops) {
          setUserShop(shopMembership.shops);
          setIsShopMember(true);
        }

        // Load pending invites
        const { data: invites } = await supabase
          .from('shop_members')
          .select('*, shops(id, name, slug, logo_path, cover_image_path, approved_by_admin, owner_business_id, shop_locations(*)))')
          .eq('business_id', businessData.id)
          .eq('status', 'pending');
        
        setPendingInvites(invites || []);

        const newFormData = {
          name: businessData.name || "",
          description: businessData.description || "",
          phone: businessData.phone || "",
          email: businessData.email || "",
          line1: businessData.line1 || "",
          line2: businessData.line2 || "",
          city: businessData.city || "",
          postcode: businessData.postcode || "",
          country: businessData.country || ""
        };
        setFormData(newFormData);
        setOriginalFormData(newFormData);
        setHasUnsavedChanges(false);
        setShowSaveDialog(false);
        
        // Load business images
        const images = await getBusinessImages(businessData.id);
        setBusinessImages(images);
      }
    } catch (error) {
      console.error('Error loading business profile:', error);
      toast.error("Failed to load business profile");
    } finally {
      setLoading(false);
    }
  };

  const handleRespondToInvite = async (shopId: string, businessId: string, accept: boolean) => {
    if (accept) {
      // Check if business has premium plan
      const isPremium = business?.subscription_plan?.toLowerCase().includes('premium') || 
                        business?.subscription_plan?.toLowerCase().includes('advanced');
      
      if (!isPremium) {
        toast.error('You need to upgrade to a Premium plan to join a shop');
        navigate('/portal/pricing');
        return;
      }
    }

    try {
      const { error } = await supabase.rpc('respond_to_shop_invite' as any, {
        p_shop_id: shopId,
        p_business_id: businessId,
        p_accept: accept
      });
      
      if (error) throw error;
      
      toast.success(accept ? 'Invitation accepted' : 'Invitation declined');
      await loadData();
      
      if (accept) {
        window.location.reload();
      }
    } catch (error: any) {
      console.error('Error responding to invite:', error);
      toast.error(error.message || 'Failed to respond to invitation');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !business) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please upload an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    setUploadingLogo(true);
    try {
      const publicUrl = await uploadBusinessLogo(business.id, file);
      // Update local state immediately with cache-busting URL
      const cacheBustedUrl = `${publicUrl}?t=${Date.now()}`;
      setBusiness({ ...business, logo_url: cacheBustedUrl });
      toast.success("Logo uploaded successfully");
      // Trigger a full reload to ensure all components update
      window.location.reload();
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast.error("Failed to upload logo");
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !business) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please upload an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    setUploadingCover(true);
    try {
      const publicUrl = await uploadBusinessCoverImage(business.id, file);
      // Update local state immediately with cache-busting URL
      const cacheBustedUrl = `${publicUrl}?t=${Date.now()}`;
      setBusiness({ ...business, cover_image_url: cacheBustedUrl });
      toast.success("Cover image uploaded successfully");
    } catch (error) {
      console.error('Error uploading cover image:', error);
      toast.error("Failed to upload cover image");
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !business) return;

    // Check if already have 3 images
    if (businessImages.length >= 3) {
      toast.error("Maximum 3 business images allowed");
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please upload an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    setUploadingImage(true);
    try {
      await uploadBusinessImage(business.id, file);
      const images = await getBusinessImages(business.id);
      setBusinessImages(images);
      toast.success("Image uploaded successfully");
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error("Failed to upload image");
    } finally {
      setUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const handleDeleteImage = async (imageId: string, path: string) => {
    try {
      await deleteBusinessImage(imageId, path);
      setBusinessImages(businessImages.filter(img => img.id !== imageId));
      toast.success("Image deleted successfully");
    } catch (error) {
      console.error('Error deleting image:', error);
      toast.error("Failed to delete image");
    }
  };

  const handleDiscardChanges = () => {
    setFormData(originalFormData);
    setHasUnsavedChanges(false);
    setShowSaveDialog(false);
    toast.info("Changes discarded");
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const { error } = await supabase
        .from('businesses')
        .update(formData)
        .eq('id', business.id);

      if (error) throw error;
      
      setOriginalFormData(formData);
      setHasUnsavedChanges(false);
      setShowSaveDialog(false);
      toast.success("Profile updated successfully");
      setBusiness({ ...business, ...formData });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    const newFormData = { ...formData, [field]: value };
    const hasChanges = JSON.stringify(newFormData) !== JSON.stringify(originalFormData);
    setHasUnsavedChanges(hasChanges);
    setShowSaveDialog(hasChanges);
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4 md:space-y-6 max-w-5xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/2"></div>
          <div className="grid grid-cols-1 gap-4">
            <div className="h-48 bg-muted rounded"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-6 space-y-6 md:space-y-6 max-w-5xl mx-auto w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-3xl font-bold text-brand-primary">Business Profile</h1>
          <p className="text-xs md:text-base text-muted-foreground">Manage your business information</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={business?.verified ? "default" : "secondary"}>
            {business?.verified ? "Verified" : "Unverified"}
          </Badge>
          <Badge variant="outline">
            {business?.subscription_plan || "Basic"}
          </Badge>
        </div>
      </div>

      <div className="space-y-6 md:space-y-6">
        {/* Logo and Cover Images Section */}
        <Card className="bg-card border border-border rounded-xl shadow-sm">
          <CardHeader className="pb-3 px-4 md:px-6">
            <CardTitle className="text-sm md:text-lg font-semibold">Logo/Cover Image</CardTitle>
          </CardHeader>
          <CardContent className="px-4 md:px-6">
            {/* Mobile: Stacked layout with clickable images */}
            <div className="flex flex-col lg:hidden gap-4 mb-6">
              {/* Logo - Click to upload */}
              <div>
                <h3 className="text-xs font-medium mb-2">Logo</h3>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={uploadingLogo}
                  className="relative group"
                >
                  {business?.logo_url ? (
                    <div className="relative">
                      <Avatar className="w-20 h-20">
                        <AvatarImage src={business.logo_url} alt={business?.name || "Business logo"} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                          {formData.name?.charAt(0) || "B"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 border-2 border-dashed border-border flex items-center justify-center hover:border-primary transition-colors">
                      <Building2 className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                </button>
                {uploadingLogo && (
                  <p className="text-xs text-muted-foreground mt-1 text-center">Uploading...</p>
                )}
              </div>

              {/* Cover Image - Click to upload */}
              <div>
                <h3 className="text-xs font-medium mb-2">Cover</h3>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingCover}
                  className="relative w-full group"
                >
                  {business?.cover_image_url ? (
                    <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden border border-border">
                      <img 
                        src={business.cover_image_url} 
                        alt="Cover" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="w-full aspect-[4/3] rounded-lg border-2 border-dashed border-border flex items-center justify-center hover:border-primary transition-colors bg-muted/30">
                      <ImageIcon className="w-6 h-6 text-muted-foreground" />
                    </div>
                  )}
                </button>
                {uploadingCover && (
                  <p className="text-xs text-muted-foreground mt-1">Uploading...</p>
                )}
              </div>
            </div>

            {/* Desktop: Original layout with buttons */}
            <div className="hidden lg:grid lg:grid-cols-2 gap-6">
              {/* Logo */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Business Logo</h3>
                <div className="flex flex-row items-center gap-4">
                  {business?.logo_url ? (
                    <Avatar className="w-20 h-20">
                      <AvatarImage src={business.logo_url} alt={business?.name || "Business logo"} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                        {formData.name?.charAt(0) || "B"}
                      </AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 border-2 border-border flex items-center justify-center">
                      <Building2 className="w-10 h-10 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={uploadingLogo}
                    >
                      <Camera className="w-3 h-3 mr-2" />
                      {uploadingLogo ? "Uploading..." : "Upload Logo"}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Square, 200x200px+, max 5MB
                    </p>
                  </div>
                </div>
              </div>

              {/* Cover Image */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Cover Image</h3>
                <div className="space-y-3">
                  {business?.cover_image_url && (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border">
                      <img 
                        src={business.cover_image_url} 
                        alt="Cover" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div>
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => coverInputRef.current?.click()}
                      disabled={uploadingCover}
                    >
                      <Upload className="w-3 h-3 mr-2" />
                      {uploadingCover ? "Uploading..." : business?.cover_image_url ? "Change Cover" : "Upload Cover"}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Wide, 1600x900px, max 5MB
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Images Section */}
        <Card className="bg-card border border-border rounded-xl shadow-sm">
          <CardHeader className="pb-3 px-4 md:px-6">
            <CardTitle className="text-sm md:text-lg font-semibold flex items-center justify-between">
              <span>Business Images</span>
              <Badge variant="secondary" className="text-xs">{businessImages.length}/3</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 md:px-6">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
              {businessImages.map((image) => (
                <div key={image.id} className="relative group rounded-lg overflow-hidden border border-border">
                  <img 
                    src={image.url} 
                    alt="Business" 
                    className="w-full h-28 sm:h-40 lg:h-48 object-cover"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-7 w-7 rounded-full bg-background/80 hover:bg-background opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDeleteImage(image.id, image.path)}
                  >
                    <X className="w-3.5 h-3.5 text-muted-foreground" />
                  </Button>
                </div>
              ))}
              
              {businessImages.length < 3 && (
                <div>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="w-full h-28 sm:h-40 lg:h-48 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-1 sm:gap-2 hover:border-primary hover:bg-accent/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploadingImage ? (
                      <>
                        <Upload className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground animate-pulse" />
                        <span className="text-xs sm:text-sm text-muted-foreground">Uploading...</span>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
                        <span className="text-xs sm:text-sm text-muted-foreground">Add Image</span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground">Max 5MB</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Basic Information */}
        <Card className="bg-card border border-border rounded-xl shadow-sm">
          <CardHeader className="pb-3 px-4 md:px-6">
            <CardTitle className="text-sm md:text-lg flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 md:w-5 md:h-5" />
              <span>Basic Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-4 md:px-6">
            <div>
              <Label htmlFor="name" className="text-xs md:text-sm mb-1.5 block">Business Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Your business name"
                className="text-sm h-11"
              />
            </div>
            
            <div>
              <Label htmlFor="description" className="text-xs md:text-sm mb-1.5 block">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Describe your business..."
                rows={4}
                className="text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="bg-card border border-border rounded-xl shadow-sm">
          <CardHeader className="pb-3 px-4 md:px-6">
            <CardTitle className="text-sm md:text-lg">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-4 md:px-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div>
                <Label htmlFor="phone" className="text-xs md:text-sm mb-1.5 block">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="+44 123 456 7890"
                  className="text-sm h-11"
                />
              </div>
              
              <div>
                <Label htmlFor="email" className="text-xs md:text-sm mb-1.5 block">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="contact@business.com"
                  className="text-sm h-11"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card className="bg-card border border-border rounded-xl shadow-sm">
          <CardHeader className="pb-3 px-4 md:px-6">
            <CardTitle className="text-sm md:text-lg">Address</CardTitle>
            {isShopMember && userShop && (
              <div className="mt-2 p-3 sm:p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs sm:text-sm text-blue-800 leading-relaxed">
                  <strong>Note:</strong> Your business is part of <strong>{userShop.name}</strong>. The shop&apos;s address is being used for your business profile.
                </p>
                {userShop.shop_locations?.[0] && (
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <p className="text-xs sm:text-sm text-blue-700 font-medium">
                      {userShop.shop_locations[0].line1}
                      {userShop.shop_locations[0].line2 && `, ${userShop.shop_locations[0].line2}`}
                    </p>
                    <p className="text-xs sm:text-sm text-blue-600 mt-1">
                      {userShop.shop_locations[0].city}, {userShop.shop_locations[0].postcode}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-4 px-4 md:px-6">
            <div>
              <Label htmlFor="line1" className="text-xs md:text-sm mb-1.5 block">Address Line 1</Label>
              <Input
                 id="line1"
                value={isShopMember && userShop?.shop_locations?.[0] ? userShop.shop_locations[0].line1 : formData.line1}
                onChange={(e) => handleInputChange("line1", e.target.value)}
                placeholder="123 High Street"
                className="text-sm h-11"
                disabled={isShopMember}
              />
            </div>
            
            <div>
              <Label htmlFor="line2" className="text-xs md:text-sm mb-1.5 block">Address Line 2</Label>
              <Input
                 id="line2"
                value={isShopMember && userShop?.shop_locations?.[0] ? userShop.shop_locations[0].line2 : formData.line2}
                onChange={(e) => handleInputChange("line2", e.target.value)}
                placeholder="Apartment, studio, or floor (optional)"
                className="text-sm h-11"
                disabled={isShopMember}
              />
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              <div>
                <Label htmlFor="city" className="text-xs md:text-sm mb-1.5 block">City</Label>
                <Input
                 id="city"
                  value={isShopMember && userShop?.shop_locations?.[0] ? userShop.shop_locations[0].city : formData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  placeholder="London"
                  className="text-sm h-11"
                  disabled={isShopMember}
                />
              </div>
              
              <div>
                <Label htmlFor="postcode" className="text-xs md:text-sm mb-1.5 block">Postcode</Label>
                <Input
                 id="postcode"
                  value={isShopMember && userShop?.shop_locations?.[0] ? userShop.shop_locations[0].postcode : formData.postcode}
                  onChange={(e) => handleInputChange("postcode", e.target.value)}
                  placeholder="SW1A 1AA"
                  className="text-sm h-11"
                  disabled={isShopMember}
                />
              </div>
              
              <div className="col-span-2 lg:col-span-1">
                <Label htmlFor="country" className="text-xs md:text-sm mb-1.5 block">Country</Label>
                <Input
                 id="country"
                  value={isShopMember && userShop?.shop_locations?.[0] ? userShop.shop_locations[0].country : formData.country}
                  onChange={(e) => handleInputChange("country", e.target.value)}
                  placeholder="GB"
                  className="text-sm h-11"
                  disabled={isShopMember}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Shop Invitations */}
        {pendingInvites.length > 0 && !isShopMember && (
          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <CardHeader className="pb-3 px-4 md:px-6">
              <CardTitle className="text-sm md:text-lg flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Shop Invitations
              </CardTitle>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">
                You have pending invitations to join shops
              </p>
            </CardHeader>
            <CardContent className="space-y-4 px-4 md:px-6">
              {pendingInvites.map((invite) => {
                const isPremium = business?.subscription_plan?.toLowerCase().includes('premium') || 
                                business?.subscription_plan?.toLowerCase().includes('advanced');
                
                return (
                  <div 
                    key={invite.shop_id} 
                    className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between p-5 border border-orange-100 bg-orange-50/30 rounded-lg transition-all hover:shadow-sm gap-4"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 sm:gap-3 mb-2 flex-wrap">
                        <h4 className="font-semibold text-sm sm:text-base">{invite.shops?.name}</h4>
                        <Badge className="bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-100 text-xs px-2 sm:px-2.5 py-0.5">
                          <span className="hidden sm:inline">Awaiting Response</span>
                          <span className="sm:hidden">Pending</span>
                        </Badge>
                      </div>
                      {invite.shops?.shop_locations?.[0] && (
                        <p className="text-xs sm:text-sm text-muted-foreground mb-2">
                          {invite.shops.shop_locations[0].line1}, {invite.shops.shop_locations[0].city}
                        </p>
                      )}
                      {!isPremium && (
                        <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-md">
                          <div className="text-amber-600 mt-0.5">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <p className="text-xs text-amber-800">
                            <strong>Premium Feature:</strong> Owning or joining a shop requires a Premium subscription. 
                            Upgrade your plan to accept this invitation and collaborate with other providers.
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 sm:ml-4">
                      {isPremium ? (
                        <>
                          <Button
                            onClick={() => handleRespondToInvite(invite.shop_id, business.id, true)}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Accept
                          </Button>
                          <Button
                            onClick={() => handleRespondToInvite(invite.shop_id, business.id, false)}
                            variant="outline"
                            size="sm"
                          >
                            Decline
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => navigate('/portal/upgrade')}
                          size="sm"
                          variant="outline"
                          className="bg-background border-2 border-orange-500 text-orange-600 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-600 w-full sm:w-auto"
                        >
                          Upgrade to Accept
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Shop Management */}
        <ShopManagement business={business} onShopCreated={loadData} />

      </div>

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
                  onClick={handleSave}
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