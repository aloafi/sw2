import { AnimatePresence, motion } from 'framer-motion'
import { Bomb, Hourglass, PackageX, Power, RotateCcw, Unplug, Wrench, Zap } from 'lucide-react'
import { useState } from 'react'
import type { DbStatus } from '../../components/DbIcon'
import Stage, { type LinkState, type NodeId } from '../../components/Stage'
import { Section } from '../../components/ui'
import { useProgress } from '../../store/progress'

type Phase = 'before' | 'broken' | 'fixed'

interface Scenario {
  id: string
  name: string
  icon: typeof Power
  color: string
  soft: string
  status: Partial<Record<NodeId, DbStatus>>
  links: Partial<Record<'f1' | 'f2', LinkState>>
  values: Record<NodeId, string>
  symptom: string
  trigger: { notebook: string; docker: string }
  fix: string
  concepts: string[]
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'crash', name: 'Crash', icon: Power, color: 'bg-coral', soft: 'bg-coral-soft',
    status: { leader: 'down' }, links: { f1: 'off', f2: 'off' }, values: { leader: '✖', f1: '87', f2: '87' },
    symptom: 'The Leader dies. New grades are rejected; Followers still answer with the last value.',
    trigger: { notebook: 'leader_alive = False  # write_grade() now raises', docker: 'docker compose stop leader' },
    fix: 'Restart the Leader and replay the log (or promote a Follower).', concepts: ['Crash Recovery', 'Failover'],
  },
  {
    id: 'lag', name: 'Replication Lag', icon: Hourglass, color: 'bg-sun', soft: 'bg-sun-soft',
    status: { f2: 'lag' }, links: { f2: 'slow' }, values: { leader: '95', f1: '95', f2: '87' },
    symptom: 'Follower 2 is slow. Reading from it returns the old grade.',
    trigger: { notebook: 'replicate(followers[1], lag_seconds=10)', docker: 'docker compose pause follower2' },
    fix: 'Read your own writes from the Leader, or wait until the Follower catches up.', concepts: ['Replication Lag', 'Stale Read', 'Read-Your-Writes'],
  },
  {
    id: 'cut', name: 'Network Cut', icon: Unplug, color: 'bg-sky', soft: 'bg-sky-soft',
    status: { f2: 'cut' }, links: { f2: 'cut' }, values: { leader: '95', f1: '95', f2: '87' },
    symptom: 'Follower 2 is alive but unreachable. It falls further behind with every write.',
    trigger: { notebook: '# skip replicate(followers[1]) for a few writes', docker: 'docker network disconnect <project>_default <follower2-container>' },
    fix: 'Reconnect. The Follower resumes from its last log position.', concepts: ['Network Partition', 'Eventual Consistency'],
  },
  {
    id: 'bad', name: 'Bad Release', icon: PackageX, color: 'bg-violet', soft: 'bg-violet-soft',
    status: { leader: 'bad', f1: 'bad', f2: 'bad' }, links: {}, values: { leader: '950', f1: '950', f2: '950' },
    symptom: 'A buggy update writes 950 instead of 95 — and replication copies the mistake everywhere.',
    trigger: { notebook: 'def write_grade(sid, g): ... grade * 10  # the bug', docker: 'Deploy a client that writes grade*10' },
    fix: 'Roll back the release, then restore the last good version from the log.', concepts: ['Replication ≠ Backup', 'Rollback'],
  },
]

export default function BreakStep() {
  const p = useProgress()
  const [sel, setSel] = useState<string>(p.failure || 'lag')
  const [phase, setPhase] = useState<Phase>('before')
  const sc = SCENARIOS.find(s => s.id === sel)!
  const choose = (id: string) => { setSel(id); setPhase('before'); p.setFailure(id) }

  const status = phase === 'broken' ? sc.status : {}
  const links = phase === 'broken' ? sc.links : {}
  const values: Record<NodeId, string> = phase === 'before' ? { leader: '87', f1: '87', f2: '87' } : phase === 'fixed' ? { leader: '95', f1: '95', f2: '95' } : sc.values
  const badge = (id: NodeId) => {
    const v = values[id]
    const bad = phase === 'broken' && v !== values.leader || v === '950' || v === '✖'
    return <motion.span key={`${id}-${v}`} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className={`mt-1 rounded-lg border-2 border-ink px-2 font-mono text-sm font-bold ${bad ? 'bg-coral text-white' : v === '95' ? 'bg-mint' : 'bg-white'}`}>{v}</motion.span>
  }

  return (
    <>
      <Section title="Choose a failure" icon={Bomb}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {SCENARIOS.map(s => (
            <button key={s.id} onClick={() => choose(s.id)} aria-pressed={sel === s.id}
              className={`card flex flex-col items-center gap-2 p-4 text-center transition ${sel === s.id ? `${s.soft} ring-4 ring-ink -translate-y-1` : 'hover:-translate-y-0.5'}`}>
              <span className={`grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-ink ${s.color}`}><s.icon className="h-6 w-6" strokeWidth={2.5} /></span>
              <span className="font-display text-lg font-bold leading-tight">{s.name}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section title={`Test: ${sc.name}`} icon={Zap}>
        <div className="card grid gap-5 p-5 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="mb-3 flex flex-wrap gap-2">
              {(['before', 'broken', 'fixed'] as Phase[]).map((ph, i) => (
                <span key={ph} className={`chip ${phase === ph ? (ph === 'broken' ? 'bg-coral text-white' : ph === 'fixed' ? 'bg-mint' : 'bg-sun') : 'bg-white opacity-50'}`}>{i + 1}. {ph === 'before' ? 'Before' : ph === 'broken' ? 'Failure' : 'After fix'}</span>
              ))}
            </div>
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
          <AnimatePresence mode="wait">
            <motion.div key={sc.id + phase} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-3">
              {phase === 'before' && (
                <div className={`rounded-2xl border-2 border-ink ${sc.soft} p-4`}>
                  <div className="text-xs font-extrabold uppercase tracking-widest text-ink/55">How to trigger it</div>
                  <div className="mt-2 text-xs font-extrabold">Notebook</div>
                  <code className="mt-1 block rounded-lg bg-ink p-2 font-mono text-xs text-white">{sc.trigger.notebook}</code>
                  <div className="mt-2 text-xs font-extrabold">Docker</div>
                  <code className="mt-1 block rounded-lg bg-ink p-2 font-mono text-xs text-white">{sc.trigger.docker}</code>
                  <p className="mt-3 text-sm font-bold">All nodes hold <b>87</b>. Now we write <b>95</b> and break something.</p>
                </div>
              )}
              {phase === 'broken' && (
                <div className="rounded-2xl border-2 border-ink bg-coral-soft p-4">
                  <div className="text-xs font-extrabold uppercase tracking-widest text-coral">What you see</div>
                  <p className="mt-1 font-bold">{sc.symptom}</p>
                  <p className="mt-3 text-sm font-extrabold text-ink/60">📸 Screenshot this + save the log now.</p>
                </div>
              )}
              {phase === 'fixed' && (
                <div className="rounded-2xl border-2 border-ink bg-mint-soft p-4">
                  <div className="text-xs font-extrabold uppercase tracking-widest text-ink/55">The fix</div>
                  <p className="mt-1 font-bold">{sc.fix}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">{sc.concepts.map(c => <span key={c} className="chip bg-white">{c}</span>)}</div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </Section>
    </>
  )
}
