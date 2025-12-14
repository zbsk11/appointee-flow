import { supabase } from "@/integrations/supabase/client";
import { BusinessWithReviews, ShopWithLocations, SearchParams, ServiceCategory } from "@/types/reservet";

export const formatAddress = (address: {
  line1?: string | null;
  line2?: string | null;
  city?: string | null;
  postcode?: string | null;
  country?: string | null;
}) => {
  const parts = [address.line1, address.city, address.postcode].filter(Boolean);
  return parts.join(", ");
};

export const computeWeekdayAndTime = (selectedDateTime: Date) => {
  const weekday = selectedDateTime.getDay(); // 0=Sunday
  const hours = selectedDateTime.getHours();
  const minutes = selectedDateTime.getMinutes();
  const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  
  return { weekday, timeString };
};

export const getServiceCategories = async (): Promise<string[]> => {
  const { data, error } = await supabase
    .from('service_categories')
    .select('name')
    .not('name', 'is', null)
    .order('name');

  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }

  // Get unique category names
  const uniqueCategories = [...new Set(data.map(item => item.name))];
  return uniqueCategories;
};

export const searchBusinesses = async (
  params: SearchParams,
  limit: number = 12,
  offset: number = 0
): Promise<BusinessWithReviews[]> => {
  let query = supabase
    .from('businesses')
    .select(`
      id,
      name,
      slug,
      logo_url,
      cover_image_url,
      verified,
      subscription_plan,
      category,
      line1,
      line2,
      city,
      postcode,
      country,
      recommended_rank,
      created_at
    `);

  // Search by name, location, or address with improved fuzzy matching
  if (params.location || params.treatment) {
    const searchTerm = (params.location || params.treatment || '').toLowerCase().trim();
    
    // Split search term into words and create multiple search patterns
    const words = searchTerm.split(/\s+/).filter(word => word.length > 0);
    
    if (words.length > 0) {
      // Create search patterns for each word
      const searchPatterns = words.map(word => {
        // Remove common punctuation and normalize
        const cleanWord = word.replace(/[^\w]/g, '');
        return `%${cleanWord}%`;
      });
      
      // Build OR conditions for each field and each word
      const orConditions = [];
      
      // For each search pattern, check against all relevant fields
      searchPatterns.forEach(pattern => {
        orConditions.push(`name.ilike.${pattern}`);
        orConditions.push(`city.ilike.${pattern}`);
        orConditions.push(`postcode.ilike.${pattern}`);
        orConditions.push(`line1.ilike.${pattern}`);
        orConditions.push(`line2.ilike.${pattern}`);
      });
      
      // Also add the full search term for exact matches
      const fullPattern = `%${searchTerm}%`;
      orConditions.push(`name.ilike.${fullPattern}`);
      orConditions.push(`city.ilike.${fullPattern}`);
      orConditions.push(`postcode.ilike.${fullPattern}`);
      orConditions.push(`line1.ilike.${fullPattern}`);
      orConditions.push(`line2.ilike.${fullPattern}`);
      
      query = query.or(orConditions.join(','));
    }
  }

  const { data: businesses, error } = await query
    .order('recommended_rank', { ascending: true, nullsFirst: false })
    .order('verified', { ascending: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error('Error fetching businesses:', error);
    return [];
  }

  if (!businesses || businesses.length === 0) {
    return [];
  }

  // Get business IDs for additional queries
  const businessIds = businesses.map(b => b.id);

  // Check if businesses are part of shops and get their location
  const { data: shopMemberships } = await supabase
    .from('shop_members')
    .select('business_id, shop_location_id, shop_locations(line1, line2, city, postcode, country)')
    .in('business_id', businessIds)
    .eq('status', 'approved');

  // Create a map of business_id to shop location address
  const shopAddressMap = new Map();
  shopMemberships?.forEach((membership: any) => {
    if (membership.shop_locations) {
      shopAddressMap.set(membership.business_id, {
        line1: membership.shop_locations.line1,
        line2: membership.shop_locations.line2,
        city: membership.shop_locations.city,
        postcode: membership.shop_locations.postcode,
        country: membership.shop_locations.country
      });
    }
  });

  // Get reviews for rating calculation
  const { data: reviews } = await supabase
    .from('reviews')
    .select('business_id, rating')
    .in('business_id', businessIds);

  // Get business images and count per business
  const { data: businessImages } = await supabase
    .from('business_images')
    .select('business_id, path')
    .in('business_id', businessIds)
    .order('created_at', { ascending: true });

  // Count images per business
  const imageCountMap = new Map();
  businessImages?.forEach(img => {
    imageCountMap.set(img.business_id, (imageCountMap.get(img.business_id) || 0) + 1);
  });

  // Get services and categories for filtering and display
  const { data: services } = await supabase
    .from('services')
    .select(`
      business_id,
      name,
      service_categories!inner (
        name
      )
    `)
    .in('business_id', businessIds)
    .eq('active', true);

  // Process results - include all businesses for search
  const businessesWithReviews: BusinessWithReviews[] = businesses
    .map(business => {
    // Calculate average rating and count
    const businessReviews = reviews?.filter(r => r.business_id === business.id) || [];
    const avgRating = businessReviews.length > 0 
      ? businessReviews.reduce((sum, r) => sum + r.rating, 0) / businessReviews.length
      : 0;

    // Get categories for this business
    const businessServices = services?.filter(s => s.business_id === business.id) || [];
    const categories = [...new Set(
      businessServices
        .map(s => s.service_categories?.name)
        .filter(Boolean)
    )] as string[];

    // Get first image for this business
    const firstImage = businessImages?.find(img => img.business_id === business.id);
    const imageUrl = firstImage 
      ? supabase.storage.from('business-images').getPublicUrl(firstImage.path).data.publicUrl
      : null;

    // Use shop address if business is part of a shop, otherwise use business address
    const shopAddress = shopAddressMap.get(business.id);
    const finalAddress = shopAddress || {
      line1: business.line1,
      line2: business.line2,
      city: business.city,
      postcode: business.postcode,
      country: business.country
    };

    return {
      ...business,
      line1: finalAddress.line1,
      line2: finalAddress.line2,
      city: finalAddress.city,
      postcode: finalAddress.postcode,
      country: finalAddress.country,
      avg_rating: avgRating,
      reviews_count: businessReviews.length,
      categories,
      imageUrl,
    };
  });

  // Apply additional filters
  let filteredBusinesses = businessesWithReviews;

  // Category filter
  if (params.category) {
    filteredBusinesses = filteredBusinesses.filter(business =>
      business.categories.includes(params.category!)
    );
  }

  // Treatment name filter
  if (params.treatment) {
    const treatmentTerm = params.treatment.toLowerCase();
    const businessesWithMatchingServices = services?.filter(s =>
      s.name.toLowerCase().includes(treatmentTerm)
    ).map(s => s.business_id) || [];

    filteredBusinesses = filteredBusinesses.filter(business =>
      businessesWithMatchingServices.includes(business.id)
    );
  }

  // Date/time availability filter
  if (params.date && params.time && params.time !== "Any time") {
    const { weekday, timeString } = computeWeekdayAndTime(params.date);
    
    // Get opening hours for filtering
    const { data: openingHours } = await supabase
      .from('provider_opening_hours')
      .select('business_id, start_time, end_time')
      .in('business_id', filteredBusinesses.map(b => b.id))
      .eq('weekday', weekday);

    // Get time-off periods
    const { data: timeOff } = await supabase
      .from('provider_time_off')
      .select('business_id, starts_at, ends_at')
      .in('business_id', filteredBusinesses.map(b => b.id))
      .lte('starts_at', params.date.toISOString())
      .gte('ends_at', params.date.toISOString());

    filteredBusinesses = filteredBusinesses.filter(business => {
      // Check if business is open at the requested time
      const businessHours = openingHours?.filter(oh => oh.business_id === business.id) || [];
      const hasOpenHours = businessHours.some(oh => 
        timeString >= oh.start_time && timeString <= oh.end_time
      );

      // Check if business is not on time-off
      const businessTimeOff = timeOff?.filter(to => to.business_id === business.id) || [];
      const isNotOnTimeOff = businessTimeOff.length === 0;

      return hasOpenHours && isNotOnTimeOff;
    });
  }

  return filteredBusinesses;
};

export const getBusinessDetail = async (identifier: string): Promise<any> => {
  console.log('Searching for business with identifier:', identifier);
  
  // First try to get by slug
  let { data: businesses, error } = await supabase
    .from('businesses')
    .select(`
      id,
      name,
      slug,
      logo_url,
      cover_image_url,
      verified,
      subscription_plan,
      category,
      line1,
      line2,
      city,
      postcode,
      country,
      phone,
      website,
      description,
      payment_method,
      deposit_amount,
      booking_slot_min,
      booking_notice_min,
      booking_window_type,
      booking_window_days,
      slot_release_frequency,
      slot_release_day,
      slot_release_weeks,
      created_at
    `)
    .eq('slug', identifier);

  // If not found by slug, try by ID
  if (!businesses || businesses.length === 0) {
    const result = await supabase
      .from('businesses')
      .select(`
        id,
        name,
        slug,
        logo_url,
        cover_image_url,
        verified,
        subscription_plan,
        category,
        line1,
        line2,
        city,
        postcode,
        country,
        phone,
        website,
        description,
        payment_method,
        deposit_amount,
        booking_slot_min,
        booking_notice_min,
        booking_window_type,
        booking_window_days,
        slot_release_frequency,
        slot_release_day,
        slot_release_weeks,
        created_at
      `)
      .eq('id', identifier);
    
    businesses = result.data;
    error = result.error;
  }

  console.log('Business query result:', { businesses, error, identifier });

  if (error) {
    console.error('Database error:', error);
    throw new Error(`Database error: ${error.message}`);
  }

  if (!businesses || businesses.length === 0) {
    throw new Error('Business not found');
  }

  const business = businesses[0];

  // Get services
  const { data: services } = await supabase
    .from('services')
    .select(`
      id,
      name,
      description,
      price,
      duration_min,
      service_categories (
        name
      )
    `)
    .eq('business_id', business.id)
    .eq('active', true)
    .order('sort_order');

  // Get opening hours
  const { data: openingHours } = await supabase
    .from('provider_opening_hours')
    .select('weekday, start_time, end_time')
    .eq('business_id', business.id)
    .order('weekday');

  // Get reviews for display (approved only)
  const { data: reviews } = await supabase
    .from('reviews')
    .select('id, rating, review_text, full_name, created_at, approved')
    .eq('business_id', business.id)
    .eq('approved', true)
    .order('created_at', { ascending: false })
    .limit(10);

  // Get ALL reviews for calculating average rating (including unapproved)
  const { data: allReviews } = await supabase
    .from('reviews')
    .select('rating')
    .eq('business_id', business.id);

  // Get business images
  const { data: businessImages } = await supabase
    .from('business_images')
    .select('id, path, caption, created_at')
    .eq('business_id', business.id)
    .order('created_at', { ascending: true });

  // Calculate average rating from ALL reviews (approved and unapproved)
  const avgRating = allReviews && allReviews.length > 0 
    ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
    : 0;

  // Get categories
  const categories = [...new Set(
    services?.map(s => s.service_categories?.name).filter(Boolean) || []
  )] as string[];

  // Process images
  const images = businessImages?.map(img => ({
    id: img.id,
    url: supabase.storage.from('business-images').getPublicUrl(img.path).data.publicUrl,
    caption: img.caption
  })) || [];

  return {
    ...business,
    avg_rating: avgRating,
    reviews_count: allReviews?.length || 0,
    categories,
    services: services?.map(s => ({
      ...s,
      category_name: s.service_categories?.name
    })) || [],
    opening_hours: openingHours || [],
    reviews: reviews || [],
    images
  };
};

export const getShops = async (
  params: SearchParams,
  limit: number = 12,
  offset: number = 0
): Promise<ShopWithLocations[]> => {
  let query = supabase
    .from('shops')
    .select(`
      id,
      name,
      slug,
      owner_business_id,
      logo_path,
      cover_image_path,
      image_1_path,
      image_2_path,
      image_3_path,
      shop_locations (
        id,
        shop_id,
        label,
        line1,
        line2,
        city,
        postcode,
        country
      )
    `)
    .eq('approved_by_admin', true)
    // Only show shops with logo and cover image
    .not('logo_path', 'is', null)
    .not('cover_image_path', 'is', null);

  const { data: shops, error } = await query
    .order('name')
    .range(offset, offset + limit - 1);

  if (error) {
    console.error('Error fetching shops:', error);
    return [];
  }

  if (!shops || shops.length === 0) {
    return [];
  }

  // Get provider counts from shop_members table
  const shopIds = shops.map(shop => shop.id);

  const { data: rosterCounts, error: rosterError } = await supabase
    .from('shop_members')
    .select('shop_id')
    .in('shop_id', shopIds)
    .eq('status', 'approved');

  console.log('Shop provider count debug:', {
    shopIds,
    rosterCounts,
    rosterError
  });

  // Process results - filter out shops without at least one example image
  const shopsWithLocations: ShopWithLocations[] = shops
    .filter(shop => shop.image_1_path || shop.image_2_path || shop.image_3_path)
    .map(shop => {
    // Count approved providers from the roster once per shop
    const totalProvidersCount = rosterCounts?.filter(
      r => r.shop_id === shop.id
    ).length || 0;

    // Assign the total count to the first location and 0 to others
    const locations = (shop.shop_locations || []).map((location, index) => {
      return {
        ...location,
        providersCount: index === 0 ? totalProvidersCount : 0
      };
    });

    // Get public URLs for logo and cover
    const logo_url = shop.logo_path 
      ? supabase.storage.from('shop-images').getPublicUrl(shop.logo_path).data.publicUrl
      : null;
    const cover_image_url = shop.cover_image_path
      ? supabase.storage.from('shop-images').getPublicUrl(shop.cover_image_path).data.publicUrl
      : null;

    return {
      id: shop.id,
      name: shop.name,
      slug: shop.slug,
      approved_by_admin: true,
      owner_business_id: shop.owner_business_id,
      logo_url,
      cover_image_url,
      locations
    };
  });

  // Apply search filter for name or location with improved fuzzy matching
  if (params.location || params.treatment) {
    const searchTerm = (params.location || params.treatment || '').toLowerCase().trim();
    
    // Split search term into words for better matching
    const words = searchTerm.split(/\s+/).filter(word => word.length > 0);
    
    return shopsWithLocations.filter(shop => {
      // Check if any word matches shop name
      const nameMatches = words.some(word => {
        const cleanWord = word.replace(/[^\w]/g, '');
        return shop.name.toLowerCase().includes(cleanWord);
      });
      
      // Check if full search term matches shop name
      const fullNameMatch = shop.name.toLowerCase().includes(searchTerm);
      
      // Check if any word matches location data
      const locationMatches = words.some(word => {
        const cleanWord = word.replace(/[^\w]/g, '');
        return shop.locations.some(loc =>
          loc.city.toLowerCase().includes(cleanWord) ||
          loc.postcode.toLowerCase().includes(cleanWord) ||
          loc.line1.toLowerCase().includes(cleanWord) ||
          (loc.line2 && loc.line2.toLowerCase().includes(cleanWord))
        );
      });
      
      // Check if full search term matches location data
      const fullLocationMatch = shop.locations.some(loc =>
        loc.city.toLowerCase().includes(searchTerm) ||
        loc.postcode.toLowerCase().includes(searchTerm) ||
        loc.line1.toLowerCase().includes(searchTerm) ||
        (loc.line2 && loc.line2.toLowerCase().includes(searchTerm))
      );
      
      return nameMatches || fullNameMatch || locationMatches || fullLocationMatch;
    });
  }

  return shopsWithLocations;
};

export const getNewBusinesses = async (limit: number = 12): Promise<BusinessWithReviews[]> => {
  const { data: businesses, error } = await supabase
    .from('businesses')
    .select(`
      id,
      name,
      slug,
      logo_url,
      cover_image_url,
      verified,
      subscription_plan,
      category,
      line1,
      line2,
      city,
      postcode,
      country,
      recommended_rank,
      created_at
    `)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching new businesses:', error);
    return [];
  }

  if (!businesses || businesses.length === 0) {
    return [];
  }

  const businessIds = businesses.map(b => b.id);

  // Check if businesses are part of shops and get their location
  const { data: shopMemberships } = await supabase
    .from('shop_members')
    .select('business_id, shop_location_id, shop_locations(line1, line2, city, postcode, country)')
    .in('business_id', businessIds)
    .eq('status', 'approved');

  // Create a map of business_id to shop location address
  const shopAddressMap = new Map();
  shopMemberships?.forEach((membership: any) => {
    if (membership.shop_locations) {
      shopAddressMap.set(membership.business_id, {
        line1: membership.shop_locations.line1,
        line2: membership.shop_locations.line2,
        city: membership.shop_locations.city,
        postcode: membership.shop_locations.postcode,
        country: membership.shop_locations.country
      });
    }
  });

  // Get reviews
  const { data: reviews } = await supabase
    .from('reviews')
    .select('business_id, rating')
    .in('business_id', businessIds);

  // Get images
  const { data: businessImages } = await supabase
    .from('business_images')
    .select('business_id, path')
    .in('business_id', businessIds)
    .order('created_at', { ascending: true });

  return businesses.map(business => {
    const businessReviews = reviews?.filter(r => r.business_id === business.id) || [];
    const avgRating = businessReviews.length > 0
      ? businessReviews.reduce((sum, r) => sum + r.rating, 0) / businessReviews.length
      : 0;

    const firstImage = businessImages?.find(img => img.business_id === business.id);
    const imageUrl = firstImage
      ? supabase.storage.from('business-images').getPublicUrl(firstImage.path).data.publicUrl
      : null;

    // Use shop address if business is part of a shop
    const shopAddress = shopAddressMap.get(business.id);
    const finalAddress = shopAddress || {
      line1: business.line1,
      line2: business.line2,
      city: business.city,
      postcode: business.postcode,
      country: business.country
    };

    return {
      ...business,
      line1: finalAddress.line1,
      line2: finalAddress.line2,
      city: finalAddress.city,
      postcode: finalAddress.postcode,
      country: finalAddress.country,
      avg_rating: avgRating,
      reviews_count: businessReviews.length,
      categories: [],
      imageUrl,
    };
  });
};