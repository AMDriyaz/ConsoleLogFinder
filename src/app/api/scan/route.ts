import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { processScan } from '@/lib/process-scan';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        const { domain } = await req.json();

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (!domain) {
            return NextResponse.json({ error: 'Domain is required' }, { status: 400 });
        }

        // Ensure user exists in database
        let userId: string | null = null;

        if (session.user.email) {
            // Try to find or create the user
            let user = await prisma.user.findUnique({
                where: { email: session.user.email }
            });

            if (!user) {
                // Create user if doesn't exist
                user = await prisma.user.create({
                    data: {
                        email: session.user.email,
                        name: session.user.name || session.user.email,
                        image: session.user.image || null,
                    }
                });
                console.log(`[SCAN] Created new user: ${user.email}`);
            }

            userId = user.id;
        }

        // Create Scan record
        const scan = await prisma.scan.create({
            data: {
                domain,
                status: 'pending',
                userId: userId, // Will be null if no user found
            }
        });

        console.log(`[SCAN] Created scan ${scan.id} for domain: ${domain}`);

        // Start background process
        processScan(scan.id, domain).catch(err => {
            console.error(`[SCAN] Background scan failed for ${scan.id}:`, err);
        });

        return NextResponse.json({ scanId: scan.id });
    } catch (e) {
        console.error('[SCAN] Error creating scan:', e);
        return NextResponse.json({
            error: 'Internal Server Error',
            details: process.env.NODE_ENV === 'development' ? (e as Error).message : undefined
        }, { status: 500 });
    }
}
