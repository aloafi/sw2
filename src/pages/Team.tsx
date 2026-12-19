import { AnimatePresence, motion } from 'framer-motion'
import { ClipboardList, Plus, Trash2, UserPlus, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, Section } from '../components/ui'
import { ROLES, STEPS, TASKS } from '../data/project'
import { useProgress } from '../store/progress'

export default function TeamPage() {
  const p = useProgress()
  const [name, setName] = useState('')
  const add = () => { const n = name.trim(); if (!n || p.members.some(m => m.name.toLowerCase() === n.toLowerCase())) return; p.addMember(n); setName('') }

  return (
    <div>
      <PageHeader icon={Users} color="bg-mint" kicker="Who does what" title="Team Roles" sub="Add your team, give everyone a role, then hand out the tasks." />

      <Section title="1 · Your team" icon={UserPlus}>
        <div className="card p-4">
          <form className="flex gap-2" onSubmit={e => { e.preventDefault(); add() }}>
            <input className="input" placeholder="Team member name" value={name} onChange={e => setName(e.target.value)} maxLength={30} aria-label="Team member name" />
            <button className="btn shrink-0 bg-mint" type="submit" disabled={!name.trim()}><Plus className="h-5 w-5" /> Add</button>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            <AnimatePresence>
              {p.members.map(m => (
                <motion.span key={m.id} layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="chip py-1.5 pl-1.5 text-sm" style={{ background: m.color }}>
                  <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-white text-xs font-extrabold">{m.name[0]?.toUpperCase()}</span>
                  {m.name}
                  <button onClick={() => p.removeMember(m.id)} className="ml-1 rounded-full p-0.5 hover:bg-white/60" aria-label={`Remove ${m.name}`}><Trash2 className="h-3.5 w-3.5" /></button>
                </motion.span>
              ))}
            </AnimatePresence>
            {p.members.length === 0 && <span className="text-sm font-bold text-ink/50">No members yet — add the first one above.</span>}
          </div>
        </div>
      </Section>

      <Section title="2 · Roles" icon={Users}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((r, i) => {
            const assigned = p.roleAssign[r.id] ?? []
            return (
              <motion.div key={r.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card flex flex-col p-5">
                <div className="mb-3 flex items-center gap-3">
                  <motion.div whileHover={{ rotate: [0, -10, 10, 0] }} className={`grid h-14 w-14 place-items-center rounded-2xl border-[3px] border-ink ${r.color}`}><r.icon className="h-7 w-7" strokeWidth={2.5} /></motion.div>
                  <div>
                    <div className="font-display text-xl font-bold">{r.name}</div>
                    <div className="flex gap-1">{r.steps.map(s => { const st = STEPS.find(x => x.id === s)!; return <Link key={s} to={`/journey/${s}`} className={`chip py-0 ${st.soft}`}>Step {st.num}</Link> })}</div>
                  </div>
                </div>
                <p className="mb-3 flex-1 text-sm font-bold text-ink/70">{r.does}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.members.length === 0 ? <span className="text-xs font-bold text-ink/45">Add members to assign</span> :
                    p.members.map(m => {
                      const on = assigned.includes(m.id)
                      return (
                        <button key={m.id} onClick={() => p.toggleRole(r.id, m.id)} aria-pressed={on}
                          className={`chip transition ${on ? '' : 'bg-white opacity-50 hover:opacity-100'}`} style={on ? { background: m.color } : undefined}>
                          {on ? '✓' : '+'} {m.name}
                        </button>
                      )
                    })}
                </div>
              </motion.div>
            )
          })}
        </div>
      </Section>

      <Section title="3 · Tasks by step" icon={ClipboardList}>
        <div className="grid gap-4 md:grid-cols-2">
          {STEPS.map(s => (
            <div key={s.id} className="card overflow-hidden p-0">
              <div className={`flex items-center gap-2 border-b-[3px] border-ink ${s.soft} px-4 py-2.5`}>
                <s.icon className="h-5 w-5" strokeWidth={2.5} />
                <span className="font-display text-lg font-bold">Step {s.num} · {s.title}</span>
              </div>
              <div className="flex flex-col divide-y-2 divide-ink/10">
                {TASKS.filter(t => t.step === s.id).map(t => {
                  const m = p.member(p.taskAssign[t.id])
                  return (
                    <div key={t.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5">
                      <span className={`flex-1 text-sm font-bold ${p.done[t.id] ? 'text-ink/45 line-through' : ''}`}>{t.label}</span>
                      <select value={p.taskAssign[t.id] ?? ''} onChange={e => p.assignTask(t.id, e.target.value)} disabled={p.members.length === 0}
                        className="input w-36 py-1 text-sm" style={{ background: m?.color ?? '#fff' }} aria-label={`Assign: ${t.label}`}>
                        <option value="">Unassigned</option>
                        {p.members.map(mm => <option key={mm.id} value={mm.id}>{mm.name}</option>)}
                      </select>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
