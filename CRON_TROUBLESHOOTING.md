# Cron Tool Troubleshooting Guide

## Problem Summary

Your cron tool is not working because:

1. ✅ **Database is connected** - MySQL is working fine
2. ✅ **Cron endpoint exists** - `/api/cron/scheduled-scans` is properly coded
3. ✅ **Authentication is configured** - CRON_SECRET is set in .env
4. ❌ **API routes are hanging** - The Next.js API routes timeout when called
5. ⚠️ **No sites were added initially** - But we've now added a test site

## Root Cause

The API routes are hanging, likely due to one of these issues:

1. **Prisma Client not generated properly** - The Prisma client may need regeneration
2. **Database connection pool exhausted** - Too many connections or stale connections
3. **Next.js dev server issues** - The dev server may need a restart

## Solutions

### Solution 1: Regenerate Prisma Client and Restart (RECOMMENDED)

```bash
cd /var/www/html/console-error-monitor

# Stop any running dev servers
pkill -f "next dev"

# Regenerate Prisma Client
npx prisma generate

# Restart the dev server
npm run dev
```

### Solution 2: Check Database Connections

```bash
# Check MySQL connections
mysql -uroot -p'password' -e "SHOW PROCESSLIST;"

# If there are too many connections, restart MySQL
sudo systemctl restart mysql
```

### Solution 3: Test the Cron Endpoint

After restarting, test with:

```bash
# Test the simple test endpoint first
curl -H "Authorization: Bearer your-secure-cron-secret-key-change-this-in-production" \
     http://localhost:3000/api/cron/test

# Then test the full cron endpoint
curl -H "Authorization: Bearer your-secure-cron-secret-key-change-this-in-production" \
     http://localhost:3000/api/cron/scheduled-scans
```

### Solution 4: Add Sites via Web UI

1. Open http://localhost:3000/monitored-sites
2. Click "+ Add Site"
3. Enter a URL (e.g., https://example.com)
4. Select frequency: WEEKLY or MONTHLY
5. Click "Add Site"

## Current Status

✅ **Test site added to database:**
- URL: https://example.com
- Frequency: WEEKLY
- Status: Ready to scan (nextScanAt set to past)

❌ **API routes hanging:**
- Need to restart Next.js dev server
- May need to regenerate Prisma client

## Quick Test Script

Use the test script we created:

```bash
cd /var/www/html/console-error-monitor
./test_cron.sh
```

This will show you:
- Database connection status
- Number of monitored sites
- Sites ready to scan
- Cron endpoint response

## Setting Up Actual Cron Job

Once the API is working, set up a real cron job:

### Option 1: Server Crontab

```bash
# Edit crontab
crontab -e

# Add this line to run every hour
0 * * * * curl -H "Authorization: Bearer your-secure-cron-secret-key-change-this-in-production" https://yourdomain.com/api/cron/scheduled-scans
```

### Option 2: External Cron Service

Use a service like:
- **cron-job.org** (free, easy to set up)
- **EasyCron** (free tier available)
- **UptimeRobot** (can also monitor uptime)

Configure them to call:
```
URL: https://yourdomain.com/api/cron/scheduled-scans
Method: GET
Header: Authorization: Bearer your-secure-cron-secret-key-change-this-in-production
Frequency: Every hour (or as needed)
```

## Next Steps

1. **Restart the dev server** (Solution 1 above)
2. **Test the cron endpoint** with curl
3. **Verify scans are created** in the database
4. **Set up actual cron job** once testing is successful

## Debugging Commands

```bash
# Check if Next.js is running
ps aux | grep "next dev"

# Check port 3000
netstat -tlnp | grep 3000

# View database tables
mysql -uroot -p'password' console_error_monitor -e "SHOW TABLES;"

# Check monitored sites
mysql -uroot -p'password' console_error_monitor -e "SELECT * FROM MonitoredSite;"

# Check scans
mysql -uroot -p'password' console_error_monitor -e "SELECT id, domain, status, createdAt FROM Scan ORDER BY createdAt DESC LIMIT 10;"
```

## Expected Behavior

When working correctly:

1. Cron endpoint is called (manually or by cron job)
2. Endpoint queries database for sites where `nextScanAt <= NOW()`
3. For each site, creates a new Scan record
4. Starts `processScan()` in background
5. Updates `lastScanAt` and `nextScanAt` on the MonitoredSite
6. Returns immediately with list of started scans
7. Scans continue processing in background

## Common Errors

### "Unauthorized" (HTTP 401)
- CRON_SECRET in .env doesn't match the Authorization header
- Check: `cat .env | grep CRON_SECRET`

### Timeout / No Response
- Next.js dev server not running or hung
- Prisma client not generated
- Database connection issues
- **Solution**: Restart everything (Solution 1)

### "No sites found"
- No monitored sites in database with frequency != 'MANUAL'
- Or all sites have `nextScanAt` in the future
- **Solution**: Add sites via UI or run `./add_test_site.sh`

## Files Created

1. `test_cron.sh` - Comprehensive testing script
2. `add_test_site.sh` - Quickly add test sites
3. `/api/cron/test/route.ts` - Simple test endpoint
4. This troubleshooting guide

---

**Start with Solution 1 - that should fix the hanging API issue!**
