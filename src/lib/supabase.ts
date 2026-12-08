import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ywpncfdqqqcakyovcxfz.supabase.co';
const supabaseAnonKey = 'sb_publishable_iqhECk3GYqIT0QfzzlA6cg_mksQZ6iG';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function submitPriceAlert(email: string, productQuery: string) {
  const { error } = await supabase
    .from('price_alerts')
    .insert({ email, product_query: productQuery });

  if (error) throw error;
}
