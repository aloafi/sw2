import { motion } from 'framer-motion'
import { ArrowRight, Camera, CheckCircle2, Circle, ListChecks, MapPin, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckItem, PageHeader, ProgressBar, Section } from '../components/ui'
import { STEPS, TASKS } from '../data/project'
import { useProgress } from '../store/progress'

export default function ProgressPage() {
  const p = useProgress()
  const [confirm, setConfirm] = useState(false)
  const evidence = TASKS.filter(t => t.evidence)
  const R = 52, C = 2 * Math.PI * R

  return (
    <div>
      <PageHeader icon={ListChecks} color="bg-mint" kicker="Your dashboard" title="Project Progress" sub="Tick tasks as you finish. Saved in this browser automatically." />

      <div className="mb-10 grid gap-4 md:grid-cols-[auto_1fr_1fr]">
        <div className="card flex items-center gap-5 p-5">
          <div className="relative h-32 w-32">
            <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
              <circle cx="60" cy="60" r={R} fill="none" stroke="#1F1A3D14" strokeWidth="14" />
              <motion.circle cx="60" cy="60" r={R} fill="none" stroke="#3CCFB4" strokeWidth="14" strokeLinecap="round" strokeDasharray={C}
                initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C - (C * p.percent) / 100 }} transition={{ type: 'spring', damping: 20 }} />
            </svg>
            <div className="absolute inset-0 grid place-items-center"><span className="font-display text-3xl font-bold">{p.percent}%</span></div>
          </div>
          <div>
            <div className="font-display text-lg font-bold">Overall</div>
            <div className="text-sm font-bold text-ink/60">{p.doneCount} done · {p.total - p.doneCount} left</div>
          </div>
        </div>

        <div className="card flex flex-col justify-between gap-3 bg-sun-soft p-5">
          <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-ink/60"><MapPin className="h-4 w-4" /> Current step</div>
          {p.currentStep ? (
            <>
              <div className="flex items-center gap-3">
                <div className={`grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-ink ${p.currentStep.color}`}><p.currentStep.icon className="h-6 w-6" strokeWidth={2.5} /></div>
                <div><div className="text-xs font-extrabold text-ink/55">Step {p.currentStep.num}</div><div className="font-display text-2xl font-bold">{p.currentStep.title}</div></div>
              </div>
              <Link to={`/journey/${p.currentStep.id}`} className="btn self-start bg-sun">Go there <ArrowRight className="h-4 w-4" /></Link>
            </>
          ) : <div className="font-display text-2xl font-bold">🎉 All steps complete!</div>}
        </div>

        <div className="card bg-sky-soft p-5">
          <div className="mb-2 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-ink/60"><Camera className="h-4 w-4" /> Evidence documented</div>
          <div className="flex flex-col gap-1.5">
            {evidence.map(e => (
              <div key={e.id} className="flex items-center gap-2 font-bold">
                {p.done[e.id] ? <CheckCircle2 className="h-5 w-5 text-ink" /> : <Circle className="h-5 w-5 text-ink/30" />}
                <span className={p.done[e.id] ? '' : 'text-ink/55'}>{e.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 text-sm font-extrabold">{evidence.filter(e => p.done[e.id]).length}/{evidence.length} collected</div>
        </div>
      </div>

      <Section title="All tasks" icon={ListChecks}>
        <div className="grid gap-4 lg:grid-cols-2">
          {STEPS.map(s => {
            const sp = p.stepProgress(s.id)
            return (
              <div key={s.id} className="card p-4">
                <div className="mb-3 flex items-center gap-3">
                  <div className={`grid h-10 w-10 place-items-center rounded-xl border-2 border-ink ${s.color}`}><s.icon className="h-5 w-5" strokeWidth={2.5} /></div>
                  <Link to={`/journey/${s.id}`} className="flex-1 font-display text-lg font-bold hover:underline">Step {s.num} · {s.title}</Link>
                  <span className="text-sm font-extrabold">{sp.done}/{sp.total}</span>
                </div>
                <ProgressBar value={(sp.done / sp.total) * 100} className="mb-3 h-3" />
                <div className="flex flex-col gap-2">
                  {TASKS.filter(t => t.step === s.id).map(t => {
                    const m = p.member(p.taskAssign[t.id])
                    return <CheckItem key={t.id} checked={!!p.done[t.id]} onToggle={() => p.toggle(t.id)} label={t.label}
                      meta={m && <span className="chip py-0.5" style={{ background: m.color }}>{m.name}</span>} />
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </Section>

      <div className="flex justify-end">
        {confirm ? (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink bg-coral-soft p-2">
            <span className="px-2 text-sm font-bold">Erase all progress, team and report?</span>
            <button className="btn bg-coral py-1.5 text-white" onClick={() => { p.reset(); setConfirm(false) }}>Yes, reset</button>
            <button className="btn bg-white py-1.5" onClick={() => setConfirm(false)}>Cancel</button>
          </div>
        ) : (
          <button className="btn bg-white" onClick={() => setConfirm(true)}><RotateCcw className="h-4 w-4" /> Reset everything</button>
        )}
      </div>
    </div>
  )
}
