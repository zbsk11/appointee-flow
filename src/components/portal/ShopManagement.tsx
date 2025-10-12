import { useState, useEffect, useRef } from "react";
import { Store, Crown, Camera, Search, Send, Check, X, Users, AlertCircle, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  getUserShop, 
  createShop, 
  uploadShopLogo, 
  searchBusinessesForShop, 
  sendShopInvite,
  getPendingShopInvites,
  respondToShopInvite,
  getBusinessCategories,
  getBusinessesAlreadyInShops
} from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ShopManagementProps {
  business: any;
  onShopCreated?: () => void;
}

export default function ShopManagement({ business, onShopCreated }: ShopManagementProps) {
  const [shop, setShop] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [pendingInvites, setPendingInvites] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState("members");
  const [categories, setCategories] = useState<string[]>([]);
  const [excludedBusinessIds, setExcludedBusinessIds] = useState<string[]>([]);

  const [shopForm, setShopForm] = useState({
    name: "",
    line1: "",
    line2: "",
    city: "",
    postcode: "",
    country: "GB"
  });

  const isPremium = business?.subscription_plan?.toLowerCase().includes("premium") || 
                    business?.subscription_plan?.toLowerCase().includes("advanced");

  useEffect(() => {
    loadShopData();
    loadCategories();
    loadExcludedBusinesses();
  }, [business]);

  const loadCategories = async () => {
    try {
      const cats = await getBusinessCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadExcludedBusinesses = async () => {
    try {
      const ids = await getBusinessesAlreadyInShops();
      setExcludedBusinessIds(ids);
    } catch (error) {
      console.error('Error loading excluded businesses:', error);
    }
  };
  const loadShopData = async () => {
    if (!business?.id) return;
    
    try {
      const [shopData, invites] = await Promise.all([
        getUserShop(business.id),
        getPendingShopInvites(business.id)
      ]);
      
      setShop(shopData);
      setPendingInvites(invites);
    } catch (error) {
      console.error('Error loading shop data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isPremium) {
      toast.error("Only Premium users can create shops");
      return;
    }

    try {
      const newShop = await createShop(business.id, shopForm);
      setShop(newShop);
      setShowCreateDialog(false);
      toast.success("Shop created! Awaiting admin approval.");
      onShopCreated?.();
    } catch (error) {
      console.error('Error creating shop:', error);
      toast.error("Failed to create shop");
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !shop) return;

    if (!file.type.startsWith('image/')) {
      toast.error("Please upload an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    setUploadingLogo(true);
    try {
      await uploadShopLogo(shop.id, file);
      // Force reload shop data with fresh timestamp
      const updatedShop = await getUserShop(business.id);
      setShop(updatedShop);
      toast.success("Shop logo uploaded successfully");
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast.error("Failed to upload logo");
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const handleSearch = async () => {
    setSearching(true);
    try {
      const results = await searchBusinessesForShop(searchTerm || "", business.id);
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching businesses:', error);
      toast.error("Failed to search businesses");
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (shop) {
      handleSearch();
    }
  }, [shop]);

  const filteredResults = searchResults.filter(result => {
    const matchesSearch = searchTerm === "" || 
      result.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || result.category === categoryFilter;
    const blockedSet = new Set(excludedBusinessIds);
    const notAlreadyInAnyShop = !blockedSet.has(result.id);
    const notAlreadyInThisShop = !(shop?.shop_members?.some((m: any) => m.business_id === result.id && (m.status === 'pending' || m.status === 'approved')));
    return matchesSearch && matchesCategory && notAlreadyInAnyShop && notAlreadyInThisShop;
  });

  const handleSendInvite = async (businessId: string, businessName: string) => {
    if (!shop) return;
    try {
      const inserted = await sendShopInvite(shop.id, businessId);
      toast.success(`Invite sent to ${businessName}`);
      // Remove from invite list
      setSearchResults(prev => prev.filter(b => b.id !== businessId));
      // Append to local pending list without full reload
      const biz = searchResults.find(b => b.id === businessId);
      setShop(prev => prev ? {
        ...prev,
        shop_members: [
          ...(prev.shop_members || []),
          { ...inserted, businesses: biz }
        ]
      } : prev);
      // Switch to Pending tab for a smooth flow
      setActiveTab('pending');
    } catch (error: any) {
      console.error('Error sending invite:', error);
      if (error.message?.includes('duplicate') || error.message?.includes('unique')) {
        toast.error("This business is already in a shop");
        // Also hide it from the invite list right away
        setSearchResults(prev => prev.filter(b => b.id !== businessId));
      } else {
        toast.error("Failed to send invite");
      }
    }
  };

  const handleRespondToInvite = async (memberId: string, accept: boolean) => {
    try {
      await respondToShopInvite(memberId, accept);
      toast.success(accept ? "Shop invitation accepted!" : "Shop invitation declined");
      setPendingInvites(pendingInvites.filter(inv => inv.id !== memberId));
      if (accept) {
        await loadShopData();
      }
    } catch (error) {
      console.error('Error responding to invite:', error);
      toast.error("Failed to respond to invite");
    }
  };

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

  // Show pending invites received
  if (pendingInvites.length > 0 && !shop) {
    return (
      <Card className="bg-card border-0 shadow-none">
        <CardHeader className="px-0">
          <CardTitle className="flex items-center space-x-2 text-sm md:text-lg">
            <Store className="w-4 h-4 md:w-5 md:h-5" />
            <span>Shop Invitations</span>
          </CardTitle>
          <CardDescription className="text-xs md:text-sm">
            You have pending invitations to join shops
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-0">
          {pendingInvites.map((invite) => (
            <div key={invite.id} className="border border-border rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={invite.shops?.businesses?.logo_url} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {invite.shops?.name?.charAt(0) || 'S'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold">{invite.shops?.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {invite.shops?.line1}, {invite.shops?.city}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Invited by {invite.shops?.businesses?.name}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    onClick={() => handleRespondToInvite(invite.id, true)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Accept
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleRespondToInvite(invite.id, false)}
                  >
                    <X className="w-4 h-4 mr-1" />
                    Decline
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  // No shop - show create option
  if (!shop) {
    return (
      <Card className="bg-card border-0 shadow-none">
        <CardHeader className="px-0">
          <CardTitle className="flex items-center space-x-2 text-sm md:text-lg">
            <Store className="w-4 h-4 md:w-5 md:h-5" />
            <span>Shop Management</span>
            {isPremium && <Badge className="bg-purple-500/10 text-purple-600 border-purple-500/20 text-xs"><Crown className="w-3 h-3 mr-1" />Premium</Badge>}
          </CardTitle>
          <CardDescription className="text-xs md:text-sm">
            Create a shop to collaborate with other premium businesses
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          {!isPremium ? (
            <Alert>
              <AlertCircle className="w-4 h-4" />
              <AlertDescription>
                Upgrade to Premium to create and join shops with other businesses.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="text-center py-8">
              <Store className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                You haven't created a shop yet. Shops allow multiple premium businesses to collaborate and share a location.
              </p>
              
              <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Store className="w-4 h-4 mr-2" />
                    Create Shop
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create Your Shop</DialogTitle>
                    <DialogDescription>
                      Set up a shop where other premium businesses can join and collaborate
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateShop} className="space-y-4">
                    <div>
                      <Label htmlFor="shopName">Shop Name</Label>
                      <Input
                        id="shopName"
                        value={shopForm.name}
                        onChange={(e) => setShopForm({ ...shopForm, name: e.target.value })}
                        placeholder="e.g., Beauty Hub Downtown"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="line1">Address Line 1</Label>
                      <Input
                        id="line1"
                        value={shopForm.line1}
                        onChange={(e) => setShopForm({ ...shopForm, line1: e.target.value })}
                        placeholder="123 High Street"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="line2">Address Line 2 (Optional)</Label>
                      <Input
                        id="line2"
                        value={shopForm.line2}
                        onChange={(e) => setShopForm({ ...shopForm, line2: e.target.value })}
                        placeholder="Suite 100"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={shopForm.city}
                          onChange={(e) => setShopForm({ ...shopForm, city: e.target.value })}
                          placeholder="London"
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="postcode">Postcode</Label>
                        <Input
                          id="postcode"
                          value={shopForm.postcode}
                          onChange={(e) => setShopForm({ ...shopForm, postcode: e.target.value })}
                          placeholder="SW1A 1AA"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Create Shop</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Has shop - show management interface
  const pendingOutgoing = shop?.shop_members?.filter((m: any) => m.status === 'pending') || [];
  
  return (
    <Card className="bg-card border-0 shadow-none">
      <CardHeader className="px-0">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2 text-sm md:text-lg">
              <Store className="w-4 h-4 md:w-5 md:h-5" />
              <span>Your Shop</span>
            </CardTitle>
            <CardDescription className="text-xs md:text-sm">
              Manage your shop and invite other businesses
            </CardDescription>
          </div>
          {!shop.approved_by_admin && (
            <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20 text-xs">
              Pending Approval
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6 px-0">
        {/* Shop Info */}
        <div className="flex items-start space-x-4">
          <div>
            <Avatar className="w-16 h-16 md:w-20 md:h-20">
              {shop.logo_path ? (
                <AvatarImage 
                  src={supabase.storage.from('shop-images').getPublicUrl(shop.logo_path).data.publicUrl}
                  key={shop.logo_path}
                />
              ) : null}
              <AvatarFallback className="bg-primary text-primary-foreground text-lg md:text-2xl">
                {shop.name?.charAt(0) || 'S'}
              </AvatarFallback>
            </Avatar>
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
              onClick={() => logoInputRef.current?.click()}
              disabled={uploadingLogo}
              className="mt-2 w-16 md:w-20 text-xs"
            >
              <Camera className="w-3 h-3 mr-1" />
              {uploadingLogo ? "..." : "Logo"}
            </Button>
          </div>
          
          <div className="flex-1">
            <h3 className="text-base md:text-xl font-semibold">{shop.name}</h3>
            <p className="text-xs md:text-sm text-muted-foreground">
              {shop.line1}
              {shop.line2 && `, ${shop.line2}`}
              <br />
              {shop.city}, {shop.postcode}
            </p>
          </div>
        </div>

        {/* Tabs Section */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="members" className="text-xs md:text-sm">
              <Users className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Members </span>({shop.shop_members?.filter((m: any) => m.status === 'approved').length || 0})
            </TabsTrigger>
            <TabsTrigger value="invite" className="text-xs md:text-sm">
              <Send className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              Invite
            </TabsTrigger>
            <TabsTrigger value="pending" className="text-xs md:text-sm">
              <AlertCircle className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Pending </span>({pendingOutgoing.length})
            </TabsTrigger>
          </TabsList>

          {/* Members Tab */}
          <TabsContent value="members" className="space-y-4 mt-4">
            <div className="space-y-2">
              {shop.shop_members?.filter((m: any) => m.status === 'approved').map((member: any) => (
                <div key={member.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={member.businesses?.logo_url} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {member.businesses?.name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{member.businesses?.name}</p>
                      <p className="text-xs text-muted-foreground">{member.businesses?.email}</p>
                      {member.businesses?.category && (
                        <Badge variant="outline" className="mt-1 text-xs">
                          {member.businesses.category}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-green-500/10 text-green-600">Active</Badge>
                </div>
              ))}
              {shop.shop_members?.filter((m: any) => m.status === 'approved').length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No active members yet</p>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Invite Tab */}
          <TabsContent value="invite" className="space-y-4 mt-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Search by business name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {searching ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-sm text-muted-foreground mt-2">Searching...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredResults.map((result) => (
                  <div key={result.id} className="flex items-start justify-between p-4 border border-border rounded-lg hover:border-primary/50 transition-colors">
                    <div className="flex items-start space-x-3 flex-1">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={result.logo_url} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {result.name?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{result.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{result.email}</p>
                        {result.category && (
                          <Badge variant="outline" className="mt-1 text-xs">
                            {result.category}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button 
                      size="sm"
                      onClick={() => handleSendInvite(result.id, result.name)}
                      className="ml-2"
                    >
                      <Send className="w-3 h-3 mr-1" />
                      Invite
                    </Button>
                  </div>
                ))}
                {filteredResults.length === 0 && (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    <Search className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No businesses found</p>
                    <p className="text-xs mt-1">Try adjusting your filters</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* Pending Requests Tab */}
          <TabsContent value="pending" className="space-y-4 mt-4">
            <div className="space-y-2">
              {pendingOutgoing.map((member: any) => (
                <div key={member.id} className="flex items-center justify-between p-4 border border-yellow-500/20 bg-yellow-500/5 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={member.businesses?.logo_url} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {member.businesses?.name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{member.businesses?.name}</p>
                      <p className="text-xs text-muted-foreground">{member.businesses?.email}</p>
                      {member.businesses?.category && (
                        <Badge variant="outline" className="mt-1 text-xs">
                          {member.businesses.category}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                    Awaiting Response
                  </Badge>
                </div>
              ))}
              {pendingOutgoing.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No pending requests</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
