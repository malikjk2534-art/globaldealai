/*
# CEO authentication + lock down admin settings and alerts (retry with
# extensions-qualified pgcrypto calls)

1. New Tables
- `ceo_auth` (single row, id = 1)
  - `password_hash` (bcrypt hash via pgcrypto). Default password: CEO@Global2026
    (stored only as a hash; changeable from the dashboard).
- `ceo_auth` has RLS enabled with NO policies: the Data API can never read it,
  even with the anon key. Verification happens only through a function.

2. Modified Tables / Lockdown (Security changes)
- `admin_settings`: REVOKED all anon/authenticated SELECT and UPDATE grants and
  dropped the old anon policies. Only service_role (used by edge functions and
  the privileged RPCs below) can touch this table. Visitors can no longer read
  the RapidAPI key or affiliate tags, nor overwrite them.
- `price_alerts`: unchanged (anon can INSERT only). CEO reads alerts via RPC.

3. New Functions (all SECURITY DEFINER, fixed search_path including extensions
   schema where pgcrypto lives)
- `verify_ceo_password(candidate text) -> boolean` — bcrypt check against ceo_auth.
- `get_admin_settings(pw text) -> admin_settings` — returns settings only with a
  valid CEO password; otherwise returns an empty result.
- `save_admin_settings(pw text, s jsonb)` — updates settings only with a valid
  CEO password; only supplied fields are changed.
- `update_ceo_password(pw text, new_pw text) -> boolean` — changes the CEO
  password after verifying the current one.
- `list_price_alerts(pw text) -> setof price_alerts` — latest 200 alerts, only
  with a valid CEO password.
- EXECUTE is revoked from PUBLIC and granted only to anon, authenticated (the
  browser roles). The password itself is never returned by any function.

4. Notes
- pgcrypto is installed in the `extensions` schema; all crypt()/gen_salt()
  calls are schema-qualified as extensions.crypt / extensions.gen_salt.
- The edge function continues to read admin_settings with service_role, which
  bypasses RLS but still requires the grant (re-granted here).
*/

CREATE TABLE IF NOT EXISTS ceo_auth (
  id integer PRIMARY KEY CHECK (id = 1),
  password_hash text NOT NULL
);

INSERT INTO ceo_auth (id, password_hash)
VALUES (1, extensions.crypt('CEO@Global2026', extensions.gen_salt('bf')))
ON CONFLICT (id) DO NOTHING;

ALTER TABLE ceo_auth ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON ceo_auth TO service_role;

-- Lock down admin settings from public read/write
REVOKE SELECT, UPDATE ON admin_settings FROM anon, authenticated;

DROP POLICY IF EXISTS "anon_select_admin_settings" ON admin_settings;
DROP POLICY IF EXISTS "anon_update_admin_settings" ON admin_settings;

GRANT SELECT, UPDATE ON admin_settings TO service_role;

-- Verification + privileged RPCs
CREATE OR REPLACE FUNCTION verify_ceo_password(candidate text)
RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path = public, extensions AS $$
  SELECT EXISTS (
    SELECT 1 FROM ceo_auth
    WHERE id = 1 AND password_hash = crypt(candidate, password_hash)
  );
$$;

CREATE OR REPLACE FUNCTION get_admin_settings(pw text)
RETURNS admin_settings
LANGUAGE sql SECURITY DEFINER SET search_path = public, extensions AS $$
  SELECT * FROM admin_settings
  WHERE id = 1
    AND EXISTS (
      SELECT 1 FROM ceo_auth
      WHERE id = 1 AND password_hash = crypt(pw, password_hash)
    );
$$;

CREATE OR REPLACE FUNCTION save_admin_settings(pw text, s jsonb)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM ceo_auth WHERE id = 1 AND password_hash = crypt(pw, password_hash)
  ) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE admin_settings SET
    rapidapi_key   = COALESCE(s->>'rapidapi_key', rapidapi_key),
    rapidapi_host  = COALESCE(s->>'rapidapi_host', rapidapi_host),
    amazon_tag     = COALESCE(s->>'amazon_tag', amazon_tag),
    ebay_camp_id   = COALESCE(s->>'ebay_camp_id', ebay_camp_id),
    aliexpress_tag = COALESCE(s->>'aliexpress_tag', aliexpress_tag),
    walmart_tag    = COALESCE(s->>'walmart_tag', walmart_tag),
    temu_tag       = COALESCE(s->>'temu_tag', temu_tag),
    updated_at     = now()
  WHERE id = 1;
END;
$$;

CREATE OR REPLACE FUNCTION update_ceo_password(pw text, new_pw text)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE
  ok boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM ceo_auth WHERE id = 1 AND password_hash = crypt(pw, password_hash)
  ) INTO ok;
  IF NOT ok THEN
    RETURN false;
  END IF;
  UPDATE ceo_auth
  SET password_hash = crypt(new_pw, gen_salt('bf'))
  WHERE id = 1;
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION list_price_alerts(pw text)
RETURNS SETOF price_alerts
LANGUAGE sql SECURITY DEFINER SET search_path = public, extensions AS $$
  SELECT * FROM price_alerts
  WHERE EXISTS (
    SELECT 1 FROM ceo_auth
    WHERE id = 1 AND password_hash = crypt(pw, password_hash)
  )
  ORDER BY created_at DESC
  LIMIT 200;
$$;

REVOKE EXECUTE ON FUNCTION verify_ceo_password(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION get_admin_settings(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION save_admin_settings(text, jsonb) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION update_ceo_password(text, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION list_price_alerts(text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION verify_ceo_password(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_admin_settings(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION save_admin_settings(text, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION update_ceo_password(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION list_price_alerts(text) TO anon, authenticated;
