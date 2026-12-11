-- Transfer Certificate applications, status tracking and verification. Safe to re-run.
CREATE TABLE IF NOT EXISTS tc_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  application_no VARCHAR(20) NOT NULL UNIQUE,
  student_name VARCHAR(150) NOT NULL,
  parent_name VARCHAR(150) NOT NULL DEFAULT '',
  admission_no VARCHAR(50) NOT NULL DEFAULT '',
  class_name VARCHAR(30) NOT NULL DEFAULT '',
  dob DATE NOT NULL,
  phone VARCHAR(30) NOT NULL DEFAULT '',
  email VARCHAR(150) NOT NULL DEFAULT '',
  reason VARCHAR(500) NOT NULL DEFAULT '',
  status ENUM('pending','processing','approved','issued','rejected') NOT NULL DEFAULT 'pending',
  remarks VARCHAR(500) NOT NULL DEFAULT '',
  tc_number VARCHAR(50) NULL UNIQUE,
  issue_date DATE NULL,
  file_url VARCHAR(500) NOT NULL DEFAULT '',
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
