import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, ArrowRight, Bomb, Camera, CheckCircle2, Circle, FlaskConical, ListChecks, ListTodo, MapPin, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckItem, MemberChips, PageHeader, ProgressBar, Section } from '../components/ui'
import { LAB_MISSIONS, STEPS, TASKS } from '../data/project'
import { scenario } from '../data/failures'
import { useProgress } from '../store/progress'

export default function ProgressPage() {
  const p = useProgress()
  const [confirm, setConfirm] = useState(false)
  const evidence = TASKS.filter(t => t.evidence)
  const R = 52, C = 2 * Math.PI * R
  const remaining = TASKS.filter(t => !p.done[t.id])
  const failure = scenario(p.failure)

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
          ) : <div className="font-display text-2xl font-bold">🎉 Project Completed!</div>}
        </div>

        <div className="card bg-sky-soft p-5">
          <div className="mb-2 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-ink/60"><Camera className="h-4 w-4" /> Evidence documented</div>
          <div className="flex flex-col gap-1.5">
            {evidence.map(e => (
              <Link to="/journey/evidence" key={e.id} className="flex items-center gap-2 font-bold hover:underline">
                {p.done[e.id] ? <CheckCircle2 className="h-5 w-5 text-ink" /> : <Circle className="h-5 w-5 text-ink/30" />}
                <span className={p.done[e.id] ? '' : 'text-ink/55'}>{e.label}</span>
              </Link>
            ))}
          </div>
          <div className="mt-3 text-sm font-extrabold">{evidence.filter(e => p.done[e.id]).length}/{evidence.length} collected</div>
        </div>
      </div>

      <div className="mb-10 grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <div className="mb-2 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-ink/60"><ListTodo className="h-4 w-4" /> Completed tasks</div>
          <div className="font-display text-4xl font-bold">{p.doneCount}<span className="text-xl text-ink/50"> / {p.total}</span></div>
          <div className="mt-3 text-sm font-extrabold uppercase tracking-wider text-ink/60">Next up</div>
          {remaining.length ? (
            <ul className="mt-1 flex flex-col gap-1">
              {remaining.slice(0, 3).map(t => <li key={t.id}><Link to={`/journey/${t.step}`} className="text-sm font-bold hover:underline">• {t.label}</Link></li>)}
              {remaining.length > 3 && <li className="text-xs font-bold text-ink/50">+ {remaining.length - 3} more below</li>}
            </ul>
          ) : <p className="text-sm font-bold">Nothing left. 🎉</p>}
        </div>
        <div className={`card p-5 ${failure ? failure.soft : ''}`}>
          <div className="mb-2 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-ink/60"><Bomb className="h-4 w-4" /> Failure tested</div>
          {failure ? (
            <>
              <div className="flex items-center gap-2 font-display text-2xl font-bold"><failure.icon className="h-6 w-6" /> {failure.name}</div>
              <p className="mt-1 text-sm font-bold text-ink/70">{failure.flow}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to="/journey/break" className="chip bg-white">Step 3 →</Link>
                <Link to="/journey/evidence" className="chip bg-white">Its evidence →</Link>
                {failure.inLab && <Link to="/lab" className="chip bg-sun">Try in Lab →</Link>}
              </div>
            </>
          ) : (
            <>
              <p className="font-bold text-ink/60">Not chosen yet.</p>
              <Link to="/journey/break" className="btn mt-3 bg-coral text-white">Pick a failure <ArrowRight className="h-4 w-4" /></Link>
            </>
          )}
        </div>
        <div className="card p-5">
          <div className="mb-2 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-ink/60"><FlaskConical className="h-4 w-4" /> Lab missions</div>
          <div className="font-display text-4xl font-bold">{p.missionsDone}<span className="text-xl text-ink/50"> / {LAB_MISSIONS.length}</span></div>
          <ProgressBar value={(p.missionsDone / LAB_MISSIONS.length) * 100} color="bg-sun" className="mt-2 h-3" />
          <Link to="/lab" className="mt-3 inline-block text-sm font-bold underline decoration-2 underline-offset-4">{p.missionsDone === LAB_MISSIONS.length ? 'Lab complete ✓' : 'Continue in the Lab →'}</Link>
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
                    return <CheckItem key={t.id} checked={!!p.done[t.id]} onToggle={() => p.toggle(t.id)} label={t.label}
                      meta={<MemberChips members={p.taskMembers(t.id)} />} />
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </Section>

      <div className="flex justify-end">
        <button className="btn bg-white" onClick={() => setConfirm(true)}><RotateCcw className="h-4 w-4" /> Reset Everything</button>
      </div>

      <AnimatePresence>
        {confirm && (
          <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-ink/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirm(false)}>
            <motion.div role="alertdialog" aria-modal="true" aria-labelledby="reset-title" className="card w-full max-w-md bg-white p-6" initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={e => e.stopPropagation()}>
              <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-ink bg-coral"><AlertTriangle className="h-6 w-6 text-white" /></div>
              <h2 id="reset-title" className="text-2xl font-bold">Erase everything?</h2>
              <p className="mt-2 font-bold text-ink/70">This deletes all ticked tasks, team members, roles, task owners, your report, evidence table, speakers and lab missions from this browser. It cannot be undone.</p>
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <button className="btn bg-white" onClick={() => setConfirm(false)} autoFocus>Cancel</button>
                <button className="btn bg-coral text-white" onClick={() => { p.reset(); setConfirm(false) }}>Yes, erase everything</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
