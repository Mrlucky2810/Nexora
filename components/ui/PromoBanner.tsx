import React from "react"
import { ArrowRight } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"

const PromoBanner: React.FC = () => {
  const navigate = useNavigate()

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="relative max-w-7xl mx-auto rounded-xl overflow-hidden text-white shadow-2xl h-[450px] md:h-[500px] bg-[#0B1220]"
      >
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-[#0B1220] to-[#0F2A66]" />

        {/* Layout */}
        <div className="relative z-10 h-full grid md:grid-cols-2 items-center">

          {/* LEFT SIDE — CONTENT */}
          <div className="p-10 md:p-20">
            <div className="max-w-xl">
              <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight tracking-tight">
                Spend your crypto with NEXORA
              </h2>

              <p className="text-slate-300 mb-10 text-lg leading-relaxed max-w-md">
                Use your crypto like everyday money. Pay, transfer, and spend
                seamlessly with NEXORA — fast, simple, and borderless.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigate("/coming-soon")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-full font-semibold transition shadow-xl shadow-blue-600/30 hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                >
                  Get the app <ArrowRight size={18} />
                </button>

                <button
                  onClick={() => navigate("/coming-soon")}
                  className="border border-white/20 hover:border-white/40 text-white px-10 py-4 rounded-full font-semibold transition hover:bg-white/5"
                >
                  How it works
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE — ANIMATED CARD */}
          <div className="relative h-full flex items-center justify-center perspective-[1200px]">
            <motion.div
              initial={{ opacity: 0, x: 80, rotate: -12, scale: 0.9 }}
              whileInView={{ opacity: 1, x: 0, rotate: -6, scale: 1 }}
              viewport={{ once: true }}
              animate={{ y: [0, -12, 0] }}
              transition={{
                opacity: { duration: 1 },
                x: { duration: 1 },
                rotate: { duration: 1 },
                scale: { duration: 1 },
                y: { duration: 6, repeat: Infinity, ease: "easeInOut" }
              }}
              whileHover={{
                rotate: -2,
                scale: 1.04,
                y: -8,
                transition: { type: "spring", stiffness: 200, damping: 12 }
              }}
              className="relative w-72 h-[420px] rounded-3xl border border-[#e6dfd2] shadow-[0_20px_45px_rgba(0,0,0,0.12)] flex flex-col justify-between p-7 overflow-hidden group bg-gradient-to-br from-[#f8f5ef] via-[#f3eee6] to-[#eae4da]"
            >
              {/* Creamy pattern background */}
              <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-[#d9cfc0] to-transparent" />
                <svg
                  className="absolute w-full h-full text-[#cfc6b8]"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <path d="M0 0 C 50 100 80 100 100 0 Z" fill="none" stroke="currentColor" strokeWidth="0.6" />
                  <path d="M10 0 C 60 100 90 100 110 0 Z" fill="none" stroke="currentColor" strokeWidth="0.6" />
                </svg>
              </div>

              {/* Shine sweep */}
              <div className="absolute top-0 -left-[100%] w-[200%] h-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 group-hover:animate-shine" />

              <div className="flex justify-between items-start relative z-10">
                <h3 className="text-lg font-bold italic tracking-wider text-[#3a352d]">MASTERCARD</h3>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-[#fdfbf7] rounded-br-2xl rounded-tl-2xl flex items-center justify-center mb-1 shadow-sm border border-[#e6dfd2]">
                    <img
                      src="/assets/Latticpaylogo1.jpeg"
                      alt="NEXORA"
                      className="h-7 w-auto object-contain rounded-sm"
                    />
                  </div>
                  <span className="text-[10px] font-bold tracking-widest text-[#6b6257]">NEXORA</span>
                </div>
              </div>

              <div className="space-y-5 relative z-10">
                <div className="w-11 h-9 bg-gradient-to-br from-[#d6b25e] to-[#b8933e] rounded-lg flex items-center justify-center border border-[#a8842f]/40 shadow-inner">
                  <div className="w-7 h-5 border border-black/20 rounded opacity-30" />
                </div>

                <div className="space-y-2">
                  <div className="flex gap-4 text-[11px] tracking-[0.2em] text-[#9c9388] font-mono">
                    <div>2028</div>
                    <div>0000</div>
                    <div>....</div>
                  </div>
                  <div className="flex gap-4 text-lg tracking-[0.15em] text-[#3a352d] font-mono drop-shadow-sm">
                    <div>1234</div>
                    <div>5678</div>
                    <div>9765</div>
                    <div>4321</div>
                  </div>
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-[10px] text-[#9c9388] uppercase tracking-widest mb-1">Card Holder</div>
                    <div className="text-sm font-bold tracking-wider text-[#4a433a]">JAKUB SCOTT</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#9c9388] uppercase tracking-widest mb-1">Valid Thru</div>
                    <div className="text-sm font-bold tracking-wider text-[#4a433a]">11/26</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Left fade overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent pointer-events-none" />
      </motion.div>
    </section>
  )
}

export default PromoBanner
