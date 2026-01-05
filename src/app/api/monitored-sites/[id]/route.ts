import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// DELETE a monitored site
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Verify ownership
        const site = await prisma.monitoredSite.findFirst({
            where: {
                id: id,
                userId: user.id,
            },
        });

        if (!site) {
            return NextResponse.json({ error: 'Site not found' }, { status: 404 });
        }

        await prisma.monitoredSite.delete({
            where: { id: id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting monitored site:', error);
        return NextResponse.json({ error: 'Failed to delete monitored site' }, { status: 500 });
    }
}

// PATCH update a monitored site
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const { frequency } = await req.json();

        // Verify ownership
        const site = await prisma.monitoredSite.findFirst({
            where: {
                id: id,
                userId: user.id,
            },
        });

        if (!site) {
            return NextResponse.json({ error: 'Site not found' }, { status: 404 });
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

        const updatedSite = await prisma.monitoredSite.update({
            where: { id: id },
            data: {
                frequency,
                nextScanAt,
            },
        });

        return NextResponse.json(updatedSite);
    } catch (error) {
        console.error('Error updating monitored site:', error);
        return NextResponse.json({ error: 'Failed to update monitored site' }, { status: 500 });
    }
}
