
import React, { useState, useEffect } from 'react';
import { Search, History, Bell, TrendingDown, Loader2, PackageSearch, AlertCircle, ShoppingBag } from 'lucide-react';
import { findBestPrices } from './services/geminiService';
import { SearchResult, TrackingItem } from './types';
import { ProductCard } from './components/ProductCard';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [trackingItems, setTrackingItems] = useState<TrackingItem[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('tracked_prices');
    if (saved) setTrackingItems(JSON.parse(saved));
    
    const hist = localStorage.getItem('search_history');
    if (hist) setSearchHistory(JSON.parse(hist));
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const data = await findBestPrices(query);
      setResults(data);
      
      const newHistory = [query, ...searchHistory.filter(h => h !== query)].slice(0, 5);
      setSearchHistory(newHistory);
      localStorage.setItem('search_history', JSON.stringify(newHistory));
    } catch (err) {
      setError('Failed to fetch prices. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 py-3 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-none">NaijaPrice</h1>
            <p className="text-xs text-slate-500 font-medium">Jumia & Konga Tracker</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <button className="text-slate-600 hover:text-blue-600 font-medium text-sm transition-colors">How it works</button>
          <button className="text-slate-600 hover:text-blue-600 font-medium text-sm transition-colors">Top Deals</button>
          <button className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2">
            <Bell className="w-4 h-4" /> Alerts
          </button>
        </div>
      </nav>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {/* Search Section */}
        <section className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
            Stop Overpaying. <span className="text-blue-600">Track Prices.</span>
          </h2>
          <p className="text-slate-600 text-lg mb-8 max-w-2xl mx-auto">
            We compare Jumia and Konga in real-time to find you the absolute lowest price on thousands of items.
          </p>

          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What are you looking for? (e.g. iPhone 15 Pro, Air Fryer)"
              className="w-full pl-12 pr-32 py-4 bg-white border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 outline-none transition-all text-lg shadow-sm"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
            </button>
          </form>

          {searchHistory.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <span className="text-xs text-slate-400 flex items-center gap-1 uppercase font-bold tracking-wider py-1">
                <History className="w-3 h-3" /> Recent:
              </span>
              {searchHistory.map((h) => (
                <button
                  key={h}
                  onClick={() => { setQuery(h); handleSearch(); }}
                  className="text-xs bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-600 px-3 py-1 rounded-full text-slate-600 transition-all font-medium"
                >
                  {h}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Status Indicators */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <PackageSearch className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Scouring Jumia and Konga...</h3>
            <p className="text-slate-500">Checking for current stock and lowest prices.</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3 text-red-700 mb-8">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Results Display */}
        {results && !loading && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-green-600" /> AI Price Summary
              </h3>
              <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
                {results.summary.split('\n').map((line, i) => (
                  <p key={i} className="mb-2">{line}</p>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-slate-900">Found Deals</h3>
                <span className="text-sm font-medium text-slate-500">{results.deals.length} results from 2 sources</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.deals.length > 0 ? (
                  results.deals.map((deal) => (
                    <ProductCard key={deal.id} deal={deal} />
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center">
                    <p className="text-slate-500 font-medium">No direct products were found. Try a broader search term.</p>
                  </div>
                )}
              </div>
            </div>

            {results.sources.length > 0 && (
              <div className="border-t border-slate-200 pt-8 pb-4">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Verification Sources</h4>
                <div className="flex flex-wrap gap-3">
                  {results.sources.map((source, i) => (
                    <a 
                      key={i} 
                      href={source.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-lg transition-colors inline-block max-w-[200px] truncate"
                    >
                      {source.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!results && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12">
            <div className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 mx-auto mb-4">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 mb-2">Search Smart</h4>
              <p className="text-sm text-slate-500">Enter any product name to compare top Nigerian stores instantly.</p>
            </div>
            <div className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-4">
                <Bell className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 mb-2">Price Alerts</h4>
              <p className="text-sm text-slate-500">Track specific items and get notified when the price drops to your target.</p>
            </div>
            <div className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm text-center">
              <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 mx-auto mb-4">
                <TrendingDown className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 mb-2">Beat Inflation</h4>
              <p className="text-sm text-slate-500">Identify trends and buy at the right time to save more money.</p>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-12 px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-900">NaijaPrice Tracker</span>
          </div>
          <div className="flex gap-8 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-blue-600">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600">Terms of Service</a>
            <a href="#" className="hover:text-blue-600">Contact Support</a>
          </div>
          <div className="text-sm text-slate-400">
            &copy; {new Date().getFullYear()} NaijaPrice. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
