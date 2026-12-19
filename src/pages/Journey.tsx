import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Map } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader, ProgressBar } from '../components/ui'
import { STEPS, TASKS } from '../data/project'
import { useProgress } from '../store/progress'

export default function JourneyPage() {
  const p = useProgress()
  return (
    <div>
      <PageHeader icon={Map} color="bg-sun" kicker="Project roadmap" title="The 6-step journey" sub="Follow the path. The yellow ring shows where you are." />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Link to={p.resumePath} className="btn bg-violet text-white">{p.allDone ? 'See project status' : p.started ? 'Continue where I left off' : 'Start with Step 1'} <ArrowRight className="h-5 w-5" /></Link>
        <span className="text-sm font-bold text-ink/60">{p.doneCount}/{p.total} tasks done · {p.percent}%</span>
      </div>
      <div className="relative">
        <div className="absolute bottom-6 left-[27px] top-6 w-1 rounded bg-ink/15 sm:left-[31px]" aria-hidden />
        <ol className="space-y-4">
          {STEPS.map((s, i) => {
            const sp = p.stepProgress(s.id)
            const done = sp.done === sp.total
            const isCurrent = p.currentStep?.id === s.id
            const tasks = TASKS.filter(t => t.step === s.id)
            return (
              <motion.li key={s.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/journey/${s.id}`} className="group relative flex items-start gap-4" aria-current={isCurrent ? 'step' : undefined}>
                  <div className={`relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-[3px] border-ink sm:h-16 sm:w-16 ${done ? 'bg-mint' : s.color} shadow-[3px_3px_0_0_var(--color-ink)]`}>
                    {done ? <CheckCircle2 className="h-7 w-7" strokeWidth={2.5} /> : <s.icon className="h-7 w-7" strokeWidth={2.5} />}
                  </div>
                  <div className={`card min-w-0 flex-1 p-4 transition group-hover:-translate-y-0.5 ${isCurrent ? 'ring-4 ring-sun' : ''} ${done ? 'bg-mint-soft' : ''}`}>
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-extrabold uppercase tracking-widest text-ink/50">Step {s.num}</span>
                          {isCurrent && <span className="chip bg-sun py-0">You are here</span>}
                          {done && <span className="chip bg-mint py-0">✓ Completed</span>}
                        </div>
                        <div className="font-display text-xl font-bold">{s.title}</div>
                        <div className="text-sm font-bold text-ink/70">{s.goal}</div>
                        <div className="mt-1 text-xs font-bold text-ink/55">Need: {s.need}</div>
                      </div>
                      <div className="flex items-center gap-3 md:w-60">
                        <ProgressBar value={(sp.done / sp.total) * 100} className="flex-1" />
                        <span className="w-10 text-sm font-extrabold">{sp.done}/{sp.total}</span>
                        <span className="btn bg-white px-2.5 py-1.5" aria-hidden><ArrowRight className="h-4 w-4" /></span>
                      </div>
                    </div>
                    {isCurrent && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {tasks.map(t => <li key={t.id} className={`chip ${p.done[t.id] ? 'bg-mint line-through' : 'bg-white'}`}>{t.label}</li>)}
                      </ul>
                    )}
                  </div>
                </Link>
              </motion.li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
