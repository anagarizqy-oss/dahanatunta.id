-- ============================================================================
-- DAHANATUNTA: Database MySQL untuk XAMPP / phpMyAdmin
-- Cara Import: Buat database bernama `dahanatunta_db` di phpMyAdmin -> Import file ini
-- ============================================================================

CREATE DATABASE IF NOT EXISTS dahanatunta_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dahanatunta_db;

CREATE TABLE IF NOT EXISTS sensor_nodes (
    node_id VARCHAR(20) PRIMARY KEY,
    sector_name VARCHAR(100) NOT NULL,
    node_role ENUM('PRIORITAS', 'PEMBANDING') NOT NULL,
    latitude DECIMAL(10, 6) NOT NULL,
    longitude DECIMAL(10, 6) NOT NULL,
    litter_type VARCHAR(100),
    litter_thickness_cm DECIMAL(5, 2),
    battery_pct INT DEFAULT 100,
    lora_rssi INT DEFAULT -75,
    status VARCHAR(30) DEFAULT 'NORMAL',
    last_seen VARCHAR(50) DEFAULT 'Baru saja'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sensor_readings (
    reading_id INT AUTO_INCREMENT PRIMARY KEY,
    node_id VARCHAR(20) NOT NULL,
    recorded_at VARCHAR(30) NOT NULL,
    temp_30cm DECIMAL(5, 2) NOT NULL,
    temp_10cm DECIMAL(5, 2) NOT NULL,
    temp_interface DECIMAL(5, 2) NOT NULL,
    soil_moisture_pct DECIMAL(5, 2) NOT NULL,
    co_ppm DECIMAL(7, 2) NOT NULL,
    is_late_packet TINYINT(1) DEFAULT 0,
    quality_flag VARCHAR(30) DEFAULT 'VALID',
    FOREIGN KEY (node_id) REFERENCES sensor_nodes(node_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS verification_tickets (
    ticket_id VARCHAR(25) PRIMARY KEY,
    node_id VARCHAR(20) NOT NULL,
    model_a_score DECIMAL(5, 4) NOT NULL,
    model_b_prob DECIMAL(5, 4) NULL,
    priority_level VARCHAR(20) NOT NULL,
    trigger_reason TEXT NOT NULL,
    ticket_status VARCHAR(30) DEFAULT 'MENUNGGU_KONFIRMASI',
    assigned_squad VARCHAR(100),
    finding_status VARCHAR(40) NULL,
    field_notes TEXT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (node_id) REFERENCES sensor_nodes(node_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Data Awal Sesuai Skenario Esai DAHANATUNTA
INSERT IGNORE INTO sensor_nodes VALUES
('DT-01', 'Sektor A - Kanal Terdrainase Selatan', 'PRIORITAS', -2.284510, 113.921400, 'Serasah pakis & ranting kering', 14.5, 88, -82, 'PRIORITAS_MODEL_B', 'Baru saja (1 mnt lalu)'),
('DT-02', 'Sektor A - Bekas Pemadaman Blok 4', 'PRIORITAS', -2.286120, 113.924850, 'Serasah daun gambut kering', 11.0, 91, -79, 'WASPADA_MODEL_A', 'Baru saja (1 mnt lalu)'),
('DT-03', 'Sektor B - Zona Pembanding Alami', 'PEMBANDING', -2.281900, 113.918200, 'Serasah lembab & lumut', 9.0, 95, -74, 'NORMAL', 'Baru saja (1 mnt lalu)'),
('DT-04', 'Sektor A - Batas Parit Timur', 'PRIORITAS', -2.288400, 113.927100, 'Serasah campuran', 12.0, 42, -112, 'GANGGUAN', 'Terputus (18 mnt lalu)');

INSERT INTO sensor_readings (node_id, recorded_at, temp_30cm, temp_10cm, temp_interface, soil_moisture_pct, co_ppm, is_late_packet, quality_flag) VALUES
('DT-01', '00 mnt', 30.0, 29.5, 29.0, 24.0, 6.0, 0, 'VALID'),
('DT-01', '20 mnt', 44.0, 32.5, 29.8, 22.1, 13.0, 0, 'VALID'),
('DT-01', '40 mnt', 69.0, 48.2, 33.4, 20.1, 27.0, 0, 'VALID'),
('DT-01', '60 mnt', 84.2, 65.4, 46.8, 18.5, 48.0, 0, 'VALID'),
('DT-02', '00 mnt', 29.5, 29.0, 28.8, 32.0, 5.2, 0, 'VALID'),
('DT-02', '20 mnt', 38.5, 31.0, 29.3, 30.8, 10.4, 0, 'VALID'),
('DT-02', '40 mnt', 51.0, 36.8, 30.6, 29.5, 18.0, 0, 'VALID'),
('DT-02', '60 mnt', 56.1, 39.2, 31.4, 29.0, 21.5, 0, 'VALID'),
('DT-03', '00 mnt', 27.8, 28.0, 28.2, 68.5, 3.0, 0, 'VALID'),
('DT-03', '60 mnt', 28.4, 28.9, 29.5, 68.2, 3.1, 0, 'VALID'),
('DT-04', '00 mnt', 30.0, 30.0, 30.0, 45.0, 4.0, 1, 'STUCK_VALUE');

INSERT IGNORE INTO verification_tickets (ticket_id, node_id, model_a_score, model_b_prob, priority_level, trigger_reason, ticket_status, assigned_squad) VALUES
('TKT-2026-001', 'DT-01', 0.9400, 0.7900, 'TINGGI', 'Suhu 30 cm naik +26.5°C, disusul 10 cm (+15.9°C) & batas gambut-serasah (+17.8°C); kadar air 18.5%.', 'MENUNGGU_KONFIRMASI', 'Regu Manggala Agni Sektor A'),
('TKT-2026-002', 'DT-02', 0.8200, NULL, 'SEDANG', 'Kenaikan suhu bertahan di kedalaman 30 cm (+26.6°C) & 10 cm (+10.2°C). Estimasi Model B belum tersedia.', 'MENUNGGU_KONFIRMASI', 'Regu Patroli Posko 2');
