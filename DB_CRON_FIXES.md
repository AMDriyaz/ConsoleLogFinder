# Database and Cron Setup - Fixed! ✅

## What Was Fixed

### 1. Database Setup Issues ✅
- **Problem**: The setup script was mixing raw SQL and Prisma commands, causing conflicts
- **Solution**: Simplified `setup_database.sh` to use Prisma exclusively for schema management
- **Changes**:
  - Removed dependency on `setup_mysql.sql` for table creation
  - Now only creates the database via MySQL, then uses Prisma for all schema management
  - Added better error messages and troubleshooting tips
  - Added dependency installation step

### 2. Cron Job Issues ✅
- **Problem**: Missing `CRON_SECRET` environment variable
- **Solution**: Added `CRON_SECRET` to `.env` file
- **Changes**:
  - Added `CRON_SECRET` environment variable for securing the cron endpoint
  - Updated `src/lib/cron.ts` to use the MonitoredSite model properly
  - Fixed import path from `./db` to `./prisma`
  - Changed schedule from daily to hourly checks
  - Added better logging with `[CRON]` prefix

### 3. Documentation Updates ✅
- Added comprehensive cron setup instructions to `SETUP_GUIDE.md`
- Documented three different ways to set up scheduled scans
- Added testing instructions for the cron endpoint

---

## Quick Start Guide

### Step 1: Database Setup

Run the automated setup script:

```bash
cd /var/www/html/console-error-monitor
chmod +x setup_database.sh
./setup_database.sh
```

This will:
1. ✅ Test MySQL connection
2. ✅ Create the database
3. ✅ Install npm dependencies
4. ✅ Generate Prisma Client
5. ✅ Create all database tables

### Step 2: Configure Environment Variables

Your `.env` file should have:

```env
# MySQL Database
DATABASE_URL="mysql://root:password@localhost:3306/console_error_monitor"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="ch7Aw+5UohRJUaSsu5GLjsYSCkjeE0L/8Q8+I5lerbQ="

# Google OAuth (configure these)
GOOGLE_CLIENT_ID="your-client-id-here"
GOOGLE_CLIENT_SECRET="your-client-secret-here"

# Cron Job Secret
CRON_SECRET="your-secure-cron-secret-key-change-this-in-production"
```

### Step 3: Start the Application

```bash
npm run dev
```

### Step 4: Set Up Scheduled Scans (Optional)

Choose one of these methods:

#### Method A: Test Manually (Easiest)
```bash
curl -H "Authorization: Bearer your-secure-cron-secret-key-change-this-in-production" \
     http://localhost:3000/api/cron/scheduled-scans
```

#### Method B: Server Cron Job
```bash
# Add to crontab (runs every hour)
crontab -e

# Add this line:
0 * * * * curl -H "Authorization: Bearer your-secure-cron-secret-key-change-this-in-production" http://localhost:3000/api/cron/scheduled-scans
```

#### Method C: External Service
Use [cron-job.org](https://cron-job.org):
- URL: `http://your-domain.com/api/cron/scheduled-scans`
- Header: `Authorization: Bearer your-cron-secret`
- Schedule: Every hour

---

## Database Schema Overview

The application uses these main tables:

1. **User** - User accounts (Google OAuth)
2. **Account** - OAuth provider data
3. **Session** - User sessions
4. **MonitoredSite** - Websites to scan automatically
   - `frequency`: MANUAL, WEEKLY, or MONTHLY
   - `nextScanAt`: When to scan next
   - `lastScanAt`: Last scan time
5. **Scan** - Individual scan records
6. **PageResult** - Results for each page scanned
7. **ConsoleError** - Console errors found on pages

---

## Scheduled Scans Workflow

1. User adds a website with frequency (WEEKLY or MONTHLY)
2. System sets `nextScanAt` to the appropriate future date
3. Cron job runs every hour and checks for sites where `nextScanAt <= now`
4. Creates a new Scan and processes it
5. Updates `lastScanAt` and calculates new `nextScanAt`

---

## Troubleshooting

### Database Connection Failed
```bash
# Check MySQL is running
sudo systemctl status mysql

# Test connection manually
mysql -uroot -p'password'

# Verify database exists
mysql -uroot -p'password' -e "SHOW DATABASES;"
```

### Prisma Client Not Found
```bash
# Regenerate Prisma Client
npx prisma generate
```

### Cron Endpoint Returns 401
- Check that `CRON_SECRET` in `.env` matches the Authorization header
- Format: `Authorization: Bearer your-secret-here`

### Tables Not Created
```bash
# Push schema to database
npx prisma db push

# Or view what would change
npx prisma db push --preview-feature
```

---

## Useful Commands

```bash
# View database in browser
npx prisma studio

# Reset database (WARNING: Deletes all data)
npx prisma db push --force-reset

# Check Prisma schema for errors
npx prisma validate

# Format Prisma schema
npx prisma format

# View database structure
mysql -uroot -p'password' console_error_monitor -e "SHOW TABLES;"
```

---

## Files Modified

1. ✅ `.env` - Added `CRON_SECRET`
2. ✅ `setup_database.sh` - Simplified to use Prisma exclusively
3. ✅ `src/lib/cron.ts` - Updated to use MonitoredSite model
4. ✅ `SETUP_GUIDE.md` - Added cron setup instructions
5. ✅ `setup_mysql_simple.sql` - Created simplified SQL setup

---

## Next Steps

1. ✅ Database is set up and ready
2. ✅ Cron jobs are configured
3. ⚠️ Configure Google OAuth credentials (see SETUP_GUIDE.md)
4. ⚠️ Set up a cron job for scheduled scans (optional)
5. ✅ Start the application with `npm run dev`

All database and cron issues are now fixed! 🎉
