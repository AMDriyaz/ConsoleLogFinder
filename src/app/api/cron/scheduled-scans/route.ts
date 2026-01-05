import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { processScan } from '@/lib/process-scan';

// This endpoint should be called by a cron job (e.g., every hour)
// You can use services like cron-job.org, EasyCron, or set up a server cron
export async function GET(req: NextRequest) {
    try {
        // Verify the request is from a trusted source (optional but recommended)
        const authHeader = req.headers.get('authorization');
        const cronSecret = process.env.CRON_SECRET || 'your-secret-key-here';

        if (authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const now = new Date();

        // Find all sites that need scanning
        // Use raw query to handle timezone correctly with MySQL NOW()
        const sitesToScan = await prisma.$queryRaw<Array<{
            id: string;
            userId: string;
            url: string;
            frequency: string;
            lastScanAt: Date | null;
            nextScanAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        }>>`
            SELECT * FROM MonitoredSite 
            WHERE frequency != 'MANUAL' 
            AND (nextScanAt IS NULL OR nextScanAt <= NOW())
        `;

        console.log(`Found ${sitesToScan.length} sites to scan`);

        const results = [];

        for (const site of sitesToScan) {
            try {
                console.log(`Starting scan for ${site.url}`);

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
                    console.error(`Error processing scan ${scan.id}:`, error);
                });

                // Update the monitored site
                let nextScanAt: Date | null = null;
                if (site.frequency === 'WEEKLY') {
                    nextScanAt = new Date();
                    nextScanAt.setDate(nextScanAt.getDate() + 7);
                } else if (site.frequency === 'MONTHLY') {
                    nextScanAt = new Date();
                    nextScanAt.setMonth(nextScanAt.getMonth() + 1);
                }

                await prisma.monitoredSite.update({
                    where: { id: site.id },
                    data: {
                        lastScanAt: now,
                        nextScanAt,
                    },
                });

                results.push({
                    siteId: site.id,
                    url: site.url,
                    scanId: scan.id,
                    status: 'started',
                });
            } catch (error) {
                console.error(`Error scanning site ${site.id}:`, error);
                results.push({
                    siteId: site.id,
                    url: site.url,
                    status: 'error',
                    error: (error as Error).message,
                });
            }
        }

        return NextResponse.json({
            success: true,
            scannedCount: results.length,
            results,
        });
    } catch (error) {
        console.error('Error in scheduled scans:', error);
        return NextResponse.json({ error: 'Failed to process scheduled scans' }, { status: 500 });
    }
}
