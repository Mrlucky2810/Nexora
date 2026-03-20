import React, { useState, useEffect, useRef } from 'react';
import { Search, TrendingUp, ArrowUpDown, Filter, AlertCircle } from 'lucide-react';
import CoinCard from '../components/ui/CoinCard';
import MarketTable from '../components/ui/MarketTable';
import { fetchMarketData, MarketCoin } from '../services/marketApi';

const CATEGORIES = ['Trending', 'Gainers', 'Losers', 'Altcoins', 'Favorites'];

const Markets: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [marketData, setMarketData] = useState<{ trending: MarketCoin[], all: MarketCoin[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('nexora_favorites');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('nexora_favorites', JSON.stringify(Array.from(favorites)));
  }, [favorites]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchMarketData();
        setMarketData(data);
      } catch (err) {
        console.warn('Market data fetch failed, using available local data.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 60000); // Refresh every 60s
    return () => clearInterval(interval);
  }, []);

  const getFilteredCoins = () => {
    if (!marketData) return [];
    
    let filtered = [...marketData.all];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(coin => 
        coin.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        coin.symbol.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    switch (activeTab) {
      case 'Trending':
        filtered = filtered.sort((a, b) => b.volume24h - a.volume24h);
        break;
      case 'Gainers':
        filtered = filtered.sort((a, b) => b.change24h - a.change24h).filter(c => c.change24h > 0);
        break;
      case 'Losers':
        filtered = filtered.sort((a, b) => a.change24h - b.change24h).filter(c => c.change24h < 0);
        break;
      case 'Altcoins':
        filtered = filtered.filter(c => c.symbol !== 'BTC' && c.symbol !== 'ETH');
        break;
      case 'Favorites':
        filtered = filtered.filter(c => favorites.has(c.symbol));
        break;
    }

    return filtered.slice(0, 20); // Limit to top 20 for performance
  };

  return (
    <div className="min-h-screen bg-primary pt-32 pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8">
           <div className="flex items-center gap-2">
              <TrendingUp className="text-accent-blue" size={20} />
              <h2 className="text-xl font-bold text-white">Hot Coins</h2>
           </div>
        </div>

           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {loading ? (
                [...Array(4)].map((_, i) => <div key={i} className="h-48 bg-secondary/30 rounded-[2.5rem] animate-pulse" />)
              ) : (
                marketData?.trending.map((coin) => (
                  <CoinCard key={coin.id} coin={coin} />
                ))
              )}
           </div>

        {/* Table Filters & Market Table */}
        <div className="space-y-8">
           <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-2 p-1.5 bg-secondary/50 rounded-2xl border border-border w-fit overflow-x-auto no-scrollbar">
                {CATEGORIES.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-8 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex items-center gap-2 ${activeTab === tab ? 'bg-accent-blue text-white shadow-lg shadow-accent-blue/20' : 'text-gray-500 hover:text-white'}`}
                  >
                    {tab === 'Favorites' && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill={activeTab === 'Favorites' ? "white" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                      </svg>
                    )}
                    {tab}
                  </button>
                ))}
              </div>
              
              <div className="flex items-center">
                 <div ref={searchRef} className={`flex items-center transition-all bg-secondary/50 border border-border rounded-2xl overflow-hidden ${isSearchExpanded ? 'w-64 md:w-80 px-4' : 'w-12 px-0 shadow-none border-transparent bg-transparent cursor-pointer hover:bg-white/5'}`}>
                    <button 
                      onClick={() => setIsSearchExpanded(!isSearchExpanded)}
                      className="p-3 text-gray-400 hover:text-white transition-colors flex-shrink-0"
                    >
                        <Search size={20} />
                    </button>
                    <input 
                      type="text"
                      placeholder="Search coin..."
                      value={searchQuery}
                      onFocus={() => setIsSearchExpanded(true)}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`bg-transparent py-4 text-white focus:outline-none transition-all ${isSearchExpanded ? 'w-full opacity-100 px-2' : 'w-0 opacity-0 px-0'}`}
                    />
                 </div>
              </div>
           </div>

           <div className="glass-effect rounded-[3rem] border border-border p-4 md:p-8 overflow-hidden">
              <MarketTable 
                coins={getFilteredCoins()} 
                loading={loading} 
                favorites={favorites}
                toggleFavorite={(symbol) => {
                  setFavorites(prev => {
                    const next = new Set(prev);
                    if (next.has(symbol)) next.delete(symbol);
                    else next.add(symbol);
                    return next;
                  });
                }}
              />
           </div>
        </div>

      </div>
    </div>
  );
};

export default Markets;
