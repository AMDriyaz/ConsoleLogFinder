-- Console Error Monitor - MySQL Database Setup
-- This script creates the database and all required tables

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS console_error_monitor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE console_error_monitor;

-- Drop existing tables in correct order (respecting foreign key constraints)
DROP TABLE IF EXISTS ConsoleError;
DROP TABLE IF EXISTS PageResult;
DROP TABLE IF EXISTS Scan;
DROP TABLE IF EXISTS MonitoredSite;
DROP TABLE IF EXISTS Session;
DROP TABLE IF EXISTS Account;
DROP TABLE IF EXISTS VerificationToken;
DROP TABLE IF EXISTS User;

-- Create User table
CREATE TABLE User (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    emailVerified DATETIME,
    image VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Account table (for OAuth providers)
CREATE TABLE Account (
    id VARCHAR(255) PRIMARY KEY,
    userId VARCHAR(255) NOT NULL,
    type VARCHAR(255) NOT NULL,
    provider VARCHAR(255) NOT NULL,
    providerAccountId VARCHAR(255) NOT NULL,
    refresh_token TEXT,
    access_token TEXT,
    expires_at INT,
    token_type VARCHAR(255),
    scope VARCHAR(255),
    id_token TEXT,
    session_state VARCHAR(255),
    UNIQUE KEY provider_providerAccountId (provider, providerAccountId),
    INDEX Account_userId_fkey (userId),
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Session table
CREATE TABLE Session (
    id VARCHAR(255) PRIMARY KEY,
    sessionToken VARCHAR(255) UNIQUE NOT NULL,
    userId VARCHAR(255) NOT NULL,
    expires DATETIME NOT NULL,
    INDEX Session_userId_fkey (userId),
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create VerificationToken table
CREATE TABLE VerificationToken (
    identifier VARCHAR(255) NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires DATETIME NOT NULL,
    UNIQUE KEY identifier_token (identifier, token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create MonitoredSite table
CREATE TABLE MonitoredSite (
    id VARCHAR(255) PRIMARY KEY,
    userId VARCHAR(255) NOT NULL,
    url VARCHAR(500) NOT NULL,
    frequency VARCHAR(50) NOT NULL DEFAULT 'MANUAL',
    lastScanAt DATETIME,
    nextScanAt DATETIME,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX MonitoredSite_userId_idx (userId),
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Scan table
CREATE TABLE Scan (
    id VARCHAR(255) PRIMARY KEY,
    userId VARCHAR(255),
    monitoredSiteId VARCHAR(255),
    domain VARCHAR(255) NOT NULL,
    status VARCHAR(255) NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    finishedAt DATETIME,
    INDEX Scan_userId_fkey (userId),
    INDEX Scan_monitoredSiteId_idx (monitoredSiteId),
    FOREIGN KEY (userId) REFERENCES User(id),
    FOREIGN KEY (monitoredSiteId) REFERENCES MonitoredSite(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create PageResult table
CREATE TABLE PageResult (
    id VARCHAR(255) PRIMARY KEY,
    scanId VARCHAR(255) NOT NULL,
    url VARCHAR(500) NOT NULL,
    status INT NOT NULL,
    scannedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX PageResult_scanId_fkey (scanId),
    FOREIGN KEY (scanId) REFERENCES Scan(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create ConsoleError table
CREATE TABLE ConsoleError (
    id VARCHAR(255) PRIMARY KEY,
    pageResultId VARCHAR(255) NOT NULL,
    type VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    suggestion TEXT,
    severity VARCHAR(255) NOT NULL,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX ConsoleError_pageResultId_fkey (pageResultId),
    FOREIGN KEY (pageResultId) REFERENCES PageResult(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert a test user (optional - for testing purposes)
-- You can remove this if you want to start with an empty database
INSERT INTO User (id, name, email, emailVerified, image) 
VALUES (
    'test-user-001',
    'Test User',
    'test@example.com',
    NOW(),
    NULL
) ON DUPLICATE KEY UPDATE name = name;

-- Show all tables
SHOW TABLES;

-- Display table structures
DESCRIBE User;
DESCRIBE Account;
DESCRIBE Session;
DESCRIBE VerificationToken;
DESCRIBE MonitoredSite;
DESCRIBE Scan;
DESCRIBE PageResult;
DESCRIBE ConsoleError;

SELECT 'Database setup completed successfully!' AS Status;
