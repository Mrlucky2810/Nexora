import React from "react"
import { ArrowRight } from "lucide-react"
import { motion, useScroll, useTransform } from "framer-motion"
import { useNavigate } from "react-router-dom"
import Reveal from "../ui/Reveal"

interface DarkFeatureSectionProps { }

const containerVariants = {
  hidden: { opacity: 0, y: 40 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: "easeOut", staggerChildren: 0.15 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
}

const cardBase =
  "group relative bg-[#0B1220] rounded-xl p-6 overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_60px_rgba(59,130,246,0.15)]"

const DarkFeatureSection: React.FC<DarkFeatureSectionProps> = () => {
  const navigate = useNavigate()
  const sectionRef = React.useRef(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })

  // 3D Transforms based on scroll
  const rotateX = useTransform(scrollYProgress, [0, 0.4], [30, 0])
  const scale = useTransform(scrollYProgress, [0, 0.4], [0.8, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.3], [0, 1])
  const y = useTransform(scrollYProgress, [0, 0.4], [100, 0])

  return (
    <section ref={sectionRef} className="py-12 px-4 md:px-10 perspective-[1200px]">
      <motion.div
        style={{
          rotateX,
          scale,
          opacity,
          y,
          transformStyle: "preserve-3d",
        }}
        className="relative max-w-7xl mx-auto rounded-xl bg-gradient-to-b from-[#07132E] to-[#020617] p-6 md:p-10 overflow-hidden shadow-[0_30px_90px_rgba(2,6,23,0.55)]"
      >
        {/* Background Glows */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-blue-600/20 blur-[140px] rounded-full translate-z-0" />
        <div className="absolute bottom-[-200px] right-[-200px] w-[700px] h-[420px] bg-indigo-600/20 blur-[130px] rounded-full translate-z-0" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="relative z-10"
        >
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-10">
            <Reveal>
              <h2 className="text-3xl md:text-5xl font-bold leading-tight tracking-tight text-white max-w-xl">
                Everything you need <br className="hidden md:block" /> for crypto spending
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="text-slate-400 max-w-md text-sm leading-relaxed">
                Our platform provides tools for all your crypto needs, from
                advanced trading to strong security, all in one easy-to-use
                place.
              </p>
            </Reveal>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 auto-rows-[190px]">
            {/* Secure Wallet */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              className={`${cardBase} row-span-2`}
            >
              <div className="relative z-10">
                <h3 className="text-xl font-semibold text-white mb-2">
                  Secure wallet encryption
                </h3>
                <p className="text-slate-400 text-sm max-w-sm">
                  Your digital assets are safeguarded by advanced encryption,
                  keeping your wallet secure.
                </p>
              </div>

              <motion.img
                src="/assets/uDGuWbZP77iu7pgjp04gtfeUY.png"
                alt="Secure Wallet"
                className="absolute bottom-[-10px] left-1/2 w-[70%] max-w-[360px] drop-shadow-[0_0_50px_rgba(59,130,246,0.45)]"
                style={{ x: "-50%" }}
                whileHover={{ y: -8, z: 20 }}
                transition={{ type: "spring", stiffness: 120 }}
              />
            </motion.div>

            {/* Right Side */}
            <div className="grid grid-cols-1 gap-6">
              {/* Payments */}
              <motion.div
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                className={`${cardBase} h-[190px]`}
              >
                <div className="relative z-10">
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Easy payments
                  </h3>
                  <p className="text-slate-400 text-sm max-w-sm">
                    Send and receive crypto in seconds.
                  </p>
                </div>

                <motion.img
                  src="/assets/0dMWvmHmtJtNLyahKB5B0HErpIE.png"
                  alt="Payments"
                  className="absolute right-6 bottom-[-5px] w-[55%] max-w-[250px]"
                  whileHover={{ y: -6, z: 20 }}
                />
              </motion.div>

              {/* Bottom Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  className={`${cardBase} h-[190px]`}
                >
                  <div className="relative z-10">
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Data visualization
                    </h3>
                  </div>

                  <motion.img
                    src="/assets/3lQ7907y7C6l2ACYCAQKDOQVYg.png"
                    alt="Chart"
                    className="absolute bottom-[-10px] left-1/2 w-[60%] max-w-[200px]"
                    style={{ x: "-50%" }}
                    whileHover={{ y: -6, z: 20 }}
                  />
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  className={`${cardBase} h-[190px]`}
                >
                  <div className="relative z-10">
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Real-time transaction engine
                    </h3>
                  </div>

                  <motion.img
                    src="/assets/kFW9oB0lpLbUlaE5PRMjFjfn0Qc.png"
                    alt="Engine"
                    className="absolute bottom-[-10px] left-1/2 w-[60%] max-w-[200px]"
                    style={{ x: "-50%" }}
                    whileHover={{ y: -6, z: 20 }}
                  />
                </motion.div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <motion.div
            variants={itemVariants}
            className="mt-12 flex flex-col sm:flex-row gap-5 justify-center"
          >
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate("coming-soon")}
              className="group bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-semibold shadow-lg shadow-blue-600/30 flex items-center gap-2 text-sm"
            >
              Get started
              <ArrowRight size={16} />
            </motion.button>

            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate("coming-soon")}
              className="border border-slate-700 hover:bg-slate-800 px-8 py-3 rounded-full font-semibold text-white text-sm"
            >
              Browse all features
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  )
}

export default DarkFeatureSection
