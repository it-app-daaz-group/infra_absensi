-- ========================================================
-- Skema Database Lengkap untuk TiDB Cloud (MySQL Compatible)
-- Aplikasi Absensi
-- ========================================================

-- Pastikan menggunakan database yang benar
-- CREATE DATABASE IF NOT EXISTS db_absensi;
-- USE db_absensi;

-- Matikan check foreign key sementara untuk memudahkan drop/create
SET FOREIGN_KEY_CHECKS = 0;

-- ==========================================
-- 1. Tabel Roles (Peran)
-- ==========================================
DROP TABLE IF EXISTS roles;
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255)
) ENGINE=InnoDB;

-- ==========================================
-- 2. Tabel Permissions (Hak Akses)
-- ==========================================
DROP TABLE IF EXISTS permissions;
CREATE TABLE permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255)
) ENGINE=InnoDB;

-- ==========================================
-- 3. Tabel Role Permissions (Relasi Many-to-Many Role & Permission)
-- ==========================================
DROP TABLE IF EXISTS role_permissions;
CREATE TABLE role_permissions (
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ==========================================
-- 4. Tabel Departments (Departemen)
-- ==========================================
DROP TABLE IF EXISTS departments;
CREATE TABLE departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
) ENGINE=InnoDB;

-- ==========================================
-- 5. Tabel Work Schedules (Jadwal Kerja)
-- ==========================================
DROP TABLE IF EXISTS work_schedules;
CREATE TABLE work_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shift_name VARCHAR(50) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    late_tolerance_minutes INT DEFAULT 15,
    is_default BOOLEAN DEFAULT FALSE
) ENGINE=InnoDB;

-- ==========================================
-- 6. Tabel Users (Pengguna Sistem)
-- ==========================================
DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'hr', 'karyawan') DEFAULT 'karyawan', -- Legacy field
    role_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ==========================================
-- 7. Tabel Employees (Data Karyawan)
-- ==========================================
DROP TABLE IF EXISTS employees;
CREATE TABLE employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    nip VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    position VARCHAR(50),
    department VARCHAR(50), -- Legacy field
    department_id INT,
    phone VARCHAR(15),
    join_date DATE,
    schedule_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    FOREIGN KEY (schedule_id) REFERENCES work_schedules(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ==========================================
-- 8. Tabel Attendance Logs (Log Absensi)
-- ==========================================
DROP TABLE IF EXISTS attendance_logs;
CREATE TABLE attendance_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    date DATE NOT NULL,
    check_in_time DATETIME,
    check_out_time DATETIME,
    status ENUM('hadir', 'sakit', 'izin', 'alpha', 'terlambat') DEFAULT 'alpha',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ==========================================
-- 9. Tabel Leave Requests (Pengajuan Cuti/Izin)
-- ==========================================
DROP TABLE IF EXISTS leave_requests;
CREATE TABLE leave_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    leave_type ENUM('sakit', 'izin', 'cuti_tahunan', 'lainnya') NOT NULL,
    reason TEXT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    document_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ==========================================
-- 10. Tabel Audit Logs (Log Aktivitas)
-- ==========================================
DROP TABLE IF EXISTS audit_logs;
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(50) NOT NULL,
    entity VARCHAR(50) NOT NULL,
    entity_id VARCHAR(50),
    old_values TEXT,
    new_values TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ==========================================
-- 11. Tabel Holidays (Hari Libur)
-- ==========================================
DROP TABLE IF EXISTS holidays;
CREATE TABLE holidays (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL UNIQUE,
    description VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- Hidupkan kembali check foreign key
SET FOREIGN_KEY_CHECKS = 1;

-- ==========================================
-- SEED DATA (Data Awal)
-- ==========================================

-- 1. Seed Roles
INSERT INTO roles (name, description) VALUES
('Admin', 'Administrator dengan akses penuh'),
('HR', 'Human Resources dengan akses manajemen karyawan'),
('Employee', 'Karyawan biasa');

-- 2. Seed Work Schedules
INSERT INTO work_schedules (shift_name, start_time, end_time, late_tolerance_minutes, is_default) VALUES
('Regular', '08:00:00', '17:00:00', 15, TRUE);

-- 3. Seed Departments (Contoh)
INSERT INTO departments (department_name, description) VALUES
('IT', 'Information Technology'),
('HRD', 'Human Resources Department'),
('Finance', 'Keuangan');

-- 4. Seed Permissions (Contoh Dasar)
INSERT INTO permissions (name, description) VALUES
('view_dashboard', 'Melihat dashboard'),
('manage_users', 'Mengelola user'),
('manage_employees', 'Mengelola karyawan'),
('manage_attendance', 'Mengelola absensi');

-- 5. Seed Role Permissions (Admin gets all)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'Admin';

-- Catatan Penting:
-- User Admin default sebaiknya dibuat melalui aplikasi agar password ter-hash dengan benar.
-- Namun jika diperlukan untuk testing awal, Anda bisa memasukkan user dengan password hash yang sudah diketahui.
-- Contoh Hash untuk password 'admin123' (bcrypt): $2a$10$X7.p... (ini hanya contoh, generate hash yang valid!)
