import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertOctagon, ArrowRight, BookOpenCheck, CheckCircle2, Clock, Crown, Eraser, Eye, FlaskConical, HeartPulse, Hourglass,
  Info, PencilLine, Power, RotateCcw, ScrollText, ShieldCheck, Sparkles, Target, XCircle,
} from 'lucide-react'
import { useEffect, useReducer, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Celebrate from '../components/Celebrate'
import DbIcon from '../components/DbIcon'
import Stage, { LABEL, POS } from '../components/Stage'
import { PageHeader } from '../components/ui'
import { LAB_MISSIONS, STUDENTS } from '../data/project'
import { scenario } from '../data/failures'
import { DB_NAME, initLab, labReducer, TRAVEL_MS, type FollowerId, type LabState, type Level, type NodeId, type ReadResult } from '../lab/engine'
import { useProgress } from '../store/progress'

const LEVEL_CLS: Record<Level, string> = { INFO: 'text-sky', WARN: 'text-sun', ERROR: 'text-coral', SUCCESS: 'text-mint' }

export default function LabPage() {
  const p = useProgress()
  const [s, dispatch] = useReducer(labReducer, undefined, initLab)
  const [student, setStudent] = useState('STU-001')
  const [value, setValue] = useState('95')
  const [readFrom, setReadFrom] = useState<FollowerId>('f2')
  const [party, setParty] = useState(0)
  const timers = useRef(new Map<number, number>())

  // Deliver every flying packet after its travel time. The reducer is the only place values change.
  useEffect(() => {
    for (const pk of s.flying) {
      if (timers.current.has(pk.id)) continue
      timers.current.set(pk.id, window.setTimeout(() => { timers.current.delete(pk.id); dispatch({ type: 'deliver', id: pk.id }) }, pk.delay + TRAVEL_MS))
    }
  }, [s.flying])
  useEffect(() => () => { timers.current.forEach(clearTimeout); timers.current.clear() }, [])

  // Missions are saved in the shared store so Progress sees them too.
  const missionsBefore = useRef(p.missionsDone)
  useEffect(() => {
    if (!s.hits.length) return
    s.hits.forEach(h => p.completeMission(h))
    dispatch({ type: 'ackHits' })
  }, [s.hits, p])
  useEffect(() => {
    if (missionsBefore.current < LAB_MISSIONS.length && p.missionsDone === LAB_MISSIONS.length) setParty(x => x + 1)
    missionsBefore.current = p.missionsDone
  }, [p.missionsDone])

  const reset = () => { timers.current.forEach(clearTimeout); timers.current.clear(); dispatch({ type: 'reset' }) }
  const example = () => { timers.current.forEach(clearTimeout); timers.current.clear(); setStudent('STU-001'); setValue('95'); setReadFrom('f2'); dispatch({ type: 'example' }) }
  const doWrite = () => dispatch({ type: 'write', student, value: value.trim() === '' ? NaN : Number(value) })

  const picked = scenario(p.failure)
  const readRes = s.result?.kind === 'read' ? s.result : null
  const v = (id: NodeId) => s.grades[id][student]
  const badge = (id: NodeId) => {
    const behind = v(id) !== v('leader')
    return (
      <motion.span key={`${id}-${v(id)}-${s.ver[id]}`} initial={{ scale: 0.3 }} animate={{ scale: 1 }}
        className={`mt-1 flex items-baseline gap-1 rounded-xl border-2 border-ink px-2 font-mono font-bold ${id === 'leader' ? (s.leaderUp ? 'bg-white' : 'bg-ink/15') : behind ? 'bg-coral text-white' : 'bg-mint'}`}>
        <span className="text-lg">{v(id)}</span><span className="text-[10px] opacity-70">v{s.ver[id]}</span>
      </motion.span>
    )
  }
  const mid = { x: POS.leader.x + (POS.f2.x - POS.leader.x) * 0.55, y: POS.leader.y + 6 + (POS.f2.y - 8 - POS.leader.y - 6) * 0.55 }

  return (
    <div>
      <Celebrate fire={party} />
      <PageHeader icon={FlaskConical} color="bg-sun" kicker="The main experiment" title="Interactive Replication Lab" sub="Write a grade. Break the system. Watch the copies drift apart — and come back together." />

      {picked && (
        <div className={`mb-4 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink ${picked.soft} px-4 py-2.5 text-sm font-bold`}>
          <picked.icon className="h-4 w-4 shrink-0" /> Your Step 3 failure: <b>{picked.name}</b>.
          {picked.id === 'lag' && <span>Try: Simulate Lag → Write → Read Follower 2.</span>}
          {picked.id === 'crash' && <span>Try: Crash Leader → Write (it fails) → Recover System.</span>}
          {!picked.inLab && <span>This one is simulated in <Link className="underline" to="/journey/break">Step 3</Link>. Here you can still practise lag and crash.</span>}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* 1. write */}
          <form className="card flex flex-wrap items-end gap-3 p-4" onSubmit={e => { e.preventDefault(); doWrite() }}>
            <label className="flex min-w-[170px] flex-1 flex-col gap-1 text-xs font-extrabold uppercase tracking-wider text-ink/60">
              Demo student
              <select className="input normal-case tracking-normal text-ink" value={student} onChange={e => setStudent(e.target.value)}>
                {STUDENTS.map(st => <option key={st.id} value={st.id}>{st.id} · {st.name}</option>)}
              </select>
            </label>
            <label className="flex w-28 flex-col gap-1 text-xs font-extrabold uppercase tracking-wider text-ink/60">
              New grade
              <input type="number" inputMode="numeric" min={0} max={100} className="input text-ink" value={value} onChange={e => setValue(e.target.value)} />
            </label>
            <button type="submit" className="btn bg-violet text-white"><PencilLine className="h-5 w-5" /> Write New Grade</button>
          </form>

          {/* 2. stage */}
          <div className="card relative p-3 sm:p-5">
            <div className="absolute left-3 top-3 z-30 flex flex-wrap gap-1.5 sm:left-4 sm:top-4">
              <span className={`chip ${s.leaderUp ? 'bg-mint' : 'bg-coral text-white'}`}><HeartPulse className="h-3.5 w-3.5" /> Leader {s.leaderUp ? 'up' : 'down'}</span>
              {s.lag && <span className="chip bg-sun"><Hourglass className="h-3.5 w-3.5" /> Lag on F2{s.pending.length ? ` · ${s.pending.length} waiting` : ''}</span>}
              {s.ryw && <span className="chip bg-violet text-white"><ShieldCheck className="h-3.5 w-3.5" /> RYW on</span>}
            </div>
            <Stage
              className="aspect-[4/5] sm:aspect-[16/9]"
              links={{ f1: s.leaderUp ? 'ok' : 'off', f2: s.lag ? 'slow' : s.leaderUp ? 'ok' : 'off' }}
              nodes={{
                leader: { status: s.leaderUp ? 'up' : 'down', badge: badge('leader'), active: readRes?.from === 'leader' },
                f1: { badge: badge('f1'), active: readRes?.from === 'f1' },
                f2: { status: s.lag ? 'lag' : 'up', badge: badge('f2'), active: readRes?.from === 'f2' },
              }}
            >
              <AnimatePresence>
                {s.flying.map(pk => (
                  <motion.div key={pk.id}
                    className="absolute z-30 grid h-8 min-w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-2 border-ink bg-sun px-1 font-mono text-xs font-extrabold shadow-[2px_2px_0_0_var(--color-ink)]"
                    initial={{ left: `${pk.delay ? mid.x : POS.leader.x}%`, top: `${pk.delay ? mid.y : POS.leader.y + 6}%` }}
                    animate={{ left: `${POS[pk.to].x}%`, top: `${POS[pk.to].y - 12}%` }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: TRAVEL_MS / 1000, delay: pk.delay / 1000, ease: 'easeInOut' }}>
                    {pk.value}
                  </motion.div>
                ))}
                {s.pending.map((pk, i) => (
                  <motion.div key={pk.id}
                    className="absolute z-30 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-lg border-2 border-ink bg-sun-soft px-1.5 py-0.5 font-mono text-xs font-extrabold"
                    initial={{ left: `${POS.leader.x}%`, top: `${POS.leader.y + 6}%`, opacity: 0 }}
                    animate={{ left: `${mid.x + i * 2}%`, top: `${mid.y - i * 5}%`, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9 }}>
                    <Clock className="h-3 w-3" /> {pk.value}
                  </motion.div>
                ))}
              </AnimatePresence>
            </Stage>
            {s.note === 'example' && (
              <div className="mt-2 rounded-xl border-2 border-ink bg-sun-soft p-2.5 text-sm font-bold">
                Example loaded: Leader = 95, Follower 1 = 95, Follower 2 = 87. <b>Why?</b> Lag is on, so the 95 is still waiting in Follower 2’s queue.
              </div>
            )}
          </div>

          {/* 3. controls */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <button className={`btn ${s.lag ? 'bg-sun' : 'bg-white'}`} onClick={() => dispatch({ type: 'toggleLag' })} aria-pressed={s.lag}><Hourglass className="h-5 w-5" /> {s.lag ? 'Stop Lag' : 'Simulate Lag'}</button>
            <button className="btn bg-coral text-white" onClick={() => dispatch({ type: 'crash' })} disabled={!s.leaderUp}><Power className="h-5 w-5" /> Crash Leader</button>
            <button className="btn bg-mint" onClick={() => dispatch({ type: 'recover' })} disabled={s.leaderUp && !s.lag && s.pending.length === 0}><HeartPulse className="h-5 w-5" /> Recover System</button>
            <button className="btn bg-violet-soft" onClick={() => dispatch({ type: 'readLeader', student })}><Crown className="h-5 w-5" /> Read From Leader</button>
            <div className="col-span-2 flex overflow-hidden rounded-2xl border-[3px] border-ink shadow-[3px_3px_0_0_var(--color-ink)]">
              <button className="flex flex-1 items-center justify-center gap-2 bg-sky-soft px-3 py-2.5 font-display font-semibold hover:bg-sky" onClick={() => dispatch({ type: 'readFollower', student, from: readFrom })}>
                <Eye className="h-5 w-5" /> Read From Follower
              </button>
              <div className="flex border-l-[3px] border-ink" role="group" aria-label="Which follower">
                {(['f1', 'f2'] as const).map(f => (
                  <button key={f} onClick={() => setReadFrom(f)} aria-pressed={readFrom === f}
                    className={`min-w-11 px-3 font-display font-bold ${readFrom === f ? (f === 'f1' ? 'bg-mint' : 'bg-sky') : 'bg-white text-ink/40'}`}>{f === 'f1' ? 'F1' : 'F2'}</button>
                ))}
              </div>
            </div>
            <button onClick={() => dispatch({ type: 'toggleRyw' })} aria-pressed={s.ryw} className={`btn ${s.ryw ? 'bg-violet text-white' : 'bg-white'}`}>
              <ShieldCheck className="h-5 w-5" /> Read-Your-Writes: {s.ryw ? 'ON' : 'OFF'}
            </button>
            <button className="btn bg-sun-soft" onClick={example}><Sparkles className="h-5 w-5" /> Load 95 vs 87 Example</button>
            <button className="btn bg-white" onClick={reset}><RotateCcw className="h-5 w-5" /> Reset Lab</button>
          </div>
        </div>

        {/* right column */}
        <div className="flex flex-col gap-5">
          <ResultCard s={s} />
          <div className="card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold"><Target className="h-5 w-5" /> Missions</h3>
              <span className="chip bg-mint">{p.missionsDone}/{LAB_MISSIONS.length}</span>
            </div>
            <ol className="flex flex-col gap-1.5">
              {LAB_MISSIONS.map((m, i) => {
                const ok = !!p.labMissions[m.id]
                return (
                  <li key={m.id} className={`flex items-start gap-2 rounded-xl px-2 py-1.5 text-sm font-bold ${ok ? 'bg-mint-soft text-ink/60 line-through' : ''}`}>
                    {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 border-ink text-[9px]">{i + 1}</span>}
                    {m.text}
                  </li>
                )
              })}
            </ol>
            <p className="mt-2 text-xs font-bold text-ink/50">Ticked automatically when you actually do them.</p>
            {p.missionsDone === LAB_MISSIONS.length && (
              <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="mt-3 rounded-xl border-2 border-ink bg-sun p-2 text-center font-display font-bold">
                🏆 Lab complete! <Link to="/journey/evidence" className="underline">Record your evidence →</Link>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {readRes && !readRes.routed && readRes.value !== readRes.latest && <Timeline key={`t-${readRes.n}`} r={readRes} s={s} />}
      </AnimatePresence>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <RywCard on={s.ryw} />
        <div className="card overflow-x-auto p-0">
          <div className="border-b-[3px] border-ink bg-mint-soft px-4 py-2.5 font-display text-lg font-bold">All data, side by side</div>
          <table className="w-full min-w-[340px] text-left">
            <thead className="font-display text-sm"><tr className="border-b-2 border-ink/15"><th className="px-4 py-2">Student</th><th>Leader</th><th>Follower 1</th><th>Follower 2</th></tr></thead>
            <tbody className="font-mono">
              {STUDENTS.map(st => (
                <tr key={st.id} className={`border-b-2 border-ink/10 last:border-0 ${st.id === student ? 'bg-sun-soft' : ''}`}>
                  <td className="px-4 py-2 text-sm font-bold">{st.id}</td>
                  {(['leader', 'f1', 'f2'] as const).map(n => {
                    const off = s.grades[n][st.id] !== s.grades.leader[st.id]
                    return <td key={n} className={`py-2 font-bold ${off ? 'text-coral' : ''}`}>{s.grades[n][st.id]}{off && ' ⚠'}</td>
                  })}
                </tr>
              ))}
              <tr className="bg-cream text-xs text-ink/60"><td className="px-4 py-1.5 font-bold">version</td>{(['leader', 'f1', 'f2'] as const).map(n => <td key={n} className="py-1.5 font-bold">v{s.ver[n]}</td>)}</tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* event log */}
      <div className="card mt-5 overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-2 border-b-[3px] border-ink bg-ink px-4 py-2 font-display text-white">
          <ScrollText className="h-4 w-4" /> Event log
          <span className="font-sans text-xs text-white/50">— use it as evidence</span>
          <button onClick={() => dispatch({ type: 'clearLog' })} className="ml-auto flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 font-sans text-xs font-bold hover:bg-white/20"><Eraser className="h-3.5 w-3.5" /> Clear log</button>
        </div>
        <div className="max-h-72 overflow-auto bg-[#1F1A3D] p-3 font-mono text-[12.5px] leading-6">
          {s.logs.length === 0 && <div className="text-white/40">Log is empty. Do something in the lab.</div>}
          {s.logs.map(l => (
            <motion.div key={l.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="whitespace-nowrap text-white/85">
              <span className="text-white/40">{l.t}</span>{' '}
              <span className={`inline-block w-[4.5rem] ${LEVEL_CLS[l.level]}`}>{l.level}</span>
              <span className="inline-block w-24 text-white/60">{l.db}</span> {l.text}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ResultCard({ s }: { s: LabState }) {
  const r = s.result
  return (
    <div className="card overflow-hidden p-0" aria-live="polite">
      <div className="border-b-[3px] border-ink bg-sky-soft px-4 py-2.5 font-display text-lg font-bold">Last result</div>
      <AnimatePresence mode="wait">
        {!r ? (
          <motion.div key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-start gap-2 p-4 text-sm font-bold text-ink/55">
            <Info className="h-5 w-5 shrink-0" /> Write a grade, then read it back from the Leader or a Follower.
          </motion.div>
        ) : r.kind === 'error' ? (
          <motion.div key={`e${r.n}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-3 bg-coral-soft p-4">
            <AlertOctagon className="h-7 w-7 shrink-0 text-coral" /><span className="font-bold">{r.text}</span>
          </motion.div>
        ) : (
          <motion.div key={r.n} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-4">
            <div className="flex items-center gap-3">
              <DbIcon role={r.from === 'leader' ? 'leader' : 'follower'} tone={r.from} size={44} bounce={false} />
              <div className="flex-1">
                <div className="text-xs font-extrabold uppercase tracking-wider text-ink/55">{r.student} from {LABEL[r.from]}</div>
                <div className="flex items-baseline gap-2"><span className="font-display text-4xl font-bold">{r.value}</span><span className="font-mono text-xs font-bold text-ink/50">v{r.version}</span></div>
              </div>
              {r.value === r.latest ? <span className="chip bg-mint">Fresh</span> : <span className="chip bg-coral text-white">Stale</span>}
            </div>
            {r.routed ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl border-2 border-ink bg-violet-soft p-2.5 text-sm font-bold">
                <ShieldCheck className="h-5 w-5 shrink-0" /> You asked {LABEL[r.asked]}, but it hasn’t got your write yet. Read-Your-Writes sent the read to the Leader, so you see {r.written}.
              </div>
            ) : r.value === r.latest ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-ink bg-mint-soft p-2.5 text-sm font-bold"><CheckCircle2 className="h-5 w-5" /> Matches the Leader.</div>
            ) : (
              <div className="mt-3 flex items-start gap-2 rounded-xl border-2 border-ink bg-coral-soft p-2.5 text-sm font-bold">
                <XCircle className="h-5 w-5 shrink-0 text-coral" /> Stale Read! The Leader has {r.latest} (v{r.latestVersion}).{r.rywBroken && ` You wrote ${r.written} but saw ${r.value}.`}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Timeline({ r, s }: { r: ReadResult; s: LabState }) {
  const other: FollowerId = r.from === 'f1' ? 'f2' : 'f1'
  const otherHas = s.grades[other][r.student] === r.latest
  const frames = [
    { who: 'leader' as NodeId, status: 'up' as const, title: `Leader receives ${r.latest}`, val: String(r.latest), ok: true },
    { who: other as NodeId, status: otherHas ? ('up' as const) : ('lag' as const), title: otherHas ? `${DB_NAME[other]} receives ${r.latest}` : `${DB_NAME[other]} is also waiting`, val: String(s.grades[other][r.student]), ok: otherHas },
    { who: r.from, status: 'lag' as const, title: `${DB_NAME[r.from]} still waiting → returns ${r.value}`, val: String(r.value), ok: false },
  ]
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card mt-5 bg-coral-soft p-5">
      <h3 className="mb-4 flex items-center gap-2 text-2xl font-bold"><BookOpenCheck className="h-6 w-6" /> Why was that read stale?</h3>
      <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
        {frames.map((f, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-2 md:flex-row">
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.35 }}
              className={`flex w-full flex-1 items-center gap-3 rounded-2xl border-2 border-ink p-3 ${f.ok ? 'bg-white' : 'bg-sun-soft'}`}>
              <DbIcon role={f.who === 'leader' ? 'leader' : 'follower'} tone={f.who} status={f.status} size={40} bounce={false} />
              <div>
                <div className="text-xs font-extrabold text-ink/55">t{i + 1}</div>
                <div className="font-display font-bold leading-tight">{f.title}</div>
                <div className={`font-mono font-bold ${f.ok ? 'text-ink' : 'text-coral'}`}>{f.val}{!f.ok && ' (old)'}</div>
              </div>
            </motion.div>
            {i < frames.length - 1 && <ArrowRight className="h-6 w-6 shrink-0 rotate-90 md:rotate-0" strokeWidth={3} />}
          </div>
        ))}
      </div>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-4 rounded-2xl border-2 border-ink bg-white p-3 font-bold">
        Replication is <b>asynchronous</b>: the Leader saves the write and moves on without waiting. {DB_NAME[r.from]} hadn’t received it yet — that gap is <b>replication lag</b>, and reading during it gives a <b>stale read</b>.
      </motion.p>
    </motion.div>
  )
}

function RywCard({ on }: { on: boolean }) {
  return (
    <div className="card bg-violet-soft p-5">
      <h3 className="mb-1 flex items-center gap-2 text-xl font-bold"><ShieldCheck className="h-5 w-5" /> Read-Your-Writes</h3>
      <p className="mb-3 text-sm font-bold text-ink/70">After you write, your own reads go to a copy that already has your write.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className={`rounded-2xl border-2 border-ink bg-white p-3 ${!on ? 'ring-4 ring-coral/60' : 'opacity-60'}`}>
          <div className="chip mb-2 bg-coral text-white">OFF = Old value</div>
          <div className="text-sm font-bold">Write 95 → read lagging F2 → <span className="text-coral">87</span></div>
        </div>
        <div className={`rounded-2xl border-2 border-ink bg-white p-3 ${on ? 'ring-4 ring-mint' : 'opacity-60'}`}>
          <div className="chip mb-2 bg-mint">ON = Your latest write</div>
          <div className="text-sm font-bold">Write 95 → read goes to Leader → <span>95</span></div>
        </div>
      </div>
      <p className="mt-3 text-xs font-bold text-ink/60">Try it: Simulate Lag → Write → Read F2 with RYW off, then turn it on and read F2 again.</p>
    </div>
  )
}
