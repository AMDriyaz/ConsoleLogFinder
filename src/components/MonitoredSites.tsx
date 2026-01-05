'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface MonitoredSite {
    id: string;
    url: string;
    frequency: string;
    lastScanAt: string | null;
    nextScanAt: string | null;
    createdAt: string;
    scans: Array<{
        id: string;
        status: string;
        createdAt: string;
    }>;
}

export function MonitoredSites() {
    const { data: session } = useSession();
    const [sites, setSites] = useState<MonitoredSite[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newUrl, setNewUrl] = useState('');
    const [newFrequency, setNewFrequency] = useState('MANUAL');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (session?.user) {
            fetchSites();
        }
    }, [session]);

    const fetchSites = async () => {
        try {
            const response = await fetch('/api/monitored-sites');
            if (response.ok) {
                const data = await response.json();
                setSites(data);
            }
        } catch (error) {
            console.error('Error fetching sites:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddSite = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const response = await fetch('/api/monitored-sites', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: newUrl, frequency: newFrequency }),
            });

            if (response.ok) {
                setNewUrl('');
                setNewFrequency('MANUAL');
                setShowAddForm(false);
                fetchSites();
            } else {
                const data = await response.json();
                alert(data.error || 'Failed to add site');
            }
        } catch (error) {
            console.error('Error adding site:', error);
            alert('Error adding site: ' + (error as Error).message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteSite = async (id: string) => {
        if (!confirm('Are you sure you want to delete this monitored site?')) {
            return;
        }

        try {
            const response = await fetch(`/api/monitored-sites/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                fetchSites();
            } else {
                alert('Failed to delete site');
            }
        } catch (error) {
            console.error('Error deleting site:', error);
            alert('Error deleting site');
        }
    };

    const handleUpdateFrequency = async (id: string, frequency: string) => {
        try {
            const response = await fetch(`/api/monitored-sites/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ frequency }),
            });

            if (response.ok) {
                fetchSites();
            } else {
                alert('Failed to update frequency');
            }
        } catch (error) {
            console.error('Error updating frequency:', error);
            alert('Error updating frequency');
        }
    };

    const formatDate = (date: string | null) => {
        if (!date) return 'Never';
        return new Date(date).toLocaleString();
    };

    if (!session?.user) {
        return null;
    }

    if (loading) {
        return (
            <div className="glass-card p-6 rounded-xl">
                <div className="animate-pulse">
                    <div className="h-6 bg-amber-200 rounded w-1/3 mb-4"></div>
                    <div className="space-y-3">
                        <div className="h-4 bg-amber-100 rounded"></div>
                        <div className="h-4 bg-amber-100 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-6 rounded-xl space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-amber-800">Monitored Sites</h2>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all shadow-md hover:shadow-lg"
                >
                    {showAddForm ? 'Cancel' : '+ Add Site'}
                </button>
            </div>

            {showAddForm && (
                <form onSubmit={handleAddSite} className="bg-amber-50 p-4 rounded-lg space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-stone-700 mb-2">
                            Website URL
                        </label>
                        <input
                            type="url"
                            value={newUrl}
                            onChange={(e) => setNewUrl(e.target.value)}
                            placeholder="https://example.com"
                            required
                            className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-stone-700 mb-2">
                            Scan Frequency
                        </label>
                        <select
                            value={newFrequency}
                            onChange={(e) => setNewFrequency(e.target.value)}
                            className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        >
                            <option value="MANUAL">Manual Only</option>
                            <option value="WEEKLY">Weekly</option>
                            <option value="MONTHLY">Monthly</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50"
                    >
                        {submitting ? 'Adding...' : 'Add Site'}
                    </button>
                </form>
            )}

            {sites.length === 0 ? (
                <div className="text-center py-8 text-stone-600">
                    <p>No monitored sites yet. Add one to get started!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {sites.map((site) => (
                        <div
                            key={site.id}
                            className="bg-white border border-amber-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex-1">
                                    <h3 className="font-semibold text-amber-900 mb-1">{site.url}</h3>
                                    <div className="text-sm text-stone-600 space-y-1">
                                        <p>
                                            <span className="font-medium">Last Scan:</span>{' '}
                                            {formatDate(site.lastScanAt)}
                                        </p>
                                        {site.frequency !== 'MANUAL' && (
                                            <p>
                                                <span className="font-medium">Next Scan:</span>{' '}
                                                {formatDate(site.nextScanAt)}
                                            </p>
                                        )}
                                        {site.scans.length > 0 && (
                                            <p>
                                                <span className="font-medium">Latest Status:</span>{' '}
                                                <span
                                                    className={`px-2 py-1 rounded text-xs ${site.scans[0].status === 'completed'
                                                        ? 'bg-green-100 text-green-800'
                                                        : site.scans[0].status === 'failed'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-yellow-100 text-yellow-800'
                                                        }`}
                                                >
                                                    {site.scans[0].status}
                                                </span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteSite(site.id)}
                                    className="text-red-600 hover:text-red-800 ml-4"
                                    title="Delete site"
                                >
                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                        />
                                    </svg>
                                </button>
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-stone-700">Frequency:</label>
                                <select
                                    value={site.frequency}
                                    onChange={(e) => handleUpdateFrequency(site.id, e.target.value)}
                                    className="px-3 py-1 border border-amber-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                                >
                                    <option value="MANUAL">Manual Only</option>
                                    <option value="WEEKLY">Weekly</option>
                                    <option value="MONTHLY">Monthly</option>
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
