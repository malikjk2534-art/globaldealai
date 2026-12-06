import type {
  Category,
  CompareResponse,
  Product,
  SearchSource,
  Store,
} from '@/types';
import { supabase } from '@/lib/supabase';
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
  const store = (raw.store ?? 'Amazon') as Store;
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
    rating: raw.rating ?? 4.3,
    reviews: raw.reviews ?? 0,
    specs: Object.keys(raw.specs ?? {}).length ? raw.specs! : fallbackSpecs[category],
    description: raw.description ?? '',
    url: raw.url ?? '',
    trendingScore: 50 + Math.round((raw.rating ?? 4.3) * 10),
    addedAt: new Date().toISOString().slice(0, 10),
  };
}

export function normalizeAll(raw: ApiProductShape[]): Product[] {
  return raw
    .filter((p) => p.title && typeof p.price === 'number')
    .map(normalize);
}

function functionUrl(name: string, params = ''): string {
  return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${name}${params}`;
}

function authHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
  };
}

export async function searchProducts(
  query: string,
): Promise<{ source: SearchSource; products: Product[] }> {
  try {
    const res = await fetch(functionUrl('product-search', `?q=${encodeURIComponent(query)}`), {
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    const json = (await res.json()) as { source?: SearchSource; results?: ApiProductShape[] };
    if (!Array.isArray(json.results)) throw new Error('Unexpected response shape');
    const products = normalizeAll(json.results);
    if (json.source === 'rapidapi' && products.length > 0) {
      return { source: 'rapidapi', products };
    }
    return { source: 'demo', products: [] };
  } catch {
    return { source: 'demo', products: [] };
  }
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
