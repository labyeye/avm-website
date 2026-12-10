-- Photo grid on sports pages + Vice Principal's message page. Safe to re-run.
SET @s := IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'pages' AND column_name = 'gallery') = 0,
  'ALTER TABLE pages ADD COLUMN gallery TEXT', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
INSERT INTO pages (slug, title, subtitle, body, layout) VALUES ('about-us/vice-principals-message', "Vice Principal's Message", '', '', 'profile')
  ON DUPLICATE KEY UPDATE slug = slug;
INSERT INTO page_items (page_slug, title, subtitle, image_url)
  SELECT 'about-us/vice-principals-message', 'Vice Principal', 'Vice Principal, Adarsh Vidya Mandir', '' FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM page_items WHERE page_slug = 'about-us/vice-principals-message');
