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

    // Extract business name - look for the profile name
    const businessNameEl = doc.querySelector(".name.semi-bold, .text-2xl.name, h1");
    if (businessNameEl) {
      data.businessName = businessNameEl.textContent?.trim();
    }

    // Extract description from meta or about section
    const metaDesc = doc.querySelector("meta[name='description']")?.getAttribute("content");
    if (metaDesc) data.description = metaDesc;

    // Extract address from Location section
    const locationTextElements = doc.querySelectorAll(".location-section p, .address-text, [class*='address']");
    locationTextElements.forEach(el => {
      const text = el.textContent?.trim();
      // Look for address pattern: "1 Fordham Street, London E1 1HS, GB"
      if (text && /\d+\s+[A-Za-z\s]+,.*[A-Z]{1,2}\d{1,2}\s*\d[A-Z]{2}/i.test(text)) {
        const parts = text.split(',').map(p => p.trim());
        if (parts.length >= 3) {
          data.address = {
            line1: parts[0],
            city: parts[1].replace(/\s+[A-Z]{1,2}\d{1,2}\s*\d[A-Z]{2}.*$/i, '').trim(),
            postcode: parts[1].match(/[A-Z]{1,2}\d{1,2}\s*\d[A-Z]{2}/i)?.[0] || '',
            country: parts[2] || 'GB'
          };
        }
      }
    });

    // Also try to find address in any text content
    if (!data.address) {
      const allText = doc.body.textContent || '';
      const addressMatch = allText.match(/(\d+\s+[A-Za-z\s]+),\s*([A-Za-z\s]+)\s+([A-Z]{1,2}\d{1,2}\s*\d[A-Z]{2}),\s*([A-Z]{2})/i);
      if (addressMatch) {
        data.address = {
          line1: addressMatch[1].trim(),
          city: addressMatch[2].trim(),
          postcode: addressMatch[3].trim(),
          country: addressMatch[4] || 'GB'
        };
      }
    }

    // Extract opening hours - look for day names and time patterns
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    data.openingHours = [];
    
    // Find opening hours section
    const hoursSection = Array.from(doc.querySelectorAll('h2, h3, .heading, .section-title'))
      .find(el => el.textContent?.toLowerCase().includes('opening hours'));
    
    if (hoursSection) {
      const hoursContainer = hoursSection.parentElement;
      const hourRows = hoursContainer?.querySelectorAll('.hour-row, .day-row, [class*="opening"], div');
      
      if (hourRows) {
        hourRows.forEach(row => {
          const text = row.textContent?.toLowerCase() || '';
          dayNames.forEach((dayName, index) => {
            if (text.includes(dayName)) {
              // Look for time pattern like "11:00 AM - 8:00 PM" or "Closed"
              const timeMatch = text.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
              const isClosed = text.includes('closed');
              
              if (timeMatch) {
                const openTime = formatTime12to24(timeMatch[1], timeMatch[2], timeMatch[3]);
                const closeTime = formatTime12to24(timeMatch[4], timeMatch[5], timeMatch[6]);
                data.openingHours.push({
                  day: index,
                  isOpen: true,
                  openTime,
                  closeTime
                });
              } else if (isClosed) {
                data.openingHours.push({
                  day: index,
                  isOpen: false,
                  openTime: "09:00",
                  closeTime: "17:00"
                });
              }
            }
          });
        });
      }
    }

    // If no opening hours found, scan entire body text
    if (data.openingHours.length === 0) {
      const bodyText = doc.body.textContent || '';
      dayNames.forEach((dayName, index) => {
        const dayRegex = new RegExp(dayName + '\\s*[:\\s]*(\\d{1,2}:\\d{2}\\s*(?:AM|PM)?\\s*-\\s*\\d{1,2}:\\d{2}\\s*(?:AM|PM)?|closed)', 'gi');
        const match = bodyText.match(dayRegex);
        if (match) {
          const timeMatch = match[0].match(/(\d{1,2}):(\d{2})\s*(AM|PM)?\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
          const isClosed = match[0].toLowerCase().includes('closed');
          
          if (timeMatch) {
            data.openingHours.push({
              day: index,
              isOpen: true,
              openTime: formatTime12to24(timeMatch[1], timeMatch[2], timeMatch[3]),
              closeTime: formatTime12to24(timeMatch[4], timeMatch[5], timeMatch[6])
            });
          } else if (isClosed) {
            data.openingHours.push({
              day: index,
              isOpen: false,
              openTime: "09:00",
              closeTime: "17:00"
            });
          }
        }
      });
    }

    // Extract services - look for service cards or listings
    data.services = [];
    const serviceElements = doc.querySelectorAll('.service-card, .service-item, [class*="service"]');
    
    serviceElements.forEach((el) => {
      const nameEl = el.querySelector('.service-name, .service-title, h3, h4, strong');
      const descEl = el.querySelector('.service-description, .description, p');
      const priceEl = el.querySelector('.price, [class*="price"], .cost');
      const durationEl = el.querySelector('.duration, [class*="duration"], .time');
      
      const text = el.textContent || '';
      const name = nameEl?.textContent?.trim() || '';
      const description = descEl?.textContent?.trim();
      
      // Look for price pattern: £30 or £35
      const priceMatch = text.match(/£(\d+(?:\.\d{2})?)/);
      const price = priceMatch ? parseFloat(priceMatch[1]) : 0;
      
      // Look for duration: 45m, 60min, 1h, etc
      const durationMatch = text.match(/(\d+)\s*(?:m|min|minutes?|h|hour?s?)/i);
      let duration = 60;
      if (durationMatch) {
        const value = parseInt(durationMatch[1]);
        const unit = text.match(/h|hour/i) ? 'h' : 'm';
        duration = unit === 'h' ? value * 60 : value;
      }
      
      if (name && price > 0) {
        data.services.push({
          name,
          description,
          price,
          duration
        });
      }
    });

    // If no services found with structured selectors, try text scanning
    if (data.services.length === 0) {
      const servicesHeading = Array.from(doc.querySelectorAll('h2, h3, .heading'))
        .find(el => el.textContent?.toLowerCase().includes('service'));
      
      if (servicesHeading) {
        const serviceSection = servicesHeading.parentElement;
        const cards = serviceSection?.querySelectorAll('.card, .item, div[class*="service"]');
        
        cards?.forEach(card => {
          const text = card.textContent || '';
          const lines = text.split('\n').map(l => l.trim()).filter(l => l);
          
          if (lines.length >= 2) {
            const name = lines[0];
            const description = lines[1];
            const priceMatch = text.match(/£(\d+)/);
            const durationMatch = text.match(/(\d+)\s*(?:m|min)/i);
            
            if (priceMatch) {
              data.services.push({
                name,
                description: description !== name ? description : undefined,
                price: parseFloat(priceMatch[1]),
                duration: durationMatch ? parseInt(durationMatch[1]) : 60
              });
            }
          }
        });
      }
    }

    console.log('Scraped data:', JSON.stringify(data, null, 2));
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

function formatTime12to24(hours: string, minutes: string, period?: string): string {
  let hour = parseInt(hours);
  const min = minutes || '00';
  
  if (period) {
    const isPM = period.toUpperCase() === 'PM';
    if (isPM && hour !== 12) hour += 12;
    if (!isPM && hour === 12) hour = 0;
  }
  
  return `${hour.toString().padStart(2, '0')}:${min}`;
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
