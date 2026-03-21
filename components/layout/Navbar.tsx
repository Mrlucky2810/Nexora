import React, { useState, useEffect } from 'react';
import { Menu, X, Search, Wallet, ChevronDown, ChevronRight, RefreshCw } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { auth } from '../../services/firebase';
import { signOut } from 'firebase/auth';
import { NAV_LINKS } from '../../utils/constants';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-primary/80 backdrop-blur-lg py-3 border-b border-border' : 'bg-transparent py-5'}`}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-12">
          {/* Left Side: Logo + Brand + Main Links */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group">
              <span className="font-logo font-black text-2xl tracking-tighter text-white">NEXORA</span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`text-sm font-medium transition-colors hover:text-accent-blue ${location.pathname === link.path ? 'text-accent-blue' : 'text-gray-400'}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Side: Search + Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <Search size={20} />
            </button>

            {!loading && (
              <>
                {user ? (
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => navigate('/deposit')}
                      className="text-sm font-medium px-4 py-1.5 rounded-lg bg-accent-blue hover:bg-accent-deep text-white transition-all"
                    >
                      Deposit
                    </button>
                    <button 
                      onClick={() => navigate('/dashboard')}
                      className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
                    >
                      Dashboard
                    </button>
                    <button className="p-2 text-gray-400 hover:text-white transition-colors">
                      <Wallet size={20} />
                    </button>
                    <div className="h-6 w-px bg-border" />
                    <button 
                      onClick={handleLogout}
                      className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4">
                    <Link 
                      to="/login"
                      className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
                    >
                      Login
                    </Link>
                    <Link 
                      to="/signup"
                      className="px-5 py-2 rounded-lg bg-gradient-blue text-white text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-accent-blue/20"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-4">
            <button 
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-gray-400 hover:text-white"
            >
              <Search size={20} />
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-gray-400 hover:text-white focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-secondary border-b border-border lg:hidden"
          >
            <div className="px-4 py-6 space-y-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="block text-lg font-medium text-gray-400 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-border flex flex-col gap-4">
                {!user ? (
                  <>
                    <Link 
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="w-full py-3 text-center text-gray-400 font-medium"
                    >
                      Login
                    </Link>
                    <Link 
                      to="/signup"
                      onClick={() => setIsOpen(false)}
                      className="w-full py-3 text-center bg-gradient-blue text-white rounded-xl font-bold"
                    >
                      Sign Up
                    </Link>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={() => { navigate('/dashboard'); setIsOpen(false); }}
                      className="w-full py-3 text-center text-white font-medium bg-glass rounded-xl border border-border"
                    >
                      Dashboard
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="w-full py-3 text-center text-red-400 font-medium"
                    >
                      Logout
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-start justify-center pt-24 px-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl"
            >
              <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={24} />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search pairs, coins, or features..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#1A1C22] border-2 border-border focus:border-accent-blue rounded-2xl py-5 pl-16 pr-20 text-xl text-white outline-none transition-all shadow-2xl"
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsSearchOpen(false);
                  }}
                />
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded-lg text-sm transition-colors border border-border"
                >
                  ESC
                </button>
              </div>

              {/* Quick Results Placeholder */}
              {searchQuery.trim() !== '' && (
                <div className="mt-4 bg-[#1A1C22] border border-border rounded-2xl p-6 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4">
                  <h3 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">Top Results</h3>
                  <div className="space-y-4">
                    {['BTC/USDT', 'ETH/USDT', 'BNB/USDT'].filter(p => p.toLowerCase().includes(searchQuery.toLowerCase())).map((pair) => (
                      <div 
                        key={pair}
                        onClick={() => { navigate(`/trade/${pair.replace('/', '_')}`); setIsSearchOpen(false); }}
                        className="flex items-center justify-between p-3 hover:bg-[#2A2E35] rounded-xl cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-accent-blue/20 flex items-center justify-center text-accent-blue">
                            {pair[0]}
                          </div>
                          <span className="text-white font-medium">{pair}</span>
                        </div>
                        <ChevronRight size={18} className="text-gray-600 group-hover:text-white transition-colors" />
                      </div>
                    ))}
                    {['Markets', 'Trade', 'Earnings', 'Dashboard'].filter(f => f.toLowerCase().includes(searchQuery.toLowerCase())).map((feature) => (
                      <div 
                        key={feature}
                        onClick={() => { navigate(`/${feature.toLowerCase()}`); setIsSearchOpen(false); }}
                        className="flex items-center justify-between p-3 hover:bg-[#2A2E35] rounded-xl cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-gray-400">
                            <RefreshCw size={14} />
                          </div>
                          <span className="text-white font-medium">{feature}</span>
                        </div>
                        <ChevronRight size={18} className="text-gray-600 group-hover:text-white transition-colors" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
            <div 
              className="absolute inset-0 -z-10" 
              onClick={() => setIsSearchOpen(false)} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;