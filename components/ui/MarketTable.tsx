import React from 'react';
import { MarketCoin } from '../../services/marketApi';
import { useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';

interface MarketTableProps {
  coins: MarketCoin[];
  loading?: boolean;
  favorites: Set<string>;
  toggleFavorite: (symbol: string) => void;
}

const MarketTable: React.FC<MarketTableProps> = ({ coins, loading, favorites, toggleFavorite }) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="w-full space-y-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="w-full h-16 bg-secondary/30 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden flex flex-col h-[600px]">
      <div className="overflow-x-auto overflow-y-auto pr-2 custom-scrollbar">
        <table className="w-full border-separate border-spacing-y-3">
          <thead className="sticky top-0 bg-[#0F1624] z-10">
            <tr className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.2em]">
              <th className="text-left py-6 px-6 select-none bg-[#0F1624]">Pair</th>
              <th className="text-right py-6 px-6 select-none bg-[#0F1624]">Last Price</th>
              <th className="text-right py-6 px-6 select-none bg-[#0F1624]">24h Change</th>
              <th className="text-right py-6 px-6 select-none bg-[#0F1624] hidden md:table-cell">24h High</th>
              <th className="text-right py-6 px-6 select-none bg-[#0F1624] hidden md:table-cell">24h Low</th>
              <th className="text-right py-6 px-6 select-none bg-[#0F1624] hidden lg:table-cell">24h Volume</th>
              <th className="text-right py-6 px-6 select-none bg-[#0F1624]">Operation</th>
            </tr>
          </thead>
          <tbody className="space-y-3">
            <tr className="h-2"></tr> {/* Spacer to prevent immediate overlap under sticky header */}
            {coins.map((coin) => (
              <tr 
                key={coin.id} 
                className="bg-secondary/20 hover:bg-secondary/40 transition-all rounded-2xl group border border-transparent hover:border-border cursor-pointer"
                onClick={() => navigate(`/trade/${coin.symbol}`)}
              >
                <td className="py-5 px-6 rounded-l-2xl">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(coin.symbol);
                      }}
                      className={`transition-colors ${favorites.has(coin.symbol) ? 'text-yellow-500' : 'text-gray-600 hover:text-gray-400'}`}
                    >
                      <Star size={18} fill={favorites.has(coin.symbol) ? "currentColor" : "none"} />
                    </button>
                    <img src={coin.logo} alt={coin.symbol} className="w-8 h-8 rounded-full bg-white p-1" />
                    <div>
                      <span className="text-white font-bold group-hover:text-accent-blue transition-colors">{coin.pair}</span>
                      <p className="text-[10px] text-gray-500">{coin.name}</p>
                    </div>
                  </div>
                </td>
                <td className="text-right py-5 px-6">
                  <span className="text-white font-bold">
                    ${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                  </span>
                </td>
                <td className="text-right py-5 px-6">
                  <span className={`font-bold ${coin.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {coin.change24h >= 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
                  </span>
                </td>
                <td className="text-right py-5 px-6 hidden md:table-cell">
                  <span className="text-white opacity-80">${coin.high24h.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                </td>
                <td className="text-right py-5 px-6 hidden md:table-cell">
                  <span className="text-white opacity-80">${coin.low24h.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                </td>
                <td className="text-right py-5 px-6 hidden lg:table-cell">
                  <span className="text-gray-400 text-xs">${(coin.volume24h / 1e6).toFixed(2)}M</span>
                </td>
                <td className="text-right py-5 px-6 rounded-r-2xl">
                  <button className="px-6 py-2 bg-glass border border-border text-white rounded-xl font-bold group-hover:bg-accent-blue group-hover:border-accent-blue transition-all">
                    Trade
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarketTable;

