import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

const COLORS = ['#8B6CFF', '#3CCFB4', '#5AB0FF', '#FFC845', '#FF7A6B', '#FF9EC7']

/** A short confetti burst. Change `fire` (e.g. a counter) to play it again. Skipped when Reduce Motion is on. */
export default function Celebrate({ fire }: { fire: number }) {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!fire || reduce) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 1600)
    return () => clearTimeout(t)
  }, [fire, reduce])
  return (
    <AnimatePresence>
      {show && (
        <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden>
          {Array.from({ length: 36 }).map((_, i) => {
            const x = (i * 37) % 100
            return (
              <motion.span
                key={`${fire}-${i}`}
                className="absolute top-[-20px] block h-3 w-2 rounded-sm border border-ink"
                style={{ left: `${x}%`, background: COLORS[i % COLORS.length] }}
                initial={{ y: 0, rotate: 0, opacity: 1 }}
                animate={{ y: '105vh', rotate: (i % 2 ? 1 : -1) * 540, opacity: [1, 1, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.3 + (i % 5) * 0.08, ease: 'easeIn', delay: (i % 7) * 0.03 }}
              />
            )
          })}
        </div>
      )}
    </AnimatePresence>
  )
}
