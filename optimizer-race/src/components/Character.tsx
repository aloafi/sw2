import { motion } from 'framer-motion'

export type Mood = 'idle' | 'run' | 'happy' | 'sad'
export type Kind = 'sgd' | 'momentum' | 'adam'

const STYLE: Record<Kind, { body: string; belly: string; accent: string }> = {
  sgd: { body: '#B38B6D', belly: '#E9D5BF', accent: '#8A6A4F' },
  momentum: { body: '#FF8A3D', belly: '#FFD2A8', accent: '#E4572E' },
  adam: { body: '#4CAF73', belly: '#CDEFD8', accent: '#2F8A55' },
}

interface Props { kind: Kind; mood?: Mood; size?: number; className?: string }

/** Friendly cartoon runner. Each kind has its own accessory and personality. */
export default function Character({ kind, mood = 'idle', size = 96, className = '' }: Props) {
  const s = STYLE[kind]
  const bob = mood === 'run' ? { y: [0, -7, 0] } : mood === 'happy' ? { y: [0, -14, 0], rotate: [0, -4, 4, 0] } : { y: [0, -3, 0] }
  const dur = mood === 'run' ? 0.45 : mood === 'happy' ? 0.7 : 2.6
  const legSwing = mood === 'run' ? [-14, 14, -14] : [-4, 4, -4]

  return (
    <motion.svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden
      animate={bob} transition={{ repeat: Infinity, duration: dur, ease: 'easeInOut' }}>
      {/* speed lines for Momentum */}
      {kind === 'momentum' && (
        <g stroke={s.accent} strokeWidth="5" strokeLinecap="round" opacity={mood === 'run' || mood === 'happy' ? 0.9 : 0.35}>
          <line x1="6" y1="50" x2="22" y2="50" /><line x1="2" y1="64" x2="20" y2="64" /><line x1="10" y1="78" x2="24" y2="78" />
        </g>
      )}
      {/* legs */}
      <motion.g style={{ originX: '60px', originY: '86px' }} animate={{ rotate: legSwing }} transition={{ repeat: Infinity, duration: dur, ease: 'easeInOut' }}>
        <rect x="48" y="84" width="10" height="26" rx="5" fill={s.accent} stroke="#6B4423" strokeWidth="3" />
      </motion.g>
      <motion.g style={{ originX: '70px', originY: '86px' }} animate={{ rotate: legSwing.map(v => -v) }} transition={{ repeat: Infinity, duration: dur, ease: 'easeInOut' }}>
        <rect x="62" y="84" width="10" height="26" rx="5" fill={s.accent} stroke="#6B4423" strokeWidth="3" />
      </motion.g>
      {/* body */}
      <ellipse cx="60" cy="62" rx="32" ry="30" fill={s.body} stroke="#6B4423" strokeWidth="4" />
      <ellipse cx="60" cy="72" rx="20" ry="14" fill={s.belly} />
      {/* Adam's brain bumps / sparkle */}
      {kind === 'adam' && <path d="M88 24l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFD76A" stroke="#6B4423" strokeWidth="2.5" />}
      {/* SGD: a tiny backpack */}
      {kind === 'sgd' && <rect x="26" y="50" width="12" height="18" rx="4" fill="#6B4423" />}
      {/* face */}
      {mood === 'sad' ? (
        <g stroke="#6B4423" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M46 56q4 -4 8 0" /><path d="M66 56q4 -4 8 0" /><path d="M52 75q8 -6 16 0" />
        </g>
      ) : (
        <g>
          <circle cx="50" cy="56" r="5" fill="#6B4423" /><circle cx="70" cy="56" r="5" fill="#6B4423" />
          <circle cx="51.5" cy="54.5" r="1.7" fill="#fff" /><circle cx="71.5" cy="54.5" r="1.7" fill="#fff" />
          {mood === 'happy'
            ? <path d="M50 70q10 12 20 0z" fill="#6B4423" stroke="#6B4423" strokeWidth="3" strokeLinejoin="round" />
            : <path d="M52 72q8 7 16 0" fill="none" stroke="#6B4423" strokeWidth="3.5" strokeLinecap="round" />}
          <circle cx="42" cy="68" r="4" fill="#FF9EA8" opacity=".8" /><circle cx="78" cy="68" r="4" fill="#FF9EA8" opacity=".8" />
        </g>
      )}
      {/* Adam wears glasses */}
      {kind === 'adam' && (
        <g fill="none" stroke="#6B4423" strokeWidth="2.5">
          <circle cx="50" cy="56" r="9" /><circle cx="70" cy="56" r="9" /><path d="M59 56h2" />
        </g>
      )}
      {/* arms */}
      <path d="M32 66q-10 6 -6 16" fill="none" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
      <path d="M88 66q10 6 6 16" fill="none" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
    </motion.svg>
  )
}
