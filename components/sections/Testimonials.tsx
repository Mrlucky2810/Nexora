import React, { useState } from 'react'
import { ArrowLeft, ArrowRight, Star } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

interface TestimonialsProps {
  // onNavigate removed
}

const reviews = [
  {
    text: "From trading to tracking, this crypto app handles everything with ease — I genuinely use it every single day.",
    sub: "The interface is smooth and I can manage my entire portfolio in seconds, even on mobile.",
    name: "John Carter",
    role: "VP of Marketing at Converra",
    img: "https://picsum.photos/100?random=10"
  },
  {
    text: "Security and speed are unmatched. Transactions feel instant and I trust the platform with my assets.",
    sub: "It’s rare to find an app that balances power and simplicity this well.",
    name: "Ava Thompson",
    role: "Crypto Analyst at Nexora",
    img: "https://picsum.photos/100?random=11"
  },
  {
    text: "Finally a crypto platform that doesn’t feel overwhelming. Everything just works.",
    sub: "The analytics tools helped me make smarter investment decisions.",
    name: "Liam Rodriguez",
    role: "Founder at Syncell",
    img: "https://picsum.photos/100?random=12"
  }
]

const Testimonials: React.FC<TestimonialsProps> = () => {
  const [index, setIndex] = useState(0)
  const navigate = useNavigate();

  const next = () => setIndex((index + 1) % reviews.length)
  const prev = () => setIndex((index - 1 + reviews.length) % reviews.length)

  return (
    <section className="py-28 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">

          {/* Left Header */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-10 md:p-12 shadow-sm">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 leading-tight">
              Join 1K+ users in the lattic Pay Beta.
            </h2>

            <p className="text-slate-600 mb-8">
              Be among the first to experience the future of digital payments. Secure, fast, and borderless.
            </p>

            <button
              onClick={() => navigate('/coming-soon')}
              className="bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 px-7 py-3 rounded-full font-medium transition shadow-sm"
            >
              Join Waitlist
            </button>
          </div>

          {/* Right Review Carousel */}
          <div className="relative">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-200/30 blur-3xl rounded-full" />

            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.4 }}
                className="bg-white p-10 rounded-[2rem] shadow-lg border border-slate-100 relative z-10"
              >
                {/* Rating */}
                <div className="flex gap-1 mb-6 text-yellow-400">
                  {[...Array(5)].map((_, i) => <Star key={i} size={18} fill="currentColor" />)}
                </div>

                <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-4 leading-relaxed">
                  {reviews[index].text}
                </h3>

                <p className="text-slate-500 mb-8">
                  {reviews[index].sub}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={reviews[index].img} className="w-12 h-12 rounded-full object-cover" />
                    <div>
                      <div className="font-bold text-slate-900">{reviews[index].name}</div>
                      <div className="text-xs text-slate-500">{reviews[index].role}</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button onClick={prev} className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition">
                      <ArrowLeft size={18} />
                    </button>
                    <button onClick={next} className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition shadow-lg shadow-blue-600/20">
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>
    </section>
  )
}

export default Testimonials
