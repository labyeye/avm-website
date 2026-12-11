-- Faculty page under Academics, with a detail page per teacher. Safe to re-run.
SET @s := IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'page_items' AND column_name = 'qualification') = 0,
  'ALTER TABLE page_items ADD COLUMN qualification VARCHAR(300) NOT NULL DEFAULT '''', ADD COLUMN experience VARCHAR(100) NOT NULL DEFAULT '''', ADD COLUMN achievements TEXT', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
INSERT INTO pages (slug, title, subtitle, body, layout) VALUES ('academics/faculty', 'Our Faculty', 'Meet our teachers', '', 'faculty')
  ON DUPLICATE KEY UPDATE slug = slug;
