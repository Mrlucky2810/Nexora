import React from 'react';
import { MarketCoin } from '../../services/marketApi';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CoinCardProps {
  coin: MarketCoin;
}

const CoinCard: React.FC<CoinCardProps> = ({ coin }) => {
  const navigate = useNavigate();
  const isPositive = coin.change24h >= 0;

  return (
    <div 
      onClick={() => navigate(`/trade/${coin.symbol}`)}
      className="glass-effect p-6 rounded-[2.5rem] border border-border hover:border-accent-blue/50 transition-all cursor-pointer group hover:scale-[1.02] active:scale-[0.98]"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img src={coin.logo} alt={coin.name} className="w-12 h-12 rounded-full p-1 bg-white" />
            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#151C2C] ${isPositive ? 'bg-green-500' : 'bg-red-500'}`} />
          </div>
          <div>
            <h3 className="text-white font-bold group-hover:text-accent-blue transition-colors">{coin.pair}</h3>
            <p className="text-xs text-gray-400">{coin.name}</p>
          </div>
        </div>
        <div className={`p-2 rounded-xl border ${isPositive ? 'bg-green-500/10 border-green-500/30 text-green-500' : 'bg-red-500/10 border-red-500/30 text-red-500'}`}>
          {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        </div>
      </div>

      <div className="space-y-4">
        <div>
           <p className="text-2xl font-bold text-white tracking-tight">
             ${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
           </p>
           <p className={`text-sm font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
             {isPositive ? '+' : ''}{coin.change24h.toFixed(2)}%
           </p>
        </div>
        
        <div className="pt-4 border-t border-border">
           <div className="flex justify-between items-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">24h Volume</p>
              <p className="text-sm text-white font-bold">${(coin.volume24h / 1e6).toFixed(2)}M</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CoinCard;
