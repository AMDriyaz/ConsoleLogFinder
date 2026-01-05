import { scanPage } from '../src/lib/scanner';
import { fetchSitemap } from '../src/lib/sitemap';

async function test() {
    console.log('Testing sitemap fetch...');
    try {
        const urls = await fetchSitemap('https://example.com');
        console.log('Sitemap URLs:', urls);

        if (urls.length > 0) {
            console.log('Testing scanner on first URL:', urls[0]);
            const result = await scanPage(urls[0]);
            console.log('Scan result:', JSON.stringify(result, null, 2));
        } else {
            console.log('No URLs found in sitemap, testing google.com');
            const result = await scanPage('https://www.google.com');
            console.log('Scan result:', JSON.stringify(result, null, 2));
        }
    } catch (e) {
        console.error('Test failed:', e);
    }
}

test();
