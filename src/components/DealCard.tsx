import { useState } from 'react';
import type { Product } from '@/types';
import { discountPercent } from '@/lib/products';
import ProductImage from '@/components/ProductImage';

function storeBadgeStyle(store: string): string {
  const name = store.toLowerCase();
  if (name.includes('amazon')) return 'bg-amber-100 text-amber-800 ring-amber-600/20';
  if (name.includes('aliexpress')) return 'bg-orange-100 text-orange-800 ring-orange-600/20';
  if (name.includes('temu')) return 'bg-rose-100 text-rose-800 ring-rose-600/20';
  if (name.includes('ebay')) return 'bg-sky-100 text-sky-800 ring-sky-600/20';
  if (name.includes('walmart')) return 'bg-blue-100 text-blue-800 ring-blue-600/20';
  if (name.includes('target')) return 'bg-red-100 text-red-800 ring-red-600/20';
  if (name.includes('best buy')) return 'bg-yellow-100 text-yellow-800 ring-yellow-600/20';
  return 'bg-navy-50 text-navy-800 ring-navy-900/10';
}

interface DealCardProps {
  product: Product;
  onOpen: (p: Product) => void;
}

export default function DealCard({ product, onOpen }: DealCardProps) {
  const off = discountPercent(product);

  return (
    <article
      onClick={() => onOpen(product)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-navy-900/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-navy-900/10"
    >
      <div className="relative h-44 overflow-hidden">
        <ProductImage product={product} />
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white shadow-md">
            {off}% OFF
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-navy-900/40">
            {product.category}
          </p>
          <span
            className={`max-w-[9rem] truncate rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${storeBadgeStyle(product.store)}`}
          >
            {product.store}
          </span>
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-navy-900">
          {product.title}
        </h3>
        <div className="mt-2 flex items-center gap-1 text-xs text-navy-900/50">
          <StarRating rating={product.rating} />
          <span className="text-navy-900/40">({product.reviews.toLocaleString()})</span>
          {off > 0 && (
            <span className="ml-auto font-medium text-emerald-600">Price drop</span>
          )}
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          {product.price > 0 ? (
            <>
              <span className="text-2xl font-bold text-navy-900">
                {product.currency}
                {product.price.toFixed(2)}
              </span>
              {off > 0 && (
                <span className="text-sm text-navy-900/40 line-through">
                  {product.currency}
                  {product.originalPrice.toFixed(2)}
                </span>
              )}
            </>
          ) : (
            <span className="text-lg font-semibold text-navy-900">Check Deal</span>
          )}
        </div>
        {product.url ? (
          <a
href={product.store.toLowerCase().includes('aliexpress') ? 'https://aliexpress.com/wholesale?SearchText=' + encodeURIComponent(product.title) + '&aff_fcid=default' : 'https://amazon.com/s?k=' + encodeURIComponent(product.title) + '&tag=globaldeala0c-20'}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={(e) => e.stopPropagation()}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            Grab Deal
          </a>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpen(product);
            }}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            Grab Deal
          </button>
        )}
      </div>
    </article>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden>
        <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
      </svg>
      {rating.toFixed(1)}
    </span>
  );
}
