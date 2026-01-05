#!/bin/bash

# Test Script for Console Error Monitor Scanning

echo "========================================="
echo "Testing Console Error Monitor Scans"
echo "========================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
BASE_URL="http://localhost:3000"
CRON_SECRET="your-secure-cron-secret-key-change-this-in-production"

echo -e "${YELLOW}Test 1: Manual Scan (requires authentication)${NC}"
echo "This test requires you to be logged in to the application."
echo "Please run this manually from the UI or provide authentication token."
echo ""

echo -e "${YELLOW}Test 2: Cron Endpoint Test${NC}"
echo "Testing the scheduled scans endpoint..."
echo ""

RESPONSE=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer ${CRON_SECRET}" "${BASE_URL}/api/cron/scheduled-scans")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓ Cron endpoint is working!${NC}"
    echo "Response: $BODY"
else
    echo -e "${RED}✗ Cron endpoint failed with status: $HTTP_CODE${NC}"
    echo "Response: $BODY"
fi

echo ""
echo -e "${YELLOW}Test 3: Database Check${NC}"
echo "Checking database tables..."

mysql -uroot -p'password' console_error_monitor -e "
SELECT 
    'Users' as Table_Name, COUNT(*) as Count FROM User
UNION ALL
SELECT 'MonitoredSites', COUNT(*) FROM MonitoredSite
UNION ALL
SELECT 'Scans', COUNT(*) FROM Scan
UNION ALL
SELECT 'PageResults', COUNT(*) FROM PageResult
UNION ALL
SELECT 'ConsoleErrors', COUNT(*) FROM ConsoleError;
" 2>/dev/null

echo ""
echo -e "${YELLOW}Test 4: Recent Scans${NC}"
echo "Showing recent scans..."

mysql -uroot -p'password' console_error_monitor -e "
SELECT id, domain, status, createdAt, finishedAt 
FROM Scan 
ORDER BY createdAt DESC 
LIMIT 5;
" 2>/dev/null

echo ""
echo "========================================="
echo "Testing Complete"
echo "========================================="
echo ""
echo "To test manual scanning:"
echo "1. Start the app: npm run dev"
echo "2. Login at http://localhost:3000"
echo "3. Enter a domain to scan"
echo ""
echo "To test scheduled scans:"
echo "1. Add a monitored site with WEEKLY or MONTHLY frequency"
echo "2. Run: curl -H \"Authorization: Bearer \$CRON_SECRET\" http://localhost:3000/api/cron/scheduled-scans"
echo ""
