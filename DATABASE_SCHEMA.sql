-- GearGuard Database Schema
-- This file documents the database structure
-- Note: Sequelize will auto-create these tables, but this serves as documentation

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'manager', 'technician') NOT NULL DEFAULT 'technician',
  team_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES maintenance_teams(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_email (email),
  INDEX idx_team (team_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Maintenance Teams Table
CREATE TABLE IF NOT EXISTS maintenance_teams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  team_name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_team_name (team_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Equipment Table
CREATE TABLE IF NOT EXISTS equipment (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  serial_number VARCHAR(100) NOT NULL UNIQUE,
  department VARCHAR(100),
  assigned_employee VARCHAR(100),
  purchase_date DATE,
  warranty_expiry DATE,
  location VARCHAR(200),
  maintenance_team_id INT,
  default_technician_id INT,
  is_scrapped BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (maintenance_team_id) REFERENCES maintenance_teams(id) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (default_technician_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_serial_number (serial_number),
  INDEX idx_team (maintenance_team_id),
  INDEX idx_technician (default_technician_id),
  INDEX idx_scrapped (is_scrapped)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Maintenance Requests Table
CREATE TABLE IF NOT EXISTS maintenance_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject VARCHAR(200) NOT NULL,
  type ENUM('CORRECTIVE', 'PREVENTIVE') NOT NULL DEFAULT 'CORRECTIVE',
  equipment_id INT NOT NULL,
  maintenance_team_id INT NOT NULL,
  assigned_technician_id INT,
  scheduled_date DATE,
  duration_hours DECIMAL(10,2),
  status ENUM('NEW', 'IN_PROGRESS', 'REPAIRED', 'SCRAP') NOT NULL DEFAULT 'NEW',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (maintenance_team_id) REFERENCES maintenance_teams(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (assigned_technician_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_equipment (equipment_id),
  INDEX idx_team (maintenance_team_id),
  INDEX idx_technician (assigned_technician_id),
  INDEX idx_status (status),
  INDEX idx_type (type),
  INDEX idx_scheduled_date (scheduled_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sample Data (Optional - for testing)
-- You can uncomment and modify these for initial setup

-- INSERT INTO maintenance_teams (team_name) VALUES 
-- ('Electrical Team'),
-- ('Mechanical Team'),
-- ('IT Support Team');

-- INSERT INTO users (name, email, password, role, team_id) VALUES
-- ('Admin User', 'admin@gearguard.com', '$2a$10$...', 'admin', NULL),
-- ('Manager User', 'manager@gearguard.com', '$2a$10$...', 'manager', 1),
-- ('Technician User', 'tech@gearguard.com', '$2a$10$...', 'technician', 1);

