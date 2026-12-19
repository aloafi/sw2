import { motion } from 'framer-motion'
import { AlertTriangle, MessagesSquare, Pause, Play, RotateCcw, Timer, UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Section } from '../../components/ui'
import { useProgress } from '../../store/progress'

const SEGMENTS = [
  { title: 'Problem & goal', secs: 40, color: 'bg-violet' },
  { title: 'System design', secs: 60, color: 'bg-mint' },
  { title: 'Live demo', secs: 80, color: 'bg-sky' },
  { title: 'Failure & evidence', secs: 70, color: 'bg-coral' },
  { title: 'Fix & concepts', secs: 50, color: 'bg-sun' },
]
const TOTAL = SEGMENTS.reduce((s, x) => s + x.secs, 0) // 300

const QA = [
  { q: 'Why not always read from the Leader?', tip: 'It would carry all the load. Followers share reads; use the Leader only when you need fresh data (e.g. right after your own write).' },
  { q: 'What happens if the Leader never comes back?', tip: 'Writes stop. You promote a Follower to be the new Leader (failover) — mention which data it might be missing.' },
  { q: 'Is a replica the same as a backup?', tip: 'No. A replica copies mistakes too (Bad Release). A backup lets you go back in time.' },
  { q: 'How did you detect the problem?', tip: 'Point to your evidence: the log line, the screenshot, and the row in your table.' },
]

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`

export default function PresentStep() {
  const p = useProgress()
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const speakers = SEGMENTS.map((_, i) => (p.member(p.speakers[i]) ? p.speakers[i] : ''))
  const [openTip, setOpenTip] = useState<number | null>(null)

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setElapsed(e => { if (e + 1 >= TOTAL) { setRunning(false); return TOTAL } return e + 1 }), 1000)
    return () => clearInterval(t)
  }, [running])

  let acc = 0
  const current = SEGMENTS.findIndex(s => { acc += s.secs; return elapsed < acc })
  const silent = p.members.filter(m => !speakers.includes(m.id))

  return (
    <>
      <Section title="5-minute rehearsal timer" icon={Timer}>
        <div className="card p-5">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <motion.div animate={running ? { scale: [1, 1.03, 1] } : {}} transition={{ repeat: Infinity, duration: 1 }}
              className={`grid h-32 w-32 shrink-0 place-items-center rounded-full border-[3px] border-ink font-display text-4xl font-bold ${elapsed >= TOTAL ? 'bg-coral text-white' : 'bg-sun'}`}>
              {fmt(TOTAL - elapsed)}
            </motion.div>
            <div className="w-full flex-1">
              <div className="flex h-8 overflow-hidden rounded-full border-2 border-ink">
                {SEGMENTS.map((s, i) => (
                  <div key={s.title} className={`relative ${s.color} ${i < SEGMENTS.length - 1 ? 'border-r-2 border-ink' : ''} ${i === current && running ? '' : 'opacity-60'}`} style={{ width: `${(s.secs / TOTAL) * 100}%` }} />
                ))}
              </div>
              <div className="relative h-3">
                <motion.div className="absolute -top-1 h-0 w-0 border-x-[7px] border-b-[10px] border-x-transparent border-b-ink" animate={{ left: `calc(${(elapsed / TOTAL) * 100}% - 7px)` }} />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button className="btn bg-mint" onClick={() => setRunning(r => !r)} disabled={elapsed >= TOTAL}>{running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> {elapsed ? 'Resume' : 'Start'}</>}</button>
                <button className="btn bg-white" onClick={() => { setRunning(false); setElapsed(0) }}><RotateCcw className="h-4 w-4" /> Reset</button>
                {elapsed >= TOTAL && <span className="chip self-center bg-coral text-white">Time! Questions now.</span>}
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-2">
            {SEGMENTS.map((s, i) => {
              const m = p.member(speakers[i])
              return (
                <div key={s.title} className={`flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink p-3 transition ${i === current && (running || elapsed > 0) && elapsed < TOTAL ? 'bg-sun-soft ring-4 ring-sun' : 'bg-white'}`}>
                  <span className={`h-4 w-4 rounded-full border-2 border-ink ${s.color}`} />
                  <span className="flex-1 font-display font-bold">{s.title}</span>
                  <span className="font-mono text-sm font-bold text-ink/60">{fmt(s.secs)}</span>
                  {p.members.length > 0 ? (
                    <select value={speakers[i]} onChange={e => p.setSpeaker(i, e.target.value)}
                      className="input w-auto py-1 text-sm" style={{ background: m?.color ?? '#fff' }} aria-label={`Speaker for ${s.title}`}>
                      <option value="">Speaker…</option>
                      {p.members.map(mm => <option key={mm.id} value={mm.id}>{mm.name}</option>)}
                    </select>
                  ) : null}
                </div>
              )
            })}
          </div>

          {p.members.length === 0 ? (
            <Link to="/team" className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-dashed border-ink p-3 font-bold"><UserPlus className="h-5 w-5" /> Add your team members to assign speakers →</Link>
          ) : silent.length > 0 ? (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-ink bg-coral-soft p-3 font-bold">
              <AlertTriangle className="h-5 w-5 text-coral" /> No speaking part yet: {silent.map(m => m.name).join(', ')} — everyone must present.
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border-2 border-ink bg-mint-soft p-3 font-bold">✓ Everyone has a speaking part.</div>
          )}
        </div>
      </Section>

      <Section title="Practice the Q&A" icon={MessagesSquare}>
        <p className="-mt-2 mb-3 text-sm font-bold text-ink/60">Answer out loud first, then compare with the idea.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {QA.map((q, i) => (
            <div key={q.q} className="card p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-ink bg-violet-soft font-display font-bold">Q{i + 1}</span>
                <span className="flex-1 font-bold">{q.q}</span>
                <button className="chip bg-white" onClick={() => setOpenTip(o => (o === i ? null : i))} aria-expanded={openTip === i}>{openTip === i ? 'Hide' : 'Answer idea'}</button>
              </div>
              {openTip === i && <p className="mt-3 rounded-xl border-2 border-ink bg-mint-soft p-2.5 text-sm font-bold">{q.tip}</p>}
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
