-- Faculty: designation (Principal, PGT Mathematics, ...) separate from the category used for filtering. Safe to re-run.
SET @s := IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'page_items' AND column_name = 'designation') = 0,
  'ALTER TABLE page_items ADD COLUMN designation VARCHAR(150) NOT NULL DEFAULT ''''', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
