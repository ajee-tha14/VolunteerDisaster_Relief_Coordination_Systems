-- ============================================================================
-- Volunteer Disaster Relief Coordination System - Safe MySQL 8.0 Migration
-- Database: volunteer_disaster
-- Non-destructive: preserves existing tables, keys, and records.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS volunteer_disaster
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE volunteer_disaster;

-- Helper procedure for idempotent column additions in MySQL 8.0
DROP PROCEDURE IF EXISTS sp_add_col_if_missing;
DELIMITER $$
CREATE PROCEDURE sp_add_col_if_missing(
  IN tbl VARCHAR(64),
  IN col VARCHAR(64),
  IN col_def TEXT
)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = tbl AND column_name = col
  ) THEN
    SET @sql_stmt = CONCAT('ALTER TABLE `', tbl, '` ADD COLUMN `', col, '` ', col_def);
    PREPARE stmt FROM @sql_stmt;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

-- 1. Users (create if new, or extend existing legacy table non-destructively)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY email (email)
) ENGINE=InnoDB;

CALL sp_add_col_if_missing('users', 'status', "VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'");
CALL sp_add_col_if_missing('users', 'created_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP');
CALL sp_add_col_if_missing('users', 'updated_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

-- 2. Volunteer Profiles
CREATE TABLE IF NOT EXISTS volunteer_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  phone VARCHAR(20) NULL,
  location VARCHAR(100) NULL,
  skills TEXT NULL,
  availability VARCHAR(50) DEFAULT 'AVAILABLE',
  experience TEXT NULL,
  experience_years INT NOT NULL DEFAULT 0,
  verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_profile (user_id),
  CONSTRAINT volunteer_profiles_ibfk_1 FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CALL sp_add_col_if_missing('volunteer_profiles', 'experience_years', 'INT NOT NULL DEFAULT 0');
CALL sp_add_col_if_missing('volunteer_profiles', 'verification_status', "VARCHAR(30) NOT NULL DEFAULT 'PENDING'");
CALL sp_add_col_if_missing('volunteer_profiles', 'created_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP');
CALL sp_add_col_if_missing('volunteer_profiles', 'updated_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

-- 3. Disasters
CREATE TABLE IF NOT EXISTS disasters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  disaster_type VARCHAR(100) NOT NULL,
  severity VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
  start_date DATE NOT NULL,
  location VARCHAR(255) NOT NULL,
  description TEXT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_disasters_status_severity (status, severity)
) ENGINE=InnoDB;

-- 4. Affected Areas (with Priority Scoring)
CREATE TABLE IF NOT EXISTS affected_areas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  disaster_id INT NOT NULL,
  area_name VARCHAR(160) NOT NULL,
  location VARCHAR(255) NOT NULL,
  population_affected INT NOT NULL DEFAULT 0,
  severity_score INT NOT NULL DEFAULT 5,
  urgency_score INT NOT NULL DEFAULT 5,
  priority_score DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  priority_level VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
  required_support TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_area_disaster FOREIGN KEY (disaster_id) REFERENCES disasters(id) ON DELETE CASCADE,
  INDEX idx_areas_disaster_priority (disaster_id, priority_level)
) ENGINE=InnoDB;

-- 5. Relief Tasks (create if new, or extend legacy table non-destructively)
CREATE TABLE IF NOT EXISTS relief_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT NULL,
  location VARCHAR(150) NULL,
  time VARCHAR(100) NULL,
  volunteers_needed INT NULL DEFAULT 1,
  area_id INT NULL,
  created_by INT NULL,
  required_skill VARCHAR(150) NOT NULL DEFAULT 'General Relief',
  priority VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
  status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
  due_date DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CALL sp_add_col_if_missing('relief_tasks', 'area_id', 'INT NULL');
CALL sp_add_col_if_missing('relief_tasks', 'created_by', 'INT NULL');
CALL sp_add_col_if_missing('relief_tasks', 'required_skill', "VARCHAR(150) NOT NULL DEFAULT 'General Relief'");
CALL sp_add_col_if_missing('relief_tasks', 'priority', "VARCHAR(30) NOT NULL DEFAULT 'MEDIUM'");
CALL sp_add_col_if_missing('relief_tasks', 'status', "VARCHAR(30) NOT NULL DEFAULT 'OPEN'");
CALL sp_add_col_if_missing('relief_tasks', 'due_date', 'DATETIME NULL');
CALL sp_add_col_if_missing('relief_tasks', 'created_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP');
CALL sp_add_col_if_missing('relief_tasks', 'updated_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

-- 6. Task Assignments (preserves legacy user_id + task_id link and adds progress fields)
CREATE TABLE IF NOT EXISTS task_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  task_id INT NOT NULL,
  volunteer_id INT NULL,
  assigned_by INT NULL,
  status VARCHAR(50) DEFAULT 'ACCEPTED',
  progress_percent INT NOT NULL DEFAULT 0,
  progress_notes TEXT NULL,
  assigned_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  accepted_at TIMESTAMP NULL,
  completed_at TIMESTAMP NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_volunteer_task (user_id, task_id),
  CONSTRAINT task_assignments_ibfk_1 FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT task_assignments_ibfk_2 FOREIGN KEY (task_id) REFERENCES relief_tasks(id)
) ENGINE=InnoDB;

CALL sp_add_col_if_missing('task_assignments', 'volunteer_id', 'INT NULL');
CALL sp_add_col_if_missing('task_assignments', 'assigned_by', 'INT NULL');
CALL sp_add_col_if_missing('task_assignments', 'progress_percent', 'INT NOT NULL DEFAULT 0');
CALL sp_add_col_if_missing('task_assignments', 'progress_notes', 'TEXT NULL');
CALL sp_add_col_if_missing('task_assignments', 'accepted_at', 'TIMESTAMP NULL');
CALL sp_add_col_if_missing('task_assignments', 'completed_at', 'TIMESTAMP NULL');
CALL sp_add_col_if_missing('task_assignments', 'updated_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

-- 7. Resources
CREATE TABLE IF NOT EXISTS resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(100) NOT NULL,
  quantity_available INT NOT NULL DEFAULT 0,
  unit VARCHAR(40) NOT NULL DEFAULT 'units',
  minimum_threshold INT NOT NULL DEFAULT 10,
  storage_location VARCHAR(255) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_resource_name_location UNIQUE (name, storage_location),
  INDEX idx_resources_category_status (category, status)
) ENGINE=InnoDB;

-- 8. Resource Allocations
CREATE TABLE IF NOT EXISTS resource_allocations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  area_id INT NOT NULL,
  resource_id INT NOT NULL,
  allocated_by INT NOT NULL,
  quantity_requested INT NOT NULL,
  quantity_allocated INT NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'REQUESTED',
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_alloc_area FOREIGN KEY (area_id) REFERENCES affected_areas(id) ON DELETE CASCADE,
  CONSTRAINT fk_alloc_resource FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE RESTRICT,
  CONSTRAINT fk_alloc_user FOREIGN KEY (allocated_by) REFERENCES users(id),
  INDEX idx_alloc_area_status (area_id, status)
) ENGINE=InnoDB;

-- 9. SOS Alerts
CREATE TABLE IF NOT EXISTS sos_alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  volunteer_id INT NOT NULL,
  area_id INT NULL,
  location VARCHAR(255) NOT NULL,
  severity VARCHAR(30) NOT NULL DEFAULT 'CRITICAL',
  message TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
  resolved_by INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  CONSTRAINT fk_sos_volunteer FOREIGN KEY (volunteer_id) REFERENCES volunteer_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_sos_area FOREIGN KEY (area_id) REFERENCES affected_areas(id) ON DELETE SET NULL,
  CONSTRAINT fk_sos_resolver FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_sos_status_created (status, created_at)
) ENGINE=InnoDB;

-- 10. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(30) NOT NULL DEFAULT 'SYSTEM',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notifications_user_read (user_id, is_read, created_at)
) ENGINE=InnoDB;

-- Clean up temporary procedure
DROP PROCEDURE IF EXISTS sp_add_col_if_missing;
