export interface Business {
  id: string;
  name: string;
  slug: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  verified: boolean;
  subscription_plan: string | null;
  category: string | null;
  line1: string | null;
  line2: string | null;
  city: string | null;
  postcode: string | null;
  country: string | null;
  recommended_rank: number | null;
  created_at: string;
}

export interface Service {
  id: string;
  business_id: string;
  name: string;
  category_id: string | null;
}

export interface ServiceCategory {
  id: string;
  business_id: string;
  name: string;
}

export interface Review {
  business_id: string;
  rating: number;
}

export interface ProviderOpeningHours {
  business_id: string;
  weekday: number; // 0=Sunday, 6=Saturday  
  start_time: string; // HH:MM format
  end_time: string; // HH:MM format
}

export interface ProviderTimeOff {
  business_id: string;
  starts_at: string; // ISO timestamp
  ends_at: string; // ISO timestamp
}

export interface Shop {
  id: string;
  name: string;
  slug: string | null;
  approved_by_admin: boolean;
  logo_url?: string | null;
  cover_image_url?: string | null;
  owner_business_id: string;
}

export interface ShopMemberPermissions {
  shop_id: string;
  business_id: string;
  can_edit_logo: boolean;
  can_edit_images: boolean;
  can_edit_details: boolean;
}

export interface ShopLocation {
  id: string;
  shop_id: string;
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  postcode: string;
  country: string;
}

export interface ShopMember {
  shop_id: string;
  shop_location_id: string | null;
  business_id: string;
  status: 'pending' | 'approved' | 'rejected';
}

// Enhanced types for UI components
export interface BusinessWithReviews extends Business {
  avg_rating: number;
  reviews_count: number;
  categories: string[];
  imageUrl?: string | null;
}

export interface ShopWithLocations extends Shop {
  locations: Array<ShopLocation & { providersCount: number }>;
}

// Search parameters
export interface SearchParams {
  treatment?: string;
  category?: string;
  location?: string;
  date?: Date;
  time?: string;
  weekday?: number;
  timeOfDay?: string;
}

// Booking related interfaces
export interface BookingService {
  id: string;
  name: string;
  price: number;
  duration_min: number;
}

export interface BookingCustomer {
  name: string;
  email: string;
  phone: string;
}

export interface Booking {
  id: string;
  business_id: string;
  customer_id: string;
  services: BookingService[];
  start_at: string;
  end_at: string;
  total_price: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  customer_details: BookingCustomer;
  created_at: string;
}