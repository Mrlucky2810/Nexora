import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

interface AccessCryptoProps {
  // onNavigate removed
}

const AccessCrypto: React.FC<AccessCryptoProps> = () => {
  const navigate = useNavigate();

  return (
    <section className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center">

          {/* Left Side - Visual */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative bg-[#EEF2FF] rounded-xl h-[450px] flex items-center justify-center overflow-hidden"
          >

            {/* Background Glow (slightly smaller) */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] bg-blue-400/20 blur-[70px] rounded-full" />

            <div className="relative w-full h-full flex items-center justify-center">

              {/* Coin 1 - Back */}
              <motion.img
                src="/assets/coins/MVvbSAJvGByTbTlHyntoF4pRQr0.png"
                alt="Litecoin"
                initial={{ opacity: 0, scale: 1 }}
                animate={{
                  opacity: 0.8,
                  y: [0, -12, 0],
                  rotate: [0, 5, 0],
                  scale: [1, 1.5, 1]   // 👈 pulse
                }}
                transition={{
                  opacity: { duration: 1 },
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1
                }}
                className="absolute w-40 h-40 object-contain left-[10%] top-[22%] blur-[1px]"
              />


              {/* Coin 2 - Middle */}
              <motion.img
                src="/assets/coins/JH8IWQBhYmiM4U5u9lGBo8LOkA.png"
                alt="Bitcoin"
                initial={{ opacity: 0, scale: 1 }}
                animate={{
                  opacity: 1,
                  y: [0, -16, 0],
                  scale: [1.3, 1.6, 1.3]  // 👈 stronger pulse for center coin
                }}
                transition={{
                  opacity: { duration: 0.5 },
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute w-52 h-52 object-contain z-10 drop-shadow-[0_20px_40px_rgba(59,130,246,0.25)]"
              />


              {/* Coin 3 - Front */}
              <motion.img
                src="/assets/coins/1bn0JvmZ60dysAjvtzNbN8tGc.png"
                alt="Ethereum"
                initial={{ opacity: 0, scale: 1 }}
                animate={{
                  opacity: 1,
                  y: [0, -10, 0],
                  rotate: [0, -5, 0],
                  scale: [1, 1.5, 1]   // 👈 pulse
                }}
                transition={{
                  opacity: { duration: 1 },
                  duration: 7,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.5
                }}
                className="absolute w-44 h-44 object-contain right-[10%] bottom-[18%] z-20 blur-[0.5px]"
              />


            </div>
          </motion.div>

          {/* Right Side - Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-[1.1] tracking-tight">
              Instant Crypto-Fiat Swaps
            </h2>
            <p className="text-slate-500 text-lg leading-relaxed mb-8 max-w-md">
              Swap between fiat and crypto at live market rates. Enjoy seamless conversions with no hidden fees and instant settlement.
            </p>

            <motion.button
              whileHover={{ x: 5 }}
              onClick={() => navigate('/coming-soon')}
              className="border border-slate-200 text-slate-900 px-8 py-3 rounded-full font-semibold transition hover:bg-slate-50 hover:border-slate-300"
            >
              Start Swapping
            </motion.button>
          </motion.div>

        </div>
      </div>
    </section>
  )
}

export default AccessCrypto
