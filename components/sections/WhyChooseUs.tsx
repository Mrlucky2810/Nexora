import React, { useRef } from 'react'
import { ArrowUpRight, ArrowUpLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'

interface WhyChooseUsProps {}

const WhyChooseUs: React.FC<WhyChooseUsProps> = () => {
  const navigate = useNavigate()

  return (
    <section className="py-24 bg-[#F8FAFC] overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-20"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight leading-tight">
            Built for the future of finance
          </h2>
          <p className="text-slate-500 text-lg leading-relaxed">
            Secure, compliant, and powered by next-generation decentralized infrastructure.
          </p>
        </motion.div>

        {/* Feature Rows */}
        <div className="space-y-10">
          {[
            {
              title: 'Asset Tokenization',
              description:
                'Fractional ownership of real-world and digital assets. Experience instant settlement and programmable compliance.',
              largeImage: '/assets/CCgkE7Xf0HOpERS4aKP5zql4quo.png',
              smallImage: '/assets/B0uUXSq0m868oLBfPN2rG3lJCho.png',
            },
            {
              title: 'Cross-Chain Interoperability',
              description:
                'Move assets freely across blockchains without centralized bridges. Unified APIs for seamless multi-network integration.',
              largeImage: '/assets/9zOBS2bKsK4Rsvg84oCzW9DgXdU.png',
              smallImage: '/assets/kK10BYW7A0IyokkZjS6BKJ8VE.png',
            },
            {
              title: 'Verifiable Identity',
              description:
                'Privacy-preserving identity solutions with reusable KYC. Onboard once and access a global ecosystem of services.',
              largeImage: '/assets/T4z023CxwaxiRYqtgj9bxL1w8.png',
              smallImage: '/assets/z95dq6ks9unrjAjIFNFdd0B3BOE.png',
            },
          ].map((item, i) => (
            <FeatureRow
              key={i}
              {...item}
              index={i}
              onNavigate={() => navigate('/coming-soon')}
            />
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-24 text-center"
        >
          <button
            onClick={() => navigate('/coming-soon')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-semibold transition shadow-lg shadow-blue-600/30 hover:scale-105"
          >
            Learn more
          </button>
        </motion.div>

      </div>
    </section>
  )
}

export default WhyChooseUs

/* ------------------------------------------------------------------ */

interface FeatureRowProps {
  title: string
  description: string
  largeImage: string
  smallImage: string
  index: number
  onNavigate?: () => void
}

const FeatureRow: React.FC<FeatureRowProps> = ({
  title,
  description,
  largeImage,
  smallImage,
  index,
  onNavigate,
}) => {
  const isEven = index % 2 === 1
  const ArrowIcon = isEven ? ArrowUpLeft : ArrowUpRight
  const ref = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  /* -------- TRUE 3D SCROLL TRANSFORMS -------- */

  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [14, 0, -14])
  const rotateY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    isEven ? [-12, 0, 12] : [12, 0, -12]
  )

  const cardZ = useTransform(scrollYProgress, [0, 1], [0, 90])
  const imageZ = useTransform(scrollYProgress, [0, 1], [0, 160])
  const opacity = useTransform(scrollYProgress, [0, 0.15, 1], [0.7, 1, 1])

  return (
    <motion.div
      ref={ref}
      style={{
        rotateX,
        rotateY,
        z: cardZ,
        opacity,
        perspective: 1200,
        transformStyle: 'preserve-3d',
      }}
      className="bg-white rounded-xl p-6 md:p-10 shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 md:gap-16 items-stretch"
    >
      {/* TEXT SIDE */}
      <div
        className={`flex-1 flex flex-col justify-between py-4 ${
          isEven ? 'md:order-2' : 'md:order-1'
        }`}
        style={{ transform: 'translateZ(50px)' }}
      >
        <div>
          <h3 className="text-3xl font-bold text-blue-700 mb-4 tracking-tight">
            {title}
          </h3>
          <p className="text-slate-500 text-lg leading-relaxed max-w-sm">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-between mt-10">
          <div className="w-40 h-40">
            <img
              src={smallImage}
              alt=""
              className="w-full h-full object-contain"
            />
          </div>

          <button
            onClick={onNavigate}
            className="w-14 h-14 rounded-2xl flex items-center justify-center
              border border-indigo-100 bg-indigo-50 text-indigo-600
              transition-all duration-300 hover:bg-blue-600 hover:text-white hover:scale-110"
          >
            <ArrowIcon size={24} />
          </button>
        </div>
      </div>

      {/* VISUAL SIDE */}
      <motion.div
        style={{
          translateZ: imageZ,
          transformStyle: 'preserve-3d',
        }}
        className={`flex-1 bg-slate-50/50 rounded-[2rem] p-8 flex items-center justify-center border border-slate-50 ${
          isEven ? 'md:order-1' : 'md:order-2'
        }`}
      >
        <img
          src={largeImage}
          alt={title}
          className="w-full h-auto max-h-[350px] object-contain drop-shadow-2xl"
        />
      </motion.div>
    </motion.div>
  )
}
