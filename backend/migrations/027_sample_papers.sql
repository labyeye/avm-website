-- Sample Papers page (year-wise subject papers to download). Safe to re-run.
INSERT INTO pages (slug, title, subtitle, body, layout) VALUES ('sample-papers', 'Board Sample Papers (STD X)', 'Download subject-wise sample papers, year by year', '', 'papers')
  ON DUPLICATE KEY UPDATE slug = slug;
