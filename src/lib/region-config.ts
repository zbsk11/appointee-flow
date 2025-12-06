// Region configuration for UK and UAE support

export const SUPPORTED_COUNTRIES = [
  { code: "GB", name: "United Kingdom", phoneCode: "+44", postalLabel: "Postcode", postalPlaceholder: "SW1A 1AA" },
  { code: "AE", name: "United Arab Emirates", phoneCode: "+971", postalLabel: "P.O. Box", postalPlaceholder: "12345" },
] as const;

export const SUPPORTED_CURRENCIES = [
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
] as const;

export const SUPPORTED_TIMEZONES = [
  { value: "Europe/London", label: "London (GMT/BST)", country: "GB" },
  { value: "Asia/Dubai", label: "Dubai (GST)", country: "AE" },
] as const;

export const PHONE_CODES = [
  { code: "+44", country: "GB", label: "🇬🇧 +44" },
  { code: "+971", country: "AE", label: "🇦🇪 +971" },
] as const;

// Helper functions
export function getCountryByCode(code: string) {
  return SUPPORTED_COUNTRIES.find(c => c.code === code) || SUPPORTED_COUNTRIES[0];
}

export function getCurrencyByCode(code: string) {
  return SUPPORTED_CURRENCIES.find(c => c.code === code) || SUPPORTED_CURRENCIES[0];
}

export function getTimezonesByCountry(countryCode: string) {
  return SUPPORTED_TIMEZONES.filter(tz => tz.country === countryCode);
}

export function getDefaultsForCountry(countryCode: string) {
  const country = getCountryByCode(countryCode);
  const currency = countryCode === "AE" ? "AED" : "GBP";
  const timezone = countryCode === "AE" ? "Asia/Dubai" : "Europe/London";
  const phoneCode = countryCode === "AE" ? "+971" : "+44";
  
  return { country, currency, timezone, phoneCode };
}

export function formatCurrency(amount: number, currencyCode: string): string {
  const currency = getCurrencyByCode(currencyCode);
  return `${currency.symbol}${amount.toFixed(2)}`;
}

export function getDefaultCoordinates(countryCode: string): { lat: number; lng: number } {
  if (countryCode === "AE") {
    return { lat: 25.2048, lng: 55.2708 }; // Dubai
  }
  return { lat: 51.5074, lng: -0.1278 }; // London
}
