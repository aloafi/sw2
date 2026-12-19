import { AnimatePresence, motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { Check, HelpCircle } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export function PageHeader({ icon: Icon, color, kicker, title, sub }: { icon: LucideIcon; color: string; kicker?: string; title: string; sub?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="mb-10 flex items-center gap-4">
      <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink ${color} shadow-[0_3px_0_0_var(--color-ink)]`}>
        <Icon className="h-7 w-7" strokeWidth={2.5} />
      </div>
      <div>
        {kicker && <div className="text-sm font-medium text-ink/50">{kicker}</div>}
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-lg font-medium text-ink/65">{sub}</p>}
      </div>
    </motion.div>
  )
}

export function Section({ title, icon: Icon, children, className = '' }: { title: string; icon?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <motion.section initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className={`mb-12 ${className}`}>
      <h2 className="mb-5 flex items-center gap-2.5 text-2xl font-bold">
        {Icon && <Icon className="h-6 w-6 text-ink/70" strokeWidth={2.2} />} {title}
      </h2>
      {children}
    </motion.section>
  )
}

export function CheckItem({ checked, onToggle, label, meta }: { checked: boolean; onToggle: () => void; label: string; meta?: ReactNode }) {
  return (
    <button
      onClick={onToggle}
      className={`flex w-full items-center gap-3 rounded-2xl border-2 border-ink px-3 py-2.5 text-start transition ${checked ? 'bg-mint-soft' : 'bg-white hover:bg-cream'}`}
      aria-pressed={checked}
    >
      <motion.span
        animate={checked ? { scale: [1, 1.25, 1] } : {}}
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-ink ${checked ? 'bg-mint' : 'bg-white'}`}
      >
        {checked && <Check className="h-5 w-5" strokeWidth={3.5} />}
      </motion.span>
      <span className={`flex-1 font-bold ${checked ? 'text-ink/60 line-through decoration-2' : ''}`}>{label}</span>
      {meta}
    </button>
  )
}

export function ProgressBar({ value, color = 'bg-mint', className = '' }: { value: number; color?: string; className?: string }) {
  return (
    <div className={`h-5 overflow-hidden rounded-full border-2 border-ink bg-white ${className}`}>
      <motion.div className={`h-full ${color} border-e-2 border-ink`} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} style={{ borderInlineEndWidth: value === 0 || value === 100 ? 0 : 2 }} />
    </div>
  )
}

export function MemberChips({ members }: { members: { id: string; name: string; color: string }[] }) {
  if (!members.length) return null
  return (
    <span className="flex flex-wrap gap-1">
      {members.map(m => <span key={m.id} className="chip py-0.5" style={{ background: m.color }}>{m.name}</span>)}
    </span>
  )
}

/** Small "Why am I doing this?" toggle that explains how a step serves the project goal. */
export function WhyButton({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mb-6">
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="chip bg-white py-1.5 text-sm hover:bg-sun-soft">
        <HelpCircle className="h-4 w-4" /> وش فايدة هالخطوة؟
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="mt-2 max-w-2xl overflow-hidden rounded-2xl border-2 border-ink bg-sun-soft px-4 py-3 font-bold">
            {text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-3xl border-[3px] border-dashed border-ink/40 bg-white/60 p-6 text-center">
      <Icon className="h-9 w-9" strokeWidth={2.2} />
      <div className="font-display text-xl font-bold">{title}</div>
      <p className="max-w-sm text-sm font-bold text-ink/60">{text}</p>
      {action}
    </div>
  )
}

/** Renders Arabic text that contains English terms: every Latin run is isolated as one LTR block,
 *  so a term like "Stale Read" never gets split or reordered at a line break. */
export function Bidi({ children }: { children: string }) {
  const parts = children.split(/([A-Za-z][A-Za-z0-9\-'._/]*(?:[ \-][A-Za-z0-9][A-Za-z0-9\-'._/]*)*(?:\(\))?)/g)
  return <>{parts.map((p, i) => (i % 2 ? <bdi key={i} dir="ltr" className="inline-block">{p}</bdi> : p))}</>
}
