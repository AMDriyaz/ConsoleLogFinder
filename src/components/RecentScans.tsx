'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, CheckCircle, XCircle, Loader } from 'lucide-react';

interface Scan {
    id: string;
    domain: string;
    status: string;
    createdAt: string;
    _count: { pages: number };
}

export function RecentScans() {
    const [scans, setScans] = useState<Scan[]>([]);

    useEffect(() => {
        fetch('/api/scans')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setScans(data);
            })
            .catch(err => console.error(err));
    }, []);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
            case 'failed': return <XCircle className="w-4 h-4 text-red-600" />;
            default: return <Loader className="w-4 h-4 text-amber-600 animate-spin" />;
        }
    };

    return (
        <div className="glass-card p-6 rounded-2xl h-full">
            <h3 className="text-xl font-semibold mb-4 text-stone-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-600" />
                Recent Scans
            </h3>
            <div className="space-y-3">
                {scans.map(scan => (
                    <Link
                        key={scan.id}
                        href={`/scan/${scan.id}`}
                        className="block p-3 rounded-lg bg-white hover:bg-amber-50 transition-colors border border-amber-200"
                    >
                        <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-stone-800 truncate max-w-[150px]">{scan.domain}</span>
                            {getStatusIcon(scan.status)}
                        </div>
                        <div className="flex justify-between text-xs text-stone-600">
                            <span>{new Date(scan.createdAt).toLocaleDateString()}</span>
                            <span>{scan._count.pages} pages</span>
                        </div>
                    </Link>
                ))}
                {scans.length === 0 && (
                    <p className="text-stone-500 text-sm text-center py-4">No scans yet.</p>
                )}
            </div>
        </div>
    );
}
