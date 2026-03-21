import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from 'react-router-dom';

// ─── Typewriter Words ────────────────────────────────────────────────────────
const WORDS = ["Smart", "Secure", "Trusted", "Fast"];
const TYPE_SPEED = 70;   // ms per character typed
const DELETE_SPEED = 40; // ms per character deleted
const PAUSE_AFTER_TYPE = 1600; // ms to pause before deleting
const PAUSE_AFTER_DELETE = 200; // ms to pause before typing next word

// ─── Coin placements across the full background ──────────────────────────────
// Each coin has: src, size (px), top%, left%, z-index, animation delay, float amplitude,
// opacity, blur, and whether it blends left (gradient mask) or right (fully visible).
const COINS = [
  // ── LEFT SIDE (blend/fade into background) ──────────────────────────────
  {
    src: "/assets/coins/btcmain.png",
    label: "BTC",
    size: 200,
    top: 14,
    left: -2,
    delay: 0,
    duration: 5.2,
    amp: 25,
    opacity: 0.45,
    blur: 0,
    side: "left",
  },
  {
    src: "/assets/coins/eth.png",
    label: "ETH",
    size: 160,
    top: 52,
    left: 8,
    delay: 1.1,
    duration: 6.8,
    amp: 20,
    opacity: 0.40,
    blur: 1,
    side: "left",
  },
  {
    src: "/assets/coins/coin2.webp",
    label: "LTC",
    size: 140,
    top: 32,
    left: 18,
    delay: 0.7,
    duration: 7.3,
    amp: 28,
    opacity: 0.30,
    blur: 2,
    side: "left",
  },
  {
    src: "/assets/coins/dollarcoin.png",
    label: "USD",
    size: 110,
    top: 76,
    left: 2,
    delay: 1.8,
    duration: 5.9,
    amp: 18,
    opacity: 0.25,
    blur: 2,
    side: "left",
  },
  {
    src: "/assets/coins/thether.png",
    label: "USDT",
    size: 90,
    top: 84,
    left: 24,
    delay: 2.2,
    duration: 8.1,
    amp: 22,
    opacity: 0.22,
    blur: 3,
    side: "left",
  },

  // ── RIGHT SIDE (fully visible, crisp) ────────────────────────────────────
  {
    src: "/assets/coins/thether.png",
    label: "USDT",
    size: 180,
    top: 10,
    left: 85,
    delay: 0.3,
    duration: 5.6,
    amp: 30,
    opacity: 1,
    blur: 0,
    side: "right",
  },
  {
    src: "/assets/coins/coin1.png",
    label: "DOT",
    size: 150,
    top: 44,
    left: 88,
    delay: 1.4,
    duration: 7.1,
    amp: 20,
    opacity: 0.90,
    blur: 0,
    side: "right",
  },
  {
    src: "/assets/coins/skdjf.webp",
    label: "BTC2",
    size: 120,
    top: 74,
    left: 82,
    delay: 0.9,
    duration: 6.4,
    amp: 25,
    opacity: 0.70,
    blur: 1,
    side: "right",
  },
  {
    src: "/assets/coins/Hdd1VuUxvwVOhFtMfQZWqmC5Vg.png",
    label: "ALT",
    size: 100,
    top: 26,
    left: 78,
    delay: 2.0,
    duration: 8.5,
    amp: 15,
    opacity: 0.55,
    blur: 2,
    side: "right",
  },
  {
    src: "/assets/coins/JKP0rgrqrGqJgE6OnrssCykUv4E.webp",
    label: "ALT2",
    size: 90,
    top: 86,
    left: 92,
    delay: 1.6,
    duration: 6.9,
    amp: 12,
    opacity: 0.45,
    blur: 2,
    side: "right",
  },
  // ── CENTER-ish background depth coins ────────────────────────────────────
  {
    src: "/assets/coins/JVMOFU4HfXYtCFkSl6lwhsKbRs.webp",
    label: "ALT3",
    size: 80,
    top: 6,
    left: 60,
    delay: 0.5,
    duration: 9.2,
    amp: 10,
    opacity: 0.15,
    blur: 4,
    side: "center",
  },
  {
    src: "/assets/coins/dollarcoin.png",
    label: "USD2",
    size: 70,
    top: 92,
    left: 45,
    delay: 2.8,
    duration: 7.7,
    amp: 12,
    opacity: 0.12,
    blur: 4,
    side: "center",
  },
];

// ─── Typewriter Hook ─────────────────────────────────────────────────────────
function useTypewriter(words: string[]) {
  const [displayText, setDisplayText] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const currentWord = words[wordIndex % words.length];

    const tick = () => {
      if (!isDeleting) {
        // Typing forward
        if (displayText.length < currentWord.length) {
          setDisplayText(currentWord.slice(0, displayText.length + 1));
          timeoutRef.current = setTimeout(tick, TYPE_SPEED);
        } else {
          // Done typing — pause then start deleting
          timeoutRef.current = setTimeout(() => setIsDeleting(true), PAUSE_AFTER_TYPE);
        }
      } else {
        // Deleting
        if (displayText.length > 0) {
          setDisplayText(currentWord.slice(0, displayText.length - 1));
          timeoutRef.current = setTimeout(tick, DELETE_SPEED);
        } else {
          // Done deleting — move to next word
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % words.length);
          timeoutRef.current = setTimeout(tick, PAUSE_AFTER_DELETE);
        }
      }
    };

    timeoutRef.current = setTimeout(tick, isDeleting ? DELETE_SPEED : TYPE_SPEED);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayText, isDeleting, wordIndex]);

  return displayText;
}

// ─── Component ───────────────────────────────────────────────────────────────
const Hero: React.FC = () => {
  const navigate = useNavigate();
  const typedText = useTypewriter(WORDS);

  return (
    <section className="bg-[#05070a]">
      <div
        className="relative mx-0 mt-0 mb-4 rounded-b-[3rem] overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #05070a 0%, #0a1125 50%, #05070a 100%)",
          minHeight: "calc(100vh - 1rem)",
        }}
      >

        {/* ── Background ambient glows ───────────────────────────────────── */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-5%] left-[-5%] w-[45%] h-[45%] rounded-full bg-accent-blue/5 blur-[120px]" />
          <div className="absolute bottom-[-5%] right-[-5%] w-[45%] h-[45%] rounded-full bg-accent-blue/5 blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[70%] rounded-full bg-accent-blue/5 blur-[160px]" />
        </div>

        {/* ── Left-side gradient mask — makes left coins blend smoothly ──── */}
        <div
          className="absolute inset-y-0 left-0 pointer-events-none"
          style={{
            width: "35%",
            background: "linear-gradient(to right, #05070a 15%, rgba(5,7,10,0.6) 60%, transparent 100%)",
            zIndex: 20,
          }}
        />

        {/* ── Floating Coins (full background scatter) ───────────────────── */}
        {COINS.map((coin, i) => (
          <motion.img
            key={`${coin.label}-${i}`}
            src={coin.src}
            alt={coin.label}
            draggable={false}
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{
              opacity: coin.opacity,
              scale: 1,
              y: [0, -coin.amp, 0],
            }}
            transition={{
              opacity: { duration: 0.8, delay: coin.delay },
              scale: { duration: 0.8, delay: coin.delay },
              y: {
                duration: coin.duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: coin.delay,
              },
            }}
            style={{
              position: "absolute",
              top: `${coin.top}%`,
              left: `${coin.left}%`,
              width: `${coin.size}px`,
              height: `${coin.size}px`,
              objectFit: "contain",
              filter: `blur(${coin.blur}px) drop-shadow(0 12px 28px rgba(0,0,0,0.5))`,
              zIndex: coin.side === "right" ? 10 : coin.side === "left" ? 8 : 5,
              willChange: "transform, opacity",
              userSelect: "none",
            }}
          />
        ))}

        {/* ── Main Content ────────────────────────────────────────────────── */}
        <div
          className="relative flex flex-col items-center justify-center text-center px-6"
          style={{
            minHeight: "calc(100vh - 2rem)",
            paddingTop: "6rem",
            paddingBottom: "4rem",
            zIndex: 30,
          }}
        >
          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-bold text-white leading-tight tracking-tight font-premium"
            style={{ fontSize: "clamp(2.2rem, 6vw, 4.75rem)", maxWidth: "1000px" }}
          >
            Empowering a{" "}
            <span
              className="relative inline-block"
              style={{ color: "#f5a623" }}
            >
              {typedText}
              {/* Blinking cursor */}
              <span
                className="inline-block ml-1"
                style={{
                  width: "4px",
                  height: "0.9em",
                  background: "#f5a623",
                  verticalAlign: "middle",
                  borderRadius: "2px",
                  animation: "blink 0.9s step-end infinite",
                }}
              />
            </span>
            <br />
            Digital Future.
          </motion.h1>

          {/* Sub-description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-slate-400 mt-6 font-sans"
            style={{ fontSize: "clamp(1rem, 2vw, 1.3rem)", maxWidth: "640px", lineHeight: 1.8, opacity: 0.85 }}
          >
            Experience the next generation of global asset management. Seamless digital payments, global transfers, and a truly borderless financial ecosystem.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-12 flex flex-wrap gap-5 justify-center"
          >
            <button
              onClick={() => navigate('/signup')}
              className="px-8 py-4 rounded-xl bg-gradient-blue text-white font-bold transition-all shadow-lg shadow-accent-blue/20 hover:scale-105 active:scale-95"
            >
              Get Started
            </button>
            <button
              onClick={() => navigate('/markets')}
              className="px-8 py-4 rounded-xl bg-white/[0.03] border border-white/10 text-white font-bold backdrop-blur-md hover:bg-white/[0.08] transition-all active:scale-95"
            >
              View Markets
            </button>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="flex flex-wrap justify-center gap-10 mt-16"
          >
            {[
              { value: "8+", label: "Trading Pairs" },
              { value: "24/7", label: "Support" },
              { value: "0.1%", label: "Trading Fee" },
            ].map((stat) => (
              <div key={stat.label} className="text-center group">
                <div
                  className="font-black text-accent-blue transition-transform group-hover:scale-110"
                  style={{
                    fontSize: "1.8rem",
                    lineHeight: 1,
                    fontFamily: 'Outfit, sans-serif'
                  }}
                >
                  {stat.value}
                </div>
                <div
                  className="mt-1 text-slate-400"
                  style={{ fontSize: "0.82rem", fontWeight: 500 }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── Blink cursor keyframe ────────────────────────────────────────── */}
        <style>{`
          @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }
        `}</style>
      </div>
    </section>
  );
};

export default Hero;