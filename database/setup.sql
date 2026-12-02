-- ============================================================
-- STUDENT COMPANION - CLEAN FRESH SETUP
-- This drops the old database and rebuilds everything cleanly
-- ============================================================

DROP DATABASE IF EXISTS student_companion;
CREATE DATABASE student_companion CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_companion;

-- ============================================================
-- TABLE 1: UNIVERSITIES
-- ============================================================
CREATE TABLE universities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  short_name VARCHAR(50),
  country VARCHAR(100),
  city VARCHAR(100),
  website VARCHAR(200),
  logo_url VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 2: USERS
-- ============================================================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  university_id INT,
  email VARCHAR(191) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('student','residence_officer','admin','system_admin') DEFAULT 'student',
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 3: PROFILES
-- ============================================================
CREATE TABLE profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  date_of_birth DATE,
  gender VARCHAR(50),
  phone VARCHAR(20),
  profile_photo_url VARCHAR(200),
  bio TEXT,
  course_of_study VARCHAR(200),
  year_of_study INT,
  graduation_year INT,
  student_number VARCHAR(100),
  is_profile_complete TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 4: PREFERENCES (Matching Algorithm)
-- ============================================================
CREATE TABLE preferences (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  sleep_time VARCHAR(50),
  wake_time VARCHAR(50),
  study_habit VARCHAR(100),
  study_time VARCHAR(50),
  cleanliness_level INT,
  social_preference VARCHAR(50),
  noise_tolerance VARCHAR(50),
  visitor_preference VARCHAR(100),
  smoking_preference VARCHAR(50),
  pet_preference VARCHAR(50),
  hobbies TEXT,
  personality_type VARCHAR(50),
  preferred_gender VARCHAR(50),
  preferred_study_habit VARCHAR(100),
  preferred_sleep_time VARCHAR(50),
  preferred_cleanliness INT,
  shared_spaces_preference TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 5: RESIDENCES
-- ============================================================
CREATE TABLE residences (
  id INT AUTO_INCREMENT PRIMARY KEY,
  university_id INT,
  name VARCHAR(200) NOT NULL,
  address TEXT,
  total_rooms INT,
  gender_restriction VARCHAR(50) DEFAULT 'No Restriction',
  description TEXT,
  photo_url VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 6: ROOMS
-- ============================================================
CREATE TABLE rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  residence_id INT NOT NULL,
  room_number VARCHAR(20) NOT NULL,
  floor INT,
  capacity INT DEFAULT 2,
  current_occupancy INT DEFAULT 0,
  room_type VARCHAR(20) DEFAULT 'Double',
  is_available TINYINT(1) DEFAULT 1,
  monthly_cost DECIMAL(10,2),
  amenities TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (residence_id) REFERENCES residences(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 7: ROOM ASSIGNMENTS
-- ============================================================
CREATE TABLE room_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_id INT NOT NULL,
  user_id INT NOT NULL UNIQUE,
  start_date DATE,
  end_date DATE,
  status VARCHAR(20) DEFAULT 'Active',
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 8: ROOMMATE MATCHES
-- ============================================================
CREATE TABLE roommate_matches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_a_id INT NOT NULL,
  student_b_id INT NOT NULL,
  compatibility_score DECIMAL(5,2),
  match_reasons TEXT,
  conflict_flags TEXT,
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_pair (student_a_id, student_b_id),
  FOREIGN KEY (student_a_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (student_b_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 9: ROOMMATE REQUESTS
-- ============================================================
CREATE TABLE roommate_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  compatibility_score DECIMAL(5,2),
  message TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY no_duplicates (sender_id, receiver_id),
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 10: CONFIRMED ROOMMATES
-- ============================================================
CREATE TABLE confirmed_roommates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_a_id INT NOT NULL,
  student_b_id INT NOT NULL,
  confirmed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  agreement_signed TINYINT(1) DEFAULT 0,
  quiet_hours VARCHAR(100) DEFAULT '22:00 - 07:00',
  cleaning_schedule VARCHAR(200) DEFAULT 'Alternate weeks (Sunday evening)',
  guest_policy VARCHAR(200) DEFAULT 'Notify roommate 24h in advance; no weekday overnight guests',
  shared_expenses TEXT,
  student_a_signed TINYINT(1) DEFAULT 0,
  student_b_signed TINYINT(1) DEFAULT 0,
  FOREIGN KEY (student_a_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (student_b_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 15: IN-APP MESSAGES (Roommate Chat)
-- ============================================================
CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  body TEXT NOT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 16: MAINTENANCE REQUESTS (Residence Fix-It Tracker)
-- ============================================================
CREATE TABLE maintenance_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  room_number VARCHAR(50),
  category VARCHAR(100) NOT NULL,
  urgency VARCHAR(20) DEFAULT 'Normal',
  description TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'open',
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 17: STUDENT TASKS (Assignment & Deadline Planner)
-- ============================================================
CREATE TABLE student_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  course_code VARCHAR(50),
  due_date DATE,
  priority VARCHAR(20) DEFAULT 'Medium',
  is_done TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 11: TIMETABLE
-- ============================================================
CREATE TABLE timetable (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  subject_name VARCHAR(200) NOT NULL,
  subject_code VARCHAR(50),
  day_of_week VARCHAR(20),
  start_time TIME,
  end_time TIME,
  venue VARCHAR(200),
  lecturer VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 12: ANNOUNCEMENTS
-- ============================================================
CREATE TABLE announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  university_id INT,
  posted_by INT,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  category VARCHAR(100),
  is_pinned TINYINT(1) DEFAULT 0,
  expires_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE,
  FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 13: EVENTS
-- ============================================================
CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  university_id INT,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  venue VARCHAR(200),
  event_date DATE,
  start_time TIME,
  end_time TIME,
  organizer VARCHAR(200),
  is_free TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 14: CONFLICT REPORTS
-- ============================================================
CREATE TABLE conflict_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reporter_id INT NOT NULL,
  reported_user_id INT NOT NULL,
  category VARCHAR(100),
  description TEXT,
  status VARCHAR(20) DEFAULT 'open',
  resolved_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME,
  FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (reported_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- INSERT DEFAULT DEMO UNIVERSITY
-- ============================================================
INSERT INTO universities (name, short_name, country, city, website)
VALUES ('Demo University', 'DEMO', 'South Africa', 'Johannesburg', 'https://demo.university.ac.za');

-- ============================================================
SELECT 'SUCCESS: All 14 tables created!' AS Result;
-- ============================================================
