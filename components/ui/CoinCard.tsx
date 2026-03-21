import React, { useState, useEffect } from 'react';
import { MarketCoin, fetchSparklineData } from '../../services/marketApi';
import { useNavigate } from 'react-router-dom';
import Sparkline from './Sparkline';

interface CoinCardProps {
  coin: MarketCoin;
}

const CoinCard: React.FC<CoinCardProps> = ({ coin }) => {
  const navigate = useNavigate();
  const [sparklineData, setSparklineData] = useState<number[]>([]);
  const isPositive = coin.change24h >= 0;

  useEffect(() => {
    const loadSparkline = async () => {
      const data = await fetchSparklineData(coin.symbol);
      setSparklineData(data);
    };
    loadSparkline();
  }, [coin.symbol]);

  return (
    <div 
      onClick={() => navigate(`/trade/${coin.symbol}`)}
      className="glass-effect p-6 rounded-[2.5rem] border border-border hover:border-accent-blue/50 transition-all cursor-pointer group hover:scale-[1.02] active:scale-[0.98]"
    >
      {/* Top Row: Icon/Symbol + %Change */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <img src={coin.logo} alt={coin.name} className="w-8 h-8 rounded-full p-1 bg-white/10" />
          <h3 className="text-white font-bold group-hover:text-accent-blue transition-colors">{coin.symbol}</h3>
        </div>
        <div className={`font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {isPositive ? '+' : ''}{coin.change24h.toFixed(2)}%
        </div>
      </div>

      {/* Middle Row: Large Price */}
      <div className="mb-6">
        <p className="text-4xl font-bold text-white tracking-tight">
          ${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
      
      {/* Bottom Row: Volume + Sparkline */}
      <div className="flex justify-between items-end gap-4 min-h-[40px]">
        <div>
          <p className="text-[10px] text-gray-500 font-bold tracking-tight">
            24H Volume : <span className="text-gray-400 font-medium">{(coin.volume24h / 1e6).toFixed(2)} (USD)</span>
          </p>
        </div>
        <div className="mb-[-4px]">
          <Sparkline 
            data={sparklineData} 
            color={isPositive ? '#10b981' : '#ef4444'} 
          />
        </div>
      </div>
    </div>
  );
};

export default CoinCard;
