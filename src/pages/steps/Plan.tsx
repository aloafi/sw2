import { motion } from 'framer-motion'
import { ArrowRight, Database, FileText, FlaskConical, Layers, Mic, ScrollText, ShieldAlert, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Stage, { POS } from '../../components/Stage'
import { Section } from '../../components/ui'
import { ROLES } from '../../data/project'

const REQS = [
  { icon: Database, title: '3 databases', text: '1 Leader + 2 Followers', color: 'bg-violet-soft' },
  { icon: ShieldAlert, title: 'Fake data only', text: 'Demo IDs and grades', color: 'bg-coral-soft' },
  { icon: FlaskConical, title: 'Break it', text: 'At least one failure test', color: 'bg-sun-soft' },
  { icon: ScrollText, title: 'Evidence', text: 'Logs · screenshots · table', color: 'bg-sky-soft' },
  { icon: FileText, title: '1-page report', text: 'What · why · fix · concepts', color: 'bg-mint-soft' },
  { icon: Mic, title: '5-min talk', text: 'Everyone presents', color: 'bg-violet-soft' },
]

type Layer = 'writes' | 'replication' | 'reads'

export default function PlanStep() {
  const [layers, setLayers] = useState<Record<Layer, boolean>>({ writes: true, replication: true, reads: true })
  const flip = (l: Layer) => setLayers(s => ({ ...s, [l]: !s[l] }))
  return (
    <>
      <Section title="Project requirements" icon={ScrollText}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {REQS.map((r, i) => (
            <motion.div key={r.title} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} className={`card ${r.color} p-4`}>
              <r.icon className="mb-2 h-7 w-7" strokeWidth={2.5} />
              <div className="font-display text-lg font-bold leading-tight">{r.title}</div>
              <div className="text-sm font-bold text-ink/65">{r.text}</div>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section title="Team roles" icon={Users}>
        <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex flex-1 flex-wrap gap-2">
            {ROLES.map(r => (
              <span key={r.id} className={`chip ${r.color} py-1.5 text-sm`}><r.icon className="h-4 w-4" />{r.name}</span>
            ))}
          </div>
          <Link to="/team" className="btn bg-sun shrink-0">Assign roles <ArrowRight className="h-5 w-5" /></Link>
        </div>
        <p className="mt-2 text-sm font-bold text-ink/55">Small team? One person can hold two roles.</p>
      </Section>

      <Section title="System architecture" icon={Layers}>
        <div className="card grid gap-5 p-5 lg:grid-cols-[1fr_260px]">
          <Stage className="aspect-square sm:aspect-[16/10]" links={{ f1: layers.replication ? 'ok' : 'off', f2: layers.replication ? 'ok' : 'off' }}>
            {layers.writes && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute z-10 flex -translate-y-1/2 items-center gap-1" style={{ left: '4%', top: `${POS.leader.y}%` }}>
                <span className="rounded-xl border-2 border-ink bg-violet px-2 py-1 text-xs font-extrabold text-white sm:text-sm">App writes</span>
                <span className="text-xl font-black sm:text-2xl">→</span>
              </motion.div>
            )}
            {layers.reads && (['f1', 'f2'] as const).map(f => (
              <motion.div key={f} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute z-10 -translate-x-1/2 rounded-xl border-2 border-ink bg-sky-soft px-2 py-0.5 text-xs font-extrabold" style={{ left: `${POS[f].x}%`, top: '93%' }}>
                ↓ reads
              </motion.div>
            ))}
          </Stage>
          <div className="flex flex-col gap-2">
            <div className="text-sm font-extrabold text-ink/60">Your diagram must show:</div>
            {([
              ['writes', 'Writes go to the Leader', 'bg-violet', 'bg-violet-soft'],
              ['replication', 'Leader → Followers copies', 'bg-mint', 'bg-mint-soft'],
              ['reads', 'Where reads are served', 'bg-sky', 'bg-sky-soft'],
            ] as const).map(([k, label, c, soft]) => (
              <button key={k} onClick={() => flip(k)} className={`flex items-center gap-3 rounded-2xl border-2 border-ink p-3 text-left font-bold transition ${layers[k] ? soft : 'bg-white opacity-60'}`}>
                <span className={`h-5 w-9 rounded-full border-2 border-ink p-0.5 transition ${layers[k] ? c : 'bg-white'}`}>
                  <motion.span layout className={`block h-3 w-3 rounded-full bg-ink ${layers[k] ? 'ml-auto' : ''}`} />
                </span>
                {label}
              </button>
            ))}
            <p className="mt-1 text-xs font-bold text-ink/55">Toggle each layer to check your own drawing has it.</p>
          </div>
        </div>
      </Section>
    </>
  )
}
