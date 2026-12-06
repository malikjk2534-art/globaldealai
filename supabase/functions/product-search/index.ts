import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const RAPIDAPI_HOST = 'real-time-product-search.p.rapidapi.com';
const DEFAULT_AMAZON_TAG = 'globaldeala0c-20';
const COUNTRY_CODES = ['us', 'uk', 'ca', 'de', 'ae'] as const;
type CountryCode = (typeof COUNTRY_CODES)[number];

interface Settings {
  rapidapi_key: string;
  amazon_tag: string;
  ebay_camp_id: string;
  aliexpress_tag: string;
  walmart_tag: string;
  temu_tag: string;
}

interface RawOffer {
  price?: unknown;
  original_price?: unknown;
  page_price?: unknown;
  store_name?: string;
  offer_page_url?: string;
}

interface RawProduct {
  product_id?: string;
  asin?: string;
  product_title?: string;
  title?: string;
  product_description?: string;
  product_photos?: unknown[];
  product_photo?: unknown;
  product_rating?: number;
  product_num_reviews?: number;
  product_page_url?: string;
  typical_price_range?: unknown[];
  offer?: RawOffer;
  offers?: RawOffer[];
}

const emptySettings: Settings = {
  rapidapi_key: '',
  amazon_tag: '',
  ebay_camp_id: '',
  aliexpress_tag: '',
  walmart_tag: '',
  temu_tag: '',
};

const CURRENCY: Record<CountryCode, string> = {
  us: '$',
  uk: '£',
  ca: 'CA$',
  de: '€',
  ae: 'AED ',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function parseMoney(value: unknown, fallbackCurrency: string): { amount: number; currency: string } {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return { amount: value, currency: fallbackCurrency };
  }
  const raw = String(value ?? '').trim();
  if (!raw) return { amount: 0, currency: fallbackCurrency };
  let currency = fallbackCurrency;
  if (raw.includes('£')) currency = '£';
  else if (raw.includes('€')) currency = '€';
  else if (/AED|د\.إ/i.test(raw)) currency = 'AED ';
  else if (/CA\$|C\$|\bCAD\b/i.test(raw)) currency = 'CA$';
  else if (raw.includes('$')) currency = '$';
  let num = raw.replace(/[^\d.,]/g, '');
  if (num.includes(',') && num.includes('.')) {
    if (num.lastIndexOf(',') > num.lastIndexOf('.')) num = num.replace(/\./g, '').replace(',', '.');
    else num = num.replace(/,/g, '');
  } else if (num.includes(',')) {
    const tail = num.split(',').pop() ?? '';
    num = tail.length === 2 ? num.replace(',', '.') : num.replace(/,/g, '');
  }
  const amount = parseFloat(num);
  return { amount: Number.isFinite(amount) ? amount : 0, currency };
}

function isAmazonUrl(url: string): boolean {
  if (!url) return false;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === 'amzn.to' || host === 'a.co' || host.includes('amazon.');
  } catch {
    return /amazon\.|amzn\.to/i.test(url);
  }
}

function withAmazonTag(url: string, tag: string): string {
  if (!url || !tag || !isAmazonUrl(url)) return url;
  try {
    const u = new URL(url);
    u.searchParams.set('tag', tag);
    return u.toString();
  } catch {
    const stripped = url.replace(/([?&])tag=[^&]*/i, '$1').replace(/[?&]$/, '');
    const join = stripped.includes('?') ? '&' : '?';
    return `${stripped}${join}tag=${encodeURIComponent(tag)}`;
  }
}

function friendlyStore(name: string, url: string): string {
  const blob = `${name} ${url}`.toLowerCase();
  if (blob.includes('amazon') || blob.includes('amzn.to') || blob.includes('a.co')) return 'Amazon';
  if (blob.includes('aliexpress')) return 'AliExpress';
  if (blob.includes('ebay')) return 'eBay';
  if (blob.includes('walmart')) return 'Walmart';
  if (blob.includes('temu')) return 'Temu';
  if (blob.includes('best buy') || blob.includes('bestbuy')) return 'Best Buy';
  if (/\btarget\b/.test(blob)) return 'Target';
  const cleaned = name.replace(/\.(com|co\.uk|ca|de|ae)$/i, '').trim();
  return cleaned || 'Global Store';
}

function tagUrl(url: string, store: string, s: Settings, amazonTag: string): string {
  if (!url) return url;
  if (isAmazonUrl(url)) return withAmazonTag(url, amazonTag);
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

function pickPhoto(item: RawProduct): string {
  const first = item.product_photos?.[0];
  if (typeof first === 'string' && first) return first;
  if (first && typeof first === 'object') {
    const o = first as { url?: string; highResUrl?: string };
    return o.highResUrl ?? o.url ?? '';
  }
  if (typeof item.product_photo === 'string') return item.product_photo;
  return '';
}

function mapProduct(raw: RawProduct, s: Settings, amazonTag: string, country: CountryCode) {
  const offer = raw.offer ?? raw.offers?.[0] ?? {};
  const fallbackCurrency = CURRENCY[country];
  const priceInfo = parseMoney(offer.price ?? raw.typical_price_range?.[0], fallbackCurrency);
  const compare = parseMoney(
    offer.original_price ?? offer.page_price ?? raw.typical_price_range?.[1],
    priceInfo.currency,
  );
  const storeName = String(offer.store_name ?? '');
  const buyUrl = String(offer.offer_page_url ?? raw.product_page_url ?? '');
  const store = friendlyStore(storeName, buyUrl);
  const price = priceInfo.amount;
  const original = compare.amount > price ? compare.amount : price;
  return {
    id: raw.product_id ?? raw.asin ?? crypto.randomUUID(),
    title: raw.product_title ?? raw.title ?? 'Global Product',
    image: pickPhoto(raw),
    price,
    originalPrice: original,
    currency: priceInfo.currency,
    store,
    rating: raw.product_rating ?? 0,
    reviews: raw.product_num_reviews ?? 0,
    description: raw.product_description ?? '',
    url: tagUrl(buyUrl, store, s, amazonTag),
  };
}

function readProducts(json: unknown): RawProduct[] {
  if (Array.isArray(json)) return json as RawProduct[];
  if (!json || typeof json !== 'object') return [];
  const body = json as {
    data?: { products?: RawProduct[] } | RawProduct[];
    products?: RawProduct[];
  };
  if (Array.isArray(body.data)) return body.data;
  if (body.data && Array.isArray(body.data.products)) return body.data.products;
  if (Array.isArray(body.products)) return body.products;
  return [];
}

async function errorMessage(res: Response): Promise<string> {
  let body = '';
  try {
    const json = await res.json();
    body = String(json.message ?? json.error ?? '').slice(0, 180);
  } catch {
    body = '';
  }
  if (res.status === 401 || res.status === 403) {
    return body || 'Invalid API key — check the RapidAPI key saved in admin settings.';
  }
  if (res.status === 429) {
    return body || 'Quota exceeded — the RapidAPI plan limit has been reached.';
  }
  return body || `Product search failed (HTTP ${res.status}).`;
}

async function searchCountry(
  query: string,
  country: CountryCode,
  limit: number,
  apiKey: string,
): Promise<RawProduct[]> {
  const params = new URLSearchParams({
    q: query,
    country,
    language: 'en',
    page: '1',
    limit: String(limit),
    sort_by: 'BEST_MATCH',
    product_condition: 'ANY',
  });
  const headers = {
    'x-rapidapi-key': apiKey,
    'x-rapidapi-host': RAPIDAPI_HOST,
  };
  let res = await fetch(`https://${RAPIDAPI_HOST}/search?${params}`, { headers });
  if (res.status === 404) {
    res = await fetch(`https://${RAPIDAPI_HOST}/search-v2?${params}`, { headers });
  }
  if (!res.ok) throw new Error(await errorMessage(res));
  return readProducts(await res.json());
}

function interleave(groups: RawProduct[][], cap: number): RawProduct[] {
  const out: RawProduct[] = [];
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

function normalizeCountry(value: string): CountryCode | 'global' {
  const code = value.trim().toLowerCase();
  if (!code || code === 'global') return 'global';
  if (code === 'gb') return 'uk';
  if ((COUNTRY_CODES as readonly string[]).includes(code)) return code as CountryCode;
  return 'us';
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: settings } = await supabase
      .from('admin_settings')
      .select('rapidapi_key, amazon_tag, ebay_camp_id, aliexpress_tag, walmart_tag, temu_tag')
      .eq('id', 1)
      .maybeSingle();
    const s: Settings = settings ?? emptySettings;
    const amazonTag = s.amazon_tag.trim() || DEFAULT_AMAZON_TAG;
    if (settings && !s.amazon_tag.trim()) {
      await supabase.from('admin_settings').update({ amazon_tag: DEFAULT_AMAZON_TAG, updated_at: new Date().toISOString() }).eq('id', 1);
    }

    const url = new URL(req.url);
    let query = url.searchParams.get('q') ?? '';
    let countryParam = url.searchParams.get('country') ?? '';
    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      query = body.q ?? query;
      countryParam = body.country ?? countryParam;
    }
    query = query.trim().slice(0, 120) || 'best deals';
    const country = normalizeCountry(countryParam);

    if (!s.rapidapi_key.trim()) {
      return json({ source: 'demo', configured: false, query, country, results: [] });
    }

    try {
      const targets: CountryCode[] = country === 'global' ? [...COUNTRY_CODES] : [country];
      const limit = country === 'global' ? 8 : 24;
      const errors: string[] = [];
      const groups = await Promise.all(
        targets.map(async (code) => {
          try {
            return { code, items: await searchCountry(query, code, limit, s.rapidapi_key.trim()) };
          } catch (err) {
            errors.push(err instanceof Error ? err.message : 'upstream failed');
            return { code, items: [] as RawProduct[] };
          }
        }),
      );
      const merged = interleave(groups.map((g) => g.items), 24);
      if (merged.length === 0 && errors.length > 0) {
        return json({
          source: 'demo',
          configured: true,
          query,
          country,
          error: errors[0],
          results: [],
        });
      }
      const results = merged.map((item, index) => {
        const code = country === 'global' ? targets[index % targets.length] : country;
        const matched = groups.find((g) => g.items.includes(item));
        return mapProduct(item, s, amazonTag, matched?.code ?? code);
      });
      return json({ source: 'rapidapi', configured: true, query, country, results });
    } catch (apiErr) {
      return json({
        source: 'demo',
        configured: true,
        query,
        country,
        error: apiErr instanceof Error ? apiErr.message : 'upstream failed',
        results: [],
      });
    }
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'failed' }, 500);
  }
});
