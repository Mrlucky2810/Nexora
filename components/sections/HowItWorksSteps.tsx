import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HowItWorksSteps: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="py-24 px-6 md:px-12 lg:px-20 bg-primary overflow-hidden">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-16 border-l-4 border-accent-blue pl-6">
          <p className="text-accent-blue text-sm font-bold mb-2 tracking-widest uppercase">How It Works</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight">
            Easy Steps to Start Trading
          </h2>
        </div>

        {/* Cards row — relative so card 01 can overlap the dark container */}
        <div className="relative flex items-center justify-center">

          {/* ── Card 01 ── Nexora Blue Gradient, slightly taller, sits on top via z-10 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0 }}
            className="relative z-10 flex flex-col justify-between p-10 rounded-[1.5rem] shrink-0 shadow-2xl shadow-accent-blue/10"
            style={{
              background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
              width: '360px',
              minHeight: '420px',
            }}
          >
            <div>
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl mb-10 shadow-lg text-accent-blue bg-white"
              >
                01
              </div>
              <h3 className="text-3xl font-bold text-white mb-4">Sign Up</h3>
              <p className="text-white/80 text-base leading-relaxed">
                Create your account in just a few minutes and start your journey.
              </p>
            </div>

            <button
              onClick={() => navigate('/signup')}
              className="mt-12 flex items-center gap-2 font-bold py-4 px-8 rounded-xl w-fit bg-[#D4FF00] text-[#111111] hover:bg-white hover:text-accent-blue transition-all shadow-xl group"
            >
              Start Trading
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>

          {/* ── Dark container for Cards 02 & 03 — Nexora Theme ── */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex rounded-[1.5rem] overflow-hidden shadow-2xl"
            style={{
              backgroundColor: '#131B2B',
              width: '850px',
              minHeight: '320px',
              marginLeft: '-30px',   // slide left so card 01 overlaps it
              paddingLeft: '60px',   // compensate for the overlap on the left
            }}
          >
            {/* Card 02 */}
            <div className="flex flex-col justify-between flex-1 py-8 pr-8">
              <div>
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg mb-10 bg-accent-blue/10 text-accent-blue border border-accent-blue/20"
                >
                  02
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Add Funds</h3>
                <p className="text-gray-400 text-base leading-relaxed">
                  Seamless Deposits; Bank/Card, Crypto.
                </p>
              </div>

              {/* Ghost button with hover fix */}
              <div className="mt-12 group relative w-52 rounded-xl overflow-hidden">
                <button
                  onClick={() => navigate('/deposit')}
                  className="w-full py-4 px-6 rounded-xl text-sm font-bold text-gray-400 text-left bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white hover:border-accent-blue/30 transition-all"
                >
                  Add funds....
                </button>
                <div
                  className="absolute inset-y-0 right-0 w-12 pointer-events-none"
                  style={{ background: 'linear-gradient(to right, transparent, #131B2B)' }}
                />
              </div>
            </div>

            {/* Card 03 — no border/divider between them */}
            <div className="flex flex-col justify-between flex-1 py-8 px-8">
              <div>
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg mb-10 bg-accent-blue/10 text-accent-blue border border-accent-blue/20"
                >
                  03
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Start Trading</h3>
                <p className="text-gray-400 text-base leading-relaxed">
                  Explore the market and trade your way.
                </p>
              </div>

              {/* Ghost button with hover fix */}
              <div className="mt-12 group relative w-52 rounded-xl overflow-hidden">
                <button
                  onClick={() => navigate('/markets')}
                  className="w-full py-4 px-6 rounded-xl text-sm font-bold text-gray-400 text-left bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white hover:border-accent-blue/30 transition-all"
                >
                  Buy and HODL
                </button>
                <div
                  className="absolute inset-y-0 right-0 w-12 pointer-events-none"
                  style={{ background: 'linear-gradient(to right, transparent, #131B2B)' }}
                />
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default HowItWorksSteps;