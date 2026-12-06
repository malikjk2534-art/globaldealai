import { useCallback, useEffect, useRef, useState } from 'react';
import { demoCatalog } from '@/lib/products';
import { loadApiSettings, searchWithCache, cacheGet } from '@/lib/rapidapi';
import type { Product } from '@/types';

const DEFAULT_TRENDING_QUERY = 'best deals gadgets';

// Silently warmed on initial load so switching categories feels instant.
const PREFETCH_QUERIES = ['Tech gadgets', 'Fashion sneakers', 'Home kitchen deals', 'Gaming accessories'] as const;

export function useProductSearch() {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>(demoCatalog);
  const [source, setSource] = useState<'demo' | 'rapidapi'>('demo');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasLiveKey, setHasLiveKey] = useState(() => !!loadApiSettings().rapidapi_key);
  const prefetched = useRef(new Set<string>());

  const applyResults = useCallback((found: Product[], cached: boolean) => {
    setProducts(found);
    setSource(cached ? 'rapidapi' : 'rapidapi');
  }, []);

  const runSearch = useCallback(
    async (q: string) => {
      const settings = loadApiSettings();
      setHasLiveKey(!!settings.rapidapi_key);
      if (!settings.rapidapi_key) {
        setProducts(demoCatalog);
        setSource('demo');
        setError('');
        return;
      }
      // Instant path: results cached within 24h render with zero API delay.
      const cached = cacheGet(q);
      if (cached && cached.length > 0) {
        applyResults(cached, true);
        setError('');
        return;
      }
      setLoading(true);
      setError('');
      try {
        const { products: found, cached: wasCached } = await searchWithCache(q, settings);
        applyResults(found, wasCached);
      } catch (e) {
        setProducts(demoCatalog);
        setSource('demo');
        setError(e instanceof Error ? e.message : 'Product search failed for an unknown reason.');
      } finally {
        setLoading(false);
      }
    },
    [applyResults],
  );

  // On first load: try live trending (cache-first), then silently prefetch categories.
  useEffect(() => {
    const settings = loadApiSettings();
    if (!settings.rapidapi_key) return;
    let cancelled = false;

    const prefetch = (q: string) => {
      if (prefetched.current.has(q.toLowerCase())) return Promise.resolve();
      prefetched.current.add(q.toLowerCase());
      return searchWithCache(q, settings)
        .then(({ products: found }) => {
          if (!cancelled && found.length > 0 && q === DEFAULT_TRENDING_QUERY) {
            setProducts(found);
            setSource('rapidapi');
          }
        })
        .catch(() => {
          prefetched.current.delete(q.toLowerCase());
        });
    };

    // Trending results populate the grid first...
    prefetch(DEFAULT_TRENDING_QUERY).finally(() => {
      if (cancelled) return;
      setLoading(false);
      // ...then remaining categories are warmed silently in the background.
      PREFETCH_QUERIES.forEach((q) => void prefetch(q));
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Explicit search: Enter key or Search button press. Never fires on typing.
  const submitSearch = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      if (trimmed.length === 0) {
        setProducts(demoCatalog);
        setSource('demo');
        setError('');
        return;
      }
      void runSearch(trimmed);
    },
    [runSearch],
  );

  return {
    query,
    setQuery,
    submitSearch,
    products,
    source,
    loading,
    error,
    hasLiveKey,
  };
}
