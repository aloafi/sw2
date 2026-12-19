import { motion } from 'framer-motion'

export type DbStatus = 'up' | 'down' | 'lag' | 'cut' | 'bad'
export type DbRole = 'leader' | 'follower'

const PALETTE = {
  leader: { body: '#8B6CFF', top: '#B9A6FF' },
  f1: { body: '#3CCFB4', top: '#93E9D9' },
  f2: { body: '#5AB0FF', top: '#A8D4FF' },
  gray: { body: '#B8B4C8', top: '#DAD7E4' },
}

interface Props {
  role: DbRole
  tone?: keyof typeof PALETTE
  status?: DbStatus
  size?: number
  className?: string
  bounce?: boolean
}

/** Cartoon database with a face. Leader wears a crown. */
export default function DbIcon({ role, tone = role === 'leader' ? 'leader' : 'f1', status = 'up', size = 96, className = '', bounce = true }: Props) {
  const c = status === 'down' ? PALETTE.gray : PALETTE[tone]
  const ink = '#1F1A3D'
  return (
    <motion.svg
      viewBox="0 0 100 120"
      width={size}
      height={size * 1.2}
      className={className}
      animate={
        status === 'down' ? { rotate: [0, -4, 4, 0], y: 4 }
          : status === 'bad' ? { x: [0, -2, 2, -2, 0] }
            : bounce ? { y: [0, -4, 0] } : {}
      }
      transition={status === 'down' ? { duration: 0.5 } : status === 'bad' ? { repeat: Infinity, duration: 0.6 } : { repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
      aria-hidden
    >
      {role === 'leader' && (
        <path d="M30 18 L34 2 L43 12 L50 0 L57 12 L66 2 L70 18 Z" fill="#FFC845" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      )}
      <ellipse cx="50" cy="112" rx="34" ry="5" fill="#1F1A3D22" />
      <path d="M10 30 v62 a40 13 0 0 0 80 0 v-62" fill={c.body} stroke={ink} strokeWidth="3.5" />
      <path d="M10 52 a40 13 0 0 0 80 0" fill="none" stroke={ink} strokeWidth="2.5" opacity=".35" />
      <ellipse cx="50" cy="30" rx="40" ry="13" fill={c.top} stroke={ink} strokeWidth="3.5" />
      <ellipse cx="36" cy="27" rx="10" ry="3" fill="#fff" opacity=".6" />
      {/* face */}
      {status === 'down' ? (
        <g stroke={ink} strokeWidth="3.5" strokeLinecap="round">
          <path d="M32 62 l10 10 M42 62 l-10 10" />
          <path d="M58 62 l10 10 M68 62 l-10 10" />
          <path d="M42 86 q8 -6 16 0" fill="none" />
        </g>
      ) : (
        <g>
          <circle cx="38" cy="68" r={status === 'lag' ? 2.5 : 4.5} fill={ink} />
          <circle cx="62" cy="68" r={status === 'lag' ? 2.5 : 4.5} fill={ink} />
          {status !== 'lag' && <><circle cx="39.5" cy="66.5" r="1.4" fill="#fff" /><circle cx="63.5" cy="66.5" r="1.4" fill="#fff" /></>}
          <circle cx="29" cy="78" r="4" fill="#FF9EC7" opacity=".7" />
          <circle cx="71" cy="78" r="4" fill="#FF9EC7" opacity=".7" />
          {status === 'lag' || status === 'cut' ? (
            <path d="M42 82 h16" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          ) : status === 'bad' ? (
            <path d="M40 84 q5 -5 10 0 q5 5 10 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          ) : (
            <path d="M40 79 q10 10 20 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          )}
        </g>
      )}
      {status === 'lag' && (
        <g>
          <path d="M84 40 q5 8 0 11 q-5 -3 0 -11z" fill="#5AB0FF" stroke={ink} strokeWidth="2" />
          <text x="78" y="22" fontSize="14" fontWeight="700" fill={ink} fontFamily="Fredoka">z</text>
          <text x="88" y="12" fontSize="10" fontWeight="700" fill={ink} fontFamily="Fredoka">z</text>
        </g>
      )}
      {status === 'down' && <rect x="56" y="38" width="26" height="8" rx="3" fill="#fff" stroke={ink} strokeWidth="2" transform="rotate(-20 69 42)" />}
    </motion.svg>
  )
}
