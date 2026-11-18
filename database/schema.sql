-- ==============================================================================
-- Vanooo Quotations - Separate Database Schema
-- Database Name Example: u123456789_vanooo_quotes
-- IMPORTANT: Keep completely separate from the Invoices database!
-- ==============================================================================

CREATE TABLE IF NOT EXISTS `quotations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `reference` VARCHAR(64) DEFAULT NULL,
  `quotation_date` DATE DEFAULT NULL,
  `template_name` VARCHAR(128) NOT NULL,
  `customer_name` VARCHAR(255) DEFAULT NULL,
  `price` DECIMAL(10,2) DEFAULT NULL,
  `one_man_price` DECIMAL(10,2) DEFAULT NULL,
  `two_people_price` DECIMAL(10,2) DEFAULT NULL,
  `volume_m3` DECIMAL(8,2) DEFAULT NULL,
  `van_size_m3` DECIMAL(8,2) DEFAULT NULL,
  `mileage_miles` DECIMAL(8,2) DEFAULT NULL,
  `duration_hours` INT DEFAULT NULL,
  `duration_minutes` INT DEFAULT NULL,
  `collection_location` VARCHAR(255) DEFAULT NULL,
  `collection_access` VARCHAR(255) DEFAULT NULL,
  `delivery_location` VARCHAR(255) DEFAULT NULL,
  `delivery_access` VARCHAR(255) DEFAULT NULL,
  `use_standard_team` TINYINT(1) DEFAULT 1,
  `team_description` TEXT DEFAULT NULL,
  `property_description` TEXT DEFAULT NULL,
  `inventory_text` MEDIUMTEXT DEFAULT NULL,
  `additional_services_json` JSON DEFAULT NULL,
  `layout_overrides_json` JSON DEFAULT NULL,
  `created_by_ip` VARCHAR(45) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_reference` (`reference`),
  INDEX `idx_customer` (`customer_name`),
  INDEX `idx_date` (`quotation_date`),
  INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `quotation_audit_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `quotation_id` INT DEFAULT NULL,
  `action` ENUM('generated', 'previewed', 'pdf_downloaded', 'png_downloaded', 'zip_downloaded') NOT NULL,
  `details` TEXT DEFAULT NULL,
  `ip_address` VARCHAR(45) DEFAULT NULL,
  `user_agent` VARCHAR(255) DEFAULT NULL,
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`quotation_id`) REFERENCES `quotations`(`id`) ON DELETE SET NULL,
  INDEX `idx_action` (`action`),
  INDEX `idx_timestamp` (`timestamp`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
