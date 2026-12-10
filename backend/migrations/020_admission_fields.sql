-- Extra admission enquiry fields. Safe to re-run.
SET @s := IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'admissions' AND column_name = 'relationship') = 0,
  'ALTER TABLE admissions ADD COLUMN relationship VARCHAR(30) NOT NULL DEFAULT '''', ADD COLUMN state VARCHAR(80) NOT NULL DEFAULT '''', ADD COLUMN city VARCHAR(80) NOT NULL DEFAULT '''', ADD COLUMN curriculum VARCHAR(30) NOT NULL DEFAULT ''''', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
