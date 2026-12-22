import { motion } from 'framer-motion'
import { memo, useEffect, useRef, useState } from 'react'
import Character from './Character'
import { KIND } from '../shared'
import type { OptName } from '../engine/optimizers'

const walkers: { o: OptName; dur: number; delay: number }[] = [
  { o: 'SGD', dur: 9, delay: 0 },
  { o: 'Momentum', dur: 6.5, delay: 0.5 },
  { o: 'Adam', dur: 7.5, delay: 1 },
]

/** Animated mountain. Runners only animate while the mountain is on screen, to save battery. */
function Mountain() {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className="relative mx-auto aspect-[16/9] w-full max-w-3xl">
      <svg viewBox="0 0 800 450" className="absolute inset-0 h-full w-full" aria-hidden>
        <path d="M0 450 L260 110 Q300 60 340 110 L430 210 Q470 240 500 180 L800 450 Z" fill="#FFD9A8" stroke="#6B4423" strokeWidth="6" strokeLinejoin="round" />
        <path d="M260 110 Q300 150 330 128 Q360 110 400 150" fill="none" stroke="#FFFDF8" strokeWidth="8" strokeLinecap="round" />
        <path d="M0 450 L120 330 Q150 300 200 330 L320 450 Z" fill="#B9E4C9" stroke="#6B4423" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="700" cy="110" r="46" fill="#FFD76A" stroke="#6B4423" strokeWidth="6" />
        <text x="640" y="430" textAnchor="middle" fontSize="28" fontWeight="800" fill="#6B4423">🏁 bottom</text>
      </svg>
      {inView && walkers.map(w => (
        <motion.div key={w.o} className="absolute"
          style={{ left: '6%', top: '22%' }}
          animate={{ left: ['6%', '70%'], top: ['22%', '82%'] }}
          transition={{ duration: w.dur, delay: w.delay, repeat: Infinity, ease: 'easeInOut' }}>
          <Character kind={KIND[w.o]} size={64} mood="run" />
        </motion.div>
      ))}
    </div>
  )
}

export default memo(Mountain)
