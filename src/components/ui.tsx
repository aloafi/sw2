import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

export function PageHeader({ icon: Icon, color, kicker, title, sub }: { icon: LucideIcon; color: string; kicker?: string; title: string; sub?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-start gap-4">
      <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-[3px] border-ink ${color} shadow-[3px_3px_0_0_var(--color-ink)]`}>
        <Icon className="h-7 w-7" strokeWidth={2.5} />
      </div>
      <div>
        {kicker && <div className="text-xs font-extrabold uppercase tracking-widest text-ink/60">{kicker}</div>}
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1 font-semibold text-ink/70">{sub}</p>}
      </div>
    </motion.div>
  )
}

export function Section({ title, icon: Icon, children, className = '' }: { title: string; icon?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <section className={`mb-10 ${className}`}>
      <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold">
        {Icon && <Icon className="h-6 w-6" strokeWidth={2.5} />} {title}
      </h2>
      {children}
    </section>
  )
}

export function CheckItem({ checked, onToggle, label, meta }: { checked: boolean; onToggle: () => void; label: string; meta?: ReactNode }) {
  return (
    <button
      onClick={onToggle}
      className={`flex w-full items-center gap-3 rounded-2xl border-2 border-ink px-3 py-2.5 text-left transition ${checked ? 'bg-mint-soft' : 'bg-white hover:bg-cream'}`}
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
      <motion.div className={`h-full ${color} border-r-2 border-ink`} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} style={{ borderRightWidth: value === 0 || value === 100 ? 0 : 2 }} />
    </div>
  )
}
