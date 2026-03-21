import React from 'react';
import { MarketCoin } from '../../services/marketApi';
import { useNavigate } from 'react-router-dom';
import { Star, ArrowUpRight, ArrowDownRight, Hash, DollarSign, Activity, TrendingUp, TrendingDown, BarChart2, Zap } from 'lucide-react';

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
        {[...Array(8)].map((_, i) => (
          <div key={i} className="w-full h-12 bg-white/[0.02] border-b border-white/5 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="w-full h-[600px] flex flex-col">
      <div className="overflow-x-auto overflow-y-auto custom-scrollbar pr-2">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-[#0B0E11] z-20">
            <tr className="border-b border-white/10 bg-[#0B0E11]">
              <th className="py-4 px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                <div className="flex items-center gap-2">
                  <Hash size={12} className="text-accent-blue" />
                  Pair
                </div>
              </th>
              <th className="py-4 px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">
                <div className="flex items-center justify-end gap-2">
                  <DollarSign size={12} className="text-accent-blue" />
                  Last Price
                </div>
              </th>
              <th className="py-4 px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">
                <div className="flex items-center justify-end gap-2">
                  <Activity size={12} className="text-accent-blue" />
                  24 Change
                </div>
              </th>
              <th className="py-4 px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right hidden md:table-cell">
                <div className="flex items-center justify-end gap-2">
                  <TrendingUp size={12} className="text-green-500" />
                  24 High
                </div>
              </th>
              <th className="py-4 px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right hidden md:table-cell">
                <div className="flex items-center justify-end gap-2">
                  <TrendingDown size={12} className="text-red-500" />
                  24 Low
                </div>
              </th>
              <th className="py-4 px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right hidden lg:table-cell">
                <div className="flex items-center justify-end gap-2">
                  <BarChart2 size={12} className="text-accent-blue" />
                  24 Vol
                </div>
              </th>
              <th className="py-4 px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">
                <div className="flex items-center justify-end gap-2">
                  <Zap size={12} className="text-accent-blue" />
                  Action
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {coins.map((coin) => (
              <tr 
                key={coin.id} 
                className="group hover:bg-white/[0.03] transition-colors cursor-pointer border-b border-white/[0.02]"
                onClick={() => navigate(`/trade/${coin.symbol}`)}
              >
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(coin.symbol);
                      }}
                      className={`transition-colors flex-shrink-0 ${favorites.has(coin.symbol) ? 'text-yellow-500' : 'text-gray-700 hover:text-white'}`}
                    >
                      <Star size={13} fill={favorites.has(coin.symbol) ? "currentColor" : "none"} />
                    </button>
                    <img src={coin.logo} alt={coin.symbol} className="w-7 h-7 rounded-full bg-white/10 p-1" />
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white group-hover:text-accent-blue transition-colors">{coin.symbol}-USDT</span>
                      <span className="text-[10px] text-gray-500">{coin.name}</span>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className="text-sm font-medium text-white">
                    ${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <div className={`inline-flex items-center gap-1 text-sm font-bold ${coin.change24h >= 0 ? 'text-[#00C076]' : 'text-[#FF4D4D]'}`}>
                     {coin.change24h >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                     {Math.abs(coin.change24h).toFixed(2)}%
                  </div>
                </td>
                <td className="py-4 px-4 text-right hidden md:table-cell">
                  <span className="text-sm text-gray-400">
                    ${coin.high24h.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                  </span>
                </td>
                <td className="py-4 px-4 text-right hidden md:table-cell">
                  <span className="text-sm text-gray-400">
                    ${coin.low24h.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                  </span>
                </td>
                <td className="py-4 px-4 text-right hidden lg:table-cell">
                  <span className="text-sm text-gray-400">
                    {coin.volume24h > 1e6 ? `${(coin.volume24h / 1e6).toFixed(2)}m` : `${(coin.volume24h / 1e3).toFixed(1)}k`}
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <button className="text-sm font-medium text-accent-blue hover:text-white transition-colors">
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
