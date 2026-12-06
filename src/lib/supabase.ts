import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function submitPriceAlert(email: string, productQuery: string) {
  const { error } = await supabase
    .from('price_alerts')
    .insert({ email, product_query: productQuery });

  if (error) throw error;
}
