#!/bin/bash

# Script to add a test monitored site directly to the database

URL="${1:-https://example.com}"
FREQUENCY="${2:-WEEKLY}"

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

echo "Adding test site to database..."
echo "URL: $URL"
echo "Frequency: $FREQUENCY"
echo ""

# First, we need to get or create a user
USER_EMAIL="test@example.com"

# Check if user exists
USER_ID=$(mysql -u root -p'password' -N -e "USE console_error_monitor; SELECT id FROM User WHERE email='$USER_EMAIL' LIMIT 1;" 2>/dev/null)

if [ -z "$USER_ID" ]; then
    echo "Creating test user..."
    USER_ID=$(uuidgen)
    mysql -u root -p'password' -e "USE console_error_monitor; INSERT INTO User (id, email, name) VALUES ('$USER_ID', '$USER_EMAIL', 'Test User');" 2>/dev/null
    echo "Created user with ID: $USER_ID"
else
    echo "Using existing user: $USER_ID"
fi

# Calculate nextScanAt based on frequency
if [ "$FREQUENCY" = "WEEKLY" ]; then
    NEXT_SCAN="DATE_ADD(NOW(), INTERVAL 7 DAY)"
elif [ "$FREQUENCY" = "MONTHLY" ]; then
    NEXT_SCAN="DATE_ADD(NOW(), INTERVAL 1 MONTH)"
else
    NEXT_SCAN="NULL"
fi

# Add the monitored site
SITE_ID=$(uuidgen)
mysql -u root -p'password' -e "USE console_error_monitor; INSERT INTO MonitoredSite (id, userId, url, frequency, nextScanAt, createdAt, updatedAt) VALUES ('$SITE_ID', '$USER_ID', '$URL', '$FREQUENCY', $NEXT_SCAN, NOW(), NOW());" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Successfully added monitored site!"
    echo "Site ID: $SITE_ID"
    echo ""
    echo "Current monitored sites:"
    mysql -u root -p'password' -t -e "USE console_error_monitor; SELECT id, url, frequency, nextScanAt FROM MonitoredSite;" 2>/dev/null
else
    echo "❌ Failed to add monitored site"
    exit 1
fi
