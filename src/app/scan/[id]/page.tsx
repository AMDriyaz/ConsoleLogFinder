'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AlertTriangle, CheckCircle, XCircle, Loader2, Download } from 'lucide-react';

export default function ScanPage() {
    const params = useParams();
    const [scan, setScan] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'errors' | 'warnings'>('errors');

    useEffect(() => {
        const fetchScan = async () => {
            try {
                const res = await fetch(`/api/scan/${params.id}`);
                if (res.ok) {
                    const data = await res.json();
                    setScan(data);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        fetchScan();
        const interval = setInterval(fetchScan, 3000); // Poll every 3s
        return () => clearInterval(interval);
    }, [params.id]);

    if (loading && !scan) return <div className="min-h-screen flex items-center justify-center bg-orange-50 text-stone-900">Loading...</div>;
    if (!scan) return <div className="min-h-screen flex items-center justify-center bg-orange-50 text-stone-900">Scan not found</div>;

    const isProcessing = scan.status === 'pending' || scan.status === 'processing' || scan.status === 'fetching_sitemap' || scan.status === 'crawling';

    // Calculate stats
    const totalPages = scan.pages?.length || 0;

    // Helper to group and count duplicates
    const groupAndCount = (items: any[]) => {
        const grouped = items.reduce((acc: any, item: any) => {
            const key = `${item.pageUrl}-${item.message}`;
            if (!acc[key]) {
                acc[key] = { ...item, count: 1 };
            } else {
                acc[key].count++;
            }
            return acc;
        }, {});
        return Object.values(grouped);
    };

    // Separate errors and warnings
    const rawErrors = scan.pages?.flatMap((p: any) =>
        p.errors.filter((e: any) => e.severity === 'error').map((e: any) => ({ ...e, pageUrl: p.url }))
    ) || [];

    const rawWarnings = scan.pages?.flatMap((p: any) =>
        p.errors.filter((e: any) => e.severity === 'warning').map((e: any) => ({ ...e, pageUrl: p.url }))
    ) || [];

    const allErrors = groupAndCount(rawErrors);
    const allWarnings = groupAndCount(rawWarnings);

    const totalErrors = rawErrors.length;
    const totalWarnings = rawWarnings.length;

    const errorsByType = rawErrors.reduce((acc: any, e: any) => {
        acc[e.type] = (acc[e.type] || 0) + 1;
        return acc;
    }, {});

    const warningsByType = rawWarnings.reduce((acc: any, e: any) => {
        acc[e.type] = (acc[e.type] || 0) + 1;
        return acc;
    }, {});

    const displayedItems = activeTab === 'errors' ? allErrors : allWarnings;
    const displayedStats = activeTab === 'errors' ? errorsByType : warningsByType;

    return (
        <main className="min-h-screen p-8 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-50">
            <div className="max-w-7xl mx-auto space-y-8">
                <header className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-stone-900">{scan.domain}</h1>
                        <p className="text-stone-600 text-sm">Scan ID: {scan.id}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        {scan.status === 'completed' && (
                            <a href={`/api/scan/${scan.id}/export`} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                                <Download className="w-4 h-4" /> Export CSV
                            </a>
                        )}
                        <div className="flex items-center gap-2 px-4 py-2 rounded-full glass">
                            {isProcessing ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
                                    <span className="text-amber-700 font-medium capitalize">{scan.status.replace('_', ' ')}</span>
                                </>
                            ) : scan.status === 'completed' ? (
                                <>
                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                    <span className="text-green-700 font-medium">Completed</span>
                                </>
                            ) : (
                                <>
                                    <XCircle className="w-5 h-5 text-red-600" />
                                    <span className="text-red-700 font-medium">Failed</span>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="glass-card p-6 rounded-xl">
                        <div className="text-sm text-stone-600">Pages Scanned</div>
                        <div className="text-3xl font-bold text-stone-900">{totalPages}</div>
                    </div>
                    <div className="glass-card p-6 rounded-xl">
                        <div className="text-sm text-stone-600">Total Errors</div>
                        <div className="text-3xl font-bold text-red-600">{totalErrors}</div>
                    </div>
                    <div className="glass-card p-6 rounded-xl">
                        <div className="text-sm text-stone-600">Total Warnings</div>
                        <div className="text-3xl font-bold text-orange-600">{totalWarnings}</div>
                    </div>
                    <div className="glass-card p-6 rounded-xl">
                        <div className="text-sm text-stone-600 mb-2">Distribution</div>
                        <div className="flex gap-2 flex-wrap">
                            {Object.entries(activeTab === 'errors' ? errorsByType : warningsByType).map(([type, count]) => (
                                <div key={type} className="flex items-center gap-1 bg-amber-100 px-2 py-1 rounded text-xs">
                                    <span className="capitalize text-stone-700">{type}</span>
                                    <span className="font-bold text-stone-900">{(count as number)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="glass-card rounded-xl overflow-hidden">
                    <div className="flex border-b border-amber-200">
                        <button
                            onClick={() => setActiveTab('errors')}
                            className={`flex-1 px-6 py-4 font-semibold transition-colors ${activeTab === 'errors'
                                ? 'bg-red-100 text-red-700 border-b-2 border-red-600'
                                : 'text-stone-600 hover:bg-amber-50'
                                }`}
                        >
                            Errors ({totalErrors})
                        </button>
                        <button
                            onClick={() => setActiveTab('warnings')}
                            className={`flex-1 px-6 py-4 font-semibold transition-colors ${activeTab === 'warnings'
                                ? 'bg-orange-100 text-orange-700 border-b-2 border-orange-600'
                                : 'text-stone-600 hover:bg-amber-50'
                                }`}
                        >
                            Warnings ({totalWarnings})
                        </button>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-amber-100 text-stone-700 uppercase">
                                <tr>
                                    <th className="px-6 py-4 font-medium">Page URL</th>
                                    <th className="px-6 py-4 font-medium">Count</th>
                                    <th className="px-6 py-4 font-medium">Type</th>
                                    <th className="px-6 py-4 font-medium">Message</th>
                                    <th className="px-6 py-4 font-medium">Suggestion</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-amber-200">
                                {displayedItems.map((item: any) => (
                                    <tr key={item.id} className="hover:bg-amber-50 transition-colors">
                                        <td className="px-6 py-4 max-w-xs truncate text-amber-700">
                                            <a href={item.pageUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                                {item.pageUrl}
                                            </a>
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-stone-600">
                                            {item.count}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                          ${item.type === 'runtime' ? 'bg-red-100 text-red-700' :
                                                    item.type === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                                                        item.type === 'network' ? 'bg-orange-100 text-orange-700' :
                                                            'bg-stone-200 text-stone-700'}`}>
                                                {item.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 max-w-md text-stone-700 font-mono text-xs break-all">
                                            {item.message}
                                        </td>
                                        <td className="px-6 py-4 max-w-sm text-green-700">
                                            {item.suggestion || '-'}
                                        </td>
                                    </tr>
                                ))}
                                {displayedItems.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-8 text-center text-stone-500">
                                            No {activeTab} found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    );
}
