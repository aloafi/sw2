import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ClipboardList, Network, Plus, Trash2, UserPlus, Users } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState, PageHeader, Section } from '../components/ui'
import { ROLES, STEPS, TASKS } from '../data/project'
import { MEMBER_COLORS, useProgress } from '../store/progress'

export default function TeamPage() {
  const p = useProgress()
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const [colorFor, setColorFor] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const add = () => {
    const n = name.trim()
    if (!n) return
    if (p.members.some(m => m.name.toLowerCase() === n.toLowerCase())) { setErr(`${n} is already in the team.`); return }
    p.addMember(n); setName(''); setErr('')
  }
  const rolesOf = (id: string) => ROLES.filter(r => (p.roleAssign[r.id] ?? []).includes(id))
  const tasksOf = (id: string) => TASKS.filter(t => (p.taskAssign[t.id] ?? []).includes(id))
  const unassignedTasks = TASKS.filter(t => !(p.taskAssign[t.id] ?? []).some(id => p.member(id)))
  const emptyRoles = ROLES.filter(r => !(p.roleAssign[r.id] ?? []).some(id => p.member(id)))

  return (
    <div>
      <PageHeader icon={Users} color="bg-mint" kicker="Who does what" title="Team Roles" sub="Add your team → give roles → hand out tasks." />

      <Section title="1 · Your team" icon={UserPlus}>
        <div className="card p-4">
          <form className="flex gap-2" onSubmit={e => { e.preventDefault(); add() }}>
            <input ref={inputRef} className="input" placeholder="Team member name" value={name} onChange={e => { setName(e.target.value); setErr('') }} maxLength={30} aria-label="Team member name" />
            <button className="btn shrink-0 bg-mint" type="submit" disabled={!name.trim()}><Plus className="h-5 w-5" /> Add</button>
          </form>
          {err && <p className="mt-2 text-sm font-bold text-coral">{err}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <AnimatePresence>
              {p.members.map(m => (
                <motion.span key={m.id} layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="relative">
                  <span className="chip py-1.5 pl-1.5 text-sm" style={{ background: m.color }}>
                    <button onClick={() => setColorFor(c => (c === m.id ? null : m.id))} className="grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-white text-xs font-extrabold" aria-label={`Change colour for ${m.name}`} title="Change colour">
                      {m.name[0]?.toUpperCase()}
                    </button>
                    {m.name}
                    <button onClick={() => p.removeMember(m.id)} className="ml-1 rounded-full p-1 hover:bg-white/60" aria-label={`Remove ${m.name}`}><Trash2 className="h-3.5 w-3.5" /></button>
                  </span>
                  {colorFor === m.id && (
                    <span className="absolute left-0 top-full z-20 mt-1 flex gap-1 rounded-xl border-2 border-ink bg-white p-1.5 shadow-[3px_3px_0_0_var(--color-ink)]">
                      {MEMBER_COLORS.map(c => (
                        <button key={c} onClick={() => { p.setMemberColor(m.id, c); setColorFor(null) }} className={`h-6 w-6 rounded-full border-2 border-ink ${m.color === c ? 'ring-2 ring-ink ring-offset-1' : ''}`} style={{ background: c }} aria-label={`Colour ${c}`} />
                      ))}
                    </span>
                  )}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          {p.members.length > 0 && <p className="mt-2 text-xs font-bold text-ink/50">Tip: tap a member’s initial to change their colour.</p>}
        </div>
        {p.members.length === 0 && (
          <div className="mt-4">
            <EmptyState icon={UserPlus} title="No team members yet" text="Add everyone in your group. Their names will appear in roles, tasks and the presentation plan."
              action={<button className="btn bg-mint" onClick={() => inputRef.current?.focus()}><Plus className="h-5 w-5" /> Add Team Member</button>} />
          </div>
        )}
      </Section>

      {p.members.length > 0 && (
        <>
          <Section title="2 · Roles" icon={Users}>
            <p className="-mt-2 mb-3 text-sm font-bold text-ink/60">Tap names to give a role. One person can hold several roles.</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ROLES.map(r => {
                const assigned = p.roleAssign[r.id] ?? []
                return (
                  <div key={r.id} className="card flex flex-col p-5">
                    <div className="mb-3 flex items-center gap-3">
                      <div className={`grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-ink ${r.color}`}><r.icon className="h-6 w-6" strokeWidth={2.5} /></div>
                      <div>
                        <div className="font-display text-xl font-bold">{r.name}</div>
                        <div className="flex gap-1">{r.steps.map(s => { const st = STEPS.find(x => x.id === s)!; return <Link key={s} to={`/journey/${s}`} className={`chip py-0 ${st.soft}`}>Step {st.num}</Link> })}</div>
                      </div>
                    </div>
                    <p className="mb-3 flex-1 text-sm font-bold text-ink/70">{r.does}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.members.map(m => {
                        const on = assigned.includes(m.id)
                        return (
                          <button key={m.id} onClick={() => p.toggleRole(r.id, m.id)} aria-pressed={on}
                            className={`chip py-1 transition ${on ? '' : 'bg-white opacity-60 hover:opacity-100'}`} style={on ? { background: m.color } : undefined}>
                            {on ? '✓' : '+'} {m.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>

          <Section title="3 · Tasks" icon={ClipboardList}>
            <p className="-mt-2 mb-3 text-sm font-bold text-ink/60">Tap names to assign. A task can have more than one owner.</p>
            <div className="grid gap-4 md:grid-cols-2">
              {STEPS.map(s => (
                <div key={s.id} className="card overflow-hidden p-0">
                  <div className={`flex items-center gap-2 border-b-[3px] border-ink ${s.soft} px-4 py-2.5`}>
                    <s.icon className="h-5 w-5" strokeWidth={2.5} />
                    <span className="font-display text-lg font-bold">Step {s.num} · {s.title}</span>
                  </div>
                  <div className="flex flex-col divide-y-2 divide-ink/10">
                    {TASKS.filter(t => t.step === s.id).map(t => {
                      const owners = p.taskAssign[t.id] ?? []
                      return (
                        <div key={t.id} className="px-4 py-2.5">
                          <div className={`mb-1.5 text-sm font-bold ${p.done[t.id] ? 'text-ink/45 line-through' : ''}`}>{t.label}</div>
                          <div className="flex flex-wrap gap-1">
                            {p.members.map(m => {
                              const on = owners.includes(m.id)
                              return (
                                <button key={m.id} onClick={() => p.toggleTaskMember(t.id, m.id)} aria-pressed={on} aria-label={`${on ? 'Unassign' : 'Assign'} ${m.name}: ${t.label}`}
                                  className={`chip py-0.5 text-[11px] ${on ? '' : 'bg-white opacity-50 hover:opacity-100'}`} style={on ? { background: m.color } : undefined}>
                                  {on ? '✓' : '+'} {m.name}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="4 · Who does what" icon={Network}>
            <div className="mb-3 flex flex-wrap gap-2">
              <span className={`chip ${emptyRoles.length ? 'bg-sun' : 'bg-mint'}`}>{emptyRoles.length ? `${emptyRoles.length} role${emptyRoles.length > 1 ? 's' : ''} without anyone` : '✓ Every role covered'}</span>
              <span className={`chip ${unassignedTasks.length ? 'bg-sun' : 'bg-mint'}`}>{unassignedTasks.length ? `${unassignedTasks.length} task${unassignedTasks.length > 1 ? 's' : ''} unassigned` : '✓ Every task has an owner'}</span>
            </div>
            <div className="flex flex-col gap-3">
              {p.members.map(m => {
                const rs = rolesOf(m.id), ts = tasksOf(m.id)
                return (
                  <div key={m.id} className="card grid gap-3 p-4 md:grid-cols-[180px_auto_1fr_auto_1.4fr] md:items-center">
                    <div className="flex items-center gap-2">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-[3px] border-ink font-display text-lg font-bold" style={{ background: m.color }}>{m.name[0]?.toUpperCase()}</span>
                      <span className="font-display text-lg font-bold">{m.name}</span>
                    </div>
                    <ArrowRight className="hidden h-5 w-5 md:block" strokeWidth={3} />
                    <div className="flex flex-wrap gap-1">
                      {rs.length ? rs.map(r => <span key={r.id} className={`chip ${r.color}`}><r.icon className="h-3.5 w-3.5" />{r.name}</span>) : <span className="text-sm font-bold text-ink/45">No role yet</span>}
                    </div>
                    <ArrowRight className="hidden h-5 w-5 md:block" strokeWidth={3} />
                    <ul className="flex flex-col gap-0.5">
                      {ts.length ? ts.map(t => <li key={t.id} className={`text-sm font-bold ${p.done[t.id] ? 'text-ink/45 line-through' : ''}`}>• {t.label}</li>) : <li className="text-sm font-bold text-ink/45">No tasks yet</li>}
                    </ul>
                  </div>
                )
              })}
            </div>
          </Section>
        </>
      )}
    </div>
  )
}
