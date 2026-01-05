# Console Error Monitor

Automated console error tracking and suggestions for your web applications. Scan your website's sitemap and detect JavaScript errors, network issues, and get actionable suggestions to fix them.

## Features

✅ **Automatic Sitemap Discovery** - Fetches and parses sitemap.xml automatically  
✅ **Smart Crawling** - Falls back to crawling if sitemap has few URLs  
✅ **Error Detection** - Captures console errors, network failures, and runtime errors  
✅ **Actionable Suggestions** - Get specific fix suggestions for each error  
✅ **Separate Error/Warning Tabs** - View errors and warnings separately  
✅ **Google OAuth Login** - Secure authentication with Google  
✅ **MySQL Database** - Persistent storage of scan results  
✅ **CSV Export** - Export scan results for further analysis  
✅ **Real-time Progress** - Live scan status updates  
✅ **Beautiful UI** - Modern amber/orange themed interface  

## Tech Stack

- **Frontend**: Next.js 16, React 19, TailwindCSS 4
- **Backend**: Next.js API Routes, Puppeteer
- **Database**: MySQL with Prisma ORM
- **Authentication**: NextAuth.js with Google OAuth
- **Scanning**: Puppeteer for headless browser automation

## Quick Start

### 1. Prerequisites

- Node.js 18+ 
- MySQL 8+
- Google Cloud account (for OAuth)

### 2. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd console-error-monitor

# Install dependencies
npm install
```

### 3. Database Setup

```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE console_error_monitor;
EXIT;
```

### 4. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` - MySQL connection string
- `GOOGLE_CLIENT_ID` - From Google Cloud Console
- `GOOGLE_CLIENT_SECRET` - From Google Cloud Console  
- `NEXTAUTH_URL` - Your app URL (http://localhost:3000 for dev)
- `NEXTAUTH_SECRET` - Generate with `openssl rand -base64 32`

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed setup instructions.

### 5. Database Migration

```bash
# Generate Prisma Client
npx prisma generate

# Create database tables
npx prisma db push
```

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Sign In** - Click "Sign In" and authenticate with Google
2. **Enter URL** - Type a website URL (e.g., `example.com`)
3. **Start Scan** - Click "Scan" button
4. **View Results** - See errors and warnings in separate tabs
5. **Export Data** - Download results as CSV

## Project Structure

```
console-error-monitor/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/          # NextAuth routes
│   │   │   ├── scan/          # Scan API endpoints
│   │   │   └── scans/         # List scans
│   │   ├── login/             # Login page
│   │   ├── scan/[id]/         # Scan results page
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Homepage
│   ├── components/
│   │   ├── Header.tsx         # Navigation header
│   │   ├── ScanForm.tsx       # Scan input form
│   │   ├── RecentScans.tsx    # Recent scans list
│   │   └── SessionProvider.tsx # Auth provider
│   ├── lib/
│   │   ├── crawler.ts         # Web crawler
│   │   ├── scanner.ts         # Page scanner
│   │   ├── sitemap.ts         # Sitemap parser
│   │   ├── error-utils.ts     # Error categorization
│   │   ├── process-scan.ts    # Scan orchestrator
│   │   ├── cron.ts            # Scheduled scans
│   │   └── db.ts              # Prisma client
│   └── types/
│       └── next-auth.d.ts     # Type definitions
├── .env.example               # Environment template
├── SETUP_GUIDE.md            # Detailed setup guide
└── package.json
```

## Error Categories

The scanner categorizes errors into:

- **Runtime Errors** - JavaScript execution errors (ReferenceError, TypeError, etc.)
- **Network Errors** - Failed HTTP requests, timeouts
- **CORS Errors** - Cross-origin resource sharing issues
- **Resource Errors** - Missing assets (404s)
- **Warnings** - Deprecation warnings, performance issues

## Configuration

### Scan Limits

- Maximum URLs per scan: 500
- Page timeout: 30 seconds
- Crawl depth: 50 pages (if sitemap unavailable)

### Scheduled Scans

Automatic daily scans are configured in `src/lib/cron.ts`. Modify the cron schedule as needed.

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Database Management

```bash
# View database in Prisma Studio
npx prisma studio

# Create a migration
npx prisma migrate dev --name migration_name

# Deploy migrations to production
npx prisma migrate deploy

# Reset database (⚠️ deletes all data)
npx prisma migrate reset
```

## Troubleshooting

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for common issues and solutions.

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## Support

For issues and questions, please open a GitHub issue.
