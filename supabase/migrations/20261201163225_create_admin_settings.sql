/*
# Create admin_settings table (single-tenant, no auth)

1. New Tables
- `admin_settings`
  - `id` (integer primary key, always 1 — single-row settings table)
  - `rapidapi_key` (text, default empty) — RapidAPI key for real-time product search
  - `rapidapi_host` (text, default 'real-time-product-search.p.rapidapi.com')
  - `amazon_tag` (text, default empty) — Amazon Associates affiliate tag
  - `ebay_camp_id` (text, default empty) — eBay campaign ID for affiliate links
  - `aliexpress_tag` (text, default empty) — AliExpress affiliate (pid) tag
  - `walmart_tag` (text, default empty) — Walmart affiliate tag
  - `temu_tag` (text, default empty) — Temu affiliate tag
  - `updated_at` (timestamptz, default now())
  - Seeded with one row on creation.

2. Security
- Enable RLS on `admin_settings`.
- Grant SELECT + UPDATE to anon/authenticated so the no-auth site can read and
  update settings through the Data API.
- Policies intentionally allow anon read/write: this is a single-tenant app
  with no sign-in. The key is used server-side by the edge function.
- Grant service_role for edge function access.
*/

CREATE TABLE IF NOT EXISTS admin_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  rapidapi_key text NOT NULL DEFAULT '',
  rapidapi_host text NOT NULL DEFAULT 'real-time-product-search.p.rapidapi.com',
  amazon_tag text NOT NULL DEFAULT '',
  ebay_camp_id text NOT NULL DEFAULT '',
  aliexpress_tag text NOT NULL DEFAULT '',
  walmart_tag text NOT NULL DEFAULT '',
  temu_tag text NOT NULL DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

INSERT INTO admin_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, UPDATE ON admin_settings TO anon, authenticated;
GRANT SELECT, UPDATE ON admin_settings TO service_role;

DROP POLICY IF EXISTS "anon_select_admin_settings" ON admin_settings;
CREATE POLICY "anon_select_admin_settings"
ON admin_settings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "anon_update_admin_settings" ON admin_settings;
CREATE POLICY "anon_update_admin_settings"
ON admin_settings FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);
