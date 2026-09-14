-- ============================================================================
-- Property Rental Management System: Production Schema DDL (MySQL 8.x)
-- Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci | Engine: InnoDB
-- ============================================================================

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS maintenance_tickets;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS rental_agreements;
DROP TABLE IF EXISTS rental_requests;
DROP TABLE IF EXISTS properties;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    role VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_users_email UNIQUE (email),
    INDEX idx_users_role (role),
    INDEX idx_users_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. PROPERTIES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE properties (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    monthly_rent DECIMAL(12, 2) NOT NULL,
    security_deposit DECIMAL(12, 2) NOT NULL,
    bedrooms INT NOT NULL DEFAULT 1,
    bathrooms INT NOT NULL DEFAULT 1,
    property_type VARCHAR(30) NOT NULL DEFAULT 'APARTMENT',
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_properties_owner FOREIGN KEY (owner_id) 
        REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_properties_owner (owner_id),
    INDEX idx_properties_status (status),
    INDEX idx_properties_city_status_rent (city, status, monthly_rent),
    INDEX idx_properties_search (city, status, monthly_rent, bedrooms, property_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. RENTAL REQUESTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE rental_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    tenant_id BIGINT NOT NULL,
    proposed_start_date DATE NOT NULL,
    proposed_end_date DATE NOT NULL,
    tenant_notes TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_rental_requests_property FOREIGN KEY (property_id) 
        REFERENCES properties (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_rental_requests_tenant FOREIGN KEY (tenant_id) 
        REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_rental_requests_property_status (property_id, status),
    INDEX idx_rental_requests_tenant_status (tenant_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. RENTAL AGREEMENTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE rental_agreements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    agreement_number VARCHAR(64) NOT NULL,
    property_id BIGINT NOT NULL,
    tenant_id BIGINT NOT NULL,
    rental_request_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    monthly_rent DECIMAL(12, 2) NOT NULL,
    security_deposit DECIMAL(12, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_agreements_number UNIQUE (agreement_number),
    CONSTRAINT uk_agreements_rental_request UNIQUE (rental_request_id),
    CONSTRAINT fk_agreements_property FOREIGN KEY (property_id) 
        REFERENCES properties (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_agreements_tenant FOREIGN KEY (tenant_id) 
        REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_agreements_rental_request FOREIGN KEY (rental_request_id) 
        REFERENCES rental_requests (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_agreements_property_status (property_id, status),
    INDEX idx_agreements_tenant_status (tenant_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. PAYMENTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transaction_reference VARCHAR(64) NOT NULL,
    agreement_id BIGINT NOT NULL,
    payer_id BIGINT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    payment_type VARCHAR(30) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    due_date DATETIME NOT NULL,
    paid_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_payments_transaction_ref UNIQUE (transaction_reference),
    CONSTRAINT fk_payments_agreement FOREIGN KEY (agreement_id) 
        REFERENCES rental_agreements (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_payments_payer FOREIGN KEY (payer_id) 
        REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_payments_agreement_status (agreement_id, status),
    INDEX idx_payments_payer (payer_id),
    INDEX idx_payments_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. MAINTENANCE TICKETS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE maintenance_tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    tenant_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    assigned_to VARCHAR(150),
    resolution_details TEXT,
    resolved_at DATETIME NULL,
    closed_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_maintenance_property FOREIGN KEY (property_id) 
        REFERENCES properties (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_maintenance_tenant FOREIGN KEY (tenant_id) 
        REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_maintenance_property_status (property_id, status),
    INDEX idx_maintenance_tenant_status (tenant_id, status),
    INDEX idx_maintenance_status_priority (status, priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
