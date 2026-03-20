import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const data = [
  { time: '00:00', price: 67200 },
  { time: '04:00', price: 67800 },
  { time: '08:00', price: 67400 },
  { time: '12:00', price: 68100 },
  { time: '16:00', price: 68432 },
  { time: '20:00', price: 68200 },
  { time: '23:59', price: 68432 },
];

const Trade: React.FC = () => {
  return (
    <div className="min-h-screen bg-primary pt-20 flex flex-col lg:flex-row border-t border-border mt-4">
      {/* LEFT: Trading Pairs List (Mobile Hidden / Sidebar) */}
      <div className="hidden lg:block w-72 border-r border-border p-4 bg-secondary/30">
        <h3 className="text-white font-bold mb-4">Markets</h3>
        <div className="space-y-4">
          {['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT'].map((pair, i) => (
            <div key={pair} className={`p-3 rounded-xl flex justify-between items-center cursor-pointer transition-all ${i === 0 ? 'bg-accent-blue/10 border border-accent-blue' : 'hover:bg-white/5 border border-transparent text-gray-400'}`}>
               <span className="font-medium text-sm text-white">{pair}</span>
               <span className={`text-xs ${i % 2 === 0 ? 'text-green-500' : 'text-red-500'}`}>{i % 2 === 0 ? '+2.4%' : '-1.2%'}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CENTER: Chart & Stats */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="p-4 md:p-6 border-b border-border flex flex-wrap items-center gap-8 bg-secondary/50">
           <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white">BTC/USDT</h2>
              <span className="text-xs px-2 py-0.5 rounded bg-glass border border-border text-gray-400">Bitcoin</span>
           </div>
           <div className="space-y-1">
              <p className="text-green-500 font-bold">$68,432.12</p>
              <p className="text-xs text-gray-500">Last Price</p>
           </div>
           <div className="space-y-1">
              <p className="text-white font-bold">+2.45%</p>
              <p className="text-xs text-gray-500">24h Change</p>
           </div>
           <div className="space-y-1 hidden sm:block">
              <p className="text-white font-bold">34,128.52</p>
              <p className="text-xs text-gray-500">24h Volume (BTC)</p>
           </div>
        </div>

        {/* Chart Area */}
        <div className="flex-1 p-4 md:p-10 min-h-[400px]">
           <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#151C2C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="price" stroke="#3B82F6" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={3} />
              </AreaChart>
           </ResponsiveContainer>
        </div>

        {/* Order History (Bottom) */}
        <div className="mt-auto border-t border-border p-6 bg-secondary/20">
           <div className="flex gap-8 mb-6 border-b border-border">
              {['Open Orders', 'Order History', 'Trade History'].map((tab, i) => (
                <button key={tab} className={`pb-3 text-sm font-medium transition-all ${i === 0 ? 'text-accent-blue border-b-2 border-accent-blue' : 'text-gray-500 hover:text-white'}`}>
                  {tab}
                </button>
              ))}
           </div>
           <div className="text-center py-12">
              <p className="text-gray-500">No open orders</p>
           </div>
        </div>
      </div>

      {/* RIGHT: Buy/Sell Panel */}
      <div className="w-full lg:w-96 border-l border-border p-6 bg-secondary/30">
        <div className="flex gap-2 mb-8 p-1 bg-glass rounded-xl border border-border">
          <button className="flex-1 py-2 rounded-lg bg-green-500/20 text-green-500 font-bold border border-green-500/50">Buy</button>
          <button className="flex-1 py-2 rounded-lg text-gray-500 font-bold hover:text-white transition-all">Sell</button>
        </div>

        <div className="flex gap-4 mb-6">
          <button className="text-sm font-bold text-white border-b-2 border-accent-blue pb-1">Market</button>
          <button className="text-sm font-bold text-gray-500 hover:text-white transition-all">Limit</button>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Price</span>
              <span>USDT</span>
            </div>
            <div className="w-full bg-secondary border border-border rounded-xl p-4 flex justify-between items-center">
               <span className="text-white font-bold">68,432.12</span>
               <span className="text-gray-500 text-sm">Market</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Amount</span>
              <span>BTC</span>
            </div>
            <div className="w-full bg-secondary border border-border rounded-xl p-4 flex justify-between items-center">
               <input type="text" placeholder="0.00" className="bg-transparent border-none focus:outline-none text-white font-bold w-full" />
            </div>
          </div>

          <div className="flex justify-between gap-1">
             {[25, 50, 75, 100].map((p) => (
               <button key={p} className="flex-1 py-1 rounded-md bg-glass border border-border text-[10px] text-gray-400 hover:text-white hover:border-accent-blue transition-all">{p}%</button>
             ))}
          </div>

          <button className="w-full py-4 bg-green-500 text-black font-bold rounded-xl shadow-lg shadow-green-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all mt-4">
            Buy BTC
          </button>

          <div className="pt-8 border-t border-border/50">
             <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Avbl</span>
                <span className="text-white">0.00 USDT</span>
             </div>
             <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Max Buy</span>
                <span className="text-white">0.00 BTC</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Trade;
