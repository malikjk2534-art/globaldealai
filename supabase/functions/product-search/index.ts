import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const RAPIDAPI_HOST = 'real-time-product-search.p.rapidapi.com';

interface Settings {
  rapidapi_key: string;
  amazon_tag: string;
  ebay_camp_id: string;
  aliexpress_tag: string;
  walmart_tag: string;
  temu_tag: string;
}

// Raw RapidAPI "Real-Time Product Search" response shapes
interface RawOffer {
  price?: number | string;
  store_name?: string;
  page_price?: number | string;
  offer_page_url?: string;
  page_shipping?: number | string | null;
}

interface RawProduct {
  product_id?: string;
  product_title?: string;
  product_photos?: string[];
  product_rating?: number;
  product_num_reviews?: number;
  product_page_url?: string;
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

function toNum(v: number | string | undefined | null): number | undefined {
  if (v === undefined || v === null) return undefined;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : undefined;
}

function detectStore(merchant: string): string {
  const m = merchant.toLowerCase();
  if (m.includes('aliexpress')) return 'AliExpress';
  if (m.includes('ebay')) return 'eBay';
  if (m.includes('walmart')) return 'Walmart';
  if (m.includes('temu')) return 'Temu';
  return 'Amazon';
}

function tagUrl(url: string, store: string, s: Settings): string {
  if (!url) return url;
  try {
    const u = new URL(url);
    if (store === 'Amazon' && s.amazon_tag) u.searchParams.set('tag', s.amazon_tag);
    else if (store === 'eBay' && s.ebay_camp_id) u.searchParams.set('campid', s.ebay_camp_id);
    else if (store === 'AliExpress' && s.aliexpress_tag) u.searchParams.set('aff_pid', s.aliexpress_tag);
    else if (store === 'Walmart' && s.walmart_tag) u.searchParams.set('aff', s.walmart_tag);
    else if (store === 'Temu' && s.temu_tag) u.searchParams.set('aff_id', s.temu_tag);
    return u.toString();
  } catch {
    return url;
  }
}

function mapProduct(raw: RawProduct, s: Settings) {
  const offer = raw.offer ?? raw.offers?.[0] ?? {};
  const price = toNum(offer.price) ?? toNum(offer.page_price) ?? 0;
  const store = detectStore(offer.store_name ?? 'Amazon');
  return {
    id: raw.product_id ?? crypto.randomUUID(),
    title: raw.product_title ?? 'Untitled product',
    image: raw.product_photos?.[0] ?? '',
    price,
    originalPrice: toNum(offer.page_price) && toNum(offer.page_price)! > price ? toNum(offer.page_price)! : price,
    currency: '$',
    store,
    rating: raw.product_rating ?? 0,
    reviews: raw.product_num_reviews ?? 0,
    url: tagUrl(offer.offer_page_url ?? raw.product_page_url ?? '', store, s),
  };
}

async function searchRapidApi(query: string, s: Settings) {
  const url = `https://${RAPIDAPI_HOST}/search?q=${encodeURIComponent(query)}&country=us&language=en&limit=12`;
  const res = await fetch(url, {
    headers: {
      'x-rapidapi-key': s.rapidapi_key,
      'x-rapidapi-host': RAPIDAPI_HOST,
    },
  });
  if (!res.ok) throw new Error(`RapidAPI error ${res.status}`);
  const json = (await res.json()) as { data?: RawProduct[] } | RawProduct[];
  // The API returns either { data: [...] } or a bare [...]; handle both.
  const rawList = Array.isArray(json) ? json : (json.data ?? []);
  return rawList.map((p) => mapProduct(p, s));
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

    const url = new URL(req.url);
    let query = url.searchParams.get('q') ?? '';
    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      query = body.q ?? query;
    }
    query = query.trim() || 'best deals gadgets';

    if (!s.rapidapi_key) {
      return new Response(
        JSON.stringify({ source: 'demo', query, results: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    try {
      const results = await searchRapidApi(query, s);
      return new Response(
        JSON.stringify({ source: 'rapidapi', query, results }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    } catch (apiErr) {
      return new Response(
        JSON.stringify({
          source: 'demo',
          query,
          error: apiErr instanceof Error ? apiErr.message : 'upstream failed',
          results: [],
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
