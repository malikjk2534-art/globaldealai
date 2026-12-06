import type { Category } from '@/types';

export const REGIONS = [
  { id: 'US', label: 'US', country: 'us', name: 'United States', currency: '$' },
  { id: 'UK', label: 'UK', country: 'uk', name: 'United Kingdom', currency: '£' },
  { id: 'CA', label: 'CA', country: 'ca', name: 'Canada', currency: 'CA$' },
  { id: 'DE', label: 'DE', country: 'de', name: 'Germany', currency: '€' },
  { id: 'AE', label: 'AE', country: 'ae', name: 'United Arab Emirates', currency: 'AED ' },
  { id: 'Global', label: 'Global', country: '', name: 'Worldwide', currency: '$' },
] as const;

export type RegionId = (typeof REGIONS)[number]['id'];

export function regionById(id: RegionId) {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}

/** RapidAPI country code. Global is an empty string so the search fans out. */
export function regionCountry(id: RegionId): string {
  return regionById(id).country;
}

export function regionCurrency(id: RegionId): string {
  return regionById(id).currency;
}

/** Queries that surface mixed merchants for each storefront category. */
export const CATEGORY_QUERIES: Record<Category, string> = {
  Tech: 'tech gadgets electronics',
  Fashion: 'fashion clothing shoes',
  Home: 'home kitchen appliances',
  Gaming: 'gaming headsets controllers',
};
