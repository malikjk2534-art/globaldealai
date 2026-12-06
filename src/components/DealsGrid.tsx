import { Search, Loader2, Zap, AlertCircle } from 'lucide-react';
import DealCard from '@/components/DealCard';
import { SkeletonGrid } from '@/components/SkeletonCard';
import type { Product } from '@/types';

interface DealsGridProps {
  products: Product[];
  source: 'demo' | 'rapidapi';
  loading: boolean;
  query: string;
  error: string;
  hasLiveKey: boolean;
  onQueryChange: (q: string) => void;
  onSubmitSearch: (q: string) => void;
  onOpenProduct: (p: Product) => void;
}

export default function DealsGrid({
  products,
  source,
  loading,
  query,
  error,
  hasLiveKey,
  onQueryChange,
  onSubmitSearch,
  onOpenProduct,
}: DealsGridProps) {
  return (
    <section id="deals" className="bg-navy-50/60 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
              {source === 'rapidapi' ? 'Live results' : 'Live now'}
            </span>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              Trending Global Deals
            </h2>
            <p className="mt-2 max-w-xl text-navy-900/60">
              {source === 'rapidapi'
                ? 'Real-time prices pulled from global marketplaces by our AI agent.'
                : "Verified price drops from the world's biggest marketplaces, refreshed around the clock."}
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitSearch(query);
            }}
            className="flex w-full items-center gap-2 sm:w-96"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-900/40" />
              <input
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search products, stores, categories..."
                className="w-full rounded-full border border-navy-900/10 bg-white py-2.5 pl-10 pr-4 text-sm text-navy-900 placeholder:text-navy-900/40 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 focus-visible:ring-offset-2"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Search
            </button>
          </form>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-500/20"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Live search error</p>
              <p className="mt-0.5 text-red-600/80">{error}</p>
            </div>
          </div>
        )}

        {loading ? (
          <SkeletonGrid />
        ) : products.length === 0 ? (
          <div className="mt-12 flex flex-col items-center gap-2 py-16 text-center">
            <Zap className="h-8 w-8 text-navy-900/30" />
            <p className="text-sm text-navy-900/50">
              No deals matched "{query}". Try a different product or category.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p, i) => (
              <div
                key={p.id}
                className="animate-fade-up"
                style={{ animationDelay: `${Math.min(i * 40, 320)}ms` }}
              >
                <DealCard product={p} onOpen={onOpenProduct} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
