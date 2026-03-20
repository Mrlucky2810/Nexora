import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Share2, Copy, TrendingUp, Users, DollarSign, Gift } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Earnings: React.FC = () => {
  const { user, userData } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="min-h-screen bg-primary pt-32 pb-20 px-4 flex flex-col items-center justify-center">
        <div className="max-w-5xl w-full flex flex-col md:flex-row items-center gap-16">
          {/* Left: Login Prompt */}
          <div className="flex-1 space-y-8 text-center md:text-left">
            <h1 className="text-5xl font-bold text-white leading-tight">
              Earn Passive <br />
              <span className="text-gradient">Income with Crypto</span>
            </h1>
            <p className="text-gray-400 text-lg">
              Join our referral program and earn up to 40% commission on every trade.
              Sign in to track your earnings.
            </p>
            <button 
              onClick={() => navigate('/login')}
              className="px-10 py-4 bg-gradient-blue text-white rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-accent-blue/30 transition-all"
            >
              Get Started Now
            </button>
          </div>
          {/* Right: Illustration */}
          <div className="flex-1 relative">
             <div className="w-full h-[400px] bg-secondary border border-border rounded-[3rem] shadow-2xl flex items-center justify-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent-blue/20 blur-[80px] rounded-full" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-deep/20 blur-[80px] rounded-full" />
                <motion.div 
                  initial={{ rotate: -15, scale: 0.8 }}
                  animate={{ rotate: 15, scale: 1.1 }}
                  transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse' }}
                  className="p-8 bg-glass border border-white/10 rounded-3xl shadow-2xl z-10"
                >
                   <TrendingUp size={120} className="text-accent-blue opacity-50" />
                </motion.div>
             </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: Referral Link */}
          <div className="space-y-8">
            <h1 className="text-4xl font-bold text-white">Your Referral Program</h1>
            <div className="glass-effect p-8 rounded-[3rem] border border-border">
              <p className="text-gray-400 mb-6">Invite friends to trade on Nexora and earn monthly bonuses.</p>
              <div className="space-y-4">
                 <label className="text-sm text-gray-500 font-medium">Referral Link</label>
                 <div className="flex gap-2">
                    <input 
                      type="text" 
                      readOnly 
                      value={`https://nexora.exchange/ref/${user.uid.slice(0, 8)}`}
                      className="flex-1 bg-secondary border border-border rounded-xl py-3 px-4 text-white text-sm"
                    />
                    <button className="p-3 bg-accent-blue text-white rounded-xl hover:bg-accent-deep transition-all">
                       <Copy size={20} />
                    </button>
                 </div>
              </div>
              <div className="mt-8 flex gap-4">
                 <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-glass border border-border text-white rounded-xl hover:bg-white/5 transition-all">
                    <Share2 size={18} /> share
                 </button>
              </div>
            </div>
          </div>

          {/* Right: Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
             <div className="p-8 rounded-[2.5rem] bg-secondary border border-border flex flex-col justify-between">
                <div className="w-12 h-12 rounded-2xl bg-accent-blue/10 flex items-center justify-center text-accent-blue mb-6">
                   <Users size={24} />
                </div>
                <div>
                   <p className="text-3xl font-bold text-white">12</p>
                   <p className="text-gray-500 text-sm">Total Referrals</p>
                </div>
             </div>
             <div className="p-8 rounded-[2.5rem] bg-secondary border border-border flex flex-col justify-between">
                <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500 mb-6">
                   <DollarSign size={24} />
                </div>
                <div>
                   <p className="text-3xl font-bold text-white">$452.12</p>
                   <p className="text-gray-500 text-sm">Total Earnings</p>
                </div>
             </div>
             <div className="p-8 rounded-[2.5rem] bg-accent-blue text-white border border-accent-blue/30 flex flex-col justify-between sm:col-span-2 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 blur-[60px] rounded-full translate-x-20 -translate-y-20" />
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white mb-6">
                   <Gift size={24} />
                </div>
                <div>
                   <p className="text-3xl font-bold mb-1">Nexora Bonus: $50.00</p>
                   <p className="text-white/70 text-sm">Available to claim</p>
                </div>
                <button className="mt-8 w-full py-3 bg-white text-accent-blue font-bold rounded-xl hover:bg-opacity-90 transition-all">
                   Claim Now
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Earnings;
