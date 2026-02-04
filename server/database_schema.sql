-- Pastikan database dipilih
USE db_absensi;

-- ==========================================
-- 1. Tabel Users (Pengguna Sistem)
-- ==========================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- Password harus dalam bentuk Hash (Bcrypt)
    role ENUM('admin', 'hr', 'karyawan') DEFAULT 'karyawan',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ==========================================
-- 2. Tabel Work Schedules (Jadwal Kerja)
-- ==========================================
CREATE TABLE IF NOT EXISTS work_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shift_name VARCHAR(50) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    late_tolerance_minutes INT DEFAULT 15, -- Toleransi keterlambatan dalam menit
    is_default BOOLEAN DEFAULT FALSE
);

-- ==========================================
-- 3. Tabel Employees (Data Karyawan)
-- ==========================================
CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE, -- Relasi ke tabel users (untuk login)
    nip VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    position VARCHAR(50),
    department VARCHAR(50),
    phone VARCHAR(15),
    join_date DATE,
    schedule_id INT, -- Relasi ke jadwal kerja
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (schedule_id) REFERENCES work_schedules(id) ON DELETE SET NULL
);

-- ==========================================
-- 4. Tabel Attendance Logs (Log Absensi)
-- ==========================================
CREATE TABLE IF NOT EXISTS attendance_logs (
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
);

-- ==========================================
-- 5. Tabel Holidays (Hari Libur)
-- ==========================================
CREATE TABLE IF NOT EXISTS holidays (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL UNIQUE,
    description VARCHAR(100) NOT NULL
);

-- ==========================================
-- SEED DATA (Data Awal)
-- ==========================================

-- 1. Insert Jadwal Regular (08:00 - 17:00)
INSERT INTO work_schedules (shift_name, start_time, end_time, late_tolerance_minutes, is_default)
VALUES ('Regular', '08:00:00', '17:00:00', 15, TRUE);

-- Catatan:
-- Untuk insert User Admin, sebaiknya dilakukan melalui API Register atau Script Seeding Node.js
-- karena password harus di-hash menggunakan Bcrypt agar bisa login.
-- Jika dipaksa insert raw string di SQL, login akan gagal.
