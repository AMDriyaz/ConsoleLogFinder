# 🚀 Quick Setup Checklist

Follow these steps to complete the setup:

## ☐ Step 1: Create MySQL Database

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE console_error_monitor;

# (Optional) Create dedicated user
CREATE USER 'console_monitor'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON console_error_monitor.* TO 'console_monitor'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## ☐ Step 2: Set Up Google OAuth

1. Go to https://console.cloud.google.com/
2. Create a new project or select existing
3. Go to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Choose **Web application**
6. Add these URIs:
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback/google`
7. Copy the **Client ID** and **Client Secret**

## ☐ Step 3: Configure Environment Variables

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your values
nano .env
```

Required values:
```env
DATABASE_URL="mysql://console_monitor:your_password@localhost:3306/console_error_monitor"
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<generate with: openssl rand -base64 32>"
```

## ☐ Step 4: Generate NextAuth Secret

```bash
openssl rand -base64 32
```
Copy the output and paste it as `NEXTAUTH_SECRET` in your `.env` file.

## ☐ Step 5: Run Database Migration

```bash
# Generate Prisma Client
npx prisma generate

# Create database tables
npx prisma db push
```

Expected output: "Your database is now in sync with your Prisma schema"

## ☐ Step 6: Restart Development Server

```bash
# Stop the current server (Ctrl+C if running)
# Then start it again
npm run dev
```

## ☐ Step 7: Test the Application

1. Open http://localhost:3000
2. Click "Sign In" button
3. Sign in with Google
4. You should see your name in the header
5. Try scanning a website (e.g., `example.com`)
6. View results with separate Error/Warning tabs

## ✅ Verification Checklist

- [ ] MySQL database created
- [ ] Google OAuth credentials obtained
- [ ] .env file configured with all values
- [ ] NEXTAUTH_SECRET generated
- [ ] Prisma migration completed successfully
- [ ] Dev server running without errors
- [ ] Can sign in with Google
- [ ] User name appears in header
- [ ] Can create scans
- [ ] Can view scan results
- [ ] Can export CSV

## 🆘 Troubleshooting

### MySQL Connection Error
```bash
# Check if MySQL is running
sudo systemctl status mysql

# Start MySQL if not running
sudo systemctl start mysql
```

### Google OAuth Error
- Verify redirect URI matches exactly: `http://localhost:3000/api/auth/callback/google`
- Check that Client ID and Secret are correct
- Clear browser cookies and try again

### Prisma Error
```bash
# Regenerate Prisma Client
npx prisma generate

# Check database connection
npx prisma db pull
```

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

## 📚 Documentation

- Full setup guide: `SETUP_GUIDE.md`
- Project documentation: `README.md`
- Implementation details: `AUTH_SETUP_SUMMARY.md`

## 🎉 You're Done!

Once all checkboxes are complete, your Console Error Monitor is fully set up with:
- ✅ MySQL database
- ✅ Google OAuth authentication
- ✅ Beautiful amber/orange UI
- ✅ Error/Warning separation
- ✅ CSV export
- ✅ Real-time scanning

Happy monitoring! 🚀
