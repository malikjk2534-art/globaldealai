import { useEffect, useState } from 'react';
import {
  X,
  Loader2,
  Star,
  CheckCircle2,
  XCircle,
  Trophy,
  Truck,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import type { Product } from '@/types';
import { compareProduct } from '@/lib/products';
import type { CompareResponse } from '@/types';

interface ProductDrawerProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductDrawer({ product, onClose }: ProductDrawerProps) {
  const [comparison, setComparison] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!product) {
      setComparison(null);
      setError('');
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError('');
    compareProduct(product)
      .then((c) => {
        if (!cancelled) setComparison(c);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Something went wrong.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const bestOffer = comparison?.offers.find((o) => o.best);
  const bestStore = bestOffer?.store ?? product.store;
  // Live results arrive with affiliate tags already attached server-side.
  const bestUrl = bestOffer?.url || product.url;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-navy-900/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="AI product summary and price comparison"
    >
      <div
        className="h-full w-full max-w-lg overflow-y-auto bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-navy-900/10 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600">
              <Sparkles className="h-3.5 w-3.5" />
              AI Product Summary
            </p>
            <h3 className="mt-1 line-clamp-2 pr-4 font-semibold leading-snug text-navy-900">
              {product.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-navy-900/50 transition-colors hover:bg-navy-900/5 hover:text-navy-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 px-6 py-5">
          <div className="flex items-center gap-3 text-sm text-navy-900/60">
            <span className="inline-flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
              <span className="text-navy-900/40">({product.reviews.toLocaleString()} reviews)</span>
            </span>
            <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-medium ring-1 ring-navy-900/10">
              {product.store}
            </span>
          </div>

          {loading && (
            <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 ring-1 ring-emerald-500/20">
              <Loader2 className="h-4 w-4 animate-spin" />
              AI agent is comparing prices across 5 stores...
            </div>
          )}
          {error && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-500/20">
              {error}
            </div>
          )}

          {comparison && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 p-4 ring-1 ring-emerald-500/15">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Agent verdict
                </p>
                <p className="mt-2 text-sm leading-relaxed text-navy-900/80">
                  {comparison.summary.verdict}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                    Pros
                  </h4>
                  <ul className="mt-2 space-y-2">
                    {comparison.summary.pros.map((pro) => (
                      <li key={pro} className="flex gap-2 text-sm text-navy-900/70">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-red-500">
                    Cons
                  </h4>
                  <ul className="mt-2 space-y-2">
                    {comparison.summary.cons.map((con) => (
                      <li key={con} className="flex gap-2 text-sm text-navy-900/70">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                        {con}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-navy-900/50">
                  Price comparison across stores
                </h4>
                <ul className="mt-2 divide-y divide-navy-900/5 rounded-2xl ring-1 ring-navy-900/10">
                  {comparison.offers.map((offer) => (
                    <li
                      key={offer.store}
                      className={`flex items-center justify-between gap-3 px-4 py-3 ${
                        offer.best ? 'bg-emerald-50/70' : ''
                      }`}
                    >
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                          {offer.store}
                          {offer.best && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                              <Trophy className="h-2.5 w-2.5" />
                              Best
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-navy-900/50">
                          <Truck className="h-3 w-3" />
                          {offer.shipping === 0 ? 'Free shipping' : `$${offer.shipping.toFixed(2)} shipping`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-bold text-navy-900">
                          ${offer.total.toFixed(2)}
                        </p>
                        <p className="text-xs text-navy-900/40">
                          {offer.rating.toFixed(1)} rating
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-navy-900/50">
              Specifications
            </h4>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-navy-900/40">{k}</dt>
                  <dd className="text-sm text-navy-900/80">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {product.description && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-navy-900/50">
                About this item
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-navy-900/70">
                {product.description}
              </p>
            </div>
          )}

          <a
href={(bestStore || product.store).toLowerCase().includes('aliexpress') ? 'https://aliexpress.com/wholesale?SearchText=' + encodeURIComponent(product.title) + '&aff_fcid=default' : 'https://amazon.com/s?k=' + encodeURIComponent(product.title) + '&tag=globaldeala0c-20'}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-white shadow-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
              bestUrl
                ? 'bg-emerald-500 shadow-emerald-500/25 hover:bg-emerald-400'
                : 'pointer-events-none bg-navy-900/30 shadow-none'
            }`}
          >
            Buy with Best Deal
            {bestStore !== product.store && ` — ${bestStore}`}
            <ExternalLink className="h-4 w-4" />
          </a>
          <p className="text-center text-xs text-navy-900/40">
            You'll checkout directly on {bestStore}. We may earn a commission from qualifying
            purchases.
          </p>
        </div>
      </div>
    </div>
  );
}
