import { supabase } from "@/integrations/supabase/client";

// Notifications
export const getUnreadNotifications = async (businessId: string) => {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('business_id', businessId)
    .eq('read', false)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
};

export const getAllNotifications = async (businessId: string) => {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(50);
  
  if (error) throw error;
  return data || [];
};

export const markNotificationAsRead = async (notificationId: string) => {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notificationId);
  
  if (error) throw error;
};

export const markAllNotificationsAsRead = async (businessId: string) => {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('business_id', businessId)
    .eq('read', false);
  
  if (error) throw error;
};

// Upload business logo
export const uploadBusinessLogo = async (businessId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${businessId}/logo.${fileExt}`;
  
  // Upload to storage (upsert to replace old logo)
  const { error: uploadError } = await supabase.storage
    .from('business-images')
    .upload(fileName, file, { 
      upsert: true,
      contentType: file.type 
    });
  
  if (uploadError) throw uploadError;
  
  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('business-images')
    .getPublicUrl(fileName);
  
  // Update business with logo URL and path
  const { error: updateError } = await supabase
    .from('businesses')
    .update({ 
      logo_url: publicUrl,
      logo_path: fileName
    })
    .eq('id', businessId);
  
  if (updateError) throw updateError;
  
  return publicUrl;
};

// Upload business cover image
export const uploadBusinessCoverImage = async (businessId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${businessId}/cover.${fileExt}`;
  
  // Upload to storage (upsert to replace old cover)
  const { error: uploadError } = await supabase.storage
    .from('business-images')
    .upload(fileName, file, { 
      upsert: true,
      contentType: file.type 
    });
  
  if (uploadError) throw uploadError;
  
  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('business-images')
    .getPublicUrl(fileName);
  
  // Update business with cover image URL and path
  const { error: updateError } = await supabase
    .from('businesses')
    .update({ 
      cover_image_url: publicUrl,
      cover_image_path: fileName
    })
    .eq('id', businessId);
  
  if (updateError) throw updateError;
  
  return publicUrl;
};

// Upload business profile image for shop members
export const uploadBusinessProfileImage = async (businessId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${businessId}/profile.${fileExt}`;
  
  // Upload to storage (upsert to replace old profile image)
  const { error: uploadError } = await supabase.storage
    .from('business-images')
    .upload(fileName, file, { 
      upsert: true,
      contentType: file.type 
    });
  
  if (uploadError) throw uploadError;
  
  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('business-images')
    .getPublicUrl(fileName);
  
  // Update business with profile image path
  const { error: updateError } = await supabase
    .from('businesses')
    .update({ 
      profile_image_path: fileName
    })
    .eq('id', businessId);
  
  if (updateError) throw updateError;
  
  return publicUrl;
};

// Upload business image
export const uploadBusinessImage = async (businessId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${businessId}/image-${Date.now()}.${fileExt}`;
  
  const { error: uploadError } = await supabase.storage
    .from('business-images')
    .upload(fileName, file);
  
  if (uploadError) throw uploadError;
  
  // Insert into business_images table
  const { error: insertError } = await supabase
    .from('business_images')
    .insert({ business_id: businessId, path: fileName });
  
  if (insertError) throw insertError;
  
  return fileName;
};

// Get business images
export const getBusinessImages = async (businessId: string) => {
  const { data, error } = await supabase
    .from('business_images')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  
  return data?.map(img => ({
    ...img,
    url: supabase.storage.from('business-images').getPublicUrl(img.path).data.publicUrl
  })) || [];
};

// Delete business image
export const deleteBusinessImage = async (imageId: string, path: string) => {
  // Delete from storage
  const { error: storageError } = await supabase.storage
    .from('business-images')
    .remove([path]);
  
  if (storageError) throw storageError;
  
  // Delete from database
  const { error: dbError } = await supabase
    .from('business_images')
    .delete()
    .eq('id', imageId);
  
  if (dbError) throw dbError;
};

// Get the current user's business
export const getUserBusiness = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: businessMember } = await supabase
    .from('business_members')
    .select(`
      business_id,
      role,
      businesses (
        id,
        name,
        slug,
        logo_url,
        cover_image_url,
        description,
        phone,
        email,
        website,
        line1,
        line2,
        city,
        postcode,
        country,
        subscription_plan,
        subscription_status,
        stripe_customer_id,
        stripe_subscription_id,
        verified,
        booking_notice_min,
        booking_notice_hours,
        booking_notice_minutes,
        cancel_deadline_min,
        reschedule_deadline_min,
        deposit_required,
        deposit_amount,
        payment_method,
        booking_slot_min,
        created_at
      )
    `)
    .eq('user_id', user.id)
    .single();

  if (!businessMember) throw new Error("Business not found");
  
  return {
    role: businessMember.role,
    business: businessMember.businesses
  };
};

// Get business services
export const getBusinessServices = async (businessId: string) => {
  const { data } = await supabase
    .from('services')
    .select(`
      id,
      name,
      description,
      price,
      duration_min,
      active,
      sort_order,
      service_categories (
        id,
        name
      )
    `)
    .eq('business_id', businessId)
    .order('sort_order');

  return data || [];
};

// Get business service categories
export const getBusinessServiceCategories = async (businessId: string) => {
  const { data } = await supabase
    .from('service_categories')
    .select('id, name, color')
    .eq('business_id', businessId)
    .order('name');

  return data || [];
};

// Update category color
export const updateCategoryColor = async (categoryId: string, color: string) => {
  const { error } = await supabase
    .from('service_categories')
    .update({ color })
    .eq('id', categoryId);

  if (error) throw error;
};

// Get business addons
export const getBusinessAddons = async (businessId: string) => {
  const { data } = await supabase
    .from('addons')
    .select(`
      *,
      service_addons (
        service_id,
        services (
          id,
          name
        )
      )
    `)
    .eq('business_id', businessId)
    .order('name');

  return data || [];
};

// Get addon service associations
export const getAddonServices = async (addonId: string) => {
  const { data } = await supabase
    .from('service_addons')
    .select('service_id')
    .eq('addon_id', addonId);

  return data?.map(s => s.service_id) || [];
};

// Update addon service associations
export const updateAddonServices = async (addonId: string, serviceIds: string[]) => {
  // First, delete existing associations
  await supabase
    .from('service_addons')
    .delete()
    .eq('addon_id', addonId);

  // Then, insert new associations
  if (serviceIds.length > 0) {
    const { error } = await supabase
      .from('service_addons')
      .insert(serviceIds.map(serviceId => ({
        addon_id: addonId,
        service_id: serviceId
      })));

    if (error) throw error;
  }
};

// Get business opening hours
export const getBusinessOpeningHours = async (businessId: string) => {
  const { data } = await supabase
    .from('provider_opening_hours')
    .select('*')
    .eq('business_id', businessId)
    .order('weekday', { ascending: true })
    .order('start_time', { ascending: true });

  // Convert time format from HH:MM:SS to HH:MM
  return (data || []).map(hour => ({
    ...hour,
    start_time: hour.start_time.substring(0, 5),
    end_time: hour.end_time.substring(0, 5)
  }));
};

// Get business appointments
export const getBusinessAppointments = async (businessId: string, limit = 50) => {
  const { data } = await supabase
    .from('appointments')
    .select(`
      *,
      customers (
        id,
        full_name,
        email,
        phone
      ),
      services (
        id,
        name,
        price,
        duration_min
      ),
      payments (
        id,
        status,
        kind
      )
    `)
    .eq('business_id', businessId)
    .order('start_at', { ascending: false })
    .limit(limit);

  return data || [];
};

// Approve appointment
export const approveAppointment = async (appointmentId: string) => {
  const { data: appointment, error: fetchError } = await supabase
    .from('appointments')
    .select(`
      *,
      customers (*),
      services (*),
      businesses (*)
    `)
    .eq('id', appointmentId)
    .single();

  if (fetchError) throw fetchError;

  const { data, error } = await supabase
    .from('appointments')
    .update({ status: 'confirmed' })
    .eq('id', appointmentId)
    .select()
    .single();

  if (error) throw error;

  // Send approval confirmation email
  try {
    await supabase.functions.invoke('send-booking-approved', {
      body: {
        email: appointment.customers.email,
        customerName: appointment.customers.full_name,
        businessName: appointment.businesses.name,
        businessSlug: appointment.businesses.slug,
        serviceName: appointment.services.name,
        dateTime: appointment.start_at,
        totalPrice: appointment.total_price,
        depositAmount: appointment.deposit_amount || 0,
        address: appointment.businesses.line1 ? `${appointment.businesses.line1}, ${appointment.businesses.city}` : null,
        appointmentId: appointmentId
      }
    });
  } catch (emailError) {
    console.error('Error sending approval email:', emailError);
  }

  return data;
};

// Cancel appointment
export const cancelAppointment = async (appointmentId: string, reason?: string) => {
  const { data: appointment, error: fetchError } = await supabase
    .from('appointments')
    .select(`
      *,
      customers (*),
      services (*),
      businesses (*)
    `)
    .eq('id', appointmentId)
    .single();

  if (fetchError) throw fetchError;

  const { data, error } = await supabase
    .from('appointments')
    .update({ status: 'cancelled' })
    .eq('id', appointmentId)
    .select()
    .single();

  if (error) throw error;

  // Send cancellation email
  try {
    await supabase.functions.invoke('send-booking-cancellation', {
      body: {
        email: appointment.customers.email,
        customerName: appointment.customers.full_name,
        businessName: appointment.businesses.name,
        serviceName: appointment.services.name,
        dateTime: appointment.start_at,
        reason: reason || ''
      }
    });
  } catch (emailError) {
    console.error('Error sending cancellation email:', emailError);
  }

  return data;
};

// Reschedule appointment
export const rescheduleAppointment = async (
  appointmentId: string, 
  newStartTime: string,
  newEndTime: string,
  businessId: string
) => {
  const { data: appointment, error: fetchError } = await supabase
    .from('appointments')
    .select(`
      *,
      customers (*),
      services (*),
      businesses (*)
    `)
    .eq('id', appointmentId)
    .single();

  if (fetchError) throw fetchError;

  const oldStartTime = appointment.start_at;

  // Keep status as pending - customer must confirm the reschedule
  const { data, error } = await supabase
    .from('appointments')
    .update({ 
      start_at: newStartTime,
      end_at: newEndTime
    })
    .eq('id', appointmentId)
    .select()
    .single();

  if (error) throw error;

  // Create appointment change record for tracking and get the change ID
  const { data: changeRecord, error: changeError } = await supabase
    .from('appointment_changes')
    .insert({
      appointment_id: appointmentId,
      request_type: 'reschedule',
      requested_by: 'business',
      proposed_start: newStartTime,
      proposed_end: newEndTime,
      original_start: oldStartTime,
      original_end: appointment.end_at,
      approved_by_business: true,
      approved_by_customer: null
    })
    .select()
    .single();

  if (changeError) throw changeError;

  // Send reschedule email requiring customer confirmation
  try {
    await supabase.functions.invoke('send-booking-reschedule', {
      body: {
        email: appointment.customers.email,
        customerName: appointment.customers.full_name,
        businessName: appointment.businesses.name,
        serviceName: appointment.services.name,
        oldDateTime: oldStartTime,
        newDateTime: newStartTime,
        changeId: changeRecord.id
      }
    });
  } catch (emailError) {
    console.error('Error sending reschedule email:', emailError);
  }

  return data;
};

// Get business reviews
export const getBusinessReviews = async (businessId: string) => {
  const { data } = await supabase
    .from('reviews')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false });

  return data || [];
};

// Get business stats
export const getBusinessStats = async (businessId: string) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  // Current month appointments
  const { data: currentMonthAppointments } = await supabase
    .from('appointments')
    .select('id, total_price, status, created_at')
    .eq('business_id', businessId)
    .gte('created_at', startOfMonth.toISOString());

  // Last month appointments for comparison
  const { data: lastMonthAppointments } = await supabase
    .from('appointments')
    .select('id, total_price, status, created_at')
    .eq('business_id', businessId)
    .gte('created_at', startOfLastMonth.toISOString())
    .lte('created_at', endOfLastMonth.toISOString());

  // Get unique customers this month
  const { data: currentMonthCustomers } = await supabase
    .from('appointments')
    .select('customer_id')
    .eq('business_id', businessId)
    .gte('created_at', startOfMonth.toISOString());

  // Get unique customers last month
  const { data: lastMonthCustomers } = await supabase
    .from('appointments')
    .select('customer_id')
    .eq('business_id', businessId)
    .gte('created_at', startOfLastMonth.toISOString())
    .lte('created_at', endOfLastMonth.toISOString());

  // Get average rating
  const { data: reviews } = await supabase
    .from('reviews')
    .select('rating')
    .eq('business_id', businessId);

  const currentBookings = currentMonthAppointments?.length || 0;
  const lastBookings = lastMonthAppointments?.length || 0;
  const bookingChange = lastBookings > 0 ? ((currentBookings - lastBookings) / lastBookings) * 100 : 0;

  const currentRevenue = currentMonthAppointments?.reduce((sum, apt) => sum + (apt.total_price || 0), 0) || 0;
  const lastRevenue = lastMonthAppointments?.reduce((sum, apt) => sum + (apt.total_price || 0), 0) || 0;
  const revenueChange = lastRevenue > 0 ? ((currentRevenue - lastRevenue) / lastRevenue) * 100 : 0;

  const uniqueCurrentCustomers = new Set(currentMonthCustomers?.map(c => c.customer_id)).size;
  const uniqueLastCustomers = new Set(lastMonthCustomers?.map(c => c.customer_id)).size;
  const customerChange = uniqueLastCustomers > 0 ? ((uniqueCurrentCustomers - uniqueLastCustomers) / uniqueLastCustomers) * 100 : 0;

  const avgRating = reviews && reviews.length > 0 
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
    : 0;

  return {
    totalBookings: currentBookings,
    bookingChange: Math.round(bookingChange),
    revenue: currentRevenue,
    revenueChange: Math.round(revenueChange),
    newCustomers: uniqueCurrentCustomers,
    customerChange: Math.round(customerChange),
    avgRating: Math.round(avgRating * 10) / 10,
    reviewsCount: reviews?.length || 0
  };
};

// Get weekly revenue for bar chart (last 7 days starting from Monday)
export const getWeeklyRevenue = async (businessId: string) => {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  monday.setHours(0, 0, 0, 0);
  
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const { data: appointments } = await supabase
    .from('appointments')
    .select('start_at, total_price, status')
    .eq('business_id', businessId)
    .gte('start_at', monday.toISOString())
    .lte('start_at', sunday.toISOString())
    .in('status', ['confirmed', 'completed', 'pending']);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weeklyData = days.map((day, index) => {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + index);
    
    const dayAppointments = appointments?.filter(apt => {
      const aptDate = new Date(apt.start_at);
      return aptDate.toDateString() === dayDate.toDateString();
    }) || [];

    const completedRevenue = dayAppointments
      .filter(apt => apt.status === 'completed')
      .reduce((sum, apt) => sum + (apt.total_price || 0), 0);
    
    const pendingRevenue = dayAppointments
      .filter(apt => apt.status === 'pending' || apt.status === 'confirmed')
      .reduce((sum, apt) => sum + (apt.total_price || 0), 0);

    return {
      day,
      completed: completedRevenue,
      pending: pendingRevenue,
      total: completedRevenue + pendingRevenue
    };
  });

  return weeklyData;
};

// Get top services by booking count
export const getTopServices = async (businessId: string, limit = 4) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const { data: appointments } = await supabase
    .from('appointments')
    .select(`
      service_id,
      total_price,
      services (
        id,
        name
      )
    `)
    .eq('business_id', businessId)
    .gte('start_at', startOfMonth.toISOString())
    .in('status', ['confirmed', 'completed', 'pending']);

  // Group by service
  const serviceStats: Record<string, { name: string; count: number; revenue: number }> = {};
  
  appointments?.forEach(apt => {
    const serviceId = apt.service_id;
    const serviceName = apt.services?.name || 'Unknown Service';
    
    if (!serviceStats[serviceId]) {
      serviceStats[serviceId] = { name: serviceName, count: 0, revenue: 0 };
    }
    serviceStats[serviceId].count += 1;
    serviceStats[serviceId].revenue += apt.total_price || 0;
  });

  // Convert to array and sort by count
  const sortedServices = Object.entries(serviceStats)
    .map(([id, stats]) => ({ id, ...stats }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);

  // Calculate max count for percentage
  const maxCount = sortedServices.length > 0 ? sortedServices[0].count : 1;

  return sortedServices.map((service, index) => ({
    ...service,
    rank: index + 1,
    percentage: Math.round((service.count / maxCount) * 100)
  }));
};

// Get recent customers
export const getRecentCustomers = async (businessId: string, limit = 4) => {
  const { data: recentAppointments } = await supabase
    .from('appointments')
    .select(`
      customer_id,
      created_at,
      total_price,
      customers (
        id,
        full_name,
        email,
        created_at
      )
    `)
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(50);

  // Get unique customers with their most recent booking
  const customerMap = new Map<string, {
    id: string;
    name: string;
    email: string;
    lastBooking: string;
    totalSpent: number;
    bookingCount: number;
    isNew: boolean;
  }>();

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  recentAppointments?.forEach(apt => {
    const customerId = apt.customer_id;
    const customer = apt.customers;
    
    if (!customer) return;
    
    const existing = customerMap.get(customerId);
    const customerCreatedAt = new Date(customer.created_at);
    const isNew = customerCreatedAt >= thirtyDaysAgo;
    
    if (!existing) {
      customerMap.set(customerId, {
        id: customerId,
        name: customer.full_name,
        email: customer.email,
        lastBooking: apt.created_at,
        totalSpent: apt.total_price || 0,
        bookingCount: 1,
        isNew
      });
    } else {
      existing.totalSpent += apt.total_price || 0;
      existing.bookingCount += 1;
      if (new Date(apt.created_at) > new Date(existing.lastBooking)) {
        existing.lastBooking = apt.created_at;
      }
    }
  });

  // Convert to array, sort by most recent booking, and limit
  return Array.from(customerMap.values())
    .sort((a, b) => new Date(b.lastBooking).getTime() - new Date(a.lastBooking).getTime())
    .slice(0, limit);
};

// Create service
export const createService = async (businessId: string, serviceData: {
  name: string;
  description?: string;
  price: number;
  duration_min: number;
  category_id?: string;
}) => {
  const { data, error } = await supabase
    .from('services')
    .insert([{
      ...serviceData,
      business_id: businessId
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Update service
export const updateService = async (serviceId: string, serviceData: Partial<{
  name: string;
  description: string;
  price: number;
  duration_min: number;
  category_id: string;
  active: boolean;
}>) => {
  const { data, error } = await supabase
    .from('services')
    .update(serviceData)
    .eq('id', serviceId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Create addon
export const createAddon = async (businessId: string, addonData: {
  name: string;
  description?: string;
  price: number;
  duration_min?: number;
  apply_to_all?: boolean;
}) => {
  const { data, error } = await supabase
    .from('addons')
    .insert([{
      ...addonData,
      business_id: businessId
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Update opening hours
export const updateOpeningHours = async (businessId: string, hours: {
  weekday: number;
  start_time: string;
  end_time: string;
}[]) => {
  // Delete existing hours
  await supabase
    .from('provider_opening_hours')
    .delete()
    .eq('business_id', businessId);

  // Insert new hours
  if (hours.length > 0) {
    const { data, error } = await supabase
      .from('provider_opening_hours')
      .insert(hours.map(h => ({ ...h, business_id: businessId })));

    if (error) throw error;
    return data;
  }
};

// Delete service
export const deleteService = async (serviceId: string) => {
  const { error } = await supabase
    .from('services')
    .delete()
    .eq('id', serviceId);

  if (error) throw error;
};

// Create category
export const createCategory = async (businessId: string, categoryName: string) => {
  const { data, error } = await supabase
    .from('service_categories')
    .insert([{
      name: categoryName,
      business_id: businessId
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Delete category
export const deleteCategory = async (categoryId: string) => {
  const { error } = await supabase
    .from('service_categories')
    .delete()
    .eq('id', categoryId);

  if (error) throw error;
};

// Delete addon
export const deleteAddon = async (addonId: string) => {
  // First delete service associations
  await supabase
    .from('service_addons')
    .delete()
    .eq('addon_id', addonId);

  // Then delete the addon
  const { error } = await supabase
    .from('addons')
    .delete()
    .eq('id', addonId);

  if (error) throw error;
};

// Shop Management Functions

// Get user's shop (where they are the owner)
export const getUserShop = async (businessId: string) => {
  const { data, error } = await supabase
    .from('shops')
    .select('*')
    .eq('owner_business_id', businessId)
    .maybeSingle();

  if (error) throw error;
  
  // Get shop members with business details separately
  if (data) {
    const { data: members } = await supabase
      .from('shop_members')
      .select(`
        *,
        businesses:business_id (
          id,
          name,
          email,
          logo_url,
          profile_image_path,
          category
        )
      `)
      .eq('shop_id', data.id);
    
    // Get owner business details
    const { data: ownerBusiness } = await supabase
      .from('businesses')
      .select('id, name, email, logo_url, profile_image_path, category')
      .eq('id', data.owner_business_id)
      .single();

    // Get shop locations
    const { data: locations } = await supabase
      .from('shop_locations')
      .select('*')
      .eq('shop_id', data.id)
      .order('label');
    
    return { 
      ...data, 
      shop_members: members || [], 
      owner_business: ownerBusiness,
      shop_locations: locations || []
    };
  }
  
  return data;
};

// Get shop where user is a member (not owner)
export const getShopMembership = async (businessId: string) => {
  const { data: membership, error } = await supabase
    .from('shop_members')
    .select(`
      *,
      shop:shop_id (
        id,
        name,
        logo_path,
        cover_image_path,
        owner_business_id,
        approved_by_admin
      ),
      shop_location:shop_location_id (
        id,
        label,
        line1,
        line2,
        city,
        postcode,
        country
      )
    `)
    .eq('business_id', businessId)
    .eq('status', 'approved')
    .maybeSingle();

  if (error) throw error;
  
  if (!membership?.shop) return null;
  
  // Get all shop members
  const { data: members } = await supabase
    .from('shop_members')
    .select(`
      *,
      businesses:business_id (
        id,
        name,
        email,
        logo_url,
        profile_image_path,
        category
      )
    `)
    .eq('shop_id', membership.shop.id)
    .eq('status', 'approved');
  
  // Get owner business details
  const { data: ownerBusiness } = await supabase
    .from('businesses')
    .select('id, name, email, logo_url, profile_image_path, category')
    .eq('id', membership.shop.owner_business_id)
    .single();
  
  return { 
    ...membership.shop, 
    shop_location: membership.shop_location,
    shop_members: members || [], 
    owner_business: ownerBusiness 
  };
};

// Leave shop
export const leaveShop = async (shopId: string, businessId: string) => {
  const { error } = await supabase
    .from('shop_members')
    .delete()
    .eq('shop_id', shopId)
    .eq('business_id', businessId);

  if (error) throw error;
};

// Create shop
export const createShop = async (businessId: string, shopData: {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  country: string;
}) => {
  const { data, error } = await supabase
    .from('shops')
    .insert([{
      ...shopData,
      owner_business_id: businessId,
      created_by_business_id: businessId,
      approved_by_admin: false
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Get public URL for shop images
export const getShopImageUrl = (path: string | null): string | null => {
  if (!path) return null;
  const { data } = supabase.storage.from('shop-images').getPublicUrl(path);
  return data.publicUrl;
};

// Upload shop logo
export const uploadShopLogo = async (shopId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${shopId}/logo-${Date.now()}.${fileExt}`;
  
  const { error: uploadError } = await supabase.storage
    .from('shop-images')
    .upload(fileName, file, { 
      upsert: true,
      contentType: file.type 
    });
  
  if (uploadError) throw uploadError;
  
  // Update shop with logo path
  const { error: updateError } = await supabase
    .from('shops')
    .update({ logo_path: fileName })
    .eq('id', shopId);
  
  if (updateError) throw updateError;
  
  return getShopImageUrl(fileName);
};

// Upload shop cover image
export const uploadShopCoverImage = async (shopId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${shopId}/cover-${Date.now()}.${fileExt}`;
  
  const { error: uploadError } = await supabase.storage
    .from('shop-images')
    .upload(fileName, file, { 
      upsert: true,
      contentType: file.type 
    });
  
  if (uploadError) throw uploadError;
  
  // Update shop with cover image path
  const { error: updateError } = await supabase
    .from('shops')
    .update({ cover_image_path: fileName })
    .eq('id', shopId);
  
  if (updateError) throw updateError;
  
  return getShopImageUrl(fileName);
};

// Upload shop gallery image (images 1-3)
export const uploadShopGalleryImage = async (shopId: string, file: File, imageNumber: number) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${shopId}/gallery-${imageNumber}-${Date.now()}.${fileExt}`;
  
  const { error: uploadError } = await supabase.storage
    .from('shop-images')
    .upload(fileName, file, { 
      upsert: true,
      contentType: file.type 
    });
  
  if (uploadError) throw uploadError;
  
  // Update shop with gallery image path
  const columnName = `image_${imageNumber}_path`;
  const { error: updateError } = await supabase
    .from('shops')
    .update({ [columnName]: fileName } as any)
    .eq('id', shopId);
  
  if (updateError) throw updateError;
  
  return getShopImageUrl(fileName);
};

// Search businesses for shop invites (excluding those already in shops)
export const searchBusinessesForShop = async (searchTerm: string, currentBusinessId: string) => {
  // Get all businesses already in any shop from a public view
  const { data: roster } = await supabase
    .from('v_shop_roster')
    .select('provider_id, status');

  const globallyExcluded = (roster || [])
    .filter((r: any) => ['pending', 'approved'].includes(r.status))
    .map((r: any) => r.provider_id);

  const excludeIds = [currentBusinessId, ...globallyExcluded].filter(Boolean);

  let query = supabase
    .from('businesses')
    .select('id, name, email, logo_url, category, subscription_plan')
    .ilike('name', `%${searchTerm}%`);

  if (excludeIds.length > 0) {
    query = query.not('id', 'in', `(${excludeIds.join(',')})`);
  }

  const { data, error } = await query.limit(20);

  if (error) throw error;
  return data || [];
};

// Get unique business categories for filtering
export const getBusinessCategories = async () => {
  const { data, error } = await supabase
    .from('businesses')
    .select('category')
    .not('category', 'is', null);

  if (error) throw error;
  
  const uniqueCategories = [...new Set(data?.map(b => b.category).filter(Boolean))];
  return uniqueCategories.sort();
};

// Get all businesses with their shop membership status
export const getAllBusinessesWithShopStatus = async (currentBusinessId: string) => {
  console.log('[portal-queries] getAllBusinessesWithShopStatus: Loading for business', currentBusinessId);
  
  // Get all businesses
  const { data: businesses, error: bizError } = await supabase
    .from('businesses')
    .select('id, name, email, logo_url, category, subscription_plan')
    .neq('id', currentBusinessId);

  if (bizError) {
    console.error('[portal-queries] Error loading businesses:', bizError);
    throw bizError;
  }

  console.log('[portal-queries] Loaded businesses:', businesses?.length);

  // Get all shop roster data
  const { data: roster, error: rosterError } = await supabase
    .from('v_shop_roster')
    .select('provider_id, shop_id, shop_name, status');

  if (rosterError) {
    console.error('[portal-queries] Error loading roster:', rosterError);
    throw rosterError;
  }

  console.log('[portal-queries] Loaded roster:', roster?.length);

  // Map businesses with their shop status
  const result = (businesses || []).map(business => {
    const shopMembership = roster?.find((r: any) => 
      r.provider_id === business.id && 
      ['pending', 'approved'].includes(r.status)
    );

    return {
      ...business,
      inShop: !!shopMembership,
      shopName: shopMembership?.shop_name || null,
      shopId: shopMembership?.shop_id || null,
      membershipStatus: shopMembership?.status || null
    };
  });

  console.log('[portal-queries] Mapped businesses with shop status:', result.length);
  return result;
};

// Send shop join request
export const sendShopInvite = async (shopId: string, businessId: string) => {
  console.log('[portal-queries] sendShopInvite: Sending invite', { shopId, businessId });
  
  // Use upsert to handle cases where an invite was previously rejected
  const { data, error } = await supabase
    .from('shop_members')
    .upsert({
      shop_id: shopId,
      business_id: businessId,
      status: 'pending',
      requested_at: new Date().toISOString()
    }, {
      onConflict: 'shop_id,business_id',
      ignoreDuplicates: false
    })
    .select('*')
    .single();

  if (error) {
    console.error('[portal-queries] Error sending invite:', error);
    throw error;
  }
  
  console.log('[portal-queries] Invite sent successfully:', data);
  return data;
};

// Get list of business IDs that are already in any shop (pending or approved)
export const getBusinessesAlreadyInShops = async (): Promise<string[]> => {
  const { data, error } = await supabase
    .from('v_shop_roster')
    .select('provider_id, status');

  if (error) throw error;

  return (data || [])
    .filter((r: any) => ['pending', 'approved'].includes(r.status))
    .map((r: any) => r.provider_id)
    .filter(Boolean);
};

// Get pending shop invites for current business
export const getPendingShopInvites = async (businessId: string) => {
  const { data, error } = await supabase
    .from('shop_members')
    .select('*')
    .eq('business_id', businessId)
    .eq('status', 'pending');

  if (error) throw error;
  
  // Get shop details separately to avoid deep type instantiation
  if (data && data.length > 0) {
    const shopIds = data.map((m: any) => m.shop_id);
    const { data: shops } = await supabase
      .from('shops')
      .select('id, name, line1, city, postcode, owner_business_id')
      .in('id', shopIds);
    
    // Attach shop data to members
    return data.map((member: any) => ({
      ...member,
      shops: shops?.find((s: any) => s.id === member.shop_id)
    }));
  }

  return data || [];
};

// Respond to shop invite
export const respondToShopInvite = async (shopId: string, businessId: string, accept: boolean) => {
  const { error } = await supabase.rpc('respond_to_shop_invite' as any, {
    p_shop_id: shopId,
    p_business_id: businessId,
    p_accept: accept
  });
  
  if (error) throw error;
};

// Get pending outgoing shop invites for shop owner
export const getShopPendingOutgoingInvites = async (shopId: string) => {
  const { data, error } = await supabase
    .from('shop_members')
    .select(`
      *,
      businesses:business_id (
        id,
        name,
        email,
        logo_url,
        profile_image_path,
        category
      )
    `)
    .eq('shop_id', shopId)
    .eq('status', 'pending');
  
  if (error) throw error;
  return data || [];
};

// Get shop member permissions
export const getShopMemberPermissions = async (shopId: string, businessId: string) => {
  const { data, error } = await supabase
    .from('shop_member_permissions')
    .select('*')
    .eq('shop_id', shopId)
    .eq('business_id', businessId)
    .maybeSingle();
  
  if (error) throw error;
  return data;
};

// Update shop member permissions
export const updateShopMemberPermissions = async (
  shopId: string,
  businessId: string,
  permissions: {
    can_edit_logo: boolean;
    can_edit_images: boolean;
    can_edit_details: boolean;
  }
) => {
  const { data, error } = await supabase
    .from('shop_member_permissions')
    .upsert({
      shop_id: shopId,
      business_id: businessId,
      ...permissions
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// Update shop details
export const updateShopDetails = async (
  shopId: string,
  details: {
    name?: string;
    line1?: string;
    line2?: string;
    city?: string;
    postcode?: string;
    country?: string;
  }
) => {
  const { data, error } = await supabase
    .from('shops')
    .update(details as any)
    .eq('id', shopId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// Remove shop member
export const removeShopMember = async (shopId: string, businessId: string) => {
  const { error } = await supabase
    .from('shop_members')
    .delete()
    .eq('shop_id', shopId)
    .eq('business_id', businessId);
  
  if (error) throw error;
};