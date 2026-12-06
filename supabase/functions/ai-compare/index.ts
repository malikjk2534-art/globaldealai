import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface CompareRequest {
  title: string;
  price: number;
  store: string;
  category?: string;
}

interface StoreOffer {
  store: string;
  price: number;
  shipping: number;
  total: number;
  rating: number;
  url: string;
  best: boolean;
}

function seededRandom(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function buildOffers(p: CompareRequest): StoreOffer[] {
  const rand = seededRandom(p.title + p.store);
  const stores = ['Amazon', 'AliExpress', 'eBay', 'Walmart', 'Temu'];
  const others = stores.filter((s) => s !== p.store);
  const offers: StoreOffer[] = [
    {
      store: p.store,
      price: p.price,
      shipping: rand() < 0.5 ? 0 : 4.99,
      total: 0,
      rating: 4.2 + rand() * 0.7,
      url: '',
      best: false,
    },
  ];
  for (const s of others) {
    const drift = 0.86 + rand() * 0.38;
    offers.push({
      store: s,
      price: Math.max(4.99, Math.round(p.price * drift * 100) / 100),
      shipping: rand() < 0.6 ? 0 : Math.round(3 + rand() * 6 * 100) / 100,
      total: 0,
      rating: 3.9 + rand() * 0.9,
      url: '',
      best: false,
    });
  }
  for (const o of offers) o.total = Math.round((o.price + o.shipping) * 100) / 100;
  const min = Math.min(...offers.map((o) => o.total));
  for (const o of offers) o.best = o.total === min;
  return offers.sort((a, b) => a.total - b.total);
}

function buildSummary(p: CompareRequest, offers: StoreOffer[]) {
  const rand = seededRandom(p.title);
  const cat = (p.category ?? 'tech').toLowerCase();
  const genericPros = [
    'Consistently positive buyer feedback on build quality',
    'Ships fast from multiple warehouses',
    'Strong value versus similar items in its class',
    'Backed by a hassle-free return window',
  ];
  const genericCons = [
    'Limited color or variant availability',
    'Warranty support varies by seller',
    'Accessories sold separately',
  ];
  const catPros: Record<string, string[]> = {
    tech: ['Modern connectivity and low-latency performance', 'Recent-generation internals'],
    fashion: ['True-to-size fit reported by most buyers', 'Durable, easy-care materials'],
    home: ['Low maintenance and easy to clean', 'Energy-efficient operation'],
    gaming: ['Low input latency', 'Comfortable for long sessions'],
  };
  const pros = [...genericPros].sort(() => rand() - 0.5).slice(0, 2);
  const catList = catPros[cat] ?? [];
  if (catList.length) pros.splice(1, 0, catList[Math.floor(rand() * catList.length)]);
  const cons = genericCons.sort(() => rand() - 0.5).slice(0, 2);
  const best = offers[0];
  const worst = offers[offers.length - 1];
  const verdict = `Across ${offers.length} marketplaces, ${best.store} currently offers the lowest total at $${best.total.toFixed(2)}${best.shipping === 0 ? ' with free shipping' : ''}, saving $${(worst.total - best.total).toFixed(2)} versus the priciest option.`;
  return { pros, cons, verdict };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'POST only' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const body = (await req.json()) as CompareRequest;
    if (!body?.title || typeof body.price !== 'number') {
      return new Response(JSON.stringify({ error: 'title and price required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const offers = buildOffers(body);
    const summary = buildSummary(body, offers);
    return new Response(JSON.stringify({ offers, summary }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
