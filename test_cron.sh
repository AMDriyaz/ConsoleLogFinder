#!/bin/bash

# Console Error Monitor - Cron Testing Script
# This script helps you debug and test the cron functionality

set -e

echo "================================================"
echo "Console Error Monitor - Cron Debugging Tool"
echo "================================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
else
    echo -e "${RED}❌ .env file not found!${NC}"
    exit 1
fi

echo "Step 1: Checking database connection..."
if mysql -u root -p'password' -e "USE console_error_monitor; SELECT 'Database OK' as status;" 2>/dev/null | grep -q "Database OK"; then
    echo -e "${GREEN}✅ Database connection successful${NC}"
else
    echo -e "${RED}❌ Database connection failed${NC}"
    exit 1
fi

echo ""
echo "Step 2: Checking monitored sites in database..."
SITE_COUNT=$(mysql -u root -p'password' -N -e "USE console_error_monitor; SELECT COUNT(*) FROM MonitoredSite;" 2>/dev/null)
echo -e "Found ${YELLOW}${SITE_COUNT}${NC} monitored sites"

if [ "$SITE_COUNT" -eq 0 ]; then
    echo -e "${YELLOW}⚠️  No monitored sites found!${NC}"
    echo ""
    echo "To add sites, you have two options:"
    echo ""
    echo "Option 1: Use the Web UI"
    echo "  1. Open http://localhost:3000/monitored-sites"
    echo "  2. Click '+ Add Site'"
    echo "  3. Enter URL and select frequency (WEEKLY or MONTHLY)"
    echo ""
    echo "Option 2: Add manually via database"
    echo "  Run this script with 'add' parameter:"
    echo "  ./test_cron.sh add https://example.com WEEKLY"
    echo ""
else
    echo -e "${GREEN}✅ Sites found in database${NC}"
    echo ""
    echo "Monitored Sites:"
    mysql -u root -p'password' -t -e "USE console_error_monitor; SELECT id, url, frequency, lastScanAt, nextScanAt FROM MonitoredSite;" 2>/dev/null
fi

echo ""
echo "Step 3: Checking sites that need scanning..."
SITES_TO_SCAN=$(mysql -u root -p'password' -N -e "USE console_error_monitor; SELECT COUNT(*) FROM MonitoredSite WHERE frequency != 'MANUAL' AND (nextScanAt IS NULL OR nextScanAt <= NOW());" 2>/dev/null)
echo -e "Sites ready to scan: ${YELLOW}${SITES_TO_SCAN}${NC}"

if [ "$SITES_TO_SCAN" -gt 0 ]; then
    echo ""
    echo "Sites ready for scanning:"
    mysql -u root -p'password' -t -e "USE console_error_monitor; SELECT id, url, frequency, nextScanAt FROM MonitoredSite WHERE frequency != 'MANUAL' AND (nextScanAt IS NULL OR nextScanAt <= NOW());" 2>/dev/null
fi

echo ""
echo "Step 4: Testing cron endpoint..."
echo "Using CRON_SECRET: ${CRON_SECRET}"
echo ""

RESPONSE=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer ${CRON_SECRET}" http://localhost:3000/api/cron/scheduled-scans)
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ]; then
    echo -e "${GREEN}✅ Cron endpoint responded successfully (HTTP $HTTP_CODE)${NC}"
    echo ""
    echo "Response:"
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
else
    echo -e "${RED}❌ Cron endpoint failed (HTTP $HTTP_CODE)${NC}"
    echo ""
    echo "Response:"
    echo "$BODY"
    
    if [ "$HTTP_CODE" -eq 401 ]; then
        echo ""
        echo -e "${YELLOW}⚠️  Authentication failed. Check your CRON_SECRET in .env${NC}"
    fi
fi

echo ""
echo "================================================"
echo "Summary"
echo "================================================"
echo "Monitored Sites: $SITE_COUNT"
echo "Sites Ready to Scan: $SITES_TO_SCAN"
echo "Cron Endpoint: HTTP $HTTP_CODE"
echo ""

if [ "$SITE_COUNT" -eq 0 ]; then
    echo -e "${YELLOW}⚠️  Action Required: Add monitored sites to enable cron scanning${NC}"
elif [ "$SITES_TO_SCAN" -eq 0 ]; then
    echo -e "${YELLOW}⚠️  All sites are up to date or set to MANUAL${NC}"
else
    echo -e "${GREEN}✅ Everything looks good! Cron should work.${NC}"
fi
