'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2 } from 'lucide-react';

export function ScanForm() {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!url) return;

        setLoading(true);
        try {
            const res = await fetch('/api/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ domain: url }),
            });

            if (res.ok) {
                const data = await res.json();
                router.push(`/scan/${data.scanId}`);
            }
        } catch (error) {
            console.error('Scan failed', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-card p-8 rounded-2xl">
            <h2 className="text-2xl font-semibold mb-6 text-stone-900">Start New Scan</h2>
            <form onSubmit={handleSubmit} className="relative">
                <div className="relative flex items-center">
                    <Search className="absolute left-4 text-stone-500 w-5 h-5" />
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="Enter website URL (e.g. example.com)"
                        className="w-full bg-white border-2 border-amber-200 rounded-xl py-4 pl-12 pr-32 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="absolute right-2 bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Scan'}
                    </button>
                </div>
                <p className="mt-4 text-sm text-stone-600">
                    We'll crawl your sitemap and analyze up to 500 pages for console errors.
                </p>
            </form>
        </div>
    );
}
