import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { DOMParser } from "https://deno.land/x/deno_dom/deno-dom-wasm.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface BarbrData {
  businessName?: string;
  description?: string;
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
}

async function scrapeBarbrMe(url: string): Promise<BarbrData> {
  try {
    const response = await fetch(url);
    const html = await response.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    if (!doc) throw new Error("Failed to parse HTML");

    const data: BarbrData = {};

    // Extract business name
    const businessName = doc.querySelector("h1")?.textContent;
    if (businessName) data.businessName = businessName.trim();

    // Extract description
    const description = doc.querySelector("meta[name='description']")?.getAttribute("content");
    if (description) data.description = description;

    // Extract address
    const addressElement = doc.querySelector("[itemtype='http://schema.org/PostalAddress']");
    if (addressElement) {
      const line1 = addressElement.querySelector("[itemprop='streetAddress']")?.textContent;
      const city = addressElement.querySelector("[itemprop='addressLocality']")?.textContent;
      const postcode = addressElement.querySelector("[itemprop='postalCode']")?.textContent;

      if (line1 && city && postcode) {
        data.address = {
          line1: line1.trim(),
          city: city.trim(),
          postcode: postcode.trim(),
          country: "GB" // Default to UK for barbr.me
        };
      }
    }

    // Extract opening hours
    const hoursElements = doc.querySelectorAll("[itemtype='http://schema.org/OpeningHoursSpecification']");
    if (hoursElements.length > 0) {
      data.openingHours = Array.from({ length: 7 }, (_, i) => ({
        day: i,
        isOpen: false,
        openTime: "09:00",
        closeTime: "17:00"
      }));

      hoursElements.forEach((el) => {
        const dayName = el.querySelector("[itemprop='dayOfWeek']")?.textContent?.toLowerCase();
        const opens = el.querySelector("[itemprop='opens']")?.textContent;
        const closes = el.querySelector("[itemprop='closes']")?.textContent;

        if (dayName && opens && closes) {
          const dayIndex = getDayIndex(dayName);
          if (dayIndex !== -1 && data.openingHours) {
            data.openingHours[dayIndex] = {
              day: dayIndex,
              isOpen: true,
              openTime: formatTime(opens),
              closeTime: formatTime(closes)
            };
          }
        }
      });
    }

    // Extract services
    const serviceElements = doc.querySelectorAll("[itemtype='http://schema.org/Service']");
    if (serviceElements.length > 0) {
      data.services = [];
      serviceElements.forEach((el) => {
        const name = el.querySelector("[itemprop='name']")?.textContent;
        const description = el.querySelector("[itemprop='description']")?.textContent;
        const price = el.querySelector("[itemprop='price']")?.textContent;
        const duration = el.querySelector("[itemprop='timeRequired']")?.textContent;

        if (name && price && duration) {
          data.services?.push({
            name: name.trim(),
            description: description?.trim(),
            price: parseFloat(price.replace(/[^0-9.]/g, '')),
            duration: parseDuration(duration)
          });
        }
      });
    }

    return data;
  } catch (error) {
    console.error("Error scraping barbr.me:", error);
    throw new Error("Failed to scrape business data");
  }
}

function getDayIndex(dayName: string): number {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days.indexOf(dayName);
}

function formatTime(time: string): string {
  // Convert various time formats to HH:mm
  const [hours, minutes] = time.split(':');
  return `${hours.padStart(2, '0')}:${minutes || '00'}`;
}

function parseDuration(duration: string): number {
  // Convert duration string to minutes
  const match = duration.match(/(\d+)\s*(min|hour|hr)/i);
  if (!match) return 60; // Default to 60 minutes
  
  const value = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  
  return unit.startsWith('h') ? value * 60 : value;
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
