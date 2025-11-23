import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getShopMemberPermissions, updateShopMemberPermissions } from "@/lib/portal-queries";
import { PermissionsModal } from "@/components/portal/PermissionsModal";
import { supabase } from "@/integrations/supabase/client";

export default function Permissions() {
  const { businessId } = useParams();
  const [loading, setLoading] = useState(true);
  const [business, setBusiness] = useState<any>(null);
  const [permissions, setPermissions] = useState<any>(null);
  const [shopId, setShopId] = useState<string | null>(null);

  useEffect(() => {
    loadBusinessData();
  }, [businessId]);

  const loadBusinessData = async () => {
    if (!businessId) return;

    try {
      setLoading(true);

      // Get business details
      const { data: businessData } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', businessId)
        .single();

      if (businessData) {
        setBusiness(businessData);

        // Get shop membership to find shop ID
        const { data: membershipData } = await supabase
          .from('shop_members')
          .select('shop_id')
          .eq('business_id', businessId)
          .eq('status', 'approved')
          .single();

        if (membershipData?.shop_id) {
          setShopId(membershipData.shop_id);
          
          // Get permissions
          const perms = await getShopMemberPermissions(membershipData.shop_id, businessId);
          setPermissions(perms || {
            can_edit_logo: false,
            can_edit_images: false,
            can_edit_details: false
          });
        }
      }
    } catch (error) {
      console.error('Error loading business data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = async (permission: string, value: boolean) => {
    if (!shopId || !businessId) return;

    try {
      await updateShopMemberPermissions(shopId, businessId, {
        ...permissions,
        [permission]: value
      });

      // Update local state
      setPermissions(prev => ({
        ...prev,
        [permission]: value
      }));
    } catch (error) {
      console.error('Error updating permissions:', error);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!business || !permissions) {
    return <div>Business not found</div>;
  }

  return (
    <PermissionsModal
      businessName={business.name}
      businessEmail={business.email}
      permissions={permissions}
      onPermissionChange={handlePermissionChange}
    />
  );
}
