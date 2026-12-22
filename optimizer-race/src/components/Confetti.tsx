import { motion } from 'framer-motion'
import { useMemo } from 'react'

const COLORS = ['#FF8A3D', '#FFD76A', '#4CAF73', '#E4572E', '#8A6A4F', '#FFFDF8']

/** Falling confetti burst. Rendered only when the race ends. */
export default function Confetti({ count = 70 }: { count?: number }) {
  const pieces = useMemo(() => Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    drift: (Math.random() - 0.5) * 30,
    rot: Math.random() * 720 - 360,
    delay: Math.random() * 0.4,
    dur: 1.8 + Math.random() * 1.6,
    color: COLORS[i % COLORS.length],
    w: 6 + Math.random() * 6,
    round: Math.random() > 0.5,
  })), [count])

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {pieces.map(p => (
        <motion.span key={p.id} className="absolute top-0 block"
          style={{ left: `${p.x}%`, width: p.w, height: p.w * 1.6, background: p.color, borderRadius: p.round ? '999px' : '3px', border: '2px solid #6B4423' }}
          initial={{ y: -40, opacity: 1, rotate: 0 }}
          animate={{ y: '110vh', x: `${p.drift}vw`, rotate: p.rot, opacity: [1, 1, 0] }}
          transition={{ duration: p.dur, delay: p.delay, ease: 'easeIn' }} />
      ))}
    </div>
  )
}
