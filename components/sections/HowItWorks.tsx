import React, { useState, useRef, useLayoutEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

interface HowItWorksProps {}

const steps = [
  {
    title: 'Create Secure Wallet',
    desc: 'Get your multi-currency wallet ready in seconds. No paperwork, just instant access to the decentralized world.',
  },
  {
    title: 'Add Funds',
    desc: 'Deposit crypto or fiat instantly using your preferred payment method. Supported by 50+ global currencies.',
  },
  {
    title: 'Spend & Grow',
    desc: 'Send money globally, spend with virtual cards, or earn yield on your assets. Total freedom, total control.',
  },
]

const phoneImages = [
  '/assets/sawoOrAMHpWHJhPKL2IrfgRafU0.png',
  '/assets/ZbBNycvFVq3qjxTwekjzhKtWFiw.png',
  '/assets/FVRFIkXK8W8XMd6IeLf11mqZI0E.png',
]

const HowItWorks: React.FC<HowItWorksProps> = () => {
  const [activeTab, setActiveTab] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [highlightStyle, setHighlightStyle] = useState({ width: 0, left: 0 })
  const navigate = useNavigate()

  /* ---------------- FIXED TAB HIGHLIGHT LOGIC ---------------- */
  useLayoutEffect(() => {
    const activeEl = tabRefs.current[activeTab]
    const containerEl = activeEl?.parentElement

    if (activeEl && containerEl) {
      const activeRect = activeEl.getBoundingClientRect()
      const containerRect = containerEl.getBoundingClientRect()

      setHighlightStyle({
        width: activeRect.width,
        left: activeRect.left - containerRect.left,
      })
    }
  }, [activeTab])

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex justify-center mb-6"
        >
          <div className="relative bg-slate-100/80 backdrop-blur-md p-1.5 rounded-full inline-flex shadow-inner border border-slate-200">

            {/* Sliding Active Background (FIXED) */}
            <motion.div
              className="absolute top-1.5 bottom-1.5 bg-white rounded-full shadow-sm border border-slate-200"
              animate={highlightStyle}
              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            />

            {steps.map((step, index) => {
              const isActive = activeTab === index

              return (
                <button
                  key={index}
                  ref={(el) => (tabRefs.current[index] = el)}
                  onClick={() => setActiveTab(index)}
                  className={`relative z-10 px-6 md:px-8 py-2.5 md:py-3 rounded-full text-sm md:text-base font-medium transition-all duration-300 ${
                    isActive
                      ? 'text-slate-900'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {step.title}
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative bg-gradient-to-b from-[#F5F8FF] to-[#EEF2FF] rounded-xl pt-20 md:pt-10 pb-0 px-6 md:px-12 text-center overflow-hidden h-[680px] md:h-[710px]"
        >
          {/* Text Content */}
          <div className="max-w-2xl mx-auto relative z-20 mb-12">
            <motion.h2
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight leading-tight"
            >
              {steps[activeTab].title}
            </motion.h2>

            <motion.p
              key={`p-${activeTab}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-slate-500 text-lg leading-relaxed mb-10"
            >
              {steps[activeTab].desc}
            </motion.p>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <button
                onClick={() => navigate('/coming-soon')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-semibold transition shadow-lg shadow-blue-600/30"
              >
                Join Waitlist
              </button>
            </motion.div>
          </div>

          {/* Phones Stack */}
          <div className="absolute inset-x-0 bottom-[-50px] md:bottom-[-70px] flex justify-center items-end pointer-events-none">
            {phoneImages.map((src, index) => {
              const isActive = activeTab === index

              const positions = [
                { x: '-55%', rotate: -18 },
                { x: '0%', rotate: 0 },
                { x: '55%', rotate: 18 },
              ]

              return (
                <motion.img
                  key={index}
                  src={src}
                  alt="App preview"
                  className="absolute w-[280px] md:w-[340px] lg:w-[200px] drop-shadow-[0_25px_70px_rgba(0,0,0,0.25)]"
                  animate={{
                    scale: isActive ? 1.05 : 0.9,
                    y: isActive ? -20 : 10,
                    x: positions[index].x,
                    rotate: positions[index].rotate,
                    zIndex: isActive ? 30 : 10,
                    opacity: isActive ? 1 : 0.85,
                  }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                />
              )
            })}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default HowItWorks
