/*
# Create price_alerts table (single-tenant, no auth)

1. New Tables
- `price_alerts`
  - `id` (uuid, primary key, auto-generated)
  - `email` (text, not null) — visitor's email for drop notifications
  - `product_query` (text, not null) — product link, name, or category to watch
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `price_alerts`.
- Grant INSERT to `anon` + `authenticated` only (the site never reads alerts back).
- Policy: anyone can submit an alert; no read/update/delete access for anon roles.

Note: This is a public lead-capture form with no sign-in, so inserts are
intentionally open via the anon key. No data is ever exposed back to visitors.
*/

CREATE TABLE IF NOT EXISTS price_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  product_query text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE price_alerts ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON price_alerts TO anon, authenticated;

DROP POLICY IF EXISTS "anon_insert_price_alerts" ON price_alerts;
CREATE POLICY "anon_insert_price_alerts"
ON price_alerts FOR INSERT
TO anon, authenticated
WITH CHECK (true);
