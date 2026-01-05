import puppeteer, { Browser, Page } from 'puppeteer';
import { categorizeError, ConsoleErrorData } from './error-utils';

export interface ScanResult {
    url: string;
    status: number;
    errors: ConsoleErrorData[];
}

let browserInstance: Browser | null = null;

async function getBrowser(): Promise<Browser> {
    if (browserInstance && browserInstance.isConnected()) {
        return browserInstance;
    }

    console.log('[SCANNER] Launching new browser instance...');
    browserInstance = await puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--disable-gpu',
            '--window-size=1920x1080'
        ]
    });

    return browserInstance;
}

export async function scanPage(url: string): Promise<ScanResult> {
    const errors: ConsoleErrorData[] = [];
    let status = 0;
    let page: Page | null = null;

    try {
        const browser = await getBrowser();
        page = await browser.newPage();

        // Set viewport
        await page.setViewport({ width: 1920, height: 1080 });

        // Set user agent
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        // Capture Console Logs (errors and warnings)
        page.on('console', msg => {
            const type = msg.type();
            if (type === 'error') {
                errors.push(categorizeError(msg.text(), 'console'));
            } else if (type === 'warn') {
                errors.push(categorizeError(msg.text(), 'warning'));
            }
        });

        // Capture Page Errors (Unhandled JS)
        page.on('pageerror', (err: any) => {
            errors.push(categorizeError(err.message || String(err), 'runtime'));
        });

        // Capture Request Failures
        page.on('requestfailed', req => {
            const failure = req.failure();
            const errText = failure ? failure.errorText : 'Unknown network error';
            const reqUrl = req.url();

            // Filter out some common noise (optional)
            if (!reqUrl.includes('analytics') && !reqUrl.includes('ads')) {
                errors.push(categorizeError(`${reqUrl} - ${errText}`, 'network'));
            }
        });

        // Navigate to the page
        try {
            console.log(`[SCANNER] Navigating to ${url}...`);
            const response = await page.goto(url, {
                waitUntil: 'networkidle2',
                timeout: 30000
            });
            status = response ? response.status() : 0;
            console.log(`[SCANNER] Page loaded with status ${status}`);

            // Wait a bit for any delayed console errors
            await new Promise(resolve => setTimeout(resolve, 2000));

        } catch (e) {
            const errorMsg = (e as Error).message;
            console.error(`[SCANNER] Navigation failed for ${url}:`, errorMsg);
            status = 0;
            errors.push(categorizeError(`Navigation failed: ${errorMsg}`, 'network'));
        }

        // Close the page
        await page.close();
        page = null;

    } catch (e) {
        console.error(`[SCANNER] Puppeteer error for ${url}:`, e);
        if (page) {
            try {
                await page.close();
            } catch (closeError) {
                console.error('[SCANNER] Failed to close page:', closeError);
            }
        }
        errors.push(categorizeError(`Scanner failed: ${(e as Error).message}`, 'runtime'));
    }

    return { url, status, errors };
}

// Cleanup function to close browser when needed
export async function closeBrowser() {
    if (browserInstance) {
        try {
            await browserInstance.close();
            browserInstance = null;
            console.log('[SCANNER] Browser closed');
        } catch (e) {
            console.error('[SCANNER] Error closing browser:', e);
        }
    }
}

// Close browser on process exit
if (typeof process !== 'undefined') {
    process.on('exit', () => {
        if (browserInstance) {
            browserInstance.close();
        }
    });
}
