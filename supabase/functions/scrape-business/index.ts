import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface BarbrApiResponse {
  id: number;
  display_name: string;
  about: string;
  image: string;
  portfolio: {
    id: number;
    username: string;
    cover_image: string;
    images: any[];
  };
  addresses: Array<{
    formatted_name: string;
    city: string;
    country: string;
    name: string;
  }>;
  services: Array<{
    id: number;
    name: string;
    description: string;
    price: number;
    duration: number;
  }>;
  schedules: Array<{
    day_of_week: string;
    from_time: string;
    to_time: string;
    schedule_type: string;
  }>;
  avg_rating: number;
  number_reviews: number;
  instagram_url: string;
  unique_link: string;
  currency_symbol: string;
}

interface BarbrData {
  businessName?: string;
  description?: string;
  profileImage?: string;
  coverImage?: string;
  address?: {
    line1: string;
    line2?: string;
    city: string;
    postcode: string;
    country: string;
  };
  openingHours?: Array<{
    day: number;
    isOpen: boolean;
    openTime: string;
    closeTime: string;
  }>;
  services?: Array<{
    name: string;
    description?: string;
    duration: number;
    price: number;
  }>;
  rating?: number;
  reviewsCount?: number;
  instagramUrl?: string;
}

function extractSlugFromUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    
    // Validate it's a barbr.me domain
    if (!hostname.endsWith('barbr.me') && hostname !== 'barbr.me') {
      return null;
    }
    
    // Extract the last part of the path as the slug
    const pathParts = urlObj.pathname.split('/').filter(p => p.length > 0);
    return pathParts.length > 0 ? pathParts[pathParts.length - 1] : null;
  } catch (error) {
    console.error("Error parsing URL:", error);
    return null;
  }
}

function dayNameToNumber(dayName: string): number {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days.indexOf(dayName.toLowerCase());
}

function formatTime24(time: string): string {
  // Convert HH:MM:SS to HH:MM
  return time.substring(0, 5);
}

async function scrapeBarbrMe(url: string): Promise<BarbrData> {
  try {
    // Extract slug from URL
    const slug = extractSlugFromUrl(url);
    if (!slug) {
      throw new Error("Invalid Barbr.me URL. Could not extract username.");
    }
    
    console.log('Extracted slug:', slug);
    
    // Get base API URL from environment variable
    const apiBase = Deno.env.get('BARBR_PROFILE_API_BASE') || 'https://api.barbr.me/v1/profiles';
    const apiUrl = `${apiBase}/${slug}`;
    
    console.log('Calling Barbr API:', apiUrl);
    
    // Call the Barbr API
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`Barbr API returned ${response.status}: ${response.statusText}`);
    }
    
    const barbrData: BarbrApiResponse = await response.json();
    console.log('Received Barbr API data:', JSON.stringify(barbrData, null, 2));
    
    // Normalize the data
    const data: BarbrData = {
      businessName: barbrData.display_name,
      description: barbrData.about,
      profileImage: barbrData.image || null,
      coverImage: barbrData.portfolio?.cover_image || null,
      rating: barbrData.avg_rating || null,
      reviewsCount: barbrData.number_reviews || 0,
      instagramUrl: barbrData.instagram_url || null,
    };
    
    // Parse address
    if (barbrData.addresses && barbrData.addresses.length > 0) {
      const addr = barbrData.addresses[0];
      // Parse formatted_name: "1 Fordham Street, London E1 1HS, GB"
      const parts = addr.formatted_name.split(',').map(p => p.trim());
      
      if (parts.length >= 2) {
        data.address = {
          line1: parts[0], // "1 Fordham Street"
          city: addr.city || parts[1]?.replace(/\s+[A-Z]{1,2}\d{1,2}\s*\d[A-Z]{2}.*$/i, '').trim() || '',
          postcode: parts[1]?.match(/[A-Z]{1,2}\d{1,2}\s*\d[A-Z]{2}/i)?.[0] || '',
          country: addr.country || 'GB',
          line2: addr.name !== barbrData.display_name ? addr.name : undefined
        };
      }
    }
    
    // Parse opening hours
    if (barbrData.schedules && barbrData.schedules.length > 0) {
      data.openingHours = barbrData.schedules
        .filter(s => s.schedule_type === 'shop')
        .map(schedule => ({
          day: dayNameToNumber(schedule.day_of_week),
          isOpen: true,
          openTime: formatTime24(schedule.from_time),
          closeTime: formatTime24(schedule.to_time)
        }));
    }
    
    // Parse services
    if (barbrData.services && barbrData.services.length > 0) {
      data.services = barbrData.services.map(service => ({
        name: service.name,
        description: service.description || undefined,
        price: service.price,
        duration: service.duration
      }));
    }
    
    console.log('Normalized data:', JSON.stringify(data, null, 2));
    return data;
  } catch (error) {
    console.error("Error fetching from Barbr API:", error);
    throw new Error(`Failed to fetch business data: ${error.message}`);
  }
}


serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url, platform } = await req.json();

    if (!url || !platform) {
      throw new Error('URL and platform are required');
    }

    let data;
    switch (platform.toLowerCase()) {
      case 'barbr':
        data = await scrapeBarbrMe(url);
        break;
      // Add other platforms here
      default:
        throw new Error('Unsupported platform');
    }

    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in scrape-business:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
