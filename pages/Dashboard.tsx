import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { auth, db } from '../services/firebase';
import { signOut } from 'firebase/auth';
import {
  collection, query, where, onSnapshot, doc
} from 'firebase/firestore';
import {
  LayoutDashboard, Wallet, ClipboardList, User, CircleDollarSign,
  ShieldCheck, RefreshCw, Bell, History, LogOut, Search,
  ChevronRight, Copy, Star, Info, UserPlus, Smartphone, Banknote,
  TrendingUp, TrendingDown, EyeOff, Eye, ChevronDown
} from 'lucide-react';
import { COINS } from '../utils/constants';
import { subscribeMarketData, MarketData, MarketCoin } from '../services/marketApi';

interface Balance {
  coin: string;
  amount: number;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  coin: string;
  status: string;
  timestamp: any;
  txHash: string;
  toAddress: string;
}

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Trending');
  const [showInfo, setShowInfo] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [selectedCoinForBalance, setSelectedCoinForBalance] = useState('BTC');
  const [showCoinDropdown, setShowCoinDropdown] = useState(false);

  const navigate = useNavigate();
  const { user } = useAuth();

  // ─── Real-time Data Listeners ───
  React.useEffect(() => {
    if (!user) return;

    // 1. Listen to Balances
    const balancesRef = collection(db, 'users', user.uid, 'balances');
    const unsubscribeBalances = onSnapshot(balancesRef, (snapshot) => {
      const bals: Record<string, number> = {};
      snapshot.forEach((doc) => {
        // Handle case-insensitivity by converting all keys to uppercase
        bals[doc.id.toUpperCase()] = doc.data().amount || 0;
      });
      setBalances(bals);
      setLoading(false);
    });

    // 2. Listen to Transactions (sorted client-side to avoid composite index requirement)
    const txQuery = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid)
    );
    const unsubscribeTxs = onSnapshot(txQuery, (snapshot) => {
      const txs: Transaction[] = [];
      snapshot.forEach((doc) => {
        txs.push({ id: doc.id, ...doc.data() } as Transaction);
      });
      // Sort by timestamp descending, take latest 10
      txs.sort((a, b) => {
        const ta = a.timestamp?.toMillis?.() || 0;
        const tb = b.timestamp?.toMillis?.() || 0;
        return tb - ta;
      });
      setTransactions(txs.slice(0, 10));
    });

    return () => {
      unsubscribeBalances();
      unsubscribeTxs();
    };
  }, [user]);

  // 3. Listen to Market Data
  React.useEffect(() => {
    const unsubscribe = subscribeMarketData((data) => {
      setMarketData(data);
    });
    return () => unsubscribe();
  }, []);

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const SIDEBAR_ITEMS = [
    { label: 'Dashboard', icon: <LayoutDashboard size={20} />, active: true, action: () => navigate('/dashboard') },
    { label: 'Assets', icon: <Wallet size={20} />, action: () => navigate('/dashboard') },
    { label: 'Orders', icon: <ClipboardList size={20} />, action: () => navigate('/dashboard') },
    { label: 'Account', icon: <User size={20} />, action: () => navigate('/dashboard') },
    { label: 'Earning', icon: <CircleDollarSign size={20} />, action: () => navigate('/earnings') },
    { label: 'Security', icon: <ShieldCheck size={20} />, action: () => navigate('/dashboard') },
    { label: 'Quick Swap', icon: <RefreshCw size={20} />, action: () => navigate('/trade') },
    { label: 'Notification', icon: <Bell size={20} />, action: () => navigate('/dashboard') },
    { label: 'Activity logs', icon: <History size={20} />, action: () => navigate('/dashboard') },
  ];

  const SPOT_MARKETS = [
    { coin: 'BTC', name: 'Bitcoin', price: '70427.38', high: '71100.94', change: '+0.595%', color: 'text-green-400' },
    { coin: 'BNB', name: 'Binance', price: '641.67', high: '646.38', change: '+0.023%', color: 'text-green-400' },
    { coin: 'ETH', name: 'Ethereum', price: '2148.78', high: '2158.27', change: '+0.407%', color: 'text-green-400' },
    { coin: 'AVAX', name: 'Avalanche', price: '9.51', high: '9.65', change: '+0.316%', color: 'text-green-400' },
    { coin: 'DOGE', name: 'Dogecoin', price: '0.09434', high: '0.09499', change: '+0.426%', color: 'text-green-400' },
  ];

  // Dummy values based on auth state
  const displayEmail = showInfo ? (user?.email || 'guest@nexora.com') : (user?.email?.replace(/(.{3})(.*)(?=@)/, '$1***') || 'gue***@nexora.com');

  // Total portfolio calculation using real-time market data
  const ethPrice = marketData?.all?.find(c => c.symbol === 'ETH')?.price || 3500;
  const btcPrice = marketData?.all?.find(c => c.symbol === 'BTC')?.price || 70000;
  const bnbPrice = marketData?.all?.find(c => c.symbol === 'BNB')?.price || 600;

  const totalEthVal = (balances['ETH'] || 0) * ethPrice;
  const totalBtcVal = (balances['BTC'] || 0) * btcPrice;
  const totalBnbVal = (balances['BNB'] || 0) * bnbPrice;
  const totalUsdtVal = (balances['USDT'] || 0);

  const totalPortfolioValue = totalEthVal + totalBtcVal + totalBnbVal + totalUsdtVal;

  const displayPortfolio = showInfo ? totalPortfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '*********';
  const displayUID = showInfo ? (user?.uid || 'ABC-896250').substring(0, 10) : (user?.uid || 'ABC-896250').substring(0, 4) + '****';

  return (
    <div className="flex min-h-screen bg-[#111216] text-[#A0A5B1] font-sans pt-[72px]">

      {/* Sidebar */}
      <aside className="fixed left-0 top-[72px] bottom-0 w-[240px] bg-[#16181D] border-r border-[#22252C] flex flex-col z-10 hidden lg:flex">
        <div className="flex-1 overflow-y-auto py-6 space-y-2 px-4 no-scrollbar">
          {SIDEBAR_ITEMS.map((item, idx) => (
            <button
              key={idx}
              onClick={item.action}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${item.active ? 'bg-[#22252C] text-white font-medium' : 'hover:bg-[#1E2027] hover:text-[#D1D5DB]'
                }`}
            >
              <div className="flex items-center gap-3">
                <span className={item.active ? 'text-[#e5b324]' : 'text-[#6B7280]'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {[1, 2, 3].includes(idx) && <ChevronRight size={16} className="text-[#4B5563]" />}
            </button>
          ))}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="p-4 bg-white hover:bg-gray-100 transition-colors mt-auto cursor-pointer flex items-center justify-center text-black font-bold h-14"
        >
          <span className="flex items-center gap-2">
            Logout <LogOut size={18} />
          </span>
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-[240px] p-6 max-w-[1600px]">

        {/* User Info Header block */}
        <div className="flex flex-col xl:flex-row xl:items-center gap-8 xl:gap-12 bg-transparent mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-[#2A2E35] rounded-full flex items-center justify-center text-white shrink-0">
              <User size={32} />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-white tracking-wide">{displayEmail}</h2>
                <button
                  onClick={() => setShowInfo(!showInfo)}
                  className="flex items-center gap-1.5 px-3 py-1 bg-[#1E2027] rounded-full text-xs font-semibold hover:bg-[#2A2E35] transition-colors border border-[#2A2E35]"
                >
                  {showInfo ? <EyeOff size={14} className="text-[#34D399]" /> : <ShieldCheck size={14} className="text-[#34D399]" />}
                  <span>{showInfo ? 'Hide Info' : 'Show Info'}</span>
                </button>
              </div>
              <p className="text-xs text-[#6B7280] mt-1">Last Login: {new Date().toLocaleDateString()}, {new Date().toLocaleTimeString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 flex-1">
            <div>
              <div className="text-xs text-[#6B7280] mb-1">UID :</div>
              <div className="text-sm font-semibold text-white flex items-center gap-2">
                {displayUID}
                <button onClick={() => handleCopy('53896250', 'uid')} title="Copy UID">
                  <Copy size={14} className={`cursor-pointer transition-colors ${copied === 'uid' ? 'text-green-500' : 'text-[#4B5563] hover:text-white'}`} />
                </button>
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B7280] mb-1">Referral Code :</div>
              <div className="text-sm font-semibold text-white flex items-center gap-2">
                {showInfo ? 'DEMO886703' : 'DEMO******'}
                <button onClick={() => handleCopy('DEMO886703', 'ref')} title="Copy Referral">
                  <Copy size={14} className={`cursor-pointer transition-colors ${copied === 'ref' ? 'text-green-500' : 'text-[#4B5563] hover:text-white'}`} />
                </button>
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B7280] mb-1">KYC Status</div>
              <div className="text-sm font-semibold text-[#00C853]">KYC Verified</div>
            </div>
            <div>
              <div className="text-xs text-[#6B7280] mb-1">Sign-up Time</div>
              <div className="text-sm font-semibold text-[#A0A5B1]">07/02/2026 01:44 PM</div>
            </div>
          </div>
          <div className="hidden xl:block text-right">
            <div className="text-xs text-[#6B7280] mb-1">Last Login IP</div>
            <div className="text-sm font-semibold text-[#A0A5B1]">{showInfo ? '152.186.221.1' : '152.***.***.1'}</div>
          </div>
        </div>

        {/* Market Stat Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {(marketData?.trending?.slice(0, 4) || []).map((coin, idx) => (
            <div key={idx} className="bg-[#191B21] border border-[#2A2E35] rounded-xl p-5 hover:border-[#4B5563] transition-colors relative group">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[#A0A5B1] font-medium">{idx === 0 ? 'Top Gainer' : idx === 1 ? 'High Volume' : 'Trending'}</span>
                <ChevronRight size={16} className="text-[#4B5563] group-hover:text-white transition-colors" />
              </div>
              <div className="mb-1 text-sm">
                <span className={`font-semibold ${coin.change24h < 0 ? 'text-[#FF3D00]' : 'text-[#00C853]'}`}>
                  <span className="text-white">${coin.price.toLocaleString()} USDT</span> | {coin.change24h > 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
                </span>
              </div>
              <div className="flex items-center text-xs text-[#6B7280] mb-4">
                {coin.change24h > 0 ? <TrendingUp size={14} className="text-green-500 mr-1" /> : <TrendingDown size={14} className="text-red-500 mr-1" />}
                <span className={coin.change24h > 0 ? "text-[#00C853]" : "text-[#FF3D00]"}>{coin.name}</span>
              </div>
              <div className="flex justify-between items-center mt-auto">
                <span className="text-[#6B7280] text-sm font-medium">{coin.symbol}/USDT</span>
                <button
                  onClick={() => navigate(`/trade/${coin.symbol}_USDT`)}
                  className="px-4 py-1.5 bg-[#2A2E35] hover:bg-[#374151] rounded-full text-xs font-semibold text-white transition-colors border border-[#374151]"
                >
                  Make Trade
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Estimated Balance Section - Redesigned */}
        <div className="bg-[#191B21] border border-[#2A2E35] rounded-xl p-6 mb-8 relative">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#A0A5B1] font-medium text-lg">
                Estimated Balance
                <button onClick={() => setShowInfo(!showInfo)} className="text-[#4B5563] hover:text-white transition-colors">
                  {showInfo ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowCoinDropdown(!showCoinDropdown)}
                  className="text-4xl font-bold text-white flex items-center gap-2 hover:text-[#e5b324] transition-colors"
                >
                  {showInfo ? (balances[selectedCoinForBalance] || 0.00).toFixed(selectedCoinForBalance === 'USDT' ? 2 : 10) : '********'}
                  <span className="text-xl mt-2 flex items-center gap-1 uppercase">
                    {selectedCoinForBalance} <ChevronDown size={20} />
                  </span>
                </button>

                {showCoinDropdown && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-[#1E2027] border border-[#2A2E35] rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    {['BTC', 'ETH', 'BNB', 'USDT'].map((coin) => (
                      <button
                        key={coin}
                        onClick={() => {
                          setSelectedCoinForBalance(coin);
                          setShowCoinDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-[#2A2E35] transition-colors flex items-center justify-between ${selectedCoinForBalance === coin ? 'text-[#e5b324] bg-[#2A2E35]' : 'text-[#A0A5B1]'}`}
                      >
                        <span className="font-bold">{coin}</span>
                        {selectedCoinForBalance === coin && <div className="w-1.5 h-1.5 rounded-full bg-[#e5b324]" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-[#6B7280] text-lg font-medium">
                ≈ {showInfo ? `$${((balances[selectedCoinForBalance] || 0) * (marketData?.all?.find(c => c.symbol === selectedCoinForBalance)?.price || (selectedCoinForBalance === 'USDT' ? 1 : 0))).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '$*******'}
              </div>

              <div className="flex items-center gap-2 mt-4 text-sm">
                <span className="text-[#6B7280]">Today's PnL</span>
                <Info size={14} className="text-[#4B5563]" />
                <span className={`font-medium ${(marketData?.all?.find(c => c.symbol === selectedCoinForBalance)?.change24h || 0) >= 0 ? 'text-[#00C853]' : 'text-[#FF3D00]'
                  }`}>
                  {showInfo ? (
                    <>
                      {(marketData?.all?.find(c => c.symbol === selectedCoinForBalance)?.change24h || 0) >= 0 ? '+' : ''}
                      ${((balances[selectedCoinForBalance] || 0) * (marketData?.all?.find(c => c.symbol === selectedCoinForBalance)?.price || 0) * (marketData?.all?.find(c => c.symbol === selectedCoinForBalance)?.change24h || 0) / 100).toFixed(2)}
                      ({(marketData?.all?.find(c => c.symbol === selectedCoinForBalance)?.change24h || 0).toFixed(2)}%)
                    </>
                  ) : '+$*****(0.00%)'}
                </span>
              </div>
            </div>

            <div className="flex gap-3 w-full sm:w-auto">
              <button
                onClick={() => navigate('/deposit')}
                className="flex-1 sm:flex-none px-6 py-2 bg-[#2A2E35] hover:bg-[#374151] rounded-lg text-white font-bold transition-all border border-[#374151]"
              >
                Deposit
              </button>
              <button
                onClick={() => navigate('/deposit?tab=withdraw')}
                className="flex-1 sm:flex-none px-6 py-2 bg-[#2A2E35] hover:bg-[#374151] rounded-lg text-white font-bold transition-all border border-[#374151]"
              >
                Withdraw
              </button>
              <button
                onClick={() => navigate('/deposit')}
                className="flex-1 sm:flex-none px-6 py-2 bg-[#2A2E35] hover:bg-[#374151] rounded-lg text-white font-bold transition-all border border-[#374151]"
              >
                Cash In
              </button>
            </div>
          </div>
        </div>

        {/* 2-Column Split: Markets Table / Actions */}
        <div className="flex flex-col xl:flex-row gap-6">

          {/* Left Column: Spot Markets Table */}
          <div className="flex-1 bg-transparent overflow-x-auto">
            <div className="flex items-center justify-between mb-4 min-w-[600px]">
              <h3 className="text-white font-bold text-lg">Spot Markets</h3>
              <button onClick={() => navigate('/markets')} className="text-[#6B7280] hover:text-white text-sm transition-colors flex items-center gap-1">
                More <ChevronRight size={14} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-6 mb-6 text-sm border-b border-[#2A2E35] pb-2 min-w-[600px]">
              {['Assets', 'Favorite', 'Trending', 'Hot', 'New Listing', 'Top Gainers'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2 relative font-medium transition-colors ${activeTab === tab ? 'text-white' : 'text-[#6B7280] hover:text-[#A0A5B1]'
                    }`}
                >
                  {tab}
                  {activeTab === tab && (
                    <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white rounded-t-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Table Header */}
            <div className="grid grid-cols-5 text-xs font-medium text-[#6B7280] mb-4 pb-2 min-w-[600px]">
              <div className="col-span-2">Coin</div>
              <div>Price</div>
              <div>24H High</div>
              <div className="flex justify-between w-full pr-4">
                <span>24H Change</span>
                <span>Trade</span>
              </div>
            </div>

            {/* Table Body */}
            <div className="space-y-4 min-w-[600px]">
              {activeTab === 'Assets' ? (
                <>
                  {Object.keys(balances).length === 0 ? (
                    <div className="py-12 text-center text-[#6B7280]">
                      No assets found. Try making a deposit!
                    </div>
                  ) : (
                    Object.entries(balances).map(([coin, amount], idx) => (
                      <div key={idx} className="grid grid-cols-5 items-center hover:bg-[#191B21] rounded-lg -mx-4 px-4 py-3 transition-colors group border-b border-[#1E2027] last:border-0">
                        <div className="col-span-2 flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white bg-gradient-to-br ${coin === 'BTC' ? 'from-orange-400 to-orange-600' :
                              coin === 'BNB' ? 'from-yellow-400 to-yellow-600' :
                                coin === 'ETH' ? 'from-blue-400 to-purple-500' :
                                  'from-gray-400 to-gray-600'
                            }`}>
                            {coin[0]}
                          </div>
                          <div>
                            <div className="font-bold text-white leading-tight uppercase">{coin}</div>
                            <div className="text-xs text-[#6B7280]">Spot Wallet</div>
                          </div>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {Number(amount) < 0.0001 ? Number(amount).toFixed(10).replace(/\.?0+$/, '') : Number(amount).toLocaleString(undefined, { maximumFractionDigits: 8 })}
                          </div>
                          <div className="text-xs text-[#6B7280] uppercase">{coin}</div>
                        </div>
                        <div className="text-sm text-white font-medium">
                          ${(Number(amount) * (coin === 'ETH' ? ethPrice : coin === 'BTC' ? btcPrice : coin === 'BNB' ? bnbPrice : 1)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                        </div>
                        <div className="flex justify-between items-center w-full pr-4">
                          <span className="text-xs text-green-400 font-medium">Available</span>
                          <button
                            onClick={() => navigate(`/trade/${coin}_USDT`)}
                            className="text-[#e5b324] font-semibold text-sm hover:underline"
                          >
                            Trade
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </>
              ) : (
                <>
                  {(activeTab === 'Favorite' ? marketData?.all?.slice(0, 2) : marketData?.all?.slice(0, 10) || []).map((item, idx) => (
                    <div key={idx} className="grid grid-cols-5 items-center hover:bg-[#191B21] rounded-lg -mx-4 px-4 py-3 transition-colors group border-b border-[#1E2027] last:border-0">
                      <div className="col-span-2 flex items-center gap-3">
                        <button className="text-[#4B5563] hover:text-[#FBBF24] transition-colors focus:outline-none">
                          <Star size={16} className={activeTab === 'Favorite' ? 'text-[#FBBF24] fill-[#FBBF24]' : 'group-hover:text-[#FBBF24]'} />
                        </button>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white bg-gradient-to-br ${item.symbol === 'BTC' ? 'from-orange-400 to-orange-600' :
                            item.symbol === 'BNB' ? 'from-yellow-400 to-yellow-600' :
                              item.symbol === 'ETH' ? 'from-blue-400 to-purple-500' :
                                item.symbol === 'AVAX' ? 'from-red-400 to-red-600' :
                                  'from-gray-400 to-gray-600'
                          }`}>
                          {item.symbol[0]}
                        </div>
                        <div>
                          <div className="font-bold text-white leading-tight uppercase">{item.symbol}</div>
                          <div className="text-xs text-[#6B7280]">{item.name}</div>
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">{item.price.toLocaleString()}</div>
                        <div className="text-xs text-[#6B7280]">USDT</div>
                      </div>
                      <div className="text-sm text-white font-medium">{item.high24h?.toLocaleString() || '---'}</div>
                      <div className="flex justify-between items-center w-full pr-4">
                        <span className={`text-sm font-semibold ${item.change24h >= 0 ? 'text-[#00C853]' : 'text-[#FF3D00]'}`}>
                          {item.change24h > 0 ? '+' : ''}{item.change24h.toFixed(2)}%
                        </span>
                        <button
                          onClick={() => navigate(`/trade/${item.symbol}_USDT`)}
                          className="text-[#e5b324] font-semibold text-sm hover:underline"
                        >
                          Trade
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Right Column: Action Cards */}
          <div className="w-full xl:w-[320px] space-y-4 pt-4 xl:pt-10">
            {/* Card 1 */}
            <div
              onClick={() => navigate('/dashboard')}
              className="bg-[#1E2530] border border-[#2A3441] rounded-xl p-5 hover:bg-[#252D3A] transition-colors relative group cursor-pointer overflow-hidden"
            >
              <div className="absolute right-3 top-3"><ChevronRight size={16} className="text-[#6B7280] group-hover:text-white" /></div>
              <h4 className="text-white font-bold mb-2 pr-6">Invite Friends for Rewards</h4>
              <p className="text-[#A0A5B1] text-xs leading-relaxed mb-4 pr-12">
                Invite your friends to join, expand your community, and earn amazing rewards for every successful referral.
              </p>
              <div className="flex justify-end pr-2 pt-2">
                <UserPlus size={40} strokeWidth={1.5} className="text-[#9CA3AF]" />
              </div>
            </div>

            {/* Card 2 */}
            <div
              onClick={() => navigate('/dashboard')}
              className="bg-[#1E2530] border border-[#2A3441] rounded-xl p-5 hover:bg-[#252D3A] transition-colors relative group cursor-pointer overflow-hidden"
            >
              <div className="absolute right-3 top-3"><ChevronRight size={16} className="text-[#6B7280] group-hover:text-white" /></div>
              <h4 className="text-white font-bold mb-2 pr-6">2-Factor Authentication (2FA)</h4>
              <p className="text-[#A0A5B1] text-xs leading-relaxed mb-4 pr-12">
                Enable 2-Factor Authentication to add an extra security layer and prevent unauthorized access to your account.
              </p>
              <div className="flex justify-end pr-2 pt-2 text-[#e5b324]">
                <div className="relative">
                  <Smartphone size={40} strokeWidth={1.5} className="text-[#9CA3AF]" />
                  <div className="absolute -bottom-1 -right-2 bg-[#2A3441] rounded-full p-1 border-2 border-[#1E2530]">
                    <ShieldCheck size={16} className="text-[#e5b324]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div
              onClick={() => navigate('/deposit')}
              className="bg-[#1E2530] border border-[#2A3441] rounded-xl p-5 hover:bg-[#252D3A] transition-colors relative group cursor-pointer overflow-hidden"
            >
              <div className="absolute right-3 top-3"><ChevronRight size={16} className="text-[#6B7280] group-hover:text-white" /></div>
              <h4 className="text-white font-bold mb-2 pr-6">Deposit crypto with one-click</h4>
              <p className="text-[#A0A5B1] text-xs leading-relaxed mb-4 pr-12">
                Deposit crypto instantly with one-click and get fast access to digital assets without complex steps or delays.
              </p>
              <div className="flex justify-end pr-2 pt-2">
                <div className="relative text-[#e5b324]">
                  <Banknote size={44} strokeWidth={1} className="text-[#9CA3AF]" />
                  <CircleDollarSign size={20} className="absolute inset-0 m-auto text-[#e5b324] bg-[#2A3441] rounded-full" />
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Dashboard;
