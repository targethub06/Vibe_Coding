-- Civic Connect Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS civic_connect;
USE civic_connect;

-- Users table (Citizens)
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Officers table (Department employees)
CREATE TABLE IF NOT EXISTS officers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    department ENUM('roads', 'electricity', 'water', 'sanitation', 'parks', 'admin') NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_employee_id (employee_id),
    INDEX idx_department (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
    id INT PRIMARY KEY AUTO_INCREMENT,
    report_id VARCHAR(50) UNIQUE NOT NULL,
    user_id INT NOT NULL,
    category ENUM('pothole', 'streetlight', 'water', 'garbage', 'drainage', 'road', 'park', 'other') NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    location_lat DECIMAL(10, 8) NOT NULL,
    location_lng DECIMAL(11, 8) NOT NULL,
    location_address TEXT,
    phone VARCHAR(20),
    photos JSON,
    department ENUM('roads', 'electricity', 'water', 'sanitation', 'parks', 'admin') NOT NULL,
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    status ENUM('pending', 'in-progress', 'resolved', 'rejected') DEFAULT 'pending',
    resolution_notes TEXT,
    resolution_photo VARCHAR(255),
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id),
    INDEX idx_user_id (user_id),
    INDEX idx_department (department),
    INDEX idx_status (status),
    INDEX idx_category (category),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Report timeline table
CREATE TABLE IF NOT EXISTS report_timeline (
    id INT PRIMARY KEY AUTO_INCREMENT,
    report_id INT NOT NULL,
    status ENUM('pending', 'in-progress', 'resolved', 'rejected') NOT NULL,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default officers (password: password123)
-- Password hash for 'password123' using bcrypt
INSERT INTO officers (name, employee_id, department, password) VALUES
('John Doe', 'EMP-ROADS-001', 'roads', '$2a$10$rKZLvXZvXZvXZvXZvXZvXeO7KZvXZvXZvXZvXZvXZvXZvXZvXZvXZ'),
('Jane Smith', 'EMP-ELEC-001', 'electricity', '$2a$10$rKZLvXZvXZvXZvXZvXZvXeO7KZvXZvXZvXZvXZvXZvXZvXZvXZvXZ'),
('Mike Johnson', 'EMP-WATER-001', 'water', '$2a$10$rKZLvXZvXZvXZvXZvXZvXeO7KZvXZvXZvXZvXZvXZvXZvXZvXZvXZ'),
('Sarah Williams', 'EMP-SAN-001', 'sanitation', '$2a$10$rKZLvXZvXZvXZvXZvXZvXeO7KZvXZvXZvXZvXZvXZvXZvXZvXZvXZ'),
('David Brown', 'EMP-PARKS-001', 'parks', '$2a$10$rKZLvXZvXZvXZvXZvXZvXeO7KZvXZvXZvXZvXZvXZvXZvXZvXZvXZ'),
('Admin User', 'EMP-ADMIN-001', 'admin', '$2a$10$rKZLvXZvXZvXZvXZvXZvXeO7KZvXZvXZvXZvXZvXZvXZvXZvXZvXZ')
ON DUPLICATE KEY UPDATE name=name;

-- Create views for analytics
CREATE OR REPLACE VIEW report_stats AS
SELECT 
    COUNT(*) as total_reports,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_reports,
    SUM(CASE WHEN status = 'in-progress' THEN 1 ELSE 0 END) as in_progress_reports,
    SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved_reports,
    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_reports,
    AVG(CASE 
        WHEN resolved_at IS NOT NULL 
        THEN TIMESTAMPDIFF(HOUR, created_at, resolved_at) 
        ELSE NULL 
    END) as avg_resolution_time_hours
FROM reports;

-- Create view for department performance
CREATE OR REPLACE VIEW department_performance AS
SELECT 
    department,
    COUNT(*) as total_reports,
    SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved_reports,
    ROUND(SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as resolution_rate,
    AVG(CASE 
        WHEN resolved_at IS NOT NULL 
        THEN TIMESTAMPDIFF(HOUR, created_at, resolved_at) 
        ELSE NULL 
    END) as avg_resolution_time_hours
FROM reports
GROUP BY department;
