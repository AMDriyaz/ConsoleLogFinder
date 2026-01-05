# 🚀 Quick Start - Console Error Monitor

## ✅ Status: Ready to Use!

All database and scanning issues have been fixed. The application is fully functional.

---

## Start the Application

```bash
cd /var/www/html/console-error-monitor
npm run dev
```

The application will start at: **http://localhost:3000**

---

## Test Manual Scanning

### Option 1: Via UI (Recommended)
1. Open http://localhost:3000
2. Login (or use credentials provider if Google OAuth not configured)
3. Enter a domain (e.g., "example.com")
4. Click "Scan"
5. Watch the scan progress

### Option 2: Via API
```bash
# You need to be authenticated first
# Get your session token from the browser
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"domain": "example.com"}'
```

---

## Test Scheduled Scans

### Step 1: Add a Monitored Site
Via the UI or API:
```bash
curl -X POST http://localhost:3000/api/monitored-sites \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{"url": "example.com", "frequency": "WEEKLY"}'
```

### Step 2: Trigger Cron Job
```bash
curl -H "Authorization: Bearer your-secure-cron-secret-key-change-this-in-production" \
     http://localhost:3000/api/cron/scheduled-scans
```

---

## Run Tests

```bash
./test_scans.sh
```

This will test:
- ✅ Cron endpoint connectivity
- ✅ Database structure
- ✅ Recent scans

---

## View Results

### Option 1: Prisma Studio (Recommended)
```bash
npx prisma studio
```
Opens at: http://localhost:5555

### Option 2: MySQL Command Line
```bash
mysql -uroot -p'password' console_error_monitor

# View recent scans
SELECT * FROM Scan ORDER BY createdAt DESC LIMIT 5;

# View errors
SELECT * FROM ConsoleError LIMIT 10;
```

### Option 3: Application UI
Navigate to the scan results page in the web interface.

---

## Watch Logs

The application provides detailed logging:

```bash
# Start the app and watch logs
npm run dev

# You'll see logs like:
# [SCAN abc123] Starting scan for domain: example.com
# [SCAN abc123] Fetching sitemap...
# [SCANNER] Navigating to https://example.com...
# [SCAN abc123] Found 3 errors on https://example.com
```

---

## Common Commands

```bash
# Start development server
npm run dev

# View database
npx prisma studio

# Generate Prisma client (after schema changes)
npx prisma generate

# Push schema changes to database
npx prisma db push

# Run tests
./test_scans.sh

# Check database tables
mysql -uroot -p'password' console_error_monitor -e "SHOW TABLES;"
```

---

## What's Working

✅ **Manual Scanning**
- Submit domain via UI
- Fetches sitemap automatically
- Falls back to crawling if needed
- Scans up to 500 pages
- Captures console errors, warnings, and network failures

✅ **Scheduled Scanning**
- Add sites with WEEKLY or MONTHLY frequency
- Cron endpoint triggers scans automatically
- Updates next scan time automatically

✅ **Database**
- All 8 tables created and working
- Proper relationships and foreign keys
- MySQL 8.0 compatible

✅ **Error Handling**
- Individual page failures don't stop scans
- Detailed logging for debugging
- Fallback mechanisms throughout

---

## Example Workflow

1. **Start the app**
   ```bash
   npm run dev
   ```

2. **Login** at http://localhost:3000

3. **Scan a website**
   - Enter "example.com"
   - Click "Scan"
   - Wait for results

4. **View results**
   - See all pages scanned
   - View errors grouped by type
   - Get suggestions for fixes

5. **Set up scheduled scans** (optional)
   - Add site with WEEKLY frequency
   - Set up cron job to call API endpoint

---

## Troubleshooting

### App won't start
```bash
# Kill existing processes
pkill -f "next dev"

# Remove lock file
rm -rf .next/dev/lock

# Try again
npm run dev
```

### Scan stays in "pending"
- Check application logs
- Ensure Puppeteer can launch browser
- Try scanning a simpler site first

### No errors found
- This is normal if the site has no console errors
- Try scanning a site you know has errors
- Check the logs to see if pages were scanned

### Cron endpoint returns 401
- Check CRON_SECRET in .env
- Ensure Authorization header matches

---

## Documentation

- **`SCANNING_FIXED.md`** - Detailed fix summary
- **`DB_CRON_FIXES.md`** - Database and cron setup
- **`SETUP_GUIDE.md`** - Complete setup guide
- **`QUICK_REFERENCE.md`** - Quick commands reference

---

## Need Help?

1. Check the logs: `npm run dev` output
2. Check database: `npx prisma studio`
3. Run tests: `./test_scans.sh`
4. Review documentation files above

---

**Everything is ready! Start scanning websites now! 🎉**
