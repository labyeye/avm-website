-- Admission Procedure: steps become editable items (with an icon each); the page text keeps only what follows them. Safe to re-run.
INSERT INTO page_items (page_slug, title, subtitle, description, sort_order)
SELECT * FROM (
  SELECT 'admission/procedure' AS page_slug, 'Enquiry' AS title, 'MessagesSquare' AS subtitle, 'Fill in the enquiry form or visit the school office.' AS description, 1 AS sort_order
  UNION ALL SELECT 'admission/procedure', 'Registration', 'ClipboardList', 'Complete the registration form and submit the required documents.', 2
  UNION ALL SELECT 'admission/procedure', 'Interaction', 'Users', 'The child and parents meet our admissions team.', 3
  UNION ALL SELECT 'admission/procedure', 'Confirmation', 'BadgeCheck', 'On selection, complete the fee payment to confirm the seat.', 4
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM page_items WHERE page_slug = 'admission/procedure');
UPDATE pages SET layout = 'process',
  body = IF(LOCATE('## Documents Required', body) > 0, SUBSTRING(body, LOCATE('## Documents Required', body)), body)
  WHERE slug = 'admission/procedure' AND layout <> 'process';
