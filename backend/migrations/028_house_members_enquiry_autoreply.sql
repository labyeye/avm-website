-- House captain / vice captain details (class), admission-enquiry WhatsApp auto-reply, Events page banner. Safe to re-run.

-- House members: the student's class, shown on their detail page.
SET @s := IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'page_items' AND column_name = 'student_class') = 0,
  'ALTER TABLE page_items ADD COLUMN student_class VARCHAR(60) NOT NULL DEFAULT ''''', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- Enquiries: whether the auto-reply said "open" or "closed", and how the WhatsApp send went.
SET @s := IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'admissions' AND column_name = 'whatsapp_status') = 0,
  'ALTER TABLE admissions ADD COLUMN reply_type VARCHAR(10) NOT NULL DEFAULT '''', ADD COLUMN whatsapp_status VARCHAR(30) NOT NULL DEFAULT '''', ADD COLUMN whatsapp_error VARCHAR(300) NOT NULL DEFAULT ''''', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- Auto-reply is off until the school turns it on (Admin -> Admission -> Admission Enquiry -> Auto-reply).
INSERT INTO site_settings (`key`, `value`) VALUES
  ('admission_autoreply_enabled', 'false'),
  ('admission_open_classes', 'Nursery,KG,Class 1,Class 2,Class 3,Class 4,Class 5,Class 6,Class 7,Class 8,Class 9,Class 10,Class 11,Class 12'),
  ('admission_open_message', 'Thank you for your enquiry for {student}. Admissions for {class} are open. Our admission office will contact you shortly. - Adarsh Vidya Mandir'),
  ('admission_closed_message', 'Thank you for your enquiry for {student}. We are sorry, admissions for {class} are closed at the moment. Admissions are currently open for {open_classes}. - Adarsh Vidya Mandir'),
  ('events_banner', ''), ('events_heading', 'Events'), ('events_subheading', 'Celebrations, competitions and memories from AVM')
  ON DUPLICATE KEY UPDATE `key` = `key`;

-- House members: placeholder designations like 'Knowledge House — Captain' become plain 'House Captain' / 'Vice Captain' / 'House Master'.
UPDATE page_items SET subtitle = title
  WHERE page_slug LIKE 'pastoral/house-system/%' AND title IN ('House Master', 'House Captain', 'Vice Captain') AND subtitle LIKE '% — %';
