import React, { useState, useEffect, useRef } from 'react';
import { Search, TrendingUp, ArrowUpDown, Filter, AlertCircle } from 'lucide-react';
import CoinCard from '../components/ui/CoinCard';
import MarketTable from '../components/ui/MarketTable';
import { fetchMarketData, subscribeMarketData, MarketCoin } from '../services/marketApi';

const CATEGORIES = [
  'All', 'Favorites', 'Top Gainers', 'Top Losers', 'Meme'
];

const COIN_TAGS: Record<string, string[]> = {
  BTC: ['Layer 1', 'PoW'],
  ETH: ['Layer 1', 'DeFi'],
  SOL: ['Layer 1'],
  BNB: ['Layer 1'],
  XRP: ['Layer 1'],
  DOGE: ['Meme'],
  SHIB: ['Meme'],
  PEPE: ['Meme'],
  FLOKI: ['Meme'],
  BONK: ['Meme'],
  WIF: ['Meme'],
  RENDER: ['AI'],
  FET: ['AI'],
  NEAR: ['Layer 1', 'AI'],
  MATIC: ['Layer 2'],
  ARB: ['Layer 2'],
  OP: ['Layer 2'],
  LINK: ['DeFi'],
  UNI: ['DeFi'],
  AAVE: ['DeFi'],
  SUI: ['Layer 1'],
  APT: ['Layer 1'],
  FIL: ['Innovation'],
  TIA: ['Innovation'],
  JUP: ['DeFi'],
  LDO: ['DeFi'],
};

const Markets: React.FC = () => {
  const [activeTab, setActiveTab] = useState('All');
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

    const unsubscribe = subscribeMarketData((data) => {
      setMarketData(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getFilteredCoins = () => {
    if (!marketData) return [];
    
    let filtered = [...marketData.all];

    if (searchQuery) {
      filtered = filtered.filter(coin => 
        coin.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        coin.symbol.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    switch (activeTab) {
      case 'All':
        break; 
      case 'Top Gainers':
        filtered = filtered.sort((a, b) => b.change24h - a.change24h).filter(c => c.change24h > 0);
        break;
      case 'Top Losers':
        filtered = filtered.sort((a, b) => a.change24h - b.change24h).filter(c => c.change24h < 0);
        break;
      case 'Favorites':
        filtered = filtered.filter(c => favorites.has(c.symbol));
        break;
      default:
        filtered = filtered.filter(c => COIN_TAGS[c.symbol]?.includes(activeTab));
        break;
    }

    return filtered.slice(0, 50); // Increased limit slightly for scrolling
  };

  return (
    <div className="min-h-screen bg-primary pt-32 pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Header Section */}
        <div>
           <div className="flex items-center gap-2 mb-8">
              <TrendingUp className="text-accent-blue" size={20} />
              <h2 className="text-xl font-bold text-white">Hot Coins</h2>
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
        </div>

        {/* Table Filters & Market Table */}
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4">
               {/* Left: Categories */}
               <div className="flex items-center gap-6 overflow-x-auto no-scrollbar py-2">
                 {CATEGORIES.map((tab) => (
                   <button
                     key={tab}
                     onClick={() => setActiveTab(tab)}
                     className={`text-sm font-medium transition-all whitespace-nowrap relative py-2 ${activeTab === tab ? 'text-white after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-accent-blue' : 'text-gray-500 hover:text-white'}`}
                   >
                     {tab}
                   </button>
                 ))}
               </div>
               
               {/* Right: Search */}
               <div className="flex items-center">
                 <div ref={searchRef} className={`flex items-center transition-all bg-secondary/30 border border-white/10 rounded-2xl overflow-hidden ${isSearchExpanded ? 'w-64 md:w-80 px-4' : 'w-12 px-0 shadow-none border-transparent bg-transparent cursor-pointer hover:bg-white/5'}`}>
                    <button 
                      onClick={() => setIsSearchExpanded(!isSearchExpanded)}
                      className="p-3 text-gray-400 hover:text-white transition-colors flex-shrink-0"
                    >
                        <Search size={18} />
                    </button>
                    <input 
                      type="text"
                      placeholder="Search pair..."
                      value={searchQuery}
                      onFocus={() => setIsSearchExpanded(true)}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`bg-transparent py-3 text-sm text-white focus:outline-none transition-all ${isSearchExpanded ? 'w-full opacity-100 px-2' : 'w-0 opacity-0 px-0'}`}
                    />
                 </div>
              </div>
            </div>

           <div className="overflow-hidden">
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
