-- Online registration (separate from the admission enquiry): form data, Razorpay payment, acknowledgement. Safe to re-run.
CREATE TABLE IF NOT EXISTS registrations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  registration_no VARCHAR(30) NULL UNIQUE,
  ack_token CHAR(32) NOT NULL UNIQUE,
  session VARCHAR(20) NOT NULL DEFAULT '',
  branch VARCHAR(100) NOT NULL DEFAULT '',
  class_name VARCHAR(30) NOT NULL,
  student_name VARCHAR(150) NOT NULL,
  dob DATE NOT NULL,
  gender VARCHAR(20) NOT NULL DEFAULT '',
  caste VARCHAR(30) NOT NULL DEFAULT '',
  religion VARCHAR(30) NOT NULL DEFAULT '',
  photo_url VARCHAR(500) NOT NULL DEFAULT '',
  father_name VARCHAR(150) NOT NULL DEFAULT '',
  mother_name VARCHAR(150) NOT NULL DEFAULT '',
  father_qualification VARCHAR(150) NOT NULL DEFAULT '',
  mother_qualification VARCHAR(150) NOT NULL DEFAULT '',
  father_occupation VARCHAR(80) NOT NULL DEFAULT '',
  mother_occupation VARCHAR(80) NOT NULL DEFAULT '',
  father_occupation_details VARCHAR(300) NOT NULL DEFAULT '',
  mother_occupation_details VARCHAR(300) NOT NULL DEFAULT '',
  father_income VARCHAR(20) NOT NULL DEFAULT '',
  mother_income VARCHAR(20) NOT NULL DEFAULT '',
  mobile VARCHAR(15) NOT NULL,
  contact_number VARCHAR(20) NOT NULL DEFAULT '',
  email VARCHAR(150) NOT NULL DEFAULT '',
  present_address TEXT,
  permanent_address TEXT,
  siblings VARCHAR(500) NOT NULL DEFAULT '',
  stays_with VARCHAR(50) NOT NULL DEFAULT '',
  amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  payment_status ENUM('pending','paid','failed','not_required') NOT NULL DEFAULT 'pending',
  razorpay_order_id VARCHAR(60) NULL UNIQUE,
  razorpay_payment_id VARCHAR(60) NOT NULL DEFAULT '',
  paid_at TIMESTAMP NULL,
  whatsapp_status VARCHAR(30) NOT NULL DEFAULT '',
  whatsapp_error VARCHAR(300) NOT NULL DEFAULT '',
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Fee 0 = no payment step. Set the real fee in Admin -> Admission -> Online Registration -> Fee & Session.
INSERT INTO site_settings (`key`, `value`) VALUES ('registration_fee', '0'), ('registration_session', '2026-2027')
  ON DUPLICATE KEY UPDATE `key` = `key`;

INSERT INTO pages (slug, title, subtitle, body, layout) VALUES ('admission/enquiry', 'Admission Enquiry', 'Tell us about your child and we will get in touch', '', 'admission')
  ON DUPLICATE KEY UPDATE slug = slug;
UPDATE pages SET layout = 'registration' WHERE slug = 'admission/online-registration';
