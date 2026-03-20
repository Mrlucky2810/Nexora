import React from 'react'
import { ArrowDown, Wallet, Activity, Repeat } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'

interface FeaturesProps {
  onNavigate?: (page: string) => void
}

const data = [
  { name: '1W', uv: 4000 },
  { name: '2W', uv: 3000 },
  { name: '1M', uv: 2000 },
  { name: '3M', uv: 2780 },
  { name: '6M', uv: 1890 },
  { name: '1Y', uv: 2390 },
  { name: 'YTD', uv: 3490 },
]

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.7, ease: 'easeOut' }
  })
}

const Features: React.FC<FeaturesProps> = ({ onNavigate }) => {
  return (
    <section className="relative py-24 bg-gradient-to-b from-slate-50 to-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight"
          >
            Powering the new era of money
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-slate-500 text-lg"
          >
            From multi-currency wallets to instant global settlement,
            lattic Pay gives you the tools to manage wealth without borders.
          </motion.p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-10">

          {/* Wallet Card */}
          <FeatureCard
            index={0}
            icon={<Wallet size={26} />}
            color="orange"
            title="Multi-Currency Wallet"
            description="Hold and manage 50+ global currencies and stablecoins in one secure place."
          >
            <WalletPreview />
          </FeatureCard>

          {/* Transfers Card */}
          <FeatureCard
            index={1}
            icon={<Repeat size={26} />}
            color="blue"
            title="Global Transfers"
            description="Send funds to 100+ countries instantly. Low fees, real-time settlement."
          >
            <TransferPreview />
          </FeatureCard>

          {/* Analytics Card */}
          <FeatureCard
            index={2}
            icon={<Activity size={26} />}
            color="green"
            title="Earn & Grow"
            description="Access high-yield staking and savings products for your digital assets."
          >
            <ChartPreview />
          </FeatureCard>
        </div>

        {/* CTA */}
        <div className="mt-20 text-center">
          <button
            onClick={() => onNavigate?.('coming-soon')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-full font-semibold text-lg transition-all shadow-xl shadow-blue-600/20 hover:scale-105 active:scale-95"
          >
            Explore Features
          </button>
        </div>
      </div>

      <GlobalAnimations />
    </section>
  )
}

export default Features


const FeatureCard = ({ index, icon, color, title, description, children }) => (
  <motion.div
    custom={index}
    variants={cardVariants}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true }}
    className="bg-white rounded-[2rem] p-7 shadow-sm border border-slate-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col group"
  >
    <div className="mb-6">
      <div className={`w-12 h-12 bg-${color}-100 text-${color}-600 rounded-2xl flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
    </div>

    <div className="mt-auto bg-slate-50 rounded-2xl p-4 relative overflow-hidden h-64 border border-slate-100">
      {children}
    </div>
  </motion.div>
)


const WalletPreview = () => (
  <div className="bg-white rounded-xl p-5 shadow-sm h-full flex flex-col justify-between relative overflow-hidden">
    <div>
      <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Balance</p>
      <h4 className="text-2xl font-bold text-slate-900">$42,593.00</h4>
    </div>
    <div className="flex items-center gap-2 mt-2">
      <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" /><path d="M12 18V6" /></svg>
      </div>
      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>
      </div>
      <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs ring-2 ring-white">
        +3
      </div>
    </div>
  </div>
)

const TransferPreview = () => (
  <div className="bg-white rounded-xl p-5 shadow-sm h-full relative overflow-hidden flex flex-col items-center justify-center">
    <div className="relative mb-3">
      <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 z-10 relative">
        <Repeat size={20} />
      </div>
      <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white absolute top-0 right-0 z-20"></div>
    </div>
    <p className="text-sm font-medium text-slate-900">Transferring...</p>
    <div className="w-32 h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
      <div className="h-full bg-blue-500 w-2/3 rounded-full animate-pulse" />
    </div>
  </div>
)

const ChartPreview = () => (
  <div className="bg-white rounded-xl p-3 shadow-sm h-full flex flex-col relative overflow-hidden">
    <div className="flex-1 w-full min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="uv" stroke="#3b82f6" strokeWidth={2.5} fill="url(#colorUv)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </div>
)


const GlobalAnimations = () => (
  <style>{`
    @keyframes float {
      0%,100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    @keyframes transfer-drop {
      0% { top: 10%; opacity: 0; transform: scale(0.5); }
      20% { opacity: 1; transform: scale(1); }
      80% { opacity: 1; }
      100% { top: 75%; opacity: 0; transform: scale(0.5); }
    }
  `}</style>
)
