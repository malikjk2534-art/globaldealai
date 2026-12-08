import type {
  Category,
  CompareResponse,
  Product,
  SearchSource,
} from '@/types';
import { ensureAmazonTag } from '@/lib/amazon';
import { regionCountry, type RegionId } from '@/lib/regions';
import { categoryDefaults, fallbackSpecs } from '@/data/deals';

export { categoryDefaults, fallbackSpecs, demoCatalog, discountPercent } from '@/data/deals';

function categorize(title: string): Category {
  const t = title.toLowerCase();
  if (/(shirt|shoe|sneaker|boot|bag|dress|sunglass|apparel|hoodie|jean|watch band)/.test(t))
    return 'Fashion';
  if (/(blender|lamp|pillow|blanket|cookware|vacuum|kettle|chair|table|fryer|mug|dumbbell)/.test(t))
    return 'Home';
  if (/(gaming|gamepad|controller|keyboard|mouse for gaming|wheel|xbox|playstation|nintendo)/.test(t))
    return 'Gaming';
  return 'Tech';
}

interface ApiProductShape {
  id?: string;
  title?: string;
  image?: string;
  price?: number;
  originalPrice?: number;
  currency?: string;
  store?: string;
  rating?: number;
  reviews?: number;
  specs?: Record<string, string>;
  description?: string;
  url?: string;
}

function normalize(raw: ApiProductShape): Product {
  const store = raw.store?.trim() || 'Global Store';
  const category = categorize(raw.title ?? '');
  const price = raw.price ?? 0;
  const original =
    raw.originalPrice && raw.originalPrice > price ? raw.originalPrice : price;
  return {
    id: raw.id ?? crypto.randomUUID(),
    title: raw.title ?? 'Untitled product',
    image: raw.image ?? '',
    icon: categoryDefaults[category].icon,
    gradient: categoryDefaults[category].gradient,
    price,
    originalPrice: original,
    currency: raw.currency ?? '$',
    store,
    category,
    rating: raw.rating ?? 0,
    reviews: raw.reviews ?? 0,
    specs: Object.keys(raw.specs ?? {}).length ? raw.specs! : fallbackSpecs[category],
    description: raw.description ?? '',
    url: ensureAmazonTag(raw.url ?? ''),
    trendingScore: 50 + Math.round((raw.rating ?? 4) * 10),
    addedAt: new Date().toISOString().slice(0, 10),
  };
}

export function normalizeAll(raw: ApiProductShape[]): Product[] {
  return raw.filter((p) => p.title).map(normalize);
}

export interface LiveSearchResult {
  ok: boolean;
  source: SearchSource;
  products: Product[];
  error: string;
  configured: boolean;
}

function functionUrl(name: string, params = ''): string {
  const query = params ? (params.startsWith('?') ? params : `?${params}`) : '';
  return `https://ywpncfdqqqcakyovcxfz.supabase.co/functions/v1/${name}${query}`;
}

function authHeaders(): Record<string, string> {
  const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3cG5jZmRxcXFjYWt5b3ZjeGZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1Mjc4NjYsImV4cCI6MjExMjEwMzg2Nn0.2S6I_jCIo0lwig14VgKN6ZtSO3KeZKpns19yU8eHAXs';
  return {
    Authorization: `Bearer ${key}`,
    apikey: key,
    'Content-Type': 'application/json',
  };
}


export async function searchProducts(query: string, region: RegionId): Promise<LiveSearchResult> {
  const country = regionCountry(region);
  const params = new URLSearchParams({ q: query });
  if (country) params.set('country', country);
  let res: Response;
  try {
    res = await fetch(functionUrl('product-search', `?${params}`), { headers: authHeaders() });
  } catch {
    return {
      ok: false,
      source: 'demo',
      products: [],
      error: 'Could not reach product search.',
      configured: false,
    };
  }
  if (res.status === 404) {
    return {
      ok: false,
      source: 'demo',
      products: [],
      error: 'Product search is not available yet.',
      configured: false,
    };
  }
  let json: {
    source?: SearchSource;
    results?: ApiProductShape[];
    error?: string;
    configured?: boolean;
  };
  try {
    json = await res.json();
  } catch {
    return {
      ok: false,
      source: 'demo',
      products: [],
      error: `Product search failed (${res.status}).`,
      configured: false,
    };
  }
  const products = normalizeAll(Array.isArray(json.results) ? json.results : []);
  const configured = json.configured ?? json.source === 'rapidapi';
  if (!res.ok) {
    return {
      ok: true,
      source: 'demo',
      products: [],
      error: json.error || `Product search failed (${res.status}).`,
      configured,
    };
  }
  return {
    ok: true,
    source: json.source === 'rapidapi' ? 'rapidapi' : 'demo',
    products,
    error: json.error ?? '',
    configured,
  };
}

export async function compareProduct(p: Product): Promise<CompareResponse> {
  const res = await fetch(functionUrl('ai-compare'), {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      title: p.title,
      price: p.price,
      store: p.store,
      category: p.category,
    }),
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  const json = (await res.json()) as CompareResponse & { error?: string };
  if (json.error) throw new Error(json.error);
  if (!Array.isArray(json.offers) || !json.summary) throw new Error('Unexpected response shape');
  return { offers: json.offers, summary: json.summary };
}
