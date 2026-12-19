import { motion } from 'framer-motion'
import { ArrowRight, Bomb, Camera, FlaskConical, RotateCcw, Wrench, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Stage, { type NodeId } from '../../components/Stage'
import { Section } from '../../components/ui'
import { SCENARIOS, scenario, type FailureId } from '../../data/failures'
import { useProgress } from '../../store/progress'

type Phase = 'before' | 'broken' | 'fixed'
// keep the old import path working for other files
export { SCENARIOS }

export default function BreakStep() {
  const p = useProgress()
  const [sel, setSel] = useState<FailureId | ''>((scenario(p.failure)?.id ?? '') as FailureId | '')
  const [phase, setPhase] = useState<Phase>('before')
  const sc = sel ? scenario(sel)! : null
  const choose = (id: FailureId) => { setSel(id); setPhase('before'); p.setFailure(id); p.markDone('k1') }

  return (
    <>
      <Section title="Choose a failure" icon={Bomb}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {SCENARIOS.map(s => (
            <button key={s.id} onClick={() => choose(s.id)} aria-pressed={sel === s.id}
              className={`card flex flex-col items-center gap-2 p-4 text-center transition ${sel === s.id ? `${s.soft} -translate-y-1 ring-4 ring-ink` : 'hover:-translate-y-0.5'}`}>
              <span className={`grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-ink ${s.color}`}><s.icon className="h-6 w-6" strokeWidth={2.5} /></span>
              <span className="font-display text-lg font-bold leading-tight">{s.name}</span>
              {sel === s.id && <span className="chip bg-white py-0 text-[11px]">Your choice ✓</span>}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm font-bold text-ink/55">You need at least one. Your choice is saved and used in Evidence, the report and Progress.</p>
      </Section>

      {sc && <Simulation key={sc.id} sc={sc} phase={phase} setPhase={setPhase} />}
    </>
  )
}

function Simulation({ sc, phase, setPhase }: { sc: NonNullable<ReturnType<typeof scenario>>; phase: Phase; setPhase: (p: Phase) => void }) {
  const status = phase === 'broken' ? sc.status : {}
  const links = phase === 'broken' ? sc.links : {}
  const values: Record<NodeId, string> = phase === 'before' ? { leader: '87', f1: '87', f2: '87' } : phase === 'fixed' ? { leader: '95', f1: '95', f2: '95' } : sc.values
  const badge = (id: NodeId) => {
    const v = values[id]
    const bad = (phase === 'broken' && v !== values.leader) || v === '950' || v === '✖'
    return <motion.span key={`${id}-${v}`} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className={`mt-1 rounded-lg border-2 border-ink px-2 font-mono text-sm font-bold ${bad ? 'bg-coral text-white' : v === '95' ? 'bg-mint' : 'bg-white'}`}>{v}</motion.span>
  }
  const panels: { k: Phase; title: string; cls: string; body: React.ReactNode }[] = [
    {
      k: 'before', title: 'BEFORE', cls: 'bg-sun-soft',
      body: (
        <>
          <p className="text-sm font-bold">All nodes hold <b>87</b>. Next we write <b>95</b> and break something.</p>
          <div className="mt-2 text-xs font-extrabold">Trigger it — Notebook</div>
          <code className="mt-1 block overflow-x-auto whitespace-pre rounded-lg bg-ink p-2 font-mono text-xs text-white">{sc.trigger.notebook}</code>
          <div className="mt-2 text-xs font-extrabold">Trigger it — Docker</div>
          <code className="mt-1 block overflow-x-auto whitespace-pre rounded-lg bg-ink p-2 font-mono text-xs text-white">{sc.trigger.docker}</code>
        </>
      ),
    },
    { k: 'broken', title: 'FAILURE', cls: 'bg-coral-soft', body: <><p className="font-bold">{sc.symptom}</p><p className="mt-2 flex items-center gap-1.5 text-sm font-extrabold text-ink/60"><Camera className="h-4 w-4" /> Screenshot this + save the log.</p></> },
    { k: 'fixed', title: 'FIX', cls: 'bg-mint-soft', body: <><p className="font-bold">{sc.fix}</p><div className="mt-2 flex flex-wrap gap-1.5">{sc.concepts.map(c => <span key={c} className="chip bg-white">{c}</span>)}</div></> },
  ]

  return (
    <Section title={`Test: ${sc.name}`} icon={Zap}>
      <div className={`mb-3 rounded-2xl border-2 border-ink ${sc.soft} px-4 py-2.5 font-display text-lg font-semibold`}>{sc.flow}</div>
      <div className="card grid gap-5 p-4 sm:p-5 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <motion.div animate={phase === 'broken' ? { x: [0, -6, 6, -4, 4, 0] } : {}} transition={{ duration: 0.4 }}>
            <Stage className="aspect-square sm:aspect-[16/10]" size="sm" links={links}
              nodes={{ leader: { status: status.leader, badge: badge('leader') }, f1: { status: status.f1, badge: badge('f1') }, f2: { status: status.f2, badge: badge('f2') } }} />
          </motion.div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn bg-coral text-white" disabled={phase === 'broken'} onClick={() => setPhase('broken')}><Bomb className="h-4 w-4" /> Trigger failure</button>
            <button className="btn bg-mint" disabled={phase !== 'broken'} onClick={() => setPhase('fixed')}><Wrench className="h-4 w-4" /> Apply fix</button>
            <button className="btn bg-white" disabled={phase === 'before'} onClick={() => setPhase('before')}><RotateCcw className="h-4 w-4" /> Reset</button>
          </div>
        </div>
        <ol className="flex flex-col gap-2">
          {panels.map((pn, i) => (
            <li key={pn.k} className={`rounded-2xl border-2 border-ink p-3 transition ${phase === pn.k ? `${pn.cls} ring-4 ring-ink/20` : 'bg-white opacity-60'}`}>
              <div className="mb-1 flex items-center gap-2 text-xs font-extrabold tracking-widest"><span className="grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-white">{i + 1}</span>{pn.title}</div>
              {pn.body}
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {sc.inLab && <Link to="/lab" className="btn bg-sun"><FlaskConical className="h-4 w-4" /> Try it yourself in the Lab</Link>}
        <Link to="/journey/evidence" className="btn bg-white">Record the evidence <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </Section>
  )
}
