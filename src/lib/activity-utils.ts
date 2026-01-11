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

  try {
    // Fetch recent bookings with related data
    const { data: bookings, error: bookingsError } = await supabase
      .from('appointments')
      .select(`
        id,
        status,
        created_at,
        updated_at,
        business_id,
        businesses(id, name),
        customers(full_name, email),
        services(name)
      `)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!bookingsError && bookings) {
      bookings.forEach(booking => {
        const customerName = (booking.customers as any)?.full_name || 'Unknown customer';
        const serviceName = (booking.services as any)?.name || 'service';
        const businessName = (booking.businesses as any)?.name;
        
        activities.push({
          id: `booking-${booking.id}`,
          type: 'booking',
          action: booking.status === 'pending' ? 'created' : booking.status,
          description: `${customerName} booked ${serviceName}`,
          businessName: businessName,
          businessId: booking.business_id,
          timestamp: booking.created_at,
          metadata: { status: booking.status }
        });
      });
    }

    // Fetch recent reviews
    const { data: reviews, error: reviewsError } = await supabase
      .from('reviews')
      .select(`
        id,
        rating,
        review_text,
        full_name,
        created_at,
        approved,
        business_id,
        businesses(id, name)
      `)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!reviewsError && reviews) {
      reviews.forEach(review => {
        activities.push({
          id: `review-${review.id}`,
          type: 'review',
          action: review.approved ? 'approved' : 'submitted',
          description: `${review.full_name || 'Customer'} left a ${review.rating}-star review`,
          businessName: (review.businesses as any)?.name,
          businessId: review.business_id,
          timestamp: review.created_at,
          metadata: { rating: review.rating, approved: review.approved }
        });
      });
    }

    // Fetch recent business images
    const { data: businessImages, error: bizImagesError } = await supabase
      .from('business_images')
      .select(`
        id,
        caption,
        created_at,
        business_id,
        businesses(id, name)
      `)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!bizImagesError && businessImages) {
      businessImages.forEach(image => {
        const businessName = (image.businesses as any)?.name || 'Business';
        activities.push({
          id: `biz-image-${image.id}`,
          type: 'image',
          action: 'uploaded',
          description: `${businessName} added a gallery image`,
          businessName: businessName,
          businessId: image.business_id,
          timestamp: image.created_at
        });
      });
    }

    // Fetch recent shop images
    const { data: shopImages, error: shopImagesError } = await supabase
      .from('shop_images')
      .select(`
        id,
        caption,
        created_at,
        shop_id,
        shops(id, name)
      `)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!shopImagesError && shopImages) {
      shopImages.forEach(image => {
        const shopName = (image.shops as any)?.name || 'Shop';
        activities.push({
          id: `shop-image-${image.id}`,
          type: 'image',
          action: 'uploaded',
          description: `${shopName} added a new image`,
          shopName: shopName,
          shopId: image.shop_id,
          timestamp: image.created_at
        });
      });
    }

    // Fetch recent business enrollments
    const { data: businesses, error: bizError } = await supabase
      .from('businesses')
      .select('id, name, created_at, verified, category')
      .order('created_at', { ascending: false })
      .limit(20);

    if (!bizError && businesses) {
      businesses.forEach(biz => {
        activities.push({
          id: `enrollment-${biz.id}`,
          type: 'enrollment',
          action: 'enrolled',
          description: `${biz.name} completed enrollment${biz.category ? ` (${biz.category})` : ''}`,
          businessName: biz.name,
          businessId: biz.id,
          timestamp: biz.created_at,
          metadata: { verified: biz.verified, category: biz.category }
        });
      });
    }

    // Fetch onboarding status updates
    const { data: onboarding, error: onboardingError } = await supabase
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
      .eq('onboarding_completed', true)
      .order('completed_at', { ascending: false })
      .limit(20);

    if (!onboardingError && onboarding) {
      onboarding.forEach(status => {
        if (status.completed_at) {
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
    }

    // Fetch recent services added
    const { data: services, error: servicesError } = await supabase
      .from('services')
      .select(`
        id,
        name,
        price,
        created_at,
        business_id,
        businesses(id, name)
      `)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!servicesError && services) {
      services.forEach(service => {
        const businessName = (service.businesses as any)?.name || 'Business';
        activities.push({
          id: `service-${service.id}`,
          type: 'service',
          action: 'created',
          description: `${businessName} added "${service.name}"`,
          businessName: businessName,
          businessId: service.business_id,
          timestamp: service.created_at,
          metadata: { serviceName: service.name, price: service.price }
        });
      });
    }

    // Fetch recent shops created
    const { data: shops, error: shopsError } = await supabase
      .from('shops')
      .select('id, name, created_at, approved_by_admin')
      .order('created_at', { ascending: false })
      .limit(20);

    if (!shopsError && shops) {
      shops.forEach(shop => {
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
    }
  } catch (error) {
    console.error('Error fetching activities:', error);
  }

  // Sort all activities by timestamp (most recent first)
  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return activities.slice(0, limit);
}
