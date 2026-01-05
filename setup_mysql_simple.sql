-- Console Error Monitor - Simplified MySQL Database Setup
-- This script only creates the database
-- Tables are managed by Prisma

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS console_error_monitor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE console_error_monitor;

-- Show success message
SELECT 'Database created successfully! Run Prisma commands to create tables.' AS Status;
SELECT 'Next: npx prisma db push' AS NextStep;
