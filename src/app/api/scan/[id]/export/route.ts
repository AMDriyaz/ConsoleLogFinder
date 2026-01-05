import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const scan = await prisma.scan.findUnique({
        where: { id },
        include: {
            pages: {
                include: {
                    errors: true
                }
            }
        }
    });

    if (!scan) return new NextResponse('Scan not found', { status: 404 });

    const rows = ['Page URL,Error Type,Message,Suggestion,Severity,Timestamp'];

    scan.pages.forEach((page: any) => {
        page.errors.forEach((error: any) => {
            rows.push(`"${page.url}","${error.type}","${error.message.replace(/"/g, '""')}","${(error.suggestion || '').replace(/"/g, '""')}","${error.severity}","${error.timestamp}"`);
        });
    });

    const csv = rows.join('\n');

    return new NextResponse(csv, {
        headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="scan-${scan.domain}-${scan.id}.csv"`,
        },
    });
}
