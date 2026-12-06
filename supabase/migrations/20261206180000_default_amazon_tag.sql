-- Fill an empty Amazon Associates tag with the site tag.
-- A custom tag already saved in admin_settings is left unchanged.

UPDATE admin_settings
SET amazon_tag = 'globaldeala0c-20',
    updated_at = now()
WHERE id = 1
  AND btrim(amazon_tag) = '';

ALTER TABLE admin_settings
  ALTER COLUMN amazon_tag SET DEFAULT 'globaldeala0c-20';
