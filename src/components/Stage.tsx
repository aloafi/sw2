import type { ReactNode } from 'react'
import DbIcon, { type DbStatus } from './DbIcon'

export type NodeId = 'leader' | 'f1' | 'f2'
/** Positions in % of the stage. RTL page: Follower 1 sits on the right (read first), Follower 2 on the left.
 *  Data always flows top → down from the Leader, so mirroring the followers keeps the logic intact. */
export const POS: Record<NodeId, { x: number; y: number }> = {
  leader: { x: 50, y: 24 },
  f1: { x: 80, y: 74 },
  f2: { x: 20, y: 74 },
}
export const LABEL: Record<NodeId, string> = { leader: 'الرئيسية', f1: 'التابعة 1', f2: 'التابعة 2' }
export const LABEL_EN: Record<NodeId, string> = { leader: 'Leader', f1: 'Follower 1', f2: 'Follower 2' }

export type LinkState = 'ok' | 'slow' | 'cut' | 'off'

interface StageNode {
  status?: DbStatus
  onClick?: () => void
  active?: boolean
  badge?: ReactNode
}

interface Props {
  nodes?: Partial<Record<NodeId, StageNode>>
  links?: Partial<Record<'f1' | 'f2', LinkState>>
  children?: ReactNode
  className?: string
  size?: 'sm' | 'md'
}

/** Leader on top, two followers below, with animated replication arrows. Positions are % so it scales on any screen. */
export default function Stage({ nodes = {}, links = {}, children, className = '', size = 'md' }: Props) {
  const iconSize = size === 'sm' ? 64 : 84
  const linkColor = (s: LinkState) => (s === 'cut' ? '#FF7A6B' : s === 'off' ? '#B8B4C8' : s === 'slow' ? '#FFC845' : '#1F1A3D')
  return (
    <div className={`relative w-full ${className}`}>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {(['f1', 'f2'] as const).map(f => {
          const s = links[f] ?? 'ok'
          const a = POS.leader, b = POS[f]
          return (
            <line
              key={f}
              x1={a.x} y1={a.y + 6} x2={b.x} y2={b.y - 8}
              stroke={linkColor(s)}
              strokeWidth={s === 'off' ? 2 : 3.5}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              className={s === 'ok' ? 'flow-line' : s === 'slow' ? 'flow-line slow' : ''}
              strokeDasharray={s === 'cut' ? '4 10' : s === 'off' ? '3 6' : undefined}
            />
          )
        })}
      </svg>
      {(['f1', 'f2'] as const).map(f =>
        links[f] === 'cut' ? (
          <div key={f} className="absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-coral px-2 py-0.5 text-xs font-extrabold text-white"
            style={{ left: `${(POS.leader.x + POS[f].x) / 2}%`, top: `${(POS.leader.y + POS[f].y) / 2}%` }}>
            ✂ مقطوع
          </div>
        ) : null,
      )}
      {(Object.keys(POS) as NodeId[]).map(id => {
        const n = nodes[id] ?? {}
        const Tag = n.onClick ? 'button' : 'div'
        return (
          <Tag
            key={id}
            onClick={n.onClick}
            className={`absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center ${n.onClick ? 'cursor-pointer' : ''}`}
            style={{ left: `${POS[id].x}%`, top: `${POS[id].y}%` }}
            aria-label={n.onClick ? `اعرض تفاصيل ${LABEL[id]}` : undefined}
          >
            <div className={`rounded-3xl p-1 transition ${n.active ? 'bg-sun/60 ring-[3px] ring-ink' : n.onClick ? 'hover:bg-white/70' : ''}`}>
              <DbIcon role={id === 'leader' ? 'leader' : 'follower'} tone={id} status={n.status} size={iconSize} />
            </div>
            <span className={`mt-1 flex items-baseline gap-1 whitespace-nowrap rounded-full border-2 border-ink px-2.5 py-0.5 font-display text-xs font-semibold sm:text-sm ${
              id === 'leader' ? 'bg-violet text-white' : id === 'f1' ? 'bg-mint' : 'bg-sky'}`}>
              {LABEL[id]}<span className="hidden text-[10px] font-medium opacity-75 sm:inline" dir="ltr">{LABEL_EN[id]}</span>
            </span>
            {n.badge}
          </Tag>
        )
      })}
      {children}
    </div>
  )
}
