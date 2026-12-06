import { useCallback, useEffect, useRef, useState } from 'react';
import { demoCatalog, searchProducts } from '@/lib/products';
import { cacheGet, cacheSet, loadApiSettings, searchWithCache } from '@/lib/rapidapi';
import { CATEGORY_QUERIES, regionCountry, type RegionId } from '@/lib/regions';
import type { Category, Product } from '@/types';

export type CategoryFilter = 'All' | Category;

const TRENDING_QUERY = 'best deals';

function resolvedQuery(query: string, category: CategoryFilter): string | null {
  const trimmed = query.trim();
  if (category !== 'All' && (trimmed === '' || trimmed === category)) {
    return CATEGORY_QUERIES[category];
  }
  if (!trimmed) return TRENDING_QUERY;
  if (trimmed.length < 2) return null;
  return trimmed;
}

export function useProductSearch() {
  const [query, setQueryState] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [region, setRegionState] = useState<RegionId>('US');
  const [products, setProducts] = useState<Product[]>([]);
  const [source, setSource] = useState<'demo' | 'rapidapi'>('demo');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasLiveKey, setHasLiveKey] = useState(false);
  const requestId = useRef(0);
  const immediate = useRef(true);
  const [nonce, setNonce] = useState(0);

  const execute = useCallback(async (q: string, cat: CategoryFilter, reg: RegionId) => {
    const searchQ = resolvedQuery(q, cat);
    const id = ++requestId.current;
    if (!searchQ) {
      setLoading(false);
      return;
    }
    const country = regionCountry(reg);
    const cacheKey = `${country || 'global'}|${searchQ}`;
    const cached = cacheGet(cacheKey);
    if (cached && cached.length > 0) {
      if (id !== requestId.current) return;
      setProducts(cached);
      setSource('rapidapi');
      setHasLiveKey(true);
      setError('');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      let result = await searchProducts(searchQ, reg);
      if (!result.ok) {
        const settings = loadApiSettings();
        if (settings.rapidapi_key) {
          const local = await searchWithCache(searchQ, settings, country);
          result = {
            ok: true,
            source: 'rapidapi',
            products: local.products,
            error: '',
            configured: true,
          };
        }
      }
      if (id !== requestId.current) return;
      if (result.source === 'rapidapi') {
        if (result.products.length > 0) cacheSet(cacheKey, result.products);
        setProducts(result.products);
        setSource('rapidapi');
        setHasLiveKey(true);
        setError(result.error);
        return;
      }
      if (result.error) {
        setHasLiveKey(result.configured);
        setError(result.error);
        setProducts((prev) => (prev.length > 0 ? prev : demoCatalog));
        return;
      }
      setHasLiveKey(false);
      setProducts(demoCatalog);
      setSource('demo');
      setError('');
    } catch (e) {
      if (id !== requestId.current) return;
      setError(e instanceof Error ? e.message : 'Product search failed.');
      setProducts((prev) => (prev.length > 0 ? prev : demoCatalog));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const delay = immediate.current ? 0 : 450;
    immediate.current = false;
    const timer = window.setTimeout(() => {
      void execute(query, category, region);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [query, category, region, nonce, execute]);

  const setQuery = useCallback((q: string) => {
    setQueryState(q);
    setCategory('All');
  }, []);

  const selectCategory = useCallback((cat: CategoryFilter) => {
    immediate.current = true;
    setNonce((n) => n + 1);
    setCategory(cat);
    setQueryState(cat === 'All' ? '' : cat);
  }, []);

  const setRegion = useCallback((next: RegionId) => {
    immediate.current = true;
    setRegionState(next);
  }, []);

  const submitSearch = useCallback((q: string) => {
    immediate.current = true;
    setNonce((n) => n + 1);
    const trimmed = q.trim();
    setCategory((current) => {
      if (current !== 'All' && (trimmed === '' || trimmed === current)) return current;
      return 'All';
    });
    setQueryState(trimmed);
  }, []);

  return {
    query,
    setQuery,
    submitSearch,
    category,
    selectCategory,
    region,
    setRegion,
    products,
    source,
    loading,
    error,
    hasLiveKey,
  };
}
