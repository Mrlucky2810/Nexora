import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Search, 
  CheckCircle2, 
  Copy, 
  Info, 
  X, 
  Clock, 
  ChevronDown, 
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  ArrowUpDown,
  Plus,
  Minus,
  Contact
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchMarketData, MarketCoin, API_BASE_URL } from '../services/marketApi';
import { useAuth } from '../hooks/useAuth';
import { db } from '../services/firebase';
import { 
  collection, query, where, onSnapshot 
} from 'firebase/firestore';
import { useLocation } from 'react-router-dom';

// Native Network Focus Data
const NETWORKS_BY_COIN: Record<string, string[]> = {
  ETH: ['Ethereum (ERC20)'],
  BTC: ['Bitcoin'],
  USDT: ['TRON (TRC20)', 'Ethereum (ERC20)', 'BNB Smart Chain (BEP20)'],
  USDC: ['Ethereum (ERC20)', 'BNB Smart Chain (BEP20)'],
  BNB: ['BNB Smart Chain (BEP20)'],
  SOL: ['Solana'],
  PEPE: ['Ethereum (ERC20)'],
  SHIB: ['Ethereum (ERC20)'],
  FLOKI: ['BNB Smart Chain (BEP20)'],
};

const SUGGESTED_COINS = ['USDT', 'USDC', 'ETH', 'BTC'];

const FAQ_ITEMS = [
  {
    q: "How to deposit crypto?",
    a: "To deposit crypto, select the asset and network you wish to use. Copy the deposit address or scan the QR code, then initiate the transfer from your external wallet or exchange."
  },
  {
    q: "How to Deposit Crypto Step-by-step Guide",
    a: "1. Select the coin you want to deposit. 2. Choose the matching network (ensure it matches your sender network). 3. Copy the unique address provided. 4. Complete the transfer on your sender platform."
  },
  {
    q: "Deposit hasn't arrived?",
    a: "Blockchain transactions require network confirmations. Depending on the network, this can take 2-30 minutes. Ensure you sent via the correct network. If it's been over an hour, contact support with your TXID."
  }
];

// Mock data removed

const WITHDRAW_FAQ_ITEMS = [
  {
    q: "How to Withdraw Crypto?",
    a: "Select the asset and network you wish to withdraw to. Enter the recipient address carefully, specify the amount, and complete the OTP verification."
  },
  {
    q: "How to Withdraw Crypto Step-by-step Guide",
    a: "1. Select coin. 2. Choose network and enter address. 3. Enter amount. 4. Complete OTP verification."
  },
  {
    q: "Withdrawal hasn't arrived?",
    a: "Withdrawals take time depending on network congestion. Check your transaction ID on the block explorer. Contact support if it takes longer than expected."
  }
];

// Mock data removed

const Deposit: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [coins, setCoins] = useState<MarketCoin[]>([]);
  const [selectedCoin, setSelectedCoin] = useState<MarketCoin | null>(null);
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTx, setSelectedTx] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showNetworkDropdown, setShowNetworkDropdown] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const [withdrawStep, setWithdrawStep] = useState(1);
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [otpCode, setOtpCode] = useState('');

  const [walletInfo, setWalletInfo] = useState<{address: string, qr: string, index: number} | null>(null);
  const [isGeneratingWallet, setIsGeneratingWallet] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [realTransactions, setRealTransactions] = useState<any[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    setWalletInfo(null);
    setGenerationError(null);
  }, [selectedCoin, selectedNetwork]);

  useEffect(() => {
    const fetchWalletAddress = async () => {
      if (activeTab === 'deposit' && step === 3 && selectedCoin && selectedNetwork && !walletInfo && user) {
        setIsGeneratingWallet(true);
        setGenerationError(null);
        try {
          const idToken = await user.getIdToken();
          const res = await fetch(`${API_BASE_URL}/wallet/deposit`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${idToken}`
            },
            body: JSON.stringify({
              userId: user.uid,
              coin: selectedCoin.symbol,
              network: selectedNetwork
            })
          });
          
          const data = await res.json();
          if (res.ok && data.address && data.qr) {
            setWalletInfo({ address: data.address, qr: data.qr, index: data.index });
          } else {
            console.error('Wallet generation failed:', data.error || res.statusText);
            setGenerationError(data.error || data.details?.[0] || 'Failed to generate address. Please try again.');
          }
        } catch (err) {
          console.error('Failed to fetch wallet address:', err);
          setGenerationError('Connection error. Please ensure the backend is running.');
        } finally {
          setIsGeneratingWallet(false);
        }
      }
    };
    fetchWalletAddress();
  }, [activeTab, step, selectedCoin, selectedNetwork, walletInfo]);

  useEffect(() => {
    if (activeTab === 'withdraw') {
      if (withdrawStep === 2 && selectedNetwork && withdrawAddress.length > 5) {
        setWithdrawStep(3);
      }
      if (withdrawStep === 3 && parseFloat(withdrawAmount) > 0) {
        setWithdrawStep(4);
      }
    }
  }, [activeTab, withdrawStep, selectedNetwork, withdrawAddress, withdrawAmount]);

  useEffect(() => {
    // Handle tab from query param
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'withdraw' || tabParam === 'deposit') {
      setActiveTab(tabParam as 'deposit' | 'withdraw');
    }
  }, [location]);

  useEffect(() => {
    if (!user) return;

    // Listen to real-time transactions
    const txQuery = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(txQuery, (snapshot) => {
      const txs: any[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        txs.push({
          id: doc.id,
          coin: data.coin,
          amount: data.amount,
          status: data.status ? (data.status.charAt(0).toUpperCase() + data.status.slice(1)) : 'Processing',
          date: data.timestamp ? new Date(data.timestamp.toMillis()).toLocaleString() : 'Just now',
          network: data.network || 'Unknown',
          address: data.toAddress || 'Unknown',
          txid: data.txHash || 'Unknown',
          wallet: 'Main Wallet',
          type: data.type || 'deposit'
        });
      });
      // Sort by date descending
      txs.sort((a, b) => {
        const dateA = a.date === 'Just now' ? Infinity : new Date(a.date).getTime();
        const dateB = b.date === 'Just now' ? Infinity : new Date(b.date).getTime();
        return dateB - dateA;
      });
      setRealTransactions(txs);
      setIsSyncing(false);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    // Simulate initial sync (modified to clear when real data comes)
    setIsSyncing(true);
  }, []);

  useEffect(() => {
    const loadCoins = async () => {
      const data = await fetchMarketData();
      if (data) setCoins(data.all);
    };
    loadCoins();
  }, []);

  const filteredCoins = coins.filter(c => 
    c.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 10);

  const handleCoinSelect = (coin: MarketCoin) => {
    setSelectedCoin(coin);
    setSearchQuery(coin.symbol + ' ' + coin.name);
    setStep(2);
    setWithdrawStep(2);
    setShowNetworkDropdown(false);
  };

  const handleNetworkSelect = (network: string) => {
    setSelectedNetwork(network);
    if (activeTab === 'deposit') setStep(3);
    setShowNetworkDropdown(false);
  };

  const simulateTransfer = async () => {
    setIsProcessing(true);
    
    // For withdraw, keep the timeout simulation for now
    if (activeTab === 'withdraw') {
      setTimeout(() => {
         setIsProcessing(false);
         setWithdrawStep(1);
         setWithdrawAmount('');
         setOtpCode('');
         alert('Withdrawal request submitted successfully!');
      }, 3000);
      return;
    }

    try {
      const idToken = await user?.getIdToken();
      if (!idToken || !selectedCoin || !selectedNetwork) {
        setIsProcessing(false);
        return;
      }
      
      const res = await fetch(`${API_BASE_URL}/wallet/verify-deposit`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({
          coin: selectedCoin.symbol,
          network: selectedNetwork
        })
      });
      
      const data = await res.json();
      if (res.ok) {
        if (data.status === 'deposit_credited') {
          alert(`Success! We found your deposit of ${data.amount} ${data.coin} and credited your balance.`);
          setStep(1);
          setSelectedCoin(null);
          setSelectedNetwork('');
        } else {
          alert('We could not find a new deposit on the blockchain yet. Please wait a bit longer for it to confirm!');
        }
      } else {
         console.error('Verification failed:', data.error || res.statusText);
         alert(data.error || 'Failed to verify deposit. Please try again.');
      }
    } catch (err) {
      console.error('Failed to verify deposit:', err);
      alert('Connection error while verifying deposit.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary pt-24 pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        
        {/* Left Sidebar */}
        <div className="lg:w-1/5 space-y-2">
          <button 
            onClick={() => setActiveTab('deposit')}
            className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl font-medium transition-all ${activeTab === 'deposit' ? 'bg-secondary text-white shadow-lg' : 'text-gray-500 hover:bg-white/5 hover:text-white'}`}
          >
            <ArrowDownCircle size={20} />
            Deposit Crypto
          </button>
          <button 
            onClick={() => setActiveTab('withdraw')}
            className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl font-medium transition-all ${activeTab === 'withdraw' ? 'bg-secondary text-white shadow-lg' : 'text-gray-500 hover:bg-white/5 hover:text-white'}`}
          >
            <ArrowUpCircle size={20} />
            Withdraw Crypto
          </button>
        </div>

        {/* Main Content Area */}
        <div className="lg:w-[55%] space-y-12">
          <div className="relative pl-12 space-y-16">
            {/* Step Line */}
            <div className="absolute left-[23px] top-2 bottom-8 w-[2px] bg-white/5">
               <div 
                 className="w-full bg-accent-blue transition-all duration-500 ease-in-out" 
                 style={{ 
                   height: activeTab === 'deposit' 
                     ? (step === 1 ? '0px' : step === 2 ? '112px' : '100%')
                     : (withdrawStep === 1 ? '0px' : withdrawStep === 2 ? '112px' : withdrawStep === 3 ? '228px' : '100%')
                 }}
               />
            </div>

            {/* Step 1: Select Coin */}
            <div className="relative">
              <div className={`absolute -left-[35px] top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-primary z-10 transition-all ${(activeTab === 'deposit' ? step : withdrawStep) >= 1 ? 'border-accent-blue bg-accent-blue text-white' : 'border-white/10'}`}>
                {(activeTab === 'deposit' ? step : withdrawStep) > 1 ? <CheckCircle2 size={14} /> : 1}
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white">Select Coin</h3>
                <div className="relative">
                  <div className="flex items-center bg-[#1A1D23] border border-white/5 rounded-2xl px-4 py-3 focus-within:border-accent-blue focus-within:ring-1 focus-within:ring-accent-blue transition-all">
                    <Search size={18} className="text-gray-500" />
                    <input 
                      type="text"
                      placeholder="Search Coin"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (activeTab === 'deposit' ? step > 1 : withdrawStep > 1) {
                          setStep(1);
                          setWithdrawStep(1);
                          setSelectedCoin(null);
                          setSelectedNetwork('');
                        }
                      }}
                      className="bg-transparent border-0 outline-none focus:outline-none focus:ring-0 text-sm text-white pl-3 w-full placeholder:text-gray-600"
                    />
                  </div>
                  {searchQuery && !selectedCoin && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-secondary border border-white/10 rounded-2xl p-2 z-50 shadow-2xl">
                      {filteredCoins.map(coin => (
                        <button 
                          key={coin.symbol}
                          onClick={() => handleCoinSelect(coin)}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-xl transition-all"
                        >
                          <img src={coin.logo} alt={coin.symbol} className="w-6 h-6 rounded-full" />
                          <div className="text-left">
                            <p className="text-sm font-bold text-white uppercase">{coin.symbol}</p>
                            <p className="text-[10px] text-gray-500">{coin.name}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {/* Suggested */}
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_COINS.map(s => {
                    const c = coins.find(coin => coin.symbol === s);
                    return (
                      <button 
                        key={s}
                        onClick={() => c && handleCoinSelect(c)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${selectedCoin?.symbol === s ? 'border-accent-blue bg-accent-blue/10 text-white' : 'border-white/5 bg-secondary/30 text-gray-400 hover:border-white/20'}`}
                      >
                        {c && <img src={c.logo} alt={s} className="w-4 h-4 rounded-full" />}
                        <span className="text-xs font-medium uppercase">{s}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {activeTab === 'deposit' && (
              <>
            {/* Step 2: Select Network */}
            <div className="relative">
               <div className={`absolute -left-[35px] top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-primary z-10 transition-all ${step >= 2 ? 'border-accent-blue bg-accent-blue text-white' : 'border-white/10'}`}>
                {step > 2 ? <CheckCircle2 size={14} /> : 2}
              </div>
              <div className={`space-y-4 transition-all ${step < 2 ? 'opacity-30' : 'opacity-100'}`}>
                <h3 className="text-lg font-bold text-white">Select Network</h3>
                <div className="relative">
                  <button 
                    disabled={step < 2}
                    className="w-full flex items-center justify-between bg-secondary/50 border border-white/10 rounded-2xl px-6 py-4 hover:border-white/20 transition-all text-left"
                    onClick={() => setShowNetworkDropdown(!showNetworkDropdown)}
                  >
                    <span className={selectedNetwork ? "text-white" : "text-gray-500"}>
                      {selectedNetwork || "Select Network"}
                    </span>
                    <ChevronDown size={20} className={`text-gray-500 transition-transform ${showNetworkDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  {showNetworkDropdown && selectedCoin && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-2 bg-secondary border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
                      {(NETWORKS_BY_COIN[selectedCoin.symbol] || ['Ethereum (ERC20)', 'BNB Smart Chain (BEP20)']).map(net => (
                        <button 
                          key={net}
                          onClick={() => handleNetworkSelect(net)}
                          className="w-full text-left px-6 py-4 hover:bg-white/5 transition-all text-sm text-gray-300 hover:text-white border-b border-white/5 last:border-0"
                        >
                          {net}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Step 3: Deposit Address */}
            <div className="relative">
               <div className={`absolute -left-[35px] top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-primary z-10 transition-all ${step >= 3 ? 'border-accent-blue bg-accent-blue text-white' : 'border-white/10'}`}>
                3
              </div>
              <div className={`space-y-6 transition-all ${step < 3 ? 'opacity-30' : 'opacity-100'}`}>
                <h3 className="text-lg font-bold text-white">Deposit Address</h3>
                
                {step === 3 && (
                  <>
                    <div className="bg-[#1A1D23] rounded-3xl p-4 md:p-6 border border-white/5 space-y-4 max-w-2xl">
                      <div className="bg-[#B794F4]/10 text-[#B794F4] px-4 py-2.5 rounded-xl text-[11px] font-medium flex items-center gap-3">
                        <AlertCircle size={14} />
                        If you deposit via another network your assets may be lost
                      </div>

                      {isGeneratingWallet ? (
                        <div className="flex flex-col items-center justify-center py-8 space-y-4 shadow-inner bg-black/20 rounded-2xl border border-white/5">
                           <div className="w-10 h-10 border-4 border-accent-blue border-t-transparent rounded-full animate-spin" />
                           <p className="text-sm font-bold text-gray-400">Generating secure deterministic address...</p>
                        </div>
                      ) : generationError ? (
                        <div className="flex flex-col items-center justify-center py-8 px-4 space-y-4 shadow-inner bg-red-500/5 rounded-2xl border border-red-500/20 text-center">
                           <AlertCircle size={32} className="text-red-500" />
                           <div className="space-y-1">
                             <p className="text-sm font-bold text-red-500">Generation Failed</p>
                             <p className="text-xs text-gray-500">{generationError}</p>
                           </div>
                           <button 
                             onClick={() => setWalletInfo(null)}
                             className="text-xs font-bold text-accent-blue hover:underline"
                           >
                             Try Again
                           </button>
                        </div>
                      ) : !walletInfo ? (
                         <div className="flex flex-col items-center justify-center py-8 space-y-4 shadow-inner bg-black/20 rounded-2xl border border-white/5">
                            <p className="text-sm font-bold text-gray-400">Select network to generate address</p>
                         </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row items-center gap-6 animate-in fade-in duration-500">
                          <div className="bg-white p-2.5 rounded-xl shrink-0">
                             <img 
                              src={walletInfo.qr} 
                              alt="QR Code" 
                              className="w-24 h-24 sm:w-28 sm:h-28"
                             />
                          </div>
                          <div className="flex-1 space-y-2 w-full">
                             <div className="flex items-center justify-between">
                               <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Address</p>
                             </div>
                             <div className="flex items-center justify-between bg-primary/40 border border-white/5 rounded-xl px-4 py-3 group">
                                <span className="text-[11px] sm:text-xs text-gray-200 font-mono break-all pr-4">{walletInfo.address}</span>
                                <button 
                                  onClick={() => navigator.clipboard.writeText(walletInfo.address)}
                                  className="text-gray-500 hover:text-white transition-colors p-1"
                                >
                                  <Copy size={16} />
                                </button>
                             </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={() => setShowModal(true)}
                      className="text-sm font-bold text-gray-500 hover:text-white flex items-center gap-2 transition-all mt-4"
                    >
                      More Details <ArrowUpDown size={14} className="rotate-90" />
                    </button>

                    <div className="pt-8">
                      {!isProcessing ? (
                        <button 
                          onClick={simulateTransfer}
                          className="w-full flex items-center justify-center gap-3 py-4 bg-[#FCD535] text-black font-black text-base rounded-2xl hover:bg-[#FCD535]/90 transition-all shadow-xl shadow-[#FCD535]/10"
                        >
                          Transfer Completed
                        </button>
                      ) : (
                        <div className="space-y-4 animate-in fade-in duration-700">
                          <div className="w-10 h-10 border-4 border-accent-blue border-t-transparent rounded-full animate-spin" />
                          <p className="text-sm text-accent-blue font-bold flex items-center gap-2">
                             <Clock size={16} /> 
                             Transaction in progress! Blockchain validation is underway.
                          </p>
                          <p className="text-xs text-gray-500 max-w-sm">
                            Blockchain validation is underway. This may take a few minutes.
                          </p>
                        </div>
                      )}
                      <p className="mt-4 text-[11px] text-gray-600">Click here once transaction status completed on your end</p>
                    </div>
                  </>
                )}
              </div>
            </div>
              </>
            )}

            {/* Withdraw Specific Steps */}
            {activeTab === 'withdraw' && (
              <>
                {/* Step 2: Withdraw to */}
                <div className="relative">
                   <div className={`absolute -left-[35px] top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-primary z-10 transition-all ${withdrawStep >= 2 ? 'border-accent-blue bg-accent-blue text-white' : 'border-white/10'}`}>
                    {withdrawStep > 2 ? <CheckCircle2 size={14} /> : 2}
                  </div>
                  <div className={`space-y-4 transition-all ${withdrawStep < 2 ? 'opacity-30' : 'opacity-100'}`}>
                    <h3 className="text-lg font-bold text-white">Withdraw to</h3>
                    <div className="space-y-4">
                      <div className="relative">
                        <button 
                          disabled={withdrawStep < 2}
                          className="w-full flex items-center justify-between bg-secondary/50 border border-white/10 rounded-2xl px-6 py-4 hover:border-white/20 transition-all text-left"
                          onClick={() => setShowNetworkDropdown(!showNetworkDropdown)}
                        >
                          <span className={selectedNetwork ? "text-white" : "text-gray-500"}>
                            {selectedNetwork || "Select Network"}
                          </span>
                          <ChevronDown size={20} className={`text-gray-500 transition-transform ${showNetworkDropdown ? 'rotate-180' : ''}`} />
                        </button>
                        {showNetworkDropdown && selectedCoin && (
                          <div className="absolute top-full left-0 right-0 z-50 mt-2 bg-secondary border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
                            {(NETWORKS_BY_COIN[selectedCoin.symbol] || ['Ethereum (ERC20)', 'BNB Smart Chain (BEP20)']).map(net => (
                              <button 
                                key={net}
                                onClick={() => {
                                  setSelectedNetwork(net);
                                  setShowNetworkDropdown(false);
                                }}
                                className="w-full text-left px-6 py-4 hover:bg-white/5 transition-all text-sm text-gray-300 hover:text-white border-b border-white/5 last:border-0"
                              >
                                {net}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className="relative flex items-center bg-secondary/50 border border-white/10 rounded-2xl focus-within:border-accent-blue transition-all">
                        <input 
                          disabled={withdrawStep < 2}
                          type="text"
                          placeholder="Enter Address"
                          value={withdrawAddress}
                          onChange={(e) => setWithdrawAddress(e.target.value)}
                          className="w-full bg-transparent border-none focus:ring-0 text-white px-6 py-4 placeholder:text-gray-600 rounded-2xl"
                        />
                        <button className="absolute right-4 p-2 text-gray-500 hover:text-white transition-colors">
                          <Contact size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3: Withdraw amount */}
                <div className="relative mt-16">
                   <div className={`absolute -left-[35px] top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-primary z-10 transition-all ${withdrawStep >= 3 ? 'border-accent-blue bg-accent-blue text-white' : 'border-white/10'}`}>
                    {withdrawStep > 3 ? <CheckCircle2 size={14} /> : 3}
                  </div>
                  <div className={`space-y-4 transition-all ${withdrawStep < 3 ? 'opacity-30' : 'opacity-100'}`}>
                    <h3 className="text-lg font-bold text-white">Withdraw amount</h3>
                    <div className="space-y-4">
                      <div className="relative flex items-center bg-secondary/50 border border-white/10 rounded-2xl focus-within:border-accent-blue transition-all">
                        <input 
                          disabled={withdrawStep < 3}
                          type="number"
                          placeholder="Minimal 0"
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          className="w-full bg-transparent border-none focus:ring-0 text-white px-6 py-4 pr-16 placeholder:text-gray-600 rounded-2xl [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button 
                          onClick={() => setWithdrawAmount('1000')}
                          className="absolute right-4 text-xs font-black text-accent-blue hover:text-accent-blue/80 transition-colors uppercase"
                        >
                          Max
                        </button>
                      </div>
                      
                      <div className="space-y-2 pt-2 px-2">
                         <div className="flex justify-between items-center text-[11px] sm:text-xs text-gray-400">
                           <span>Available Balance</span>
                           <span className="text-white font-medium">0.0000000 {selectedCoin?.symbol}</span>
                         </div>
                         <div className="flex justify-between items-center text-[11px] sm:text-xs text-gray-400">
                           <span>Withdrawal Fee</span>
                           <span>--</span>
                         </div>
                         <div className="flex justify-between items-center text-[11px] sm:text-xs text-gray-400">
                           <span>Maximum Withdrawal</span>
                           <span>--</span>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 4: OTP Verification */}
                <div className="relative mt-16">
                   <div className={`absolute -left-[35px] top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-primary z-10 transition-all ${withdrawStep >= 4 ? 'border-accent-blue bg-accent-blue text-white' : 'border-white/10'}`}>
                    4
                  </div>
                  <div className={`space-y-6 transition-all ${withdrawStep < 4 ? 'opacity-30' : 'opacity-100'}`}>
                    <h3 className="text-lg font-bold text-white">OTP Verification</h3>
                    
                    {withdrawStep === 4 && (
                      <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="relative flex items-center bg-secondary/50 border border-white/10 rounded-2xl focus-within:border-accent-blue transition-all">
                          <input 
                            type="text"
                            placeholder="Get Code"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            className="w-full bg-transparent border-none focus:ring-0 text-white px-6 py-4 pr-24 placeholder:text-gray-600 rounded-2xl text-center tracking-[0.5em] font-mono text-xl"
                            maxLength={6}
                          />
                          <button 
                            className="absolute right-2 px-4 py-2 bg-[#FCD535]/10 text-[#FCD535] text-xs font-black rounded-xl hover:bg-[#FCD535]/20 transition-colors uppercase"
                          >
                            Get OTP
                          </button>
                        </div>
                        
                        <div className="space-y-2 pt-2 px-2">
                           <div className="flex justify-between items-center">
                             <span className="text-xs text-gray-400">Receive amount</span>
                             <span className="text-lg font-black text-white">{withdrawAmount ? `${withdrawAmount} ${selectedCoin?.symbol}` : '---'}</span>
                           </div>
                           <div className="flex justify-between items-center text-xs text-gray-400">
                             <span>Network Fee</span>
                             <span>---</span>
                           </div>
                        </div>

                        {!isProcessing ? (
                          <button 
                            disabled={otpCode.length < 6}
                            onClick={simulateTransfer}
                            className="w-full flex items-center justify-center gap-3 py-4 mt-8 bg-[#FCD535] text-black font-black text-base rounded-2xl hover:bg-[#FCD535]/90 transition-all shadow-xl shadow-[#FCD535]/10 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Withdraw
                          </button>
                        ) : (
                          <div className="space-y-4 pt-4 animate-in fade-in duration-700">
                            <div className="w-10 h-10 border-4 border-accent-blue border-t-transparent rounded-full animate-spin" />
                            <p className="text-sm text-accent-blue font-bold flex items-center gap-2">
                               <Clock size={16} /> 
                               Withdrawal requested! Processing on network.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

        </div>

        {/* Right FAQ Sidebar */}
        <div className="lg:w-1/4 space-y-6">
          <h3 className="text-xl font-black text-white mb-8">FAQ</h3>
          <div className="space-y-4">
             {(activeTab === 'deposit' ? FAQ_ITEMS : WITHDRAW_FAQ_ITEMS).map((item, idx) => (
                <div key={idx} className="bg-secondary/10 rounded-2xl border border-white/5 overflow-hidden transition-all duration-300">
                   <button 
                    onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-5 text-left peer"
                   >
                      <span className="text-sm font-bold text-gray-200 group-hover:text-white transition-all">{item.q}</span>
                      <div className={`transition-transform duration-300 ${expandedFaq === idx ? 'text-accent-blue' : 'text-gray-500'}`}>
                        {expandedFaq === idx ? <Minus size={18} /> : <Plus size={18} />}
                      </div>
                   </button>
                   <div className={`px-5 overflow-hidden transition-all duration-300 ${expandedFaq === idx ? 'max-h-40 pb-5 opacity-100' : 'max-h-0 opacity-0'}`}>
                      <p className="text-xs text-gray-500 leading-relaxed">{item.a}</p>
                   </div>
                </div>
             ))}
          </div>
        </div>
      </div>

      {/* Full Width Recent Deposits Section */}
      <div className="max-w-7xl mx-auto mt-24 space-y-10 animate-in slide-in-from-bottom-8 duration-1000">
         <div className="flex items-center justify-between border-b border-white/5 pb-6">
            <div className="flex items-center gap-4">
               <h2 className="text-3xl font-black text-white tracking-tight">
                 {activeTab === 'deposit' ? 'Recent Deposits' : 'Recent Withdrawals'}
               </h2>
               {isSyncing && (
                 <div className="flex items-center gap-2 py-1.5 px-4 bg-accent-blue/10 rounded-full border border-accent-blue/20">
                    <span className="text-[10px] text-accent-blue font-black uppercase tracking-widest">Syncing</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-blue animate-ping" />
                 </div>
               )}
            </div>
            <button 
              onClick={() => {
                setIsSyncing(true);
                setTimeout(() => setIsSyncing(false), 2000);
              }}
              className="px-6 py-2 bg-white/5 hover:bg-white/10 text-xs font-black text-white rounded-full transition-all border border-white/5"
            >
              View More
            </button>
         </div>

          <div className="space-y-1">
            {realTransactions.filter(tx => tx.type === activeTab).length === 0 ? (
              <div className="py-20 text-center space-y-4 bg-white/[0.02] rounded-[2rem] border border-white/5">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock size={32} className="text-gray-600" />
                </div>
                <p className="text-gray-400 font-bold">No {activeTab}s found yet</p>
                <p className="text-xs text-gray-500">Your transaction history will appear here once confirmed</p>
              </div>
            ) : (
              realTransactions.filter(tx => tx.type === activeTab).map((dep, idx) => (
                <div key={idx} className="group hover:bg-white/[0.02] transition-all p-6 rounded-[2rem] flex flex-col lg:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6 w-full lg:w-auto">
                    <div className={`w-12 h-12 rounded-2xl ${dep.status === 'Confirmed' || dep.status === 'Completed' ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-blue/10 text-accent-blue'} flex items-center justify-center shrink-0`}>
                      {dep.status === 'Confirmed' || dep.status === 'Completed' ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                    </div>
                    <div className="space-y-1">
                      <p className="text-lg font-black text-white">{dep.amount} {dep.coin}</p>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 ${dep.status === 'Confirmed' || dep.status === 'Completed' ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-blue/10 text-accent-blue'} rounded text-[9px] font-black uppercase tracking-widest`}>{dep.status}</span>
                        <span className="text-[10px] text-gray-500 font-bold">{dep.date}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-8 w-full">
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Network</p>
                      <p className="text-sm text-gray-300 font-medium uppercase">{dep.network}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Address</p>
                      <div className="flex items-center gap-2 group/addr">
                        <p className="text-sm text-gray-400 font-mono truncate max-w-[120px]">{dep.address}</p>
                        <button onClick={() => navigator.clipboard.writeText(dep.address)}><Copy size={12} className="text-gray-600 group-hover/addr:text-white transition-colors" /></button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">TxID</p>
                      <div className="flex items-center gap-2 group/tx">
                        <p className="text-sm text-gray-400 font-mono truncate max-w-[120px]">{dep.txid}</p>
                        <button onClick={() => navigator.clipboard.writeText(dep.txid)}><Copy size={12} className="text-gray-600 group-hover/tx:text-white transition-colors" /></button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Wallet</p>
                      <p className="text-sm text-gray-400 font-medium">{dep.wallet}</p>
                    </div>
                  </div>

                  <div className="w-full lg:w-auto flex justify-end">
                    <button 
                      onClick={() => {
                        setSelectedTx(dep);
                        setShowDetailModal(true);
                      }}
                      className="px-8 py-3 bg-white/5 hover:bg-white/10 text-accent-blue font-black text-xs rounded-xl transition-all border border-white/5 hover:border-accent-blue/30"
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
      </div>

      {/* Info Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-secondary border border-white/10 rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
             <div className="flex items-center justify-between p-8 border-b border-white/5">
                <h3 className="text-xl font-black text-white">More Info</h3>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/5 rounded-full transition-all text-gray-400 hover:text-white">
                  <X size={24} />
                </button>
             </div>
             <div className="p-8 space-y-8">
                <div className="space-y-6">
                   <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-gray-500">Minimum deposit</span>
                      <span className="text-sm font-black text-white text-right">{selectedCoin?.symbol === 'BTC' ? '0.00008' : selectedCoin?.symbol === 'ETH' ? '0.005' : '10'} {selectedCoin?.symbol}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-gray-500">Maximum deposit</span>
                      <span className="text-sm font-black text-white text-right">{selectedCoin?.symbol === 'BTC' ? '10' : selectedCoin?.symbol === 'ETH' ? '500' : '1000000'} {selectedCoin?.symbol}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-gray-500">Wallet</span>
                      <span className="text-sm font-black text-white text-right">Main Wallet</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-gray-500">Credited (Trading enabled)</span>
                      <span className="text-sm font-black text-white text-right max-w-[140px]">After {selectedCoin?.symbol === 'BTC' ? '2' : '15'} network confirmations</span>
                   </div>
                </div>
                
                <div className="space-y-4 pt-4">
                   <div className="flex gap-3 text-gray-400">
                      <ShieldCheck size={18} className="text-accent-blue shrink-0" />
                      <p className="text-xs leading-relaxed">Do not send NFTs to this address</p>
                   </div>
                   <div className="flex gap-3 text-gray-400">
                      <Info size={18} className="text-accent-blue shrink-0" />
                      <p className="text-xs leading-relaxed">Do not transact with Sanctioned Entities</p>
                   </div>
                   <div className="flex gap-3 text-[#B794F4]">
                      <AlertCircle size={18} className="shrink-0" />
                      <p className="text-xs leading-relaxed">This is {selectedNetwork || 'a'} deposit address type. Transferring to an unsupported network could result in loss of deposit.</p>
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Transaction Detail Modal */}
      {showDetailModal && selectedTx && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-[#0B0E11] border border-white/10 rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
             <div className="flex items-center justify-between p-6 border-b border-white/5">
                <h3 className="text-lg font-black text-white">Transaction Details</h3>
                <button onClick={() => setShowDetailModal(false)} className="p-2 hover:bg-white/5 rounded-full transition-all text-gray-400 hover:text-white">
                  <X size={20} />
                </button>
             </div>
             <div className="p-6 space-y-6">
                <div className="flex flex-col items-center gap-4 py-4 bg-white/5 rounded-2xl">
                   <div className="w-12 h-12 rounded-full bg-accent-green/20 flex items-center justify-center">
                     <CheckCircle2 className="text-accent-green" size={24} />
                   </div>
                   <div className="text-center">
                      <p className="text-2xl font-black text-white">{selectedTx.amount} {selectedTx.coin}</p>
                      <p className="text-xs text-accent-green font-bold uppercase tracking-widest mt-1">Status: Completed</p>
                   </div>
                </div>

                <div className="space-y-4">
                   <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-500 font-bold uppercase tracking-tighter">Network</span>
                      <span className="text-white font-medium">{selectedTx.network}</span>
                   </div>
                   <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-500 font-bold uppercase tracking-tighter">Wallet</span>
                      <span className="text-white font-medium">{selectedTx.wallet}</span>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">Address</p>
                      <div className="flex items-center justify-between bg-primary/40 rounded-lg px-3 py-2 text-[10px] font-mono text-gray-300">
                         {selectedTx.address}
                         <button onClick={() => navigator.clipboard.writeText(selectedTx.address)}><Copy size={12} className="text-gray-500 hover:text-white" /></button>
                      </div>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">Transaction Hash (TxID)</p>
                      <div className="flex items-center justify-between bg-primary/40 rounded-lg px-3 py-2 text-[10px] font-mono text-gray-300">
                         {selectedTx.txid}
                         <button onClick={() => navigator.clipboard.writeText(selectedTx.txid)}><Copy size={12} className="text-gray-500 hover:text-white" /></button>
                      </div>
                   </div>
                   <div className="flex justify-between items-center text-xs pt-2">
                      <span className="text-gray-500 font-bold uppercase tracking-tighter">Completion Time</span>
                      <span className="text-white font-medium">{selectedTx.date}</span>
                   </div>
                </div>

                <button 
                  onClick={() => setShowDetailModal(false)}
                  className="w-full py-4 bg-white/5 text-white text-sm font-bold rounded-xl hover:bg-white/10 transition-all border border-white/5"
                >
                  Close
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Deposit;
