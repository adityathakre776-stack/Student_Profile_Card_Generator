-- ===================================================
-- Student Card Generator — MySQL Database Setup
-- Run this script ONCE before starting the backend.
-- ===================================================

-- 1. Create the database
CREATE DATABASE IF NOT EXISTS student_card_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

-- 2. Use the database
USE student_card_db;

-- 3. The table will be auto-created by Hibernate (ddl-auto=update),
--    but you can manually create it if you prefer:

CREATE TABLE IF NOT EXISTS students (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    course      VARCHAR(120),
    skills      VARCHAR(200),
    college     VARCHAR(150),
    contact     VARCHAR(100),
    image_path  LONGTEXT      COMMENT 'Base64 data-URI of profile photo'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Done! The backend will connect to this database.
