import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Simple test endpoint to verify cron authentication and database access
export async function GET(req: NextRequest) {
    try {
        // Verify the request is from a trusted source
        const authHeader = req.headers.get('authorization');
        const cronSecret = process.env.CRON_SECRET || 'your-secret-key-here';

        if (authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const now = new Date();

        // Find all sites that need scanning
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
        });

        console.log(`[CRON TEST] Found ${sitesToScan.length} sites to scan`);

        return NextResponse.json({
            success: true,
            timestamp: now.toISOString(),
            sitesFound: sitesToScan.length,
            sites: sitesToScan.map(s => ({
                id: s.id,
                url: s.url,
                frequency: s.frequency,
                nextScanAt: s.nextScanAt,
            })),
        });
    } catch (error) {
        console.error('[CRON TEST] Error:', error);
        return NextResponse.json({
            error: 'Failed to process test',
            details: (error as Error).message
        }, { status: 500 });
    }
}
