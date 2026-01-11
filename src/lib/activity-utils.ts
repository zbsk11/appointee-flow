import { supabase } from "@/integrations/supabase/client";

export interface UnifiedActivity {
  id: string;
  type: 'booking' | 'review' | 'image' | 'enrollment' | 'onboarding' | 'shop' | 'service';
  action: string;
  description: string;
  businessName?: string;
  businessId?: string;
  shopName?: string;
  shopId?: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export async function getRecentActivities(limit: number = 5): Promise<UnifiedActivity[]> {
  const activities: UnifiedActivity[] = [];

  // Fetch recent bookings
  const { data: bookings } = await supabase
    .from('appointments')
    .select(`
      id,
      status,
      created_at,
      updated_at,
      businesses(id, name),
      customers(full_name, email),
      services(name)
    `)
    .order('created_at', { ascending: false })
    .limit(20);

  bookings?.forEach(booking => {
    activities.push({
      id: `booking-${booking.id}`,
      type: 'booking',
      action: booking.status === 'pending' ? 'created' : booking.status,
      description: `New booking from ${(booking.customers as any)?.full_name || 'Unknown'} for ${(booking.services as any)?.name || 'service'}`,
      businessName: (booking.businesses as any)?.name,
      businessId: (booking.businesses as any)?.id,
      timestamp: booking.created_at,
      metadata: { status: booking.status }
    });
  });

  // Fetch recent reviews
  const { data: reviews } = await supabase
    .from('reviews')
    .select(`
      id,
      rating,
      review_text,
      full_name,
      created_at,
      approved,
      businesses(id, name)
    `)
    .order('created_at', { ascending: false })
    .limit(20);

  reviews?.forEach(review => {
    activities.push({
      id: `review-${review.id}`,
      type: 'review',
      action: review.approved ? 'approved' : 'submitted',
      description: `${review.full_name || 'Someone'} left a ${review.rating}-star review`,
      businessName: (review.businesses as any)?.name,
      businessId: (review.businesses as any)?.id,
      timestamp: review.created_at,
      metadata: { rating: review.rating, approved: review.approved }
    });
  });

  // Fetch recent business images
  const { data: businessImages } = await supabase
    .from('business_images')
    .select(`
      id,
      caption,
      created_at,
      businesses(id, name)
    `)
    .order('created_at', { ascending: false })
    .limit(20);

  businessImages?.forEach(image => {
    activities.push({
      id: `biz-image-${image.id}`,
      type: 'image',
      action: 'uploaded',
      description: `${(image.businesses as any)?.name || 'Business'} added a new gallery image`,
      businessName: (image.businesses as any)?.name,
      businessId: (image.businesses as any)?.id,
      timestamp: image.created_at
    });
  });

  // Fetch recent shop images
  const { data: shopImages } = await supabase
    .from('shop_images')
    .select(`
      id,
      caption,
      created_at,
      shops(id, name)
    `)
    .order('created_at', { ascending: false })
    .limit(20);

  shopImages?.forEach(image => {
    activities.push({
      id: `shop-image-${image.id}`,
      type: 'image',
      action: 'uploaded',
      description: `${(image.shops as any)?.name || 'Shop'} added a new image`,
      shopName: (image.shops as any)?.name,
      shopId: (image.shops as any)?.id,
      timestamp: image.created_at
    });
  });

  // Fetch recent business enrollments
  const { data: businesses } = await supabase
    .from('businesses')
    .select('id, name, created_at, verified, category')
    .order('created_at', { ascending: false })
    .limit(20);

  businesses?.forEach(biz => {
    activities.push({
      id: `enrollment-${biz.id}`,
      type: 'enrollment',
      action: 'enrolled',
      description: `${biz.name} completed enrollment${biz.category ? ` in ${biz.category}` : ''}`,
      businessName: biz.name,
      businessId: biz.id,
      timestamp: biz.created_at,
      metadata: { verified: biz.verified, category: biz.category }
    });
  });

  // Fetch onboarding status updates
  const { data: onboarding } = await supabase
    .from('onboarding_status')
    .select(`
      business_id,
      onboarding_completed,
      booking_link_copied,
      opening_hours_confirmed,
      profile_images_confirmed,
      booking_settings_confirmed,
      updated_at,
      completed_at,
      businesses(id, name)
    `)
    .order('updated_at', { ascending: false })
    .limit(20);

  onboarding?.forEach(status => {
    if (status.onboarding_completed && status.completed_at) {
      activities.push({
        id: `onboarding-complete-${status.business_id}`,
        type: 'onboarding',
        action: 'completed',
        description: `${(status.businesses as any)?.name || 'Business'} completed onboarding`,
        businessName: (status.businesses as any)?.name,
        businessId: status.business_id,
        timestamp: status.completed_at
      });
    }
  });

  // Fetch recent services added
  const { data: services } = await supabase
    .from('services')
    .select(`
      id,
      name,
      price,
      created_at,
      businesses(id, name)
    `)
    .order('created_at', { ascending: false })
    .limit(20);

  services?.forEach(service => {
    activities.push({
      id: `service-${service.id}`,
      type: 'service',
      action: 'created',
      description: `${(service.businesses as any)?.name || 'Business'} added service "${service.name}"`,
      businessName: (service.businesses as any)?.name,
      businessId: (service.businesses as any)?.id,
      timestamp: service.created_at,
      metadata: { serviceName: service.name, price: service.price }
    });
  });

  // Fetch recent shops created
  const { data: shops } = await supabase
    .from('shops')
    .select('id, name, created_at, approved_by_admin')
    .order('created_at', { ascending: false })
    .limit(20);

  shops?.forEach(shop => {
    activities.push({
      id: `shop-${shop.id}`,
      type: 'shop',
      action: shop.approved_by_admin ? 'approved' : 'created',
      description: `Shop "${shop.name}" was ${shop.approved_by_admin ? 'approved' : 'created'}`,
      shopName: shop.name,
      shopId: shop.id,
      timestamp: shop.created_at,
      metadata: { approved: shop.approved_by_admin }
    });
  });

  // Sort all activities by timestamp
  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return activities.slice(0, limit);
}
