import { prisma } from '@/lib/db';
import { fetchSitemap } from '@/lib/sitemap';
import { crawlLinks } from '@/lib/crawler';
import { scanPage } from '@/lib/scanner';

export async function processScan(scanId: string, domain: string) {
    console.log(`[SCAN ${scanId}] Starting scan for domain: ${domain}`);

    try {
        // Update status to fetching_sitemap
        await prisma.scan.update({
            where: { id: scanId },
            data: { status: 'fetching_sitemap' }
        });
        console.log(`[SCAN ${scanId}] Fetching sitemap...`);

        let urls: string[] = [];

        try {
            urls = await fetchSitemap(domain);
            console.log(`[SCAN ${scanId}] Found ${urls.length} URLs from sitemap`);
        } catch (error) {
            console.error(`[SCAN ${scanId}] Sitemap fetch failed:`, error);
            urls = [];
        }

        // If sitemap yielded few results, try crawling
        if (urls.length < 5) {
            await prisma.scan.update({
                where: { id: scanId },
                data: { status: 'crawling' }
            });
            console.log(`[SCAN ${scanId}] Crawling for more URLs...`);

            try {
                const startUrl = urls.length > 0
                    ? urls[0]
                    : (domain.startsWith('http') ? domain : `https://${domain}`);

                const crawledUrls = await crawlLinks(startUrl, 50);
                console.log(`[SCAN ${scanId}] Found ${crawledUrls.length} URLs from crawling`);

                // Merge unique URLs
                const urlSet = new Set([...urls, ...crawledUrls]);
                urls = Array.from(urlSet);
            } catch (error) {
                console.error(`[SCAN ${scanId}] Crawling failed:`, error);
                // Continue with whatever URLs we have
            }
        }

        // If still no URLs, use the domain itself
        if (urls.length === 0) {
            const fallbackUrl = domain.startsWith('http') ? domain : `https://${domain}`;
            urls = [fallbackUrl];
            console.log(`[SCAN ${scanId}] No URLs found, using fallback: ${fallbackUrl}`);
        }

        await prisma.scan.update({
            where: { id: scanId },
            data: { status: 'processing' }
        });
        console.log(`[SCAN ${scanId}] Processing ${urls.length} URLs...`);

        // Limit to 500 URLs as per MVP
        const limitedUrls = urls.slice(0, 500);
        let processedCount = 0;
        let errorCount = 0;

        for (const url of limitedUrls) {
            try {
                console.log(`[SCAN ${scanId}] Scanning page ${processedCount + 1}/${limitedUrls.length}: ${url}`);

                const result = await scanPage(url);

                const pageResult = await prisma.pageResult.create({
                    data: {
                        scanId,
                        url: result.url,
                        status: result.status,
                    }
                });

                if (result.errors.length > 0) {
                    await prisma.consoleError.createMany({
                        data: result.errors.map(e => ({
                            pageResultId: pageResult.id,
                            type: e.type,
                            message: e.message,
                            suggestion: e.suggestion || null,
                            severity: e.severity,
                        }))
                    });
                    console.log(`[SCAN ${scanId}] Found ${result.errors.length} errors on ${url}`);
                }

                processedCount++;
            } catch (error) {
                errorCount++;
                console.error(`[SCAN ${scanId}] Failed to scan ${url}:`, error);

                // Create a page result with error status
                try {
                    await prisma.pageResult.create({
                        data: {
                            scanId,
                            url,
                            status: 0, // 0 indicates failure
                        }
                    });
                } catch (dbError) {
                    console.error(`[SCAN ${scanId}] Failed to save error result:`, dbError);
                }
            }
        }

        await prisma.scan.update({
            where: { id: scanId },
            data: {
                status: 'completed',
                finishedAt: new Date()
            }
        });

        console.log(`[SCAN ${scanId}] Scan completed! Processed: ${processedCount}, Errors: ${errorCount}`);

    } catch (e) {
        console.error(`[SCAN ${scanId}] Scan failed with critical error:`, e);

        try {
            await prisma.scan.update({
                where: { id: scanId },
                data: {
                    status: 'failed',
                    finishedAt: new Date()
                }
            });
        } catch (updateError) {
            console.error(`[SCAN ${scanId}] Failed to update scan status:`, updateError);
        }
    }
}
