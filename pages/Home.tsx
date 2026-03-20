import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, Zap, Globe, Users, BarChart3, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TRENDING_COINS, MARKET_STATS } from '../utils/constants';
import CoinCard from '../components/ui/CoinCard';
import HowItWorksSteps from '../components/sections/HowItWorksSteps';
import { fetchMarketData, MarketCoin } from '../services/marketApi';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [trending, setTrending] = React.useState<MarketCoin[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchMarketData();
        setTrending(data.trending);
      } catch (err) {
        console.error('Failed to load Home trending data');
        // Fallback is handled by using static TRENDING_COINS if trending is empty
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const displayCoins = trending.length > 0 ? trending : (TRENDING_COINS as unknown as MarketCoin[]);

  return (
    <div className="min-h-screen bg-primary">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden bg-hero-pattern">
        {/* Animated Background Elements */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-accent-blue/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-accent-deep/10 rounded-full blur-[120px] animate-pulse delay-700" />
        
        {/* Floating Coins (Illustrative) */}
        <div className="absolute hidden lg:block top-40 left-20 animate-float">
          <img src="https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e3a9f13f3192a59eaecf75836d5140/128/color/btc.png" className="w-16 h-16 opacity-40 blur-[1px]" alt="BTC" />
        </div>
        <div className="absolute hidden lg:block bottom-40 left-1/4 animate-float" style={{ animationDelay: '2s' }}>
          <img src="https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e3a9f13f3192a59eaecf75836d5140/128/color/eth.png" className="w-12 h-12 opacity-30 blur-[2px]" alt="ETH" />
        </div>
        <div className="absolute hidden lg:block top-60 right-20 animate-float" style={{ animationDelay: '4s' }}>
          <img src="https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e3a9f13f3192a59eaecf75836d5140/128/color/usdt.png" className="w-14 h-14 opacity-30 blur-[1px]" alt="USDT" />
        </div>

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Trade Smart. <br />
              <span className="text-gradient">Trade Secure.</span>
            </h1>
            <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              Experience the next generation of crypto trading. Fast, secure, and built for everyone from beginners to pros.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-blue text-white rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-accent-blue/30 transition-all flex items-center justify-center gap-2 group"
              >
                Start Trading <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => navigate('/markets')}
                className="w-full sm:w-auto px-10 py-4 bg-glass border border-border text-white rounded-xl font-bold text-lg hover:bg-white/5 transition-all"
              >
                View Markets
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Slider / Affiliate Section */}
      <section className="py-10 border-y border-border/50 bg-secondary/30">
        <div className="max-w-[1440px] mx-auto px-4 overflow-hidden">
          <div className="flex animate-scroll gap-20 items-center grayscale opacity-40">
             {/* Duplicate logos for infinite scroll effect */}
             {[1,2,3,4,5,6,7,8].map((i) => (
                <div key={i} className="flex items-center gap-2 shrink-0">
                  <div className="w-8 h-8 bg-gray-600 rounded-full" />
                  <span className="font-bold text-xl text-white tracking-widest">PARTNER {i}</span>
                </div>
             ))}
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
            <div className="flex gap-2">
              {['Trending', 'Meme Coins', 'Top Gainers', 'New Listings'].map((tab, i) => (
                <button 
                  key={tab}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${i === 0 ? 'bg-accent-blue text-white shadow-lg shadow-accent-blue/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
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

      {/* FAQ Section */}
      <section className="py-20 px-4 bg-secondary/10">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-12 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              "Why is NEXORA the best exchange for crypto traders?",
              "What products does NEXORA provide?",
              "How to buy Bitcoin and other cryptocurrencies on NEXORA?",
              "How to earn from crypto on NEXORA?",
            ].map((q, i) => (
              <div key={i} className="glass-effect rounded-2xl p-6 border border-border/50 group cursor-pointer">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-white group-hover:text-accent-blue transition-colors text-lg">{q}</span>
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-accent-blue/10 transition-colors">
                    <ArrowRight size={18} className="text-gray-400 group-hover:text-accent-blue" />
                  </div>
                </div>
              </div>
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
