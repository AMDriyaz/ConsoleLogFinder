#!/bin/bash

# Console Error Monitor - MySQL Setup Script
# This script sets up the MySQL database using Prisma

echo "========================================="
echo "Console Error Monitor - MySQL Setup"
echo "========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# MySQL credentials (from .env)
MYSQL_USER="root"
MYSQL_PASSWORD="password"
DB_NAME="console_error_monitor"

echo -e "${YELLOW}Step 1: Testing MySQL connection...${NC}"
mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "SELECT VERSION();" 2>/dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ MySQL connection successful${NC}"
else
    echo -e "${RED}✗ MySQL connection failed. Please check your credentials.${NC}"
    echo -e "${YELLOW}Tip: Make sure MySQL is running: sudo systemctl status mysql${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}Step 2: Creating database (if not exists)...${NC}"
mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "CREATE DATABASE IF NOT EXISTS ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database created/verified${NC}"
else
    echo -e "${RED}✗ Failed to create database${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}Step 3: Installing dependencies...${NC}"
npm install
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Dependencies installed${NC}"
else
    echo -e "${RED}✗ Failed to install dependencies${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}Step 4: Generating Prisma Client...${NC}"
npx prisma generate
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Prisma Client generated successfully${NC}"
else
    echo -e "${RED}✗ Failed to generate Prisma Client${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}Step 5: Pushing Prisma schema to database...${NC}"
echo -e "${YELLOW}This will create all tables based on your Prisma schema${NC}"
npx prisma db push --accept-data-loss
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Prisma schema pushed successfully${NC}"
else
    echo -e "${RED}✗ Failed to push Prisma schema${NC}"
    echo -e "${YELLOW}Tip: Check your DATABASE_URL in .env file${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}✓ Setup completed successfully!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo "Next steps:"
echo "  1. Update Google OAuth credentials in .env file"
echo "  2. Start the application: npm run dev"
echo "  3. View database in Prisma Studio: npx prisma studio"
echo ""
echo "For scheduled scans, set up a cron job to call:"
echo "  curl -H \"Authorization: Bearer \$CRON_SECRET\" http://localhost:3000/api/cron/scheduled-scans"
echo ""
