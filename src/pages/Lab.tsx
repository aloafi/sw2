import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertOctagon, BookOpenCheck, CheckCircle2, Clock, Crown, Eye, FlaskConical, Hourglass, HeartPulse,
  PencilLine, Power, RotateCcw, ScrollText, ShieldCheck, Sparkles, Target, XCircle,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import DbIcon from '../components/DbIcon'
import Stage, { LABEL, POS, type NodeId } from '../components/Stage'
import { PageHeader } from '../components/ui'
import { STUDENTS } from '../data/project'

type Grades = Record<string, number>
type FollowerId = 'f1' | 'f2'
interface Packet { id: number; to: FollowerId; student: string; value: number; v: number }
interface Log { id: number; t: string; text: string; kind: 'info' | 'warn' | 'error' | 'ok' }
type Result =
  | { kind: 'error'; text: string }
  | { kind: 'read'; n: number; from: NodeId; asked: NodeId; student: string; value: number; latest: number; routed: boolean; rywBroken: boolean; written?: number }

const INIT: Grades = { 'STU-001': 87, 'STU-002': 92, 'STU-003': 78 }
const TRAVEL = 1100

const MISSIONS = [
  { id: 'lag', text: 'Turn on Simulate Lag' },
  { id: 'lagWrite', text: 'Write a new grade while lag is on' },
  { id: 'stale', text: 'Read from Follower 2 → catch a stale read' },
  { id: 'readLeader', text: 'Read from Leader → get the fresh value' },
  { id: 'rywFix', text: 'Turn on Read-Your-Writes, then read from a Follower' },
  { id: 'recover', text: 'Crash the Leader, then Recover System' },
]

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

export default function LabPage() {
  const [grades, setGrades] = useState<Record<NodeId, Grades>>({ leader: { ...INIT }, f1: { ...INIT }, f2: { ...INIT } })
  const [version, setVersion] = useState(3)
  const [leaderUp, setLeaderUp] = useState(true)
  const [lag, setLag] = useState(false)
  const [pending, setPending] = useState<Packet[]>([])
  const [flying, setFlying] = useState<Packet[]>([])
  const [logs, setLogs] = useState<Log[]>([{ id: 0, t: now(), text: 'Lab ready. All 3 databases hold the same demo grades.', kind: 'ok' }])
  const [student, setStudent] = useState('STU-001')
  const [value, setValue] = useState(95)
  const [readFrom, setReadFrom] = useState<FollowerId>('f2')
  const [ryw, setRyw] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [lastWrite, setLastWrite] = useState<{ student: string; value: number } | null>(null)
  const [mission, setMission] = useState<Record<string, boolean>>({})
  const [crashedOnce, setCrashedOnce] = useState(false)
  const seq = useRef(1)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const log = (text: string, kind: Log['kind'] = 'info') => setLogs(l => [{ id: seq.current++, t: now(), text, kind }, ...l].slice(0, 30))
  const done = (id: string) => setMission(m => (m[id] ? m : { ...m, [id]: true }))

  const deliver = (pk: Packet) => {
    setFlying(f => [...f, pk])
    timers.current.push(window.setTimeout(() => {
      setFlying(f => f.filter(x => x.id !== pk.id))
      setGrades(g => ({ ...g, [pk.to]: { ...g[pk.to], [pk.student]: pk.value } }))
      log(`${LABEL[pk.to]} applied v${pk.v}: ${pk.student} = ${pk.value}`, 'ok')
    }, TRAVEL))
  }
  const flush = (list: Packet[]) => list.forEach((pk, i) => timers.current.push(window.setTimeout(() => deliver(pk), i * 250)))

  const write = (opts?: { lagOn?: boolean; up?: boolean; student?: string; value?: number }) => {
    const up = opts?.up ?? leaderUp
    const lagOn = opts?.lagOn ?? lag
    const sid = opts?.student ?? student
    const val = opts?.value ?? value
    if (!up) {
      log(`Write ${sid} = ${val} REJECTED — no Leader`, 'error')
      setResult({ kind: 'error', text: 'Write rejected: the Leader is down. Press “Recover System” first.' })
      return
    }
    if (!Number.isFinite(val) || val < 0 || val > 100) {
      setResult({ kind: 'error', text: 'Grades must be between 0 and 100.' })
      return
    }
    const v = version + 1
    setVersion(v)
    setGrades(g => ({ ...g, leader: { ...g.leader, [sid]: val } }))
    setLastWrite({ student: sid, value: val })
    setResult(null)
    log(`Leader wrote v${v}: ${sid} = ${val}`)
    deliver({ id: seq.current++, to: 'f1', student: sid, value: val, v })
    const p2: Packet = { id: seq.current++, to: 'f2', student: sid, value: val, v }
    if (lagOn) {
      setPending(p => [...p, p2])
      log(`Follower 2 is lagging — v${v} is stuck in the queue`, 'warn')
      done('lagWrite')
    } else deliver(p2)
  }

  const toggleLag = () => {
    if (lag) {
      setLag(false)
      log(`Lag removed — Follower 2 catches up (${pending.length} queued)`, 'ok')
      flush(pending); setPending([])
    } else {
      setLag(true)
      log('Lag ON — Follower 2 stops receiving updates in time', 'warn')
      done('lag')
    }
  }

  const crash = () => {
    if (!leaderUp) return
    setLeaderUp(false); setCrashedOnce(true)
    setResult(null)
    log('💥 Leader CRASHED — writes are impossible, followers keep their last data', 'error')
  }

  const recover = () => {
    setLeaderUp(true)
    if (lag) setLag(false)
    log('Recovery: Leader restarted, log replayed, followers catching up', 'ok')
    flush(pending); setPending([])
    if (crashedOnce || !leaderUp) done('recover')
  }

  const readLeader = () => {
    if (!leaderUp) {
      log(`Read from Leader FAILED — unreachable`, 'error')
      setResult({ kind: 'error', text: 'The Leader is down — it cannot answer reads. Try a Follower (might be stale!) or recover.' })
      return
    }
    const val = grades.leader[student]
    log(`Read Leader: ${student} → ${val}`)
    setResult({ kind: 'read', n: seq.current++, from: 'leader', asked: 'leader', student, value: val, latest: val, routed: false, rywBroken: false })
    done('readLeader')
  }

  const readFollower = () => {
    const mine = lastWrite && lastWrite.student === student ? lastWrite.value : undefined
    const fVal = grades[readFrom][student]
    const latest = grades.leader[student]
    if (ryw && mine !== undefined && fVal !== mine) {
      if (!leaderUp) {
        setResult({ kind: 'error', text: 'Read-Your-Writes wants the Leader, but it is down. Recover first.' })
        return
      }
      log(`Read-Your-Writes: ${LABEL[readFrom]} is behind → routed to Leader → ${latest}`, 'ok')
      setResult({ kind: 'read', n: seq.current++, from: 'leader', asked: readFrom, student, value: latest, latest, routed: true, rywBroken: false, written: mine })
      done('rywFix')
      return
    }
    const stale = fVal !== latest
    log(`Read ${LABEL[readFrom]}: ${student} → ${fVal}${stale ? `  (STALE, Leader has ${latest})` : ''}`, stale ? 'error' : 'info')
    setResult({ kind: 'read', n: seq.current++, from: readFrom, asked: readFrom, student, value: fVal, latest, routed: false, rywBroken: mine !== undefined && fVal !== mine, written: mine })
    if (stale && readFrom === 'f2') done('stale')
    if (ryw && mine !== undefined && !stale) done('rywFix')
  }

  const resetLab = () => {
    timers.current.forEach(clearTimeout); timers.current = []
    setGrades({ leader: { ...INIT }, f1: { ...INIT }, f2: { ...INIT } })
    setVersion(3); setLeaderUp(true); setLag(false); setPending([]); setFlying([])
    setResult(null); setLastWrite(null); setRyw(false)
    setLogs([{ id: seq.current++, t: now(), text: 'Lab reset. All nodes = demo grades.', kind: 'ok' }])
  }

  const loadExample = () => {
    resetLab()
    setStudent('STU-001'); setValue(95); setReadFrom('f2')
    setLag(true); done('lag')
    log('Example: Lag ON for Follower 2, writing 95 for Demo Student A', 'warn')
    timers.current.push(window.setTimeout(() => write({ lagOn: true, up: true, student: 'STU-001', value: 95 }), 350))
  }

  const val = (id: NodeId) => grades[id][student]
  const badge = (id: NodeId) => {
    const v = val(id)
    const behind = v !== val('leader')
    return (
      <motion.span key={`${id}-${v}`} initial={{ scale: 0.3 }} animate={{ scale: 1 }}
        className={`mt-1 rounded-xl border-2 border-ink px-2.5 font-mono text-lg font-bold ${id === 'leader' ? (leaderUp ? 'bg-white' : 'bg-ink/15 line-through') : behind ? 'bg-coral text-white' : 'bg-mint'}`}>
        {v}
      </motion.span>
    )
  }
  const missionsDone = MISSIONS.filter(m => mission[m.id]).length
  const mid = { x: POS.leader.x + (POS.f2.x - POS.leader.x) * 0.55, y: POS.leader.y + 6 + (POS.f2.y - 8 - POS.leader.y - 6) * 0.55 }

  return (
    <div>
      <PageHeader icon={FlaskConical} color="bg-sun" kicker="The main experiment" title="Interactive Replication Lab" sub="Write grades, break the system, and watch the data drift apart." />

      <div className="mb-4 flex items-center gap-2 rounded-2xl border-2 border-dashed border-ink bg-white/70 px-4 py-2 text-sm font-bold">
        <ShieldCheck className="h-4 w-4 shrink-0" /> Educational simulation with demo data — not a real grades system.
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        {/* LEFT */}
        <div className="flex flex-col gap-5">
          {/* write bar */}
          <div className="card flex flex-wrap items-end gap-3 p-4">
            <label className="flex min-w-[150px] flex-1 flex-col gap-1 text-xs font-extrabold uppercase tracking-wider text-ink/60">
              Student
              <select className="input normal-case tracking-normal text-ink" value={student} onChange={e => setStudent(e.target.value)}>
                {STUDENTS.map(s => <option key={s.id} value={s.id}>{s.id} · {s.name}</option>)}
              </select>
            </label>
            <label className="flex w-28 flex-col gap-1 text-xs font-extrabold uppercase tracking-wider text-ink/60">
              New grade
              <input type="number" min={0} max={100} className="input text-ink" value={Number.isNaN(value) ? '' : value} onChange={e => setValue(parseInt(e.target.value, 10))} />
            </label>
            <button className="btn bg-violet text-white" onClick={() => write()}><PencilLine className="h-5 w-5" /> Write New Grade</button>
          </div>

          {/* stage */}
          <div className="card relative p-3 sm:p-5">
            <div className="absolute left-4 top-4 z-30 flex flex-wrap gap-1.5">
              <span className={`chip ${leaderUp ? 'bg-mint' : 'bg-coral text-white'}`}><HeartPulse className="h-3.5 w-3.5" /> Leader {leaderUp ? 'up' : 'down'}</span>
              {lag && <span className="chip bg-sun"><Hourglass className="h-3.5 w-3.5" /> Lag on F2</span>}
              {ryw && <span className="chip bg-violet text-white"><ShieldCheck className="h-3.5 w-3.5" /> RYW</span>}
            </div>
            <div className="absolute right-4 top-4 z-30 chip bg-white">v{version}</div>
            <Stage
              className="aspect-square sm:aspect-[16/9]"
              links={{ f1: leaderUp ? 'ok' : 'off', f2: lag ? 'slow' : leaderUp ? 'ok' : 'off' }}
              nodes={{
                leader: { status: leaderUp ? 'up' : 'down', badge: badge('leader'), active: result?.kind === 'read' && result.from === 'leader' },
                f1: { badge: badge('f1'), active: result?.kind === 'read' && result.from === 'f1' },
                f2: { status: lag ? 'lag' : 'up', badge: badge('f2'), active: result?.kind === 'read' && result.from === 'f2' },
              }}
            >
              <AnimatePresence>
                {flying.map(pk => (
                  <motion.div key={pk.id}
                    className="absolute z-30 grid h-8 min-w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-2 border-ink bg-sun px-1 font-mono text-xs font-extrabold shadow-[2px_2px_0_0_var(--color-ink)]"
                    initial={{ left: `${POS.leader.x}%`, top: `${POS.leader.y + 6}%` }}
                    animate={{ left: `${POS[pk.to].x}%`, top: `${POS[pk.to].y - 10}%` }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: TRAVEL / 1000, ease: 'easeInOut' }}>
                    {pk.value}
                  </motion.div>
                ))}
                {pending.map((pk, i) => (
                  <motion.div key={pk.id}
                    className="absolute z-30 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-lg border-2 border-ink bg-sun-soft px-1.5 py-0.5 font-mono text-xs font-extrabold"
                    initial={{ left: `${POS.leader.x}%`, top: `${POS.leader.y + 6}%`, opacity: 0 }}
                    animate={{ left: `${mid.x + i * 2}%`, top: `${mid.y - i * 5}%`, opacity: 1, rotate: [0, -6, 6, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, rotate: { repeat: Infinity, duration: 1.6 } }}>
                    <Clock className="h-3 w-3" /> {pk.value}
                  </motion.div>
                ))}
              </AnimatePresence>
            </Stage>
          </div>

          {/* controls */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <button className={`btn ${lag ? 'bg-sun' : 'bg-white'}`} onClick={toggleLag} aria-pressed={lag}><Hourglass className="h-5 w-5" /> {lag ? 'Stop Lag' : 'Simulate Lag'}</button>
            <button className="btn bg-coral text-white" onClick={crash} disabled={!leaderUp}><Power className="h-5 w-5" /> Crash Leader</button>
            <button className="btn bg-mint" onClick={recover} disabled={leaderUp && !lag && pending.length === 0}><HeartPulse className="h-5 w-5" /> Recover System</button>
            <button className="btn bg-violet-soft" onClick={readLeader}><Crown className="h-5 w-5" /> Read From Leader</button>
            <div className="col-span-2 flex overflow-hidden rounded-2xl border-[3px] border-ink shadow-[3px_3px_0_0_var(--color-ink)] sm:col-span-2">
              <button className="flex flex-1 items-center justify-center gap-2 bg-sky-soft px-3 py-2.5 font-display font-semibold hover:bg-sky" onClick={readFollower}>
                <Eye className="h-5 w-5" /> Read From Follower
              </button>
              <div className="flex border-l-[3px] border-ink">
                {(['f1', 'f2'] as const).map(f => (
                  <button key={f} onClick={() => setReadFrom(f)} aria-pressed={readFrom === f}
                    className={`px-3 font-display font-bold ${readFrom === f ? (f === 'f1' ? 'bg-mint' : 'bg-sky') : 'bg-white text-ink/40'}`}>{f === 'f1' ? 'F1' : 'F2'}</button>
                ))}
              </div>
            </div>
            <button onClick={() => setRyw(r => !r)} aria-pressed={ryw} className={`btn ${ryw ? 'bg-violet text-white' : 'bg-white'}`}>
              <ShieldCheck className="h-5 w-5" /> Read-Your-Writes: {ryw ? 'ON' : 'OFF'}
            </button>
            <button className="btn bg-sun-soft" onClick={loadExample}><Sparkles className="h-5 w-5" /> Load 95 vs 87 example</button>
            <button className="btn bg-white" onClick={resetLab}><RotateCcw className="h-5 w-5" /> Reset Lab</button>
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex flex-col gap-5">
          <ResultCard result={result} />

          <div className="card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold"><Target className="h-5 w-5" /> Missions</h3>
              <span className="chip bg-mint">{missionsDone}/{MISSIONS.length}</span>
            </div>
            <ol className="flex flex-col gap-1.5">
              {MISSIONS.map((m, i) => (
                <li key={m.id} className={`flex items-start gap-2 rounded-xl px-2 py-1.5 text-sm font-bold ${mission[m.id] ? 'bg-mint-soft text-ink/60 line-through' : ''}`}>
                  {mission[m.id] ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" /> : <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 border-ink text-[9px]">{i + 1}</span>}
                  {m.text}
                </li>
              ))}
            </ol>
            {missionsDone === MISSIONS.length && <div className="mt-3 rounded-xl border-2 border-ink bg-sun p-2 text-center font-display font-bold">🏆 Lab complete!</div>}
          </div>
        </div>
      </div>

      {/* EXPLAIN */}
      <AnimatePresence>
        {result?.kind === 'read' && result.value !== result.latest && <StaleExplainer key="stale" r={result} />}
      </AnimatePresence>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <RywCard />
        {/* table */}
        <div className="card overflow-x-auto p-0">
          <div className="border-b-[3px] border-ink bg-mint-soft px-4 py-2.5 font-display text-lg font-bold">All data, side by side</div>
          <table className="w-full min-w-[360px] text-left">
            <thead className="font-display text-sm"><tr className="border-b-2 border-ink/15"><th className="px-4 py-2">Student</th><th>Leader</th><th>Follower 1</th><th>Follower 2</th></tr></thead>
            <tbody className="font-mono">
              {STUDENTS.map(s => (
                <tr key={s.id} className={`border-b-2 border-ink/10 last:border-0 ${s.id === student ? 'bg-sun-soft' : ''}`}>
                  <td className="px-4 py-2 text-sm font-bold">{s.id}</td>
                  {(['leader', 'f1', 'f2'] as const).map(n => {
                    const off = grades[n][s.id] !== grades.leader[s.id]
                    return <td key={n} className={`py-2 font-bold ${off ? 'text-coral' : ''}`}>{grades[n][s.id]}{off && ' ⚠'}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* log */}
      <div className="card mt-5 overflow-hidden p-0">
        <div className="flex items-center gap-2 border-b-[3px] border-ink bg-ink px-4 py-2 font-display text-white"><ScrollText className="h-4 w-4" /> Event log <span className="ml-auto text-xs font-sans text-white/50">use this as evidence</span></div>
        <div className="max-h-60 overflow-y-auto bg-[#1F1A3D] p-3 font-mono text-[12.5px] leading-6">
          {logs.map(l => (
            <motion.div key={l.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="text-white/85">
              <span className="text-white/40">{l.t}</span>{' '}
              <span className={l.kind === 'error' ? 'text-coral' : l.kind === 'warn' ? 'text-sun' : l.kind === 'ok' ? 'text-mint' : 'text-sky'}>{l.kind.toUpperCase().padEnd(5)}</span> {l.text}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ResultCard({ result }: { result: Result | null }) {
  return (
    <div className="card overflow-hidden p-0">
      <div className="border-b-[3px] border-ink bg-sky-soft px-4 py-2.5 font-display text-lg font-bold">Last read</div>
      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-5 text-center text-sm font-bold text-ink/50">
            Write a grade, then try a read.
          </motion.div>
        ) : result.kind === 'error' ? (
          <motion.div key="err" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-3 bg-coral-soft p-4">
            <AlertOctagon className="h-7 w-7 shrink-0 text-coral" /><span className="font-bold">{result.text}</span>
          </motion.div>
        ) : (
          <motion.div key={result.n} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-4">
            <div className="flex items-center gap-3">
              <DbIcon role={result.from === 'leader' ? 'leader' : 'follower'} tone={result.from} size={44} bounce={false} />
              <div className="flex-1">
                <div className="text-xs font-extrabold uppercase tracking-wider text-ink/55">{result.student} from {LABEL[result.from]}</div>
                <div className="font-display text-4xl font-bold">{result.value}</div>
              </div>
            </div>
            {result.routed ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl border-2 border-ink bg-violet-soft p-2.5 text-sm font-bold">
                <ShieldCheck className="h-5 w-5 shrink-0" /> {LABEL[result.asked]} was behind, so Read-Your-Writes sent you to the Leader. You see your own write.
              </div>
            ) : result.value === result.latest ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-ink bg-mint-soft p-2.5 text-sm font-bold"><CheckCircle2 className="h-5 w-5" /> Fresh — matches the Leader.</div>
            ) : (
              <div className="mt-3 flex items-start gap-2 rounded-xl border-2 border-ink bg-coral-soft p-2.5 text-sm font-bold">
                <XCircle className="h-5 w-5 shrink-0 text-coral" /> Stale read! Leader has {result.latest}.{result.rywBroken && ` You wrote ${result.written} but saw ${result.value} — Read-Your-Writes broken.`}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function StaleExplainer({ r }: { r: Extract<Result, { kind: 'read' }> }) {
  const frames = [
    { who: 'leader' as NodeId, status: 'up' as const, title: 'Leader gets the write', val: r.latest, ok: true },
    { who: 'f1' as NodeId, status: 'up' as const, title: 'Follower 1 copies it', val: r.latest, ok: true },
    { who: 'f2' as NodeId, status: 'lag' as const, title: 'Follower 2 is still waiting', val: r.value, ok: false },
  ]
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card mt-5 bg-coral-soft p-5">
      <h3 className="mb-4 flex items-center gap-2 text-2xl font-bold"><BookOpenCheck className="h-6 w-6" /> Why did you get a stale read?</h3>
      <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
        {frames.map((f, i) => (
          <div key={f.title} className="flex flex-1 flex-col items-center gap-2 md:flex-row">
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.35 }}
              className={`flex w-full flex-1 items-center gap-3 rounded-2xl border-2 border-ink p-3 ${f.ok ? 'bg-white' : 'bg-sun-soft'}`}>
              <DbIcon role={f.who === 'leader' ? 'leader' : 'follower'} tone={f.who} status={f.status} size={40} bounce={false} />
              <div>
                <div className="text-xs font-extrabold text-ink/55">t{i + 1}</div>
                <div className="font-display font-bold leading-tight">{f.title}</div>
                <div className={`font-mono font-bold ${f.ok ? 'text-ink' : 'text-coral'}`}>{f.val}{!f.ok && ' (old)'}</div>
              </div>
            </motion.div>
            {i < frames.length - 1 && <span className="rotate-90 text-2xl font-black md:rotate-0">→</span>}
          </div>
        ))}
      </div>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-4 rounded-2xl border-2 border-ink bg-white p-3 font-bold">
        👀 You read {LABEL[r.from]} at t3 — before the update arrived. Replication is <u>asynchronous</u>: the Leader doesn’t wait for Followers. That gap is <b>replication lag</b>.
      </motion.p>
    </motion.div>
  )
}

function RywCard() {
  return (
    <div className="card bg-violet-soft p-5">
      <h3 className="mb-3 flex items-center gap-2 text-xl font-bold"><ShieldCheck className="h-5 w-5" /> Read-Your-Writes</h3>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border-2 border-ink bg-white p-3">
          <div className="chip mb-2 bg-coral text-white">OFF</div>
          <div className="text-sm font-bold">You write 95 → read a lagging Follower → see <span className="text-coral">87</span> 😕</div>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-white p-3">
          <div className="chip mb-2 bg-mint">ON</div>
          <div className="text-sm font-bold">You write 95 → your read is sent to the Leader → see <span className="text-ink">95</span> 🙂</div>
        </div>
      </div>
      <p className="mt-3 text-sm font-bold text-ink/70">Try it: lag on → write → read F2 with RYW off, then on.</p>
    </div>
  )
}
