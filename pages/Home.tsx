import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Shield, Zap, Globe, Users, BarChart3, Clock, Plus, Minus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TRENDING_COINS, MARKET_STATS, COINS } from '../utils/constants';
import CoinCard from '../components/ui/CoinCard';
import HowItWorksSteps from '../components/sections/HowItWorksSteps';
import { fetchMarketData, subscribeMarketData, MarketCoin } from '../services/marketApi';
import Hero from '../components/sections/Hero';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [trending, setTrending] = React.useState<MarketCoin[]>([]);
  const [allCoins, setAllCoins] = React.useState<MarketCoin[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [activeTab, setActiveTab] = React.useState('Trending');
  const [activeFaq, setActiveFaq] = React.useState<number | null>(null);

  const faqs = [
    {
      q: "Why is NEXORA the best exchange for crypto traders?",
      a: "Nexora offers a unique blend of high-speed execution, institutional-grade security, and a user-centric interface. With our advanced liquidity aggregation, traders get the best prices across 350+ supported coins with the lowest fees in the industry (0.01%)."
    },
    {
      q: "What products does NEXORA provide?",
      a: "We provide a comprehensive ecosystem including Spot Trading, Futures with up to 100x leverage, Nexora Earn for passive income on your assets, and a secure non-custodial wallet integration for full control over your private keys."
    },
    {
      q: "How to buy Bitcoin and other cryptocurrencies on NEXORA?",
      a: "You can easily purchase crypto using bank transfers, credit/debit cards, or P2P trading. Simply click 'Get Started', complete a quick verification, and you'll be ready to fund your account and start trading within minutes."
    },
    {
      q: "How to earn from crypto on NEXORA?",
      a: "Nexora Earn allows you to stake your idle assets to earn competitive APYs. We offer flexible and locked savings plans, liquidity farming, and launchpool access for early-stage project tokens, all within a secure and transparent environment."
    }
  ];

  const loadData = async () => {
    try {
      const data = await fetchMarketData();
      setTrending(data.trending);
      setAllCoins(data.all); 
    } catch (err) {
      console.error('Failed to load Home market data');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    // Initial REST load
    loadData();

    // Subscribe to real-time WebSocket updates
    const unsubscribe = subscribeMarketData((data) => {
      setTrending(data.trending);
      setAllCoins(data.all);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getFilteredCoins = () => {
    if (!allCoins || allCoins.length === 0) return trending.length > 0 ? trending : (TRENDING_COINS as unknown as MarketCoin[]);
    
    switch (activeTab) {
      case 'Top Gainers':
        return [...allCoins].sort((a, b) => b.change24h - a.change24h).slice(0, 4);
      case 'Meme Coins':
        const memes = ['DOGE', 'SHIB', 'PEPE', 'FLOKI', 'BONK', 'WIF'];
        return allCoins.filter(c => memes.includes(c.symbol)).slice(0, 4);
      case 'New Listings':
        // Simplification: just a different slice of the top coins for demo
        return allCoins.slice(8, 12);
      case 'Trending':
      default:
        return trending.slice(0, 4);
    }
  };

  const displayCoins = getFilteredCoins();
  const tickerCoins = allCoins.length > 0 ? allCoins.slice(0, 15) : (COINS as unknown as MarketCoin[]);

  return (
    <div className="min-h-screen bg-primary">
      {/* Hero Section */}
      <Hero />

      {/* Live Market Ticker */}
      <section className="py-4 border-y border-border/50 bg-[#0a0f1d] overflow-hidden">
        <div className="w-full flex">
          <div className="flex animate-scroll gap-12 items-center whitespace-nowrap min-w-max px-6 hover:[animation-play-state:paused]">
            {/* Duplicate array for seamless infinite scroll */}
            {[...tickerCoins, ...tickerCoins].map((coin, index) => {
              const isPositive = coin.change24h >= 0;
              return (
                <div key={`${coin.id}-${index}`} className="flex items-center gap-4 shrink-0 font-medium font-sans">
                  <img src={coin.logo} alt={coin.symbol} className="w-5 h-5 rounded-full" />
                  <span className="text-white text-sm font-bold tracking-wide">{coin.symbol}-USDT</span>
                  <span className="text-gray-300 text-sm">
                    {coin.price < 1 
                      ? coin.price.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })
                      : coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className={`text-sm font-bold ${isPositive ? 'text-[#00C076]' : 'text-[#FF4A4A]'}`}>
                    {isPositive ? '+' : ''}{coin.change24h.toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {MARKET_STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center space-y-2 p-6 rounded-2xl bg-secondary/50 border border-border"
              >
                <p className="text-3xl md:text-4xl font-bold text-white">{stat.value}</p>
                <p className="text-gray-500 text-sm uppercase tracking-wider">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Coins Section */}
      <section className="py-20 px-4 bg-secondary/20">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Market Trends</h2>
              <p className="text-gray-400">Catch the latest movements in the crypto market.</p>
            </div>
            <div className="flex gap-2 bg-secondary/30 p-1.5 rounded-xl border border-white/5 no-scrollbar overflow-x-auto">
              {['Trending', 'Meme Coins', 'Top Gainers', 'New Listings'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === tab ? 'bg-accent-blue text-white shadow-lg shadow-accent-blue/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayCoins.map((coin) => (
              <CoinCard key={coin.id} coin={coin} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <HowItWorksSteps />

      <section className="py-24 px-4 bg-secondary/10 overflow-hidden relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-400 text-lg">Everything you need to know about trading on Nexora</p>
          </motion.div>
          
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`group rounded-3xl border transition-all duration-300 ${activeFaq === i ? 'bg-white/5 border-white/20 shadow-2xl shadow-accent-blue/5' : 'bg-white/[0.02] border-white/10 hover:border-white/20'}`}
              >
                <button 
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full text-left p-6 md:p-8 flex justify-between items-center gap-6"
                >
                  <span className={`font-bold transition-colors text-lg md:text-xl ${activeFaq === i ? 'text-accent-blue' : 'text-white/90 group-hover:text-white'}`}>
                    {faq.q}
                  </span>
                  <div className={`shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-500 ${activeFaq === i ? 'bg-accent-blue rotate-180' : 'bg-white/5 group-hover:bg-white/10'}`}>
                    {activeFaq === i ? <Minus size={20} className="text-white" /> : <Plus size={20} className="text-gray-400 group-hover:text-white" />}
                  </div>
                </button>
                
                <AnimatePresence>
                  {activeFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-8 md:px-8 md:pb-10 pt-0 text-gray-400 leading-relaxed text-lg border-t border-white/5 mt-2">
                        <div className="pt-6">
                          {faq.a}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4 text-center overflow-hidden relative">
        <div className="absolute inset-0 bg-accent-blue/5 blur-[150px] pointer-events-none" />
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Start trading now</h2>
        <p className="text-gray-400 mb-10 max-w-xl mx-auto">Join millions of traders worldwide and start your crypto journey with NEXORA today.</p>
        <button 
          onClick={() => navigate('/signup')}
          className="px-12 py-4 bg-gradient-blue text-white rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-accent-blue/50 transition-all"
        >
          Trade Now
        </button>
      </section>
    </div>
  );
};

export default Home;
