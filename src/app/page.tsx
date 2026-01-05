import { ScanForm } from '@/components/ScanForm';
import { RecentScans } from '@/components/RecentScans';
import { Header } from '@/components/Header';

export default function Home() {
  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-50">
      <div className="max-w-6xl mx-auto space-y-12">
        <Header />

        <header className="text-center space-y-4 pt-10">
          <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-700 to-orange-600">
            Console Error Monitor
          </h1>
          <p className="text-stone-700 text-lg max-w-2xl mx-auto">
            Automated console error tracking and suggestions for your web apps.
            Enter a URL to crawl your sitemap and detect issues instantly.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <ScanForm />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-card p-6 rounded-xl text-center">
                <div className="text-3xl font-bold text-amber-700 mb-2">Auto</div>
                <div className="text-sm text-stone-600">Sitemap Discovery</div>
              </div>
              <div className="glass-card p-6 rounded-xl text-center">
                <div className="text-3xl font-bold text-orange-600 mb-2">Smart</div>
                <div className="text-sm text-stone-600">Error Suggestions</div>
              </div>
              <div className="glass-card p-6 rounded-xl text-center">
                <div className="text-3xl font-bold text-amber-600 mb-2">Live</div>
                <div className="text-sm text-stone-600">Scan Progress</div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <RecentScans />
          </div>
        </div>
      </div>
    </main>
  );
}
