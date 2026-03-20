import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import { Wifi, Cpu, Bitcoin, Disc, Triangle } from 'lucide-react';
import { pageVariants } from '../utils/animations';


const ComingSoon: React.FC = () => {
  return (
    <motion.div
      className="min-h-screen bg-white text-slate-900 flex flex-col"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >

      {/* Main Card Section */}
      <main className="flex-grow flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-7xl bg-gradient-to-br from-blue-50 via-indigo-50 to-white rounded-xl relative overflow-hidden flex flex-col items-center pt-8 pb-40 md:py-32 shadow-sm border border-blue-50">

          <div className="absolute top-0 w-full z-50">
            <Navbar variant="secondary" />
          </div>

          {/* Background Gradient Blurs */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-200/30 rounded-full blur-[100px]" />
            <div className="absolute top-[10%] right-[-10%] w-[500px] h-[500px] bg-indigo-200/30 rounded-full blur-[100px]" />
          </div>

          <div className="relative z-10 text-center max-w-2xl px-6 mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
              Join our waitlist
            </h1>
            <p className="text-slate-500 text-lg mb-10 leading-relaxed">
              Be among the first to explore NEXORA a secure, intuitive platform for buying, trading, and managing your crypto assets.
            </p>

            {/* Input Form */}
            <div className="bg-white p-1.5 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.08)] flex items-center max-w-md mx-auto border border-slate-100">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-grow bg-transparent px-6 py-3 outline-none text-slate-700 placeholder-slate-400 text-base"
              />
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-semibold transition shadow-md shadow-blue-600/20">
                Subscribe
              </button>
            </div>
          </div>

          {/* 3D Visuals Area */}
          <div className="relative w-full max-w-lg mx-auto h-[400px] flex items-center justify-center perspective-1000">

            {/* The Credit Card */}
            <div className="w-64 h-96 bg-white rounded-3xl shadow-[0_25px_60px_-12px_rgba(0,0,0,0.15)] relative transform -rotate-12 z-20 border border-slate-100 flex flex-col justify-between p-6 overflow-hidden animate-float">
              {/* Card Background Pattern */}
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-blue-600 to-transparent" />
                <svg className="absolute w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d="M0 0 C 50 100 80 100 100 0 Z" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-blue-500" />
                  <path d="M10 0 C 60 100 90 100 110 0 Z" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-blue-500" />
                </svg>
              </div>

              <div className="flex justify-between items-start relative z-10">
                <div className="w-10 h-8 bg-gradient-to-br from-slate-800 to-black rounded-md flex items-center justify-center text-white">
                  <Cpu size={16} />
                </div>
                <Wifi size={24} className="text-slate-400 transform rotate-90" />
              </div>

              <div className="relative z-10">
                <div className="text-lg font-bold text-slate-800 tracking-wide font-mono">NEXORA</div>
              </div>
            </div>

            {/* Floating Coins — Same Size, Better Layout */}

{/* Bitcoin — Top Right */}
<div className="absolute -top-10 right-[-120px] w-96 h-96 flex items-center justify-center z-10 animate-float-delayed">
  <img
    src="/assets/coins/JVMOFU4HfXYtCFkSl6lwhsKbRs.webp"
    alt="Bitcoin"
    className="w-full h-full object-contain drop-shadow-2xl"
  />
</div>

{/* Ethereum — Bottom Right */}
<div className="absolute -bottom-16 right-[-80px] w-72 h-72 flex items-center justify-center z-30 animate-float-slow">
  <img
    src="/assets/coins/2MfwSwKyQ6Q6uRfHIf2EUeRLkU.webp"
    alt="Ethereum"
    className="w-full h-full object-contain drop-shadow-xl"
  />
</div>

{/* Ripple — Left Side */}
<div className="absolute top-20 left-[-140px] w-72 h-72 flex items-center justify-center z-10 animate-float-slower">
  <img
    src="/assets/coins/6ryIWxTLesGixaPZeGgETwdPRCQ.webp"
    alt="Ripple"
    className="w-full h-full object-contain drop-shadow-2xl"
  />
</div>

{/* Soft Glow Behind Card */}
<div className="absolute bottom-[-40px] left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-blue-400/10 blur-3xl z-0" />

          </div>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="py-8 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center transform rotate-45">
              <div className="w-3 h-3 bg-white rounded-[2px] transform -rotate-45" />
            </div>
            <span className="font-bold text-slate-900">NEXORA</span>
            <span className="ml-2">Copyright © 2025 NEXORA | Refund policy | Design by BRIX Templates - Powered by Framer</span>
          </div>
          <div className="flex items-center gap-2 font-medium text-slate-900">
            <div className="w-5 h-5 bg-slate-900 rounded-sm flex items-center justify-center text-white text-[10px]">F</div>
            More Framer Templates
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes float {
            0%, 100% { transform: translateY(0) rotate(-12deg); }
            50% { transform: translateY(-20px) rotate(-12deg); }
        }
        @keyframes float-delayed {
            0%, 100% { transform: translateY(0) rotate(12deg); }
            50% { transform: translateY(-15px) rotate(12deg); }
        }
        @keyframes float-slow {
            0%, 100% { transform: translateY(0) rotate(-6deg); }
            50% { transform: translateY(-10px) rotate(-6deg); }
        }
        @keyframes float-slower {
            0%, 100% { transform: translateY(0) rotate(45deg); }
            50% { transform: translateY(-12px) rotate(45deg); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 7s ease-in-out infinite 1s; }
        .animate-float-slow { animation: float-slow 8s ease-in-out infinite 2s; }
        .animate-float-slower { animation: float-slower 9s ease-in-out infinite 0.5s; }
      `}</style>
    </motion.div>
  );
};

export default ComingSoon;