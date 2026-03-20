import React from 'react';

const Futures: React.FC = () => {
  return (
    <div className="min-h-screen bg-primary pt-32 pb-20 px-4 flex items-center justify-center text-center">
      <div className="max-w-xl glass-effect p-12 rounded-[3rem] border border-border">
        <div className="w-20 h-20 bg-accent-blue/10 rounded-3xl flex items-center justify-center text-accent-blue mx-auto mb-8 animate-pulse">
           <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/></svg>
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">Futures Trading</h1>
        <p className="text-gray-400 mb-8 leading-relaxed">
          Unlock high-leverage trading with Nexora Futures. <br />
          Experience up to 125x leverage on premium assets.
        </p>
        <div className="inline-block px-10 py-4 bg-glass border border-warning/50 text-warning rounded-2xl mb-8">
           <p className="text-sm font-bold" style={{ color: '#f59e0b' }}>⚠️ RISK WARNING: High Leverage Involves Significant Risk</p>
        </div>
        <div className="flex flex-col gap-4">
          <button className="w-full py-4 bg-gradient-blue text-white rounded-xl font-bold text-lg opacity-50 cursor-not-allowed">
            Coming Soon
          </button>
        </div>
      </div>
    </div>
  );
};

export default Futures;
