import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Map } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader, ProgressBar } from '../components/ui'
import { STEPS } from '../data/project'
import { useProgress } from '../store/progress'

export default function JourneyPage() {
  const p = useProgress()
  return (
    <div>
      <PageHeader icon={Map} color="bg-sun" kicker="Project roadmap" title="The 6-step journey" sub="Do them in order. Each step unlocks the next." />
      <div className="relative">
        <div className="absolute bottom-6 left-[27px] top-6 w-1 rounded bg-ink/15 sm:left-[31px]" aria-hidden />
        <div className="space-y-4">
          {STEPS.map((s, i) => {
            const sp = p.stepProgress(s.id)
            const done = sp.done === sp.total
            const isCurrent = p.currentStep?.id === s.id
            return (
              <motion.div key={s.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                <Link to={`/journey/${s.id}`} className={`group relative flex items-center gap-4 ${isCurrent ? '' : ''}`}>
                  <div className={`relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-[3px] border-ink sm:h-16 sm:w-16 ${done ? 'bg-mint' : s.color} shadow-[3px_3px_0_0_var(--color-ink)]`}>
                    {done ? <CheckCircle2 className="h-7 w-7" strokeWidth={2.5} /> : <s.icon className="h-7 w-7" strokeWidth={2.5} />}
                  </div>
                  <div className={`card flex flex-1 flex-col gap-2 p-4 transition group-hover:-translate-y-0.5 sm:flex-row sm:items-center sm:gap-5 ${isCurrent ? 'ring-4 ring-sun' : ''}`}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-widest text-ink/50">Step {s.num}</span>
                        {isCurrent && <span className="chip bg-sun py-0">You are here</span>}
                      </div>
                      <div className="font-display text-xl font-bold">{s.title}</div>
                      <div className="text-sm font-bold text-ink/65">{s.tagline}</div>
                    </div>
                    <div className="flex items-center gap-3 sm:w-56">
                      <ProgressBar value={(sp.done / sp.total) * 100} className="flex-1" />
                      <span className="w-10 text-sm font-extrabold">{sp.done}/{sp.total}</span>
                      <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
