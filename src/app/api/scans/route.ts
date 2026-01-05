import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const scans = await prisma.scan.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                domain: true,
                status: true,
                createdAt: true,
                _count: {
                    select: { pages: true }
                }
            }
        });
        return NextResponse.json(scans);
    } catch (e) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
