import { motion } from 'framer-motion'
import { Calculator, Check, PieChart, Trophy, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader, Section } from '../components/ui'
import { RUBRIC, RUBRIC_TOTAL, STEPS } from '../data/project'
import { useProgress } from '../store/progress'

export default function RubricPage() {
  const p = useProgress()
  const self = p.selfScore
  const est = RUBRIC.reduce((s, r) => s + (self[r.id] ?? 0), 0)
  const R = 50, C = 2 * Math.PI * R
  let offset = 0

  return (
    <div>
      <PageHeader icon={Trophy} color="bg-sun" kicker="How you are marked" title="Grading Rubric" sub={`5 criteria · ${RUBRIC_TOTAL} marks total`} />

      <Section title="Where the 20 marks go" icon={PieChart}>
        <div className="card grid items-center gap-6 p-5 md:grid-cols-[220px_1fr]">
          <div className="relative mx-auto h-52 w-52">
            <svg viewBox="0 0 120 120" className="h-52 w-52 -rotate-90">
              {RUBRIC.map((r, i) => {
                const len = (r.marks / RUBRIC_TOTAL) * C
                const el = (
                  <motion.circle key={r.id} cx="60" cy="60" r={R} fill="none" stroke={r.hex} strokeWidth="18"
                    strokeDasharray={`${len - 1.2} ${C - len + 1.2}`} strokeDashoffset={-offset}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.12 }} />
                )
                offset += len
                return el
              })}
              <circle cx="60" cy="60" r="41" fill="none" stroke="#1F1A3D" strokeWidth="2.5" />
              <circle cx="60" cy="60" r="59" fill="none" stroke="#1F1A3D" strokeWidth="2.5" />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div><div className="font-display text-5xl font-bold">{RUBRIC_TOTAL}</div><div className="text-xs font-extrabold uppercase text-ink/55">marks</div></div>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            {RUBRIC.map((r, i) => (
              <div key={r.id}>
                <div className="mb-1 flex items-center justify-between gap-2 font-bold">
                  <span className="flex items-center gap-2"><span className={`h-4 w-4 rounded border-2 border-ink ${r.color}`} />{i + 1}. {r.title}{r.individual && <span className="chip bg-white py-0"><User className="h-3 w-3" /> individual</span>}</span>
                  <span className="font-display text-lg">{r.marks}</span>
                </div>
                <div className="flex h-6 gap-1">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <motion.div key={k} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + i * 0.08 + k * 0.04 }}
                      className={`flex-1 rounded-md border-2 border-ink ${k < r.marks ? r.color : 'bg-white opacity-30'}`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-2xl border-[3px] border-ink bg-coral-soft p-4">
          <User className="mt-0.5 h-6 w-6 shrink-0" />
          <p className="font-bold"><b>Presentation & Teamwork (3 marks)</b> is given to <u>each student individually</u> — the rest is a team mark. Make sure you speak.</p>
        </div>
      </Section>

      <Section title="What earns the marks" icon={Check}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RUBRIC.map(r => (
            <div key={r.id} className="card flex flex-col p-5">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="font-display text-lg font-bold leading-tight">{r.title}</div>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-ink font-display text-xl font-bold ${r.color}`}>{r.marks}</span>
              </div>
              <div className="mb-1 text-xs font-extrabold uppercase tracking-wider text-ink/50">The grader looks for</div>
              <ul className="mb-3 flex flex-1 flex-col gap-1.5">
                {r.looksFor.map(l => <li key={l} className="flex items-start gap-2 text-sm font-bold"><Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={3} />{l}</li>)}
              </ul>
              <div className="flex flex-wrap gap-1.5">
                {r.steps.map(sid => { const s = STEPS.find(x => x.id === sid)!; return <Link key={sid} to={`/journey/${sid}`} className={`chip ${s.soft} hover:bg-sun`}>Step {s.num}: {s.title} →</Link> })}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Self-assessment" icon={Calculator}>
        <p className="-mt-2 mb-3 text-sm font-bold text-ink/60">Slide each criterion to how well you think your team did. Saved in this browser.</p>
        <div className="card p-5">
          <div className="grid gap-4 md:grid-cols-[1fr_180px]">
            <div className="flex flex-col gap-4">
              {RUBRIC.map(r => (
                <label key={r.id} className="block">
                  <div className="mb-1 flex justify-between text-sm font-bold"><span>{r.title}</span><span className="font-display">{self[r.id] ?? 0} / {r.marks}</span></div>
                  <input type="range" min={0} max={r.marks} step={0.5} value={self[r.id] ?? 0} onChange={e => p.setSelfScore(r.id, parseFloat(e.target.value))}
                    className="w-full" style={{ accentColor: r.hex }} aria-label={`${r.title} self estimate`} />
                </label>
              ))}
            </div>
            <div className="grid place-items-center rounded-2xl border-[3px] border-ink bg-sun-soft p-4 text-center">
              <div>
                <div className="text-xs font-extrabold uppercase text-ink/55">Your estimate</div>
                <motion.div key={est} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="font-display text-5xl font-bold">{est}</motion.div>
                <div className="font-bold text-ink/60">out of {RUBRIC_TOTAL}</div>
              </div>
            </div>
          </div>
          <p className="mt-3 rounded-xl border-2 border-ink bg-white p-2.5 text-sm font-bold">⚠ This is a self-assessment only — not your official grade. The instructor decides the real marks, and the 3 presentation marks are given to each student individually.</p>
        </div>
      </Section>
    </div>
  )
}
