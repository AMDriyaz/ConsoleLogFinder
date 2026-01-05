import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET all monitored sites for the user
export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find or create user
        let user = await prisma.user.findUnique({
            where: { email: session.user.email },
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
            console.log(`[MONITORED-SITES] Created new user: ${user.email}`);
        }

        const sites = await prisma.monitoredSite.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: 'desc' },
            include: {
                scans: {
                    take: 1,
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        return NextResponse.json(sites);
    } catch (error) {
        console.error('Error fetching monitored sites:', error);
        return NextResponse.json({ error: 'Failed to fetch monitored sites' }, { status: 500 });
    }
}

// POST create a new monitored site
export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find or create user
        let user = await prisma.user.findUnique({
            where: { email: session.user.email },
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
            console.log(`[MONITORED-SITES] Created new user: ${user.email}`);
        }

        const { url, frequency } = await req.json();

        if (!url || !frequency) {
            return NextResponse.json({ error: 'URL and frequency are required' }, { status: 400 });
        }

        // Calculate next scan time based on frequency
        let nextScanAt: Date | null = null;
        if (frequency === 'WEEKLY') {
            nextScanAt = new Date();
            nextScanAt.setDate(nextScanAt.getDate() + 7);
        } else if (frequency === 'MONTHLY') {
            nextScanAt = new Date();
            nextScanAt.setMonth(nextScanAt.getMonth() + 1);
        }

        const site = await prisma.monitoredSite.create({
            data: {
                userId: user.id,
                url,
                frequency,
                nextScanAt,
            },
        });

        return NextResponse.json(site);
    } catch (error) {
        console.error('Error creating monitored site:', error);
        return NextResponse.json({ error: 'Failed to create monitored site' }, { status: 500 });
    }
}
