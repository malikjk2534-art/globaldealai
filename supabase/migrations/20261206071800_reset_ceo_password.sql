/*
# Reset CEO password to default and harden save error path

1. Summary
- The stored CEO password hash does not match the default password, and the
  login screen was not persisting the typed password for subsequent RPC calls,
  so every Save attempt sent an empty password and was rejected ("Could not
  save"). This migration resets the password to the documented default
  CEO@Global2026 so the CEO can sign in again. The frontend now stores the
  verified password in the session and passes it to save/get RPCs.

2. Security
- admin_settings RLS stays fully locked: NO public INSERT/UPDATE policies are
  added. Writes happen only through the SECURITY DEFINER save_admin_settings
  RPC, which verifies the CEO password inside the function. Opening table
  writes to anon would expose the RapidAPI key and affiliate tags publicly.
- Password is stored only as a bcrypt hash.
*/

UPDATE ceo_auth
SET password_hash = extensions.crypt('CEO@Global2026', extensions.gen_salt('bf'))
WHERE id = 1;
