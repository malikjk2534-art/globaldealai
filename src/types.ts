export type Store = 'Amazon' | 'AliExpress' | 'Temu' | 'eBay' | 'Walmart';
export type Category = 'Tech' | 'Fashion' | 'Home' | 'Gaming';
export type SearchSource = 'demo' | 'rapidapi';

export interface ProductSpecs {
  brand?: string;
  model?: string;
  color?: string;
  weight?: string;
  warranty?: string;
  [key: string]: string | undefined;
}

export interface Product {
  id: string;
  title: string;
  image: string;
  icon: string;
  gradient: string;
  price: number;
  originalPrice: number;
  currency: string;
  store: Store;
  category: Category;
  rating: number;
  reviews: number;
  specs: ProductSpecs;
  description: string;
  url: string;
  trendingScore: number;
  addedAt: string;
}

export interface StoreOffer {
  store: string;
  price: number;
  shipping: number;
  total: number;
  rating: number;
  url: string;
  best: boolean;
}

export interface ComparisonSummary {
  pros: string[];
  cons: string[];
  verdict: string;
}

export interface CompareResponse {
  offers: StoreOffer[];
  summary: ComparisonSummary;
}

export interface Settings {
  rapidapi_key: string;
  rapidapi_host: string;
  amazon_tag: string;
  ebay_camp_id: string;
  aliexpress_tag: string;
  walmart_tag: string;
  temu_tag: string;
}
