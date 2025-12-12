// Offline caching utility for portal pages

const CACHE_PREFIX = 'reservet_cache_';
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  businessId: string;
}

export function setCacheData<T>(key: string, data: T, businessId: string): void {
  try {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      businessId
    };
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch (error) {
    console.warn('Failed to cache data:', error);
  }
}

export function getCacheData<T>(key: string, businessId: string): T | null {
  try {
    const stored = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!stored) return null;
    
    const entry: CacheEntry<T> = JSON.parse(stored);
    
    // Check if cache is for same business
    if (entry.businessId !== businessId) return null;
    
    // Check if cache is expired
    if (Date.now() - entry.timestamp > CACHE_EXPIRY_MS) {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return null;
    }
    
    return entry.data;
  } catch (error) {
    console.warn('Failed to read cache:', error);
    return null;
  }
}

export function clearCache(key: string): void {
  try {
    localStorage.removeItem(`${CACHE_PREFIX}${key}`);
  } catch (error) {
    console.warn('Failed to clear cache:', error);
  }
}

// Cache keys
export const CACHE_KEYS = {
  CALENDAR_APPOINTMENTS: 'calendar_appointments',
  CALENDAR_TIME_OFFS: 'calendar_time_offs',
  CALENDAR_OPENING_HOURS: 'calendar_opening_hours',
  BOOKINGS: 'bookings',
  BOOKINGS_AWAITING: 'bookings_awaiting',
  PAYMENTS: 'payments',
  BUSINESS: 'business'
} as const;
