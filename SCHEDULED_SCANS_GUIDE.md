# Scheduled Scanning Setup Guide

This guide explains how to set up automated weekly and monthly scans for your monitored websites.

## Features

- **Manual Scans**: Scan any website on-demand from the home page
- **Weekly Scans**: Automatically scan your sites every 7 days
- **Monthly Scans**: Automatically scan your sites every 30 days
- **Scan History**: View all past scans and their results

## How It Works

### 1. Add Monitored Sites

1. Navigate to the **Monitored Sites** page
2. Click **+ Add Site**
3. Enter the website URL (e.g., `https://example.com`)
4. Choose a scan frequency:
   - **Manual Only**: Only scan when you manually trigger it
   - **Weekly**: Automatically scan every 7 days
   - **Monthly**: Automatically scan every 30 days
5. Click **Add Site**

### 2. Set Up Cron Job

To enable automatic scanning, you need to set up a cron job that calls the scheduled scans endpoint.

#### Option A: Using External Cron Services (Recommended for Beginners)

Use a free service like:
- [cron-job.org](https://cron-job.org)
- [EasyCron](https://www.easycron.com)
- [Cronitor](https://cronitor.io)

**Configuration:**
- **URL**: `https://yourdomain.com/api/cron/scheduled-scans`
- **Method**: GET
- **Schedule**: Every hour (or more frequently if needed)
- **Headers**: Add `Authorization: Bearer YOUR_CRON_SECRET`

#### Option B: Using Server Crontab (For Advanced Users)

1. Add CRON_SECRET to your `.env` file:
```bash
CRON_SECRET="your-secure-random-secret-key-here"
```

2. Open your server's crontab:
```bash
crontab -e
```

3. Add this line to run the cron job every hour:
```bash
0 * * * * curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://yourdomain.com/api/cron/scheduled-scans
```

4. Save and exit

### 3. Verify It's Working

1. Add a test site with **Weekly** frequency
2. Wait for the cron job to run (or trigger it manually)
3. Check the **Recent Scans** section on the home page
4. You should see a new scan appear automatically

## Environment Variables

Add these to your `.env` file:

```bash
# Required for scheduled scans
CRON_SECRET="your-secure-random-secret-key-here"

# Database (already configured)
DATABASE_URL="mysql://username:password@localhost:3306/console_error_monitor"

# NextAuth (already configured)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

## API Endpoints

### GET /api/monitored-sites
Get all monitored sites for the authenticated user.

### POST /api/monitored-sites
Create a new monitored site.

**Body:**
```json
{
  "url": "https://example.com",
  "frequency": "WEEKLY"
}
```

### PATCH /api/monitored-sites/[id]
Update a monitored site's frequency.

**Body:**
```json
{
  "frequency": "MONTHLY"
}
```

### DELETE /api/monitored-sites/[id]
Delete a monitored site.

### GET /api/cron/scheduled-scans
Trigger scheduled scans (should be called by cron job).

**Headers:**
```
Authorization: Bearer YOUR_CRON_SECRET
```

## Troubleshooting

### Scans Not Running Automatically

1. **Check cron job is running**: Verify your cron service is active
2. **Check CRON_SECRET**: Ensure it matches in both `.env` and your cron configuration
3. **Check logs**: Look at your application logs for any errors
4. **Verify URL**: Make sure the cron job is hitting the correct URL

### Scans Failing

1. **Check database connection**: Ensure MySQL is running
2. **Check Puppeteer**: Make sure Puppeteer can launch (may need additional dependencies on some servers)
3. **Check URL format**: Ensure monitored URLs are valid and accessible

### Performance Issues

- **Limit concurrent scans**: The system processes scans sequentially to avoid overload
- **Adjust cron frequency**: Running every hour is usually sufficient
- **Monitor server resources**: Puppeteer can be resource-intensive

## Best Practices

1. **Start with Manual**: Test sites with manual scans before enabling automatic scanning
2. **Use Weekly for Most Sites**: Monthly is good for stable sites, weekly for active development
3. **Monitor Your Quota**: Be mindful of how many sites you're scanning automatically
4. **Secure Your Cron**: Keep your CRON_SECRET private and rotate it periodically
5. **Review Results Regularly**: Check your scan results to catch issues early

## Database Schema

The scheduled scanning feature uses these models:

### MonitoredSite
- `id`: Unique identifier
- `userId`: Owner of the site
- `url`: Website URL to monitor
- `frequency`: MANUAL, WEEKLY, or MONTHLY
- `lastScanAt`: Timestamp of last scan
- `nextScanAt`: Timestamp of next scheduled scan
- `createdAt`: When the site was added
- `updatedAt`: Last modification time

### Scan
- `id`: Unique identifier
- `userId`: User who initiated the scan
- `monitoredSiteId`: Reference to monitored site (if automatic)
- `domain`: Domain being scanned
- `status`: pending, running, completed, or failed
- `createdAt`: When the scan started
- `finishedAt`: When the scan completed

## Support

For issues or questions:
1. Check the application logs
2. Review this documentation
3. Check the database for any inconsistencies
4. Ensure all environment variables are set correctly
