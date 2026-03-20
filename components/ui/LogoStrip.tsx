import React from "react"
import { Hexagon, Triangle, Circle, Square } from "lucide-react"
import { motion } from "framer-motion"

const logos = [
  { name: "SlowMist", icon: Square },
  { name: "Ledger", icon: Triangle },
  { name: "Samsub", icon: Circle },
  { name: "Tencent Cloud", icon: Hexagon },
  { name: "StraitsX", icon: Triangle },
  { name: "Chainalysis", icon: Circle },
  { name: "Scorechain", icon: Square },
]

// Duplicate for seamless loop (4x to ensure coverage on wide screens)
const scrollingLogos = [...logos, ...logos, ...logos, ...logos, ...logos, ...logos]

const LogoStrip: React.FC = () => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="py-10 bg-white border-b border-slate-100 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <p className="text-center text-sm font-medium tracking-wide text-slate-400 mb-8">
          Used and loved by
        </p>

        <div className="relative overflow-hidden">
          {/* Fade edges */}
          {/* Scrolling Track */}
          <div className="flex w-max animate-scroll gap-14 items-center opacity-70 py-2">
            {scrollingLogos.map((logo, index) => (
              <div
                key={index}
                className="flex items-center gap-3 text-slate-500 hover:text-slate-900 transition"
              >
                <logo.icon
                  size={26}
                  className="text-slate-400 group-hover:text-slate-700"
                />
                <span className="font-semibold text-lg tracking-tight whitespace-nowrap">
                  {logo.name}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </motion.section>
  )
}

export default LogoStrip


