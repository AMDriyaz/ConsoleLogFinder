import cron from 'node-cron';
import { prisma } from './db';
import { processScan } from './process-scan';

/**
 * Initialize cron jobs for scheduled website scans
 * This runs every hour and checks for sites that need scanning
 */
export function initCronJobs() {
    // Run every hour to check for scheduled scans
    cron.schedule('0 * * * *', async () => {
        console.log('[CRON] Checking for scheduled scans...');
        try {
            const now = new Date();

            // Find all monitored sites that need scanning
            const sitesToScan = await prisma.monitoredSite.findMany({
                where: {
                    frequency: {
                        not: 'MANUAL',
                    },
                    OR: [
                        { nextScanAt: null },
                        { nextScanAt: { lte: now } },
                    ],
                },
                include: {
                    user: true,
                },
            });

            console.log(`[CRON] Found ${sitesToScan.length} sites to scan`);

            for (const site of sitesToScan) {
                try {
                    console.log(`[CRON] Starting scan for ${site.url}`);

                    // Create a new scan record
                    const scan = await prisma.scan.create({
                        data: {
                            userId: site.userId,
                            monitoredSiteId: site.id,
                            domain: site.url,
                            status: 'pending',
                        },
                    });

                    // Process the scan asynchronously
                    processScan(scan.id, site.url).catch((error) => {
                        console.error(`[CRON] Error processing scan ${scan.id}:`, error);
                    });

                    // Calculate next scan time
                    let nextScanAt: Date | null = null;
                    if (site.frequency === 'WEEKLY') {
                        nextScanAt = new Date();
                        nextScanAt.setDate(nextScanAt.getDate() + 7);
                    } else if (site.frequency === 'MONTHLY') {
                        nextScanAt = new Date();
                        nextScanAt.setMonth(nextScanAt.getMonth() + 1);
                    }

                    // Update the monitored site
                    await prisma.monitoredSite.update({
                        where: { id: site.id },
                        data: {
                            lastScanAt: now,
                            nextScanAt,
                        },
                    });

                    console.log(`[CRON] Scan initiated for ${site.url}, next scan: ${nextScanAt}`);
                } catch (error) {
                    console.error(`[CRON] Error scanning site ${site.id}:`, error);
                }
            }
        } catch (e) {
            console.error('[CRON] Cron job failed:', e);
        }
    });

    console.log('[CRON] Cron jobs initialized - running every hour');
}
