import { useState, useEffect } from "react";
import { 
  Store,
  Search,
  Check,
  X,
  ExternalLink,
  Users
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllShops, approveShop, unapproveShop } from "@/lib/admin-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function AdminShops() {
  const navigate = useNavigate();
  const [shops, setShops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const loadShops = async () => {
    try {
      const data = await getAllShops();
      setShops(data);
    } catch (error) {
      console.error('Error loading shops:', error);
      toast.error("Failed to load shops");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShops();
  }, []);

  // Real-time updates
  useEffect(() => {
    const channel = supabase
      .channel('admin-shops')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shops'
        },
        () => {
          loadShops();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleApprove = async (shopId: string) => {
    try {
      await approveShop(shopId);
      toast.success("Shop approved");
      loadShops();
    } catch (error) {
      console.error('Error approving shop:', error);
      toast.error("Failed to approve shop");
    }
  };

  const handleUnapprove = async (shopId: string) => {
    try {
      await unapproveShop(shopId);
      toast.success("Shop approval revoked");
      loadShops();
    } catch (error) {
      console.error('Error unapproving shop:', error);
      toast.error("Failed to unapprove shop");
    }
  };

  const filteredShops = shops.filter(shop =>
    shop.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    shop.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingShops = filteredShops.filter(s => !s.approved_by_admin);
  const approvedShops = filteredShops.filter(s => s.approved_by_admin);

  const ShopTable = ({ shops, showApproveButton }: { shops: any[], showApproveButton: boolean }) => (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Shop Name</TableHead>
            <TableHead className="hidden md:table-cell">Location</TableHead>
            <TableHead className="hidden sm:table-cell">Members</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shops.map((shop) => (
            <TableRow key={shop.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Store className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium">{shop.name}</p>
                    <p className="text-xs text-muted-foreground md:hidden">{shop.city}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {shop.city}, {shop.postcode}
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span>{shop.shop_members?.[0]?.count || 0}</span>
                </div>
              </TableCell>
              <TableCell>
                {shop.approved_by_admin ? (
                  <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                    <Check className="w-3 h-3 mr-1" />
                    Approved
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-amber-500/20 text-amber-600">
                    Pending
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {showApproveButton ? (
                    <Button
                      size="sm"
                      onClick={() => handleApprove(shop.id)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      <span className="hidden sm:inline">Approve</span>
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleUnapprove(shop.id)}
                    >
                      <X className="w-4 h-4 mr-1" />
                      <span className="hidden sm:inline">Revoke</span>
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => navigate(`/shop/${shop.id}`)}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">Shops</h2>
          <p className="text-sm md:text-base text-muted-foreground mt-1">
            Approve and manage shops
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search shops..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {pendingShops.length > 0 && (
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-600">
              <Store className="w-5 h-5" />
              Pending Approval ({pendingShops.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded"></div>
                ))}
              </div>
            ) : (
              <ShopTable shops={pendingShops} showApproveButton={true} />
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="w-5 h-5" />
            Approved Shops ({approvedShops.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-muted animate-pulse rounded"></div>
              ))}
            </div>
          ) : approvedShops.length > 0 ? (
            <ShopTable shops={approvedShops} showApproveButton={false} />
          ) : (
            <p className="text-center text-muted-foreground py-8">No approved shops yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
