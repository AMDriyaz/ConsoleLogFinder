# MySQL & Google OAuth Setup Guide

## 1. MySQL Database Setup

### Install MySQL (if not already installed)
```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

### Create Database
```bash
# Login to MySQL
sudo mysql -u root -p

# Create database
CREATE DATABASE console_error_monitor;

# Create user (optional, for better security)
CREATE USER 'console_monitor'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON console_error_monitor.* TO 'console_monitor'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Update .env File
Update your `.env` file with the MySQL connection string:

```env
# MySQL Database
DATABASE_URL="mysql://console_monitor:your_secure_password@localhost:3306/console_error_monitor"

# Or if using root user:
# DATABASE_URL="mysql://root:your_root_password@localhost:3306/console_error_monitor"
```

## 2. Google OAuth Setup

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API

### Step 2: Create OAuth 2.0 Credentials
1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Select **Web application**
4. Configure:
   - **Name**: Console Error Monitor
   - **Authorized JavaScript origins**: 
     - `http://localhost:3000`
     - `http://localhost:3001`
     - Add your production domain when ready
   - **Authorized redirect URIs**:
     - `http://localhost:3000/api/auth/callback/google`
     - `http://localhost:3001/api/auth/callback/google`
     - Add production callback URL when ready

### Step 3: Get Credentials
After creating, you'll receive:
- **Client ID**
- **Client Secret**

### Step 4: Update .env File
Add these to your `.env` file:

```env
# Google OAuth
GOOGLE_CLIENT_ID="your-client-id-here.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret-here"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-secret-here"
```

### Generate NEXTAUTH_SECRET
```bash
openssl rand -base64 32
```

## 3. Complete .env File Example

```env
# MySQL Database
DATABASE_URL="mysql://console_monitor:your_secure_password@localhost:3306/console_error_monitor"

# Google OAuth
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-generated-secret"
```

## 4. Run Database Migration

After setting up MySQL and updating .env:

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (creates tables)
npx prisma db push

# Or use migrations (recommended for production)
npx prisma migrate dev --name init
```

## 5. Start the Application

```bash
npm run dev
```

## 6. Test Authentication

1. Navigate to `http://localhost:3000`
2. Click "Sign In" button
3. Sign in with your Google account
4. You should be redirected back to the homepage
5. Your name/email should appear in the header

## Troubleshooting

### MySQL Connection Issues
- Check if MySQL is running: `sudo systemctl status mysql`
- Verify credentials in .env file
- Check database exists: `SHOW DATABASES;`

### Google OAuth Issues
- Verify redirect URIs match exactly (including http/https)
- Check that Google+ API is enabled
- Ensure NEXTAUTH_URL matches your current domain
- Clear browser cookies and try again

### Prisma Issues
- Run `npx prisma generate` after schema changes
- Check DATABASE_URL format is correct
- Ensure MySQL user has proper permissions

## Production Deployment

When deploying to production:
1. Update NEXTAUTH_URL to your production domain
2. Add production domain to Google OAuth authorized origins
3. Add production callback URL to Google OAuth redirect URIs
4. Use environment variables for all secrets
5. Use `npx prisma migrate deploy` instead of `db push`

## 7. Setting Up Scheduled Scans (Cron Jobs)

The application supports automatic scheduled scans for websites (weekly or monthly). You can set this up in two ways:

### Option 1: External Cron Service (Recommended for Production)

Use services like [cron-job.org](https://cron-job.org) or [EasyCron](https://www.easycron.com):

1. Create a cron job that runs every hour
2. Set the URL to: `https://your-domain.com/api/cron/scheduled-scans`
3. Add header: `Authorization: Bearer your-cron-secret-from-env`
4. Make sure `CRON_SECRET` in your `.env` matches the header value

### Option 2: Server Cron Job (For Self-Hosted)

Add to your server's crontab:

```bash
# Edit crontab
crontab -e

# Add this line (runs every hour)
0 * * * * curl -H "Authorization: Bearer your-cron-secret" http://localhost:3000/api/cron/scheduled-scans
```

### Option 3: Application-Level Cron (Development)

The application includes a built-in cron scheduler. To enable it:

1. Uncomment the cron initialization in your main app file
2. The cron will run automatically when the app starts
3. It checks for scheduled scans every hour

**Note**: Application-level cron only works when the app is running and may not be reliable in serverless environments.

### Testing Scheduled Scans

Test the cron endpoint manually:

```bash
# Replace with your CRON_SECRET from .env
curl -H "Authorization: Bearer your-secure-cron-secret-key-change-this-in-production" \
     http://localhost:3000/api/cron/scheduled-scans
```

### How Scheduled Scans Work

1. Users can add websites to monitor with frequency: MANUAL, WEEKLY, or MONTHLY
2. The cron job checks for sites where `nextScanAt` is null or in the past
3. It creates a new scan and updates `lastScanAt` and `nextScanAt`
4. Weekly scans run every 7 days, monthly scans run every 30 days

