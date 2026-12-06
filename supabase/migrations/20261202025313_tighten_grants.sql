/*
# Tighten table grants (defense in depth)

1. Summary
- RLS already blocks all anon/authenticated access to `ceo_auth` (no policies
  exist) and blocks everything except alert inserts on `price_alerts`. This
  migration additionally revokes unneeded table-level grants so the browser
  roles hold only the minimum privileges.

2. Changes
- `ceo_auth`: revoke ALL from anon, authenticated (only service_role touches it).
- `admin_settings`: revoke INSERT, DELETE from anon, authenticated (they only
  ever had useless grants; SELECT and UPDATE were already revoked).
- `price_alerts`: revoke SELECT, UPDATE, DELETE from anon, authenticated —
  visitors may only INSERT alerts. CEO reads alerts through the
  list_price_alerts RPC, not the table.
*/

REVOKE ALL ON ceo_auth FROM anon, authenticated;

REVOKE INSERT, DELETE ON admin_settings FROM anon, authenticated;

REVOKE SELECT, UPDATE, DELETE ON price_alerts FROM anon, authenticated;
