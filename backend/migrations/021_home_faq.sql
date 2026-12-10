-- FAQ section on the home page (edit in Admin → Home → FAQ). Safe to re-run.
INSERT INTO pages (slug, title, subtitle, body, layout) VALUES ('home-faq', 'Frequently Asked Questions', 'Quick answers for parents', '', 'faq')
  ON DUPLICATE KEY UPDATE slug = slug;
INSERT INTO page_items (page_slug, title, description, sort_order)
SELECT * FROM (
  SELECT 'home-faq' AS page_slug, 'Which board is the school affiliated to?' AS title, 'Adarsh Vidya Mandir is affiliated to CBSE.' AS description, 1 AS sort_order
  UNION ALL SELECT 'home-faq', 'Which classes does the school offer?', 'We offer classes from Pre-Primary (Nursery) up to Class 10.', 2
  UNION ALL SELECT 'home-faq', 'How can I apply for admission?', 'Fill in the Admission Enquiry form on this website, or visit the school office. Our team will contact you with the next steps.', 3
  UNION ALL SELECT 'home-faq', 'Where can I see the fee structure?', 'Open Admission → Fee Structure in the menu, or contact the school office.', 4
  UNION ALL SELECT 'home-faq', 'Where is the school located?', 'Sikanderpur, Gaushala Campus, Near Rani Sati Mandir, Muzaffarpur.', 5
  UNION ALL SELECT 'home-faq', 'How can I contact the school?', 'Call +91 9430051629 or email avm.smfp@gmail.com.', 6
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM page_items WHERE page_slug = 'home-faq');
