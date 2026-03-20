import React from "react"
import { motion } from "framer-motion"
import { Bitcoin, ChevronDown, DollarSign } from "lucide-react"

const LatticeCard: React.FC = () => {
    return (
        <div className="relative w-full max-w-[420px] mx-auto perspective-1000">

            {/* GLOW EFFECT BEHIND */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-green-500/20 blur-[100px] rounded-full" />

            {/* CARD CONTAINER */}
            <motion.div
                initial={{ rotateY: -10, rotateX: 5 }}
                animate={{ rotateY: 0, rotateX: 0 }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="relative z-20"
            >
                {/* THE SILVER CARD */}
                <div className="relative w-full aspect-[1.586] rounded-2xl overflow-hidden shadow-2xl">

                    {/* Metallic Silver Gradient Background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-[#e0e0e0] via-[#f3f3f3] to-[#b0b0b0]" />

                    {/* Noise Texture for Realism */}
                    <div className="absolute inset-0 opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

                    {/* Shine Effect */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent opacity-50" />

                    {/* CONTENT */}
                    <div className="absolute inset-0 p-6 flex flex-col justify-between">

                        {/* TOP ROW: LOGOS */}
                        <div className="flex justify-between items-start">
                            {/* Mastercard Logo (SVG) */}
                            <svg width="60" height="38" viewBox="0 0 24 16" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="7" cy="8" r="7" fill="#EB001B" fillOpacity="0.9" />
                                <circle cx="17" cy="8" r="7" fill="#F79E1B" fillOpacity="0.9" />
                                <path d="M12 11.66C10.66 11.66 9.43 11.13 8.5 10.27C9.25 9.17 10.53 8.44 12 8.44C13.47 8.44 14.75 9.17 15.5 10.27C14.57 11.13 13.34 11.66 12 11.66Z" fill="#FF5F00" />
                            </svg>

                            {/* Lattice Pay Logo with Green Badge */}
                            <div className="flex items-center gap-2 bg-black rounded-lg px-2 py-1">
                                <img
                                    src="/assets/Latticpaylogo1.jpeg"
                                    alt="Lattice Pay"
                                    className="h-6 w-auto object-contain rounded-sm"
                                />
                                <span className="text-[10px] font-bold text-[#bfff00] tracking-widest uppercase">NEXORA</span>
                            </div>
                        </div>

                        {/* MIDDLE ROW: CHIP */}
                        <div className="mt-2">
                            {/* EMV Chip */}
                            <div className="w-12 h-9 rounded-md bg-gradient-to-br from-[#d4af37] to-[#aa8c2c] relative overflow-hidden border border-[#b8952b]">
                                <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#8a7022]"></div>
                                <div className="absolute top-0 left-1/2 h-full w-[1px] bg-[#8a7022]"></div>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-4 border border-[#8a7022] rounded-[2px]"></div>
                            </div>
                        </div>

                        {/* BOTTOM ROW: DETAILS */}
                        <div className="mt-auto">
                            <div className="flex items-end justify-between">
                                {/* Number & Name */}
                                <div className="text-slate-600 space-y-1">
                                    {/* Vertical Name */}
                                    <div className="absolute top-[45%] left-[-20px] -rotate-90 text-[10px] tracking-[0.2em] text-slate-400 font-mono uppercase opacity-60">
                                        John Doe
                                    </div>

                                    <p className="font-mono text-lg tracking-widest text-[#555] drop-shadow-sm">
                                        •••• •••• 8765 4321
                                    </p>
                                    <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                                        <span>Valid<br />Thru</span>
                                        <span className="text-sm font-semibold text-slate-700">12/24</span>
                                    </div>
                                </div>

                                {/* Vertical Logo Element (Mastercard-ish Design Element) */}
                                <div className="relative w-8 h-12 border-x border-slate-300 opacity-50">
                                    <div className="absolute top-1/2 left-0 w-full h-[1px] bg-slate-300"></div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </motion.div>

            {/* SWAP INTERFACE (Behind/Below Card) */}
            <motion.div
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 1 }}
                className="absolute top-[60%] left-4 right-4 -bottom-20 bg-white/40 backdrop-blur-xl border border-white/50 rounded-2xl shadow-xl z-10 p-5 pt-28"
            >
                <div className="space-y-3">

                    {/* Row 1: GET */}
                    <div className="flex items-center justify-between bg-white/60 rounded-lg p-2 px-3 shadow-inner">
                        <span className="text-slate-500 text-sm font-medium">Get</span>
                        <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-slate-700">0.1412</span>
                            <span className="p-1 bg-orange-100 rounded-full text-orange-500">
                                <Bitcoin size={14} />
                            </span>
                            <ChevronDown size={14} className="text-slate-400" />
                        </div>
                    </div>

                    {/* Row 2: PAY */}
                    <div className="flex items-center justify-between bg-white/60 rounded-lg p-2 px-3 shadow-inner">
                        <span className="text-slate-500 text-sm font-medium">Pay</span>
                        <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-slate-700">800</span>
                            <span className="p-1 bg-blue-100 rounded-full text-blue-500">
                                <DollarSign size={14} />
                            </span>
                            <ChevronDown size={14} className="text-slate-400" />
                        </div>
                    </div>

                    {/* Button */}
                    <button className="w-full bg-slate-200/80 hover:bg-slate-300/80 text-white font-medium py-2 rounded-lg shadow-sm transition-colors text-sm uppercase tracking-wider backdrop-blur-md border border-slate-100/50">
                        <span className="drop-shadow-md">Buy Now</span>
                    </button>

                </div>
            </motion.div>

        </div>
    )
}

export default LatticeCard
