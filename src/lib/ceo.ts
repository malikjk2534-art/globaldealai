import { supabase } from '@/lib/supabase';
import type { Settings } from '@/types';

export interface AlertRow {
  id: string;
  email: string;
  product_query: string;
  created_at: string;
}

export async function verifyCeoPassword(pw: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('verify_ceo_password', { candidate: pw });
  if (error) return false;
  return data === true;
}

export async function getAdminSettings(pw: string): Promise<Settings | null> {
  const { data, error } = await supabase.rpc('get_admin_settings', { pw });
  if (error || !data || (Array.isArray(data) ? data.length === 0 : false)) return null;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  return row as Settings;
}

export async function saveAdminSettings(pw: string, next: Settings): Promise<void> {
  const { error } = await supabase.rpc('save_admin_settings', { pw, s: next });
  if (error) {
    // Supabase wraps server exceptions in error.message — surface it verbatim
    // so the dashboard can show the exact reason (e.g. "Unauthorized").
    throw new Error(error.message);
  }
}

export async function updateCeoPassword(
  pw: string,
  newPassword: string,
): Promise<boolean> {
  const { data, error } = await supabase.rpc('update_ceo_password', { pw, new_pw: newPassword });
  if (error) return false;
  return data === true;
}

export async function listPriceAlerts(pw: string): Promise<AlertRow[]> {
  const { data, error } = await supabase.rpc('list_price_alerts', { pw });
  if (error) return [];
  return (data ?? []) as AlertRow[];
}
