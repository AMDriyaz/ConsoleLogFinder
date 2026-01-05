import { MonitoredSites } from '@/components/MonitoredSites';
import { Header } from '@/components/Header';

export default function MonitoredSitesPage() {
    return (
        <main className="min-h-screen p-8 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-50">
            <div className="max-w-6xl mx-auto space-y-8">
                <Header />

                <header className="text-center space-y-4 pt-10">
                    <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-700 to-orange-600">
                        Monitored Sites
                    </h1>
                    <p className="text-stone-700 text-lg max-w-2xl mx-auto">
                        Manage your websites with automated weekly or monthly scans.
                        Set it and forget it - we'll monitor your sites for console errors automatically.
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-8">
                    <MonitoredSites />

                    <div className="glass-card p-6 rounded-xl">
                        <h3 className="text-xl font-bold text-amber-800 mb-4">How Scheduled Scans Work</h3>
                        <div className="space-y-3 text-stone-700">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-1">
                                    <span className="text-amber-700 font-bold">1</span>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-amber-900">Add Your Sites</h4>
                                    <p className="text-sm">Add the URLs you want to monitor and choose a scan frequency (Weekly or Monthly).</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-1">
                                    <span className="text-amber-700 font-bold">2</span>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-amber-900">Automatic Scanning</h4>
                                    <p className="text-sm">Our system will automatically scan your sites based on the schedule you set.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-1">
                                    <span className="text-amber-700 font-bold">3</span>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-amber-900">Review Results</h4>
                                    <p className="text-sm">Check the scan results anytime from your Recent Scans on the home page.</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
                            <h4 className="font-semibold text-amber-900 mb-2">Setting Up Cron Job</h4>
                            <p className="text-sm text-stone-700 mb-3">
                                To enable automatic scanning, you need to set up a cron job that calls the scheduled scans endpoint.
                            </p>
                            <div className="bg-stone-800 text-green-400 p-3 rounded font-mono text-xs overflow-x-auto">
                                curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://yourdomain.com/api/cron/scheduled-scans
                            </div>
                            <p className="text-xs text-stone-600 mt-2">
                                Set this to run hourly using a service like cron-job.org, EasyCron, or your server's crontab.
                                Don't forget to set CRON_SECRET in your .env file!
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
