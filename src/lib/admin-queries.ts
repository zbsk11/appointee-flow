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

export async function getAdminStats() {
  const [businessesRes, shopsRes, appointmentsRes] = await Promise.all([
    supabase.from('businesses').select('id', { count: 'exact', head: true }),
    supabase.from('shops').select('id', { count: 'exact', head: true }),
    supabase.from('appointments').select('id, created_at', { count: 'exact' })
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
  const { data, error } = await supabase
    .from('slider_groups')
    .insert({ title, slug })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateSliderGroup(id: string, title: string) {
  const { error } = await supabase
    .from('slider_groups')
    .update({ title })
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
  const { error } = await supabase
    .from('slider_config')
    .insert({
      [itemType === 'business' ? 'business_id' : 'shop_id']: itemId,
      slider_group_id: sliderGroupId,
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
