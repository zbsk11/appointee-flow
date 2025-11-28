import { supabase } from "@/integrations/supabase/client";

export async function isUserAdmin() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from('platform_admins')
    .select('user_id')
    .eq('user_id', user.id)
    .single();

  return !!data;
}

export async function getAllBusinesses() {
  const { data, error } = await supabase
    .from('businesses')
    .select(`
      *,
      business_stripe(stripe_account_id),
      business_members(count)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getAllShops() {
  const { data, error } = await supabase
    .from('shops')
    .select(`
      *,
      shop_members(count)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function approveShop(shopId: string) {
  const { error } = await supabase
    .from('shops')
    .update({ approved_by_admin: true })
    .eq('id', shopId);

  if (error) throw error;
}

export async function unapproveShop(shopId: string) {
  const { error } = await supabase
    .from('shops')
    .update({ approved_by_admin: false })
    .eq('id', shopId);

  if (error) throw error;
}

export async function updateBusinessSubscription(businessId: string, plan: string) {
  const { error } = await supabase
    .from('businesses')
    .update({ subscription_plan: plan })
    .eq('id', businessId);

  if (error) throw error;
}

export async function updateBusinessDetails(businessId: string, details: {
  name?: string;
  email?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  postcode?: string;
  country?: string;
  description?: string;
  category?: string;
  website?: string;
  instagram?: string;
  tiktok?: string;
}) {
  const { error } = await supabase
    .from('businesses')
    .update(details)
    .eq('id', businessId);

  if (error) throw error;
}

export async function getAdminStats() {
  const [businessesRes, shopsRes, appointmentsRes, enquiriesRes] = await Promise.all([
    supabase.from('businesses').select('id', { count: 'exact', head: true }),
    supabase.from('shops').select('id', { count: 'exact', head: true }),
    supabase.from('appointments').select('id, created_at', { count: 'exact' }),
    supabase.from('landing_page_enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new')
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const todayAppointments = appointmentsRes.data?.filter(apt => 
    new Date(apt.created_at) >= today
  ).length || 0;

  const yesterdayAppointments = appointmentsRes.data?.filter(apt => {
    const aptDate = new Date(apt.created_at);
    return aptDate >= yesterday && aptDate < today;
  }).length || 0;

  const dailyChange = yesterdayAppointments > 0 
    ? ((todayAppointments - yesterdayAppointments) / yesterdayAppointments) * 100 
    : 0;

  return {
    totalBusinesses: businessesRes.count || 0,
    totalShops: shopsRes.count || 0,
    totalAppointments: appointmentsRes.count || 0,
    todayAppointments,
    newEnquiries: enquiriesRes.count || 0,
    dailyChange: Math.round(dailyChange * 10) / 10
  };
}

export async function getSliderGroups() {
  const { data, error } = await supabase
    .from('slider_groups')
    .select('*')
    .order('position');

  if (error) throw error;
  return data || [];
}

export async function getSliderConfig() {
  const { data, error } = await supabase
    .from('slider_config')
    .select(`
      *,
      slider_groups(id, title, slug),
      businesses(id, name, logo_url, slug),
      shops(id, name, logo_path, slug)
    `)
    .order('position');

  if (error) throw error;
  return data || [];
}

export async function createSliderGroup(title: string, slug: string) {
  // Get the highest position
  const { data: maxPosition } = await supabase
    .from('slider_groups')
    .select('position')
    .order('position', { ascending: false })
    .limit(1)
    .single();

  const { data, error } = await supabase
    .from('slider_groups')
    .insert({ 
      title, 
      slug,
      position: (maxPosition?.position || 0) + 1
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateSliderGroup(id: string, title: string) {
  const { error } = await supabase
    .from('slider_groups')
    .update({ title, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
}

export async function deleteSliderGroup(id: string) {
  const { error } = await supabase
    .from('slider_groups')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function addToSlider(
  itemId: string, 
  itemType: 'business' | 'shop',
  sliderGroupId: string
) {
  // Get the highest position for this slider group
  const { data: maxPosition } = await supabase
    .from('slider_config')
    .select('position')
    .eq('slider_group_id', sliderGroupId)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase
    .from('slider_config')
    .insert({
      [itemType === 'business' ? 'business_id' : 'shop_id']: itemId,
      slider_group_id: sliderGroupId,
      slider_type: 'custom',
      position: (maxPosition?.position || 0) + 1,
      active: true
    } as any);

  if (error) throw error;
}

export async function removeFromSlider(configId: string) {
  const { error } = await supabase
    .from('slider_config')
    .delete()
    .eq('id', configId);

  if (error) throw error;
}

export async function updateSliderPosition(configId: string, position: number) {
  const { error } = await supabase
    .from('slider_config')
    .update({ position })
    .eq('id', configId);

  if (error) throw error;
}

export async function getActivityLog(limit: number = 50) {
  const { data, error } = await supabase
    .from('activity_log')
    .select(`
      *,
      businesses(id, name),
      shops(id, name)
    `)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function getShopMembers(shopId: string) {
  const { data, error } = await supabase
    .from('shop_members')
    .select(`
      *,
      businesses(id, name, logo_url),
      shop_locations(label)
    `)
    .eq('shop_id', shopId);

  if (error) throw error;
  return data || [];
}

export async function getShopImages(shopId: string) {
  const { data, error } = await supabase
    .from('shop_images')
    .select('*')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getBusinessImages(businessId: string) {
  const { data, error } = await supabase
    .from('business_images')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getSupportTickets() {
  const { data, error } = await supabase
    .from('support_tickets')
    .select(`
      *,
      support_ticket_attachments(*)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function updateTicketStatus(ticketId: string, status: string) {
  const { error } = await supabase
    .from('support_tickets')
    .update({ 
      status,
      resolved_at: status === 'resolved' || status === 'closed' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    })
    .eq('id', ticketId);

  if (error) throw error;
}

export async function updateTicketPriority(ticketId: string, priority: string) {
  const { error } = await supabase
    .from('support_tickets')
    .update({ priority, updated_at: new Date().toISOString() })
    .eq('id', ticketId);

  if (error) throw error;
}

export async function getBusinessFinancials() {
  // Get all payments with business info
  const { data: payments, error: paymentsError } = await supabase
    .from('payments')
    .select(`
      *,
      businesses(id, name, subscription_plan, deposit_required, deposit_amount)
    `)
    .order('created_at', { ascending: false });

  if (paymentsError) throw paymentsError;

  // Calculate totals
  const totalRevenue = payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const platformFees = payments?.reduce((sum, p) => sum + Number(p.platform_fee_amount), 0) || 0;
  const netToBusinesses = payments?.reduce((sum, p) => sum + Number(p.net_amount_to_business), 0) || 0;

  // Get businesses using deposits
  const { data: businesses, error: businessesError } = await supabase
    .from('businesses')
    .select('id, name, deposit_required, deposit_amount, subscription_plan, stripe_customer_id, stripe_subscription_id, subscription_status, created_at');

  if (businessesError) throw businessesError;

  const usingDeposits = businesses?.filter(b => b.deposit_required).length || 0;
  const notUsingDeposits = businesses?.filter(b => !b.deposit_required).length || 0;

  return {
    totalRevenue,
    platformFees,
    netToBusinesses,
    totalPayments: payments?.length || 0,
    usingDeposits,
    notUsingDeposits,
    businesses: businesses || [],
    payments: payments || []
  };
}

export async function getPublicSliderGroups() {
  const { data, error } = await supabase
    .from('slider_groups')
    .select(`
      *,
      slider_config(
        id,
        position,
        businesses(id, name, slug, category, line1, city, postcode, country, logo_url, cover_image_url),
        shops(id, name, slug, logo_path, cover_image_path)
      )
    `)
    .eq('active', true)
    .order('position');

  if (error) throw error;
  
  // Get all shop IDs from slider config
  const shopIds = (data || [])
    .flatMap(group => group.slider_config || [])
    .filter(config => config.shops)
    .map(config => config.shops.id);

  // Fetch shop locations and member counts
  let shopsData: any = {};
  if (shopIds.length > 0) {
    const [locationsRes, membersRes] = await Promise.all([
      supabase
        .from('shop_locations')
        .select('*')
        .in('shop_id', shopIds),
      supabase
        .from('shop_members')
        .select('shop_id')
        .in('shop_id', shopIds)
        .eq('status', 'approved')
    ]);

    // Build shop data map
    shopIds.forEach(shopId => {
      const locations = locationsRes.data?.filter(loc => loc.shop_id === shopId) || [];
      const memberCount = membersRes.data?.filter(m => m.shop_id === shopId).length || 0;
      
      shopsData[shopId] = {
        locations: locations.map((loc, index) => ({
          ...loc,
          providersCount: index === 0 ? memberCount : 0
        })),
        memberCount
      };
    });
  }
  
  // Transform the data to include items array with proper URLs
  return (data || []).map(group => ({
    ...group,
    items: (group.slider_config || [])
      .sort((a: any, b: any) => a.position - b.position)
      .map((config: any) => {
        let itemData = config.businesses || config.shops;
        
        // If it's a shop, construct full URLs from paths and add locations
        if (config.shops && itemData) {
          const logo_url = itemData.logo_path 
            ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${itemData.logo_path}`
            : null;
          const cover_image_url = itemData.cover_image_path
            ? `https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/shop-images/${itemData.cover_image_path}`
            : null;
          
          const shopData = shopsData[itemData.id] || { locations: [], memberCount: 0 };
          
          itemData = {
            ...itemData,
            logo_url,
            cover_image_url,
            locations: shopData.locations
          };
        }
        
        return {
          ...config,
          type: config.businesses ? 'business' : 'shop',
          data: itemData
        };
      })
  }));
}
