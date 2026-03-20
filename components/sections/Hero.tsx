import React from "react";
import { ShieldCheck, Lock, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "../layout/Navbar";
import { useNavigate } from 'react-router-dom';

interface HeroProps {
  // onNavigate removed
}

const coins = [
  // PRIMARY (Center focus)
  { src: '/assets/coins/1bn0JvmZ60dysAjvtzNbN8tGc.png', size: 'w-72 lg:w-[22rem]', pos: 'top-[38%] left-1/2 md:left-[60%] lg:left-1/2 -translate-x-1/2', z: 'z-30', float: 0 },

  // SECONDARY ORBIT (Medium)
  { src: '/assets/coins/JH8IWQBhYmiM4U5u9lGBo8LOkA.png', size: 'w-45', pos: 'top-[18%] left-[62%]', z: 'z-20', float: 1 },
  { src: '/assets/coins/MVvbSAJvGByTbTlHyntoF4pRQr0.png', size: 'w-45', pos: 'bottom-[20%] right-[45%]', z: 'z-20', float: 2 },
  { src: '/assets/coins/Hdd1VuUxvwVOhFtMfQZWqmC5Vg.png', size: 'w-45', pos: 'top-[30%] left-[20%]', z: 'z-20', float: 3 },

  // BACKGROUND DEPTH (Small + blur)
  { src: '/assets/coins/2MfwSwKyQ6Q6uRfHIf2EUeRLkU.webp', size: 'w-30', pos: 'top-[10%] right-[18%]', z: 'z-10 blur-[2px] opacity-70', float: 4 },
  { src: '/assets/coins/6ryIWxTLesGixaPZeGgETwdPRCQ.webp', size: 'w-28', pos: 'bottom-[35%] left-[10%]', z: 'z-10 blur-[2px] opacity-60', float: 5 },
  { src: '/assets/coins/JKP0rgrqrGqJgE6OnrssCykUv4E.webp', size: 'w-23', pos: 'top-[55%] right-[8%]', z: 'z-10 blur-[3px] opacity-50', float: 6 },
  { src: '/assets/coins/JVMOFU4HfXYtCFkSl6lwhsKbRs.webp', size: 'w-4', pos: 'bottom-[12%] left-[38%]', z: 'z-10 blur-[2px] opacity-60', float: 7 },
]


const Hero: React.FC<HeroProps> = () => {
  const navigate = useNavigate();
  return (
    <section className="bg-white">
      <div className="relative mx-4 my-4 md:mx-6 md:my-6 lg:mx-8 lg:my-8 bg-gradient-to-br from-[#071029] via-[#0b1836] to-[#071029] rounded-2xl overflow-hidden min-h-[calc(100vh-2rem)] md:min-h-[calc(100vh-3rem)] lg:min-h-[calc(100vh-4rem)] flex flex-col pt-32 pb-16 md:pt-44 md:pb-24 lg:pt-52 lg:pb-32">

        {/* Navbar */}
        <Navbar />

        {/* Background Glow Effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-100px] right-[-80px] w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-120px] left-[-100px] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px]" />
        </div>

        <div className="flex-1 flex flex-col justify-center relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-2 items-center gap-8 lg:gap-12">

            {/* LEFT CONTENT */}
            <div className="text-center lg:text-left space-y-8 mt-12 lg:mt-0">

              {/* Badge */}

              {/* Heading */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl sm:text-5xl md:text-7xl lg:text-7xl xl:text-8xl font-bold text-white leading-[1.1] tracking-tight mb-8"
              >
                Smart. Secure. <br />
                <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                  Borderless.
                </span>
              </motion.h1>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-slate-300 text-lg md:text-xl lg:text-2xl max-w-xl mx-auto lg:mx-0 leading-relaxed opacity-90"
              >
                Seamless digital payments, global transfers, and multi-currency management.
                Experience the future of finance with integrated crypto features.
              </motion.p>

              {/* CTA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center"
              >
                <button
                  onClick={() => navigate('/coming-soon')}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-full font-semibold shadow-xl shadow-blue-600/20 transition-all hover:scale-105 active:scale-95 w-full sm:w-auto"
                >
                  Join Waitlist
                </button>
              </motion.div>

              {/* Stats Row */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="pt-10 border-t border-blue-900/30 flex flex-wrap gap-y-8 gap-x-12 justify-center lg:justify-start items-center"
              >
                <div>
                  <div className="text-3xl font-extrabold text-blue-400 mb-1">50+</div>
                  <div className="text-slate-400 text-sm font-medium">Global Currencies</div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-white mb-1">100+</div>
                  <div className="text-slate-400 text-sm font-medium">Countries Supported</div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-indigo-400 mb-1">Instant</div>
                  <div className="text-slate-400 text-sm font-medium">Settlement</div>
                </div>

                {/* Social Proof */}
                <div className="flex items-center gap-4 pl-4 border-l border-blue-900/30 md:pl-8 h-12">
                  <div className="flex -space-x-3">
                    {[1, 2, 3].map((i) => (
                      <img
                        key={i}
                        src={`https://picsum.photos/40/40?random=${i + 20}`}
                        className="w-10 h-10 rounded-full border-2 border-[#071029] object-cover ring-2 ring-blue-500/10"
                        alt={`User ${i}`}
                      />
                    ))}
                  </div>
                  <div className="text-left flex flex-col justify-center">
                    <div className="font-bold text-white text-sm">1K+</div>
                    <div className="text-slate-500 text-xs">Beta Users</div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* RIGHT VISUAL COINS */}
            <div className="relative hidden lg:block h-[640px] w-full">
              {coins.map((coin, i) => (
                <motion.img
                  key={i}
                  src={coin.src}
                  alt=""
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: [0, -18 - (coin.float * 2), 0]
                  }}
                  transition={{
                    opacity: { duration: 0.6, delay: i * 0.08 },
                    scale: { duration: 0.6, delay: i * 0.08 },
                    y: {
                      duration: 5 + coin.float,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }
                  }}
                  className={`absolute ${coin.size} ${coin.pos} ${coin.z} object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.45)] will-change-transform`}
                />
              ))}

              {/* Central ambient glow */}
              <div className="absolute top-[40%] left-1/2 -translate-x-1/2 w-[520px] h-[520px] bg-blue-500/10 rounded-full blur-[120px] -z-10" />
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;