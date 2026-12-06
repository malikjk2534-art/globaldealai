import type { Category, Product, Settings } from '@/types';
import { categoryDefaults, fallbackSpecs } from '@/data/deals';
import { DEFAULT_AMAZON_TAG, isAmazonUrl, withAmazonTag } from '@/lib/amazon';
import { parseMoney } from '@/lib/money';

const RAPIDAPI_HOST = 'real-time-product-search.p.rapidapi.com';
const LS_SETTINGS = 'gd_api_settings';
const LS_CACHE = 'gd_search_cache_v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

const COUNTRY_CURRENCY: Record<string, string> = {
  us: '$',
  uk: '£',
  ca: 'CA$',
  de: '€',
  ae: 'AED ',
};

interface CacheEntry {
  products: Product[];
  cachedAt: number;
}

type CacheMap = Record<string, CacheEntry>;

function normalizeKey(key: string): string {
  return key.trim().toLowerCase();
}

function readCache(): CacheMap {
  try {
    const raw = localStorage.getItem(LS_CACHE);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CacheMap;
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeCache(cache: CacheMap): void {
  try {
    const now = Date.now();
    const fresh = Object.entries(cache)
      .filter(([, e]) => now - e.cachedAt < CACHE_TTL_MS)
      .slice(-60);
    localStorage.setItem(LS_CACHE, JSON.stringify(Object.fromEntries(fresh)));
  } catch {
    // storage full or unavailable — caching is best-effort
  }
}

export function cacheGet(key: string): Product[] | null {
  const entry = readCache()[normalizeKey(key)];
  if (!entry) return null;
  if (Date.now() - entry.cachedAt >= CACHE_TTL_MS) return null;
  return entry.products;
}

export function cacheSet(key: string, products: Product[]): void {
  const cache = readCache();
  cache[normalizeKey(key)] = { products, cachedAt: Date.now() };
  writeCache(cache);
}

export function loadApiSettings(): Settings {
  try {
    const raw = localStorage.getItem(LS_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Settings>;
      return {
        rapidapi_key: parsed.rapidapi_key ?? '',
        rapidapi_host: RAPIDAPI_HOST,
        amazon_tag: parsed.amazon_tag ?? '',
        ebay_camp_id: parsed.ebay_camp_id ?? '',
        aliexpress_tag: parsed.aliexpress_tag ?? '',
        walmart_tag: parsed.walmart_tag ?? '',
        temu_tag: parsed.temu_tag ?? '',
      };
    }
  } catch {
    // corrupted storage — treat as empty
  }
  return {
    rapidapi_key: '',
    rapidapi_host: RAPIDAPI_HOST,
    amazon_tag: '',
    ebay_camp_id: '',
    aliexpress_tag: '',
    walmart_tag: '',
    temu_tag: '',
  };
}

export function saveApiSettings(s: Settings): void {
  localStorage.setItem(LS_SETTINGS, JSON.stringify(s));
}

function categorize(title: string): Category {
  const t = title.toLowerCase();
  if (/(shirt|shoe|sneaker|boot|bag|dress|sunglass|apparel|hoodie|jean|watch band)/.test(t))
    return 'Fashion';
  if (/(blender|lamp|pillow|blanket|cookware|vacuum|kettle|chair|table|fryer|mug|dumbbell)/.test(t))
    return 'Home';
  if (/(gaming|gamepad|controller|keyboard|mouse|wheel|xbox|playstation|nintendo)/.test(t))
    return 'Gaming';
  return 'Tech';
}

function toNum(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = parseFloat(v.replace(/[^0-9.]/g, ''));
    if (Number.isFinite(n)) return n;
  }
  return 0;
}

function friendlyStore(name: string, url: string): string {
  const blob = `${name} ${url}`.toLowerCase();
  if (blob.includes('amazon') || blob.includes('amzn.to')) return 'Amazon';
  if (blob.includes('aliexpress')) return 'AliExpress';
  if (blob.includes('ebay')) return 'eBay';
  if (blob.includes('walmart')) return 'Walmart';
  if (blob.includes('temu')) return 'Temu';
  if (blob.includes('best buy') || blob.includes('bestbuy')) return 'Best Buy';
  if (/\btarget\b/.test(blob)) return 'Target';
  const cleaned = name.replace(/\.(com|co\.uk|ca|de|ae)$/i, '').trim();
  return cleaned || 'Global Store';
}

function attachTags(url: string, store: string, s: Settings): string {
  if (!url) return url;
  if (isAmazonUrl(url)) return withAmazonTag(url, s.amazon_tag.trim() || DEFAULT_AMAZON_TAG);
  try {
    const u = new URL(url);
    const key = store.toLowerCase();
    if (key.includes('ebay') && s.ebay_camp_id) u.searchParams.set('campid', s.ebay_camp_id);
    else if (key.includes('aliexpress') && s.aliexpress_tag) u.searchParams.set('aff_pid', s.aliexpress_tag);
    else if (key.includes('walmart') && s.walmart_tag) u.searchParams.set('aff', s.walmart_tag);
    else if (key.includes('temu') && s.temu_tag) u.searchParams.set('aff_id', s.temu_tag);
    return u.toString();
  } catch {
    return url;
  }
}

interface RawItem {
  product_id?: string;
  asin?: string;
  product_title?: string;
  title?: string;
  product_photos?: unknown[];
  product_photo?: unknown;
  thumbnail?: unknown;
  product_rating?: number;
  product_num_reviews?: number;
  product_page_url?: string;
  price?: unknown;
  typical_price_range?: unknown[];
  source?: unknown;
  offer?: Record<string, unknown>;
  offers?: Record<string, unknown>[];
  original_price?: unknown;
  page_price?: unknown;
}

function pickPhoto(item: RawItem): string {
  const first = item.product_photos?.[0];
  if (typeof first === 'string' && first) return first;
  if (first && typeof first === 'object') {
    const o = first as { url?: string; highResUrl?: string };
    return o.highResUrl ?? o.url ?? '';
  }
  if (typeof item.product_photo === 'string' && item.product_photo) return item.product_photo;
  if (typeof item.thumbnail === 'string' && item.thumbnail) return item.thumbnail;
  return '';
}

function googleShoppingUrl(title: string): string {
  return `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(title || 'deal')}`;
}

function pickOffer(item: RawItem): Record<string, unknown> {
  return item.offer ?? item.offers?.[0] ?? {};
}

function mapItem(item: RawItem, s: Settings, country: string): Product {
  const title = item.product_title || item.title || 'Global Product';
  const offer = pickOffer(item);
  const fallbackCurrency = COUNTRY_CURRENCY[country] ?? '$';
  const priceInfo = parseMoney(offer.price ?? item.typical_price_range?.[0] ?? item.price, fallbackCurrency);
  const compare = parseMoney(offer.original_price ?? offer.page_price ?? item.typical_price_range?.[1], priceInfo.currency);
  const price = priceInfo.amount || toNum(offer.price ?? item.typical_price_range?.[0] ?? item.price);
  const store = friendlyStore(String(offer.store_name ?? item.source ?? ''), String(offer.offer_page_url ?? item.product_page_url ?? ''));
  const category = categorize(title);
  const pagePrice = compare.amount || toNum(offer.page_price);
  const buyUrl =
    String(offer.offer_page_url ?? '') ||
    item.product_page_url ||
    googleShoppingUrl(title);
  return {
    id: String(item.product_id ?? item.asin ?? crypto.randomUUID()),
    title,
    image: pickPhoto(item),
    icon: categoryDefaults[category].icon,
    gradient: categoryDefaults[category].gradient,
    price,
    originalPrice: pagePrice > price ? pagePrice : price,
    currency: priceInfo.currency,
    store,
    category,
    rating: item.product_rating ?? 0,
    reviews: item.product_num_reviews ?? 0,
    specs: fallbackSpecs[category],
    description: '',
    url: attachTags(buyUrl, store, s),
    trendingScore: 50 + Math.round((item.product_rating ?? 4) * 10),
    addedAt: new Date().toISOString().slice(0, 10),
  };
}

async function errorMessage(res: Response): Promise<string> {
  let body = '';
  try {
    const json = await res.json();
    body = String(json.message ?? json.error ?? '');
  } catch {
    body = '';
  }
  if (res.status === 401 || res.status === 403) {
    return body || 'Invalid API Key — check the key saved in the CEO dashboard.';
  }
  if (res.status === 429) {
    return body || 'Quota Exceeded — your RapidAPI plan limit has been reached.';
  }
  return body || `Product search API error (HTTP ${res.status}).`;
}

async function trySearch(path: string, query: string, country: string, s: Settings): Promise<Response> {
  const params = new URLSearchParams({
    q: query,
    language: 'en',
    limit: '24',
    sort_by: 'BEST_MATCH',
    product_condition: 'ANY',
  });
  if (country) params.set('country', country);
  return fetch(`https://${RAPIDAPI_HOST}${path}?${params}`, {
    headers: { 'x-rapidapi-key': s.rapidapi_key, 'x-rapidapi-host': RAPIDAPI_HOST },
  });
}

async function fetchFromRapidApi(query: string, s: Settings, country: string): Promise<Product[]> {
  const countries = country ? [country] : ['us', 'uk', 'ca', 'de', 'ae'];
  const groups: RawItem[][] = [];
  let lastError = '';
  for (const code of countries) {
    let res = await trySearch('/search', query, code, s);
    if (res.status === 404) res = await trySearch('/search-v2', query, code, s);
    if (!res.ok) {
      lastError = await errorMessage(res);
      continue;
    }
    const json = (await res.json()) as
      | { data?: { products?: RawItem[] } | RawItem[]; products?: RawItem[] }
      | RawItem[];
    groups.push(readList(json).map((item) => ({ ...item, __country: code }) as RawItem));
    if (country) break;
  }
  if (groups.every((g) => g.length === 0)) {
    if (lastError) throw new Error(lastError);
    return [];
  }
  const list = country ? groups[0] : interleave(groups, 24);
  return list.map((item) => mapItem(item, s, (item as RawItem & { __country?: string }).__country || country || 'us'));
}

function readList(json: { data?: { products?: RawItem[] } | RawItem[]; products?: RawItem[] } | RawItem[]): RawItem[] {

  if (Array.isArray(json)) return json;
  if (Array.isArray(json.data)) return json.data;
  if (Array.isArray(json.data?.products)) return json.data.products;
  if (Array.isArray(json.products)) return json.products;
  return [];
}

function interleave(groups: RawItem[][], cap: number): RawItem[] {
  const out: RawItem[] = [];
  const seen = new Set<string>();
  const max = Math.max(0, ...groups.map((g) => g.length));
  for (let i = 0; i < max && out.length < cap; i++) {
    for (const group of groups) {
      const item = group[i];
      if (!item) continue;
      const key = String(item.product_id ?? item.product_title ?? item.title ?? '').toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(item);
      if (out.length >= cap) break;
    }
  }
  return out;
}

/**
 * Search with a 24-hour localStorage cache.
 * Returns { cached: true } instantly when the query was fetched before.
 */
export async function searchWithCache(
  query: string,
  s: Settings,
  country = 'us',
): Promise<{ products: Product[]; cached: boolean }> {
  const cacheKey = `${country || 'global'}|${query}`;
  const cached = cacheGet(cacheKey);
  if (cached && cached.length > 0) {
    return { products: cached, cached: true };
  }
  if (!s.rapidapi_key) {
    throw new Error('No RapidAPI key saved. Add one in the CEO dashboard to enable live search.');
  }
  const products = await fetchFromRapidApi(query, s, country);
  if (products.length > 0) {
    cacheSet(cacheKey, products);
  }
  return { products, cached: false };
}

export { CACHE_TTL_MS };
