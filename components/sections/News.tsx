import React from 'react'
import { ArrowUpRight, Mail } from 'lucide-react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

interface NewsProps {
  // onNavigate removed
}

const News: React.FC<NewsProps> = () => {
  const navigate = useNavigate();
  const sectionRef = React.useRef(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })

  // Unique Animation: "Converging 3D Panes"
  // Columns start angled outwards and converge to flat as you scroll
  const rotateYLeft = useTransform(scrollYProgress, [0, 0.5], [15, 0])
  const rotateYRight = useTransform(scrollYProgress, [0, 0.5], [-15, 0])

  // Parallax Y movement (opposing directions for drama)
  const yLeft = useTransform(scrollYProgress, [0, 1], [50, -50])
  const yRight = useTransform(scrollYProgress, [0, 1], [100, -100])

  // Z-axis depth fade in
  const scale = useTransform(scrollYProgress, [0, 0.3], [0.9, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.25], [0, 1])

  return (
    <section ref={sectionRef} className="py-28 bg-gradient-to-b from-white to-slate-50 overflow-hidden perspective-[1500px]">
      <motion.div
        style={{ scale, opacity }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transform-style-3d"
      >

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, z: -50 }}
          whileInView={{ opacity: 1, z: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-16 translate-z-0"
        >
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3 tracking-tight leading-tight">
              Our latest news
            </h2>
            <p className="text-slate-500 max-w-xl">
              Keep up-to-date with the newest developments and information from the cryptocurrency market. Check out our articles.
            </p>
          </div>

          <button
            onClick={() => navigate('/coming-soon')}
            className="hidden md:inline-flex border border-slate-200 hover:bg-slate-50 text-slate-700 px-6 py-2.5 rounded-full text-sm font-semibold transition hover:shadow-md"
          >
            Browse all articles
          </button>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-10 perspective-[1000px]">

          {/* Featured Article - Left Column */}
          <motion.div
            style={{
              rotateY: rotateYLeft,
              y: yLeft,
              transformStyle: "preserve-3d"
            }}
            className="group cursor-pointer relative z-10" // z-10 to stay above
            onClick={() => navigate('/coming-soon')}
          >
            <div className="bg-white rounded-xl p-8 h-full flex flex-col shadow-lg border border-slate-100 hover:shadow-2xl transition-all duration-500 transform-style-3d">

              <div className="relative h-64 md:h-80 mb-8 bg-slate-50 rounded-2xl overflow-hidden flex items-center justify-center translate-z-10 group-hover:scale-[1.02] transition-transform duration-500">
                <img
                  src="/assets/u4nHVaZUc4Jk73AcoflwqUWB03k.webp"
                  alt="Crypto made simple"
                  className="w-full h-full object-cover"
                />

                <div className="absolute bottom-5 right-5 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md group-hover:scale-110 transition translate-z-20">
                  <ArrowUpRight size={20} className="text-slate-900" />
                </div>
              </div>

              <div className="translate-z-20">
                <h3 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-blue-600 transition leading-snug">
                  Crypto made simple: A beginner's roadmap to digital currency
                </h3>

                <div className="flex items-center gap-3 mt-auto">
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-md text-xs font-bold">Articles</span>
                  <span className="text-slate-400 text-sm">Jan 12, 2026</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column - News List & Newsletter */}
          <motion.div
            style={{
              rotateY: rotateYRight,
              y: yRight,
              transformStyle: "preserve-3d"
            }}
            className="flex flex-col gap-6"
          >

            <NewsItem
              title="Crypto simplified and digital investments accessible for everyone"
              tag="News"
              date="Jan 10, 2026"
              onClick={() => navigate('/coming-soon')}
            />

            <NewsItem
              title="Why our cryptocurrency app is your gateway to financial freedom"
              tag="Resources"
              date="Jan 8, 2026"
              onClick={() => navigate('/coming-soon')}
            />

            {/* Newsletter */}
            <motion.div
              style={{ transformStyle: "preserve-3d" }}
              whileHover={{ scale: 1.02, z: 20 }}
              className="relative bg-gradient-to-br from-[#020617] to-[#0B1220] rounded-xl p-8 text-white overflow-hidden shadow-xl mt-auto z-0"
            >
              <div className="relative z-10 translate-z-20">
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-5 shadow-lg shadow-blue-600/30">
                  <Mail size={24} />
                </div>

                <h3 className="text-xl font-bold mb-3">
                  Get our top updates every week
                </h3>

                <p className="text-slate-400 text-sm mb-6">
                  No spam. Just curated insights, market trends, and product updates.
                </p>

                <div className="bg-white/10 p-1.5 rounded-full flex backdrop-blur-md border border-white/10">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="bg-transparent flex-1 px-4 text-sm text-white placeholder-slate-400 focus:outline-none"
                  />
                  <button
                    onClick={() => navigate('/coming-soon')}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full text-sm font-semibold transition shadow-lg shadow-blue-600/30"
                  >
                    Subscribe
                  </button>
                </div>
              </div>

              <div className="absolute -top-20 -right-10 w-72 h-72 bg-blue-600/30 rounded-full blur-[80px] translate-z-[-10px]" />
            </motion.div>
          </motion.div>

        </div>
      </motion.div>
    </section>
  )
}

export default News

// Reusable news list item
const NewsItem = ({ title, tag, date, onClick }: { title: string, tag: string, date: string, onClick: () => void }) => (
  <motion.div
    variants={{ hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1 } }}
    whileHover={{ y: -4 }}
    transition={{ duration: 0.25 }}
    onClick={onClick}
    className="group cursor-pointer bg-white rounded-xl p-6 flex items-start justify-between border border-slate-100 shadow-sm hover:shadow-md transition"
  >
    <div>
      <h4 className="text-lg font-semibold text-slate-900 mb-2 group-hover:text-blue-600 transition leading-snug">
        {title}
      </h4>
      <div className="flex items-center gap-3">
        <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-md text-xs font-bold">{tag}</span>
        <span className="text-slate-400 text-sm">{date}</span>
      </div>
    </div>

    <div className="bg-slate-50 group-hover:bg-white p-2 rounded-full shadow-sm transition">
      <ArrowUpRight size={20} className="text-slate-400 group-hover:text-slate-900 transition" />
    </div>
  </motion.div>
)
