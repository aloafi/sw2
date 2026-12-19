import { Camera, Check, CheckCircle2, ClipboardCopy, RotateCcw, ScrollText, Table2, Terminal, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import DbIcon from '../../components/DbIcon'
import { Section } from '../../components/ui'
import { SCENARIOS, scenario, type LogLevel } from '../../data/failures'
import { useProgress } from '../../store/progress'

const ROWS = ['Leader value', 'Follower 1 value', 'Follower 2 value', 'Writes accepted?', 'Data consistent?']
const LVL: Record<LogLevel, string> = { INFO: 'text-sky', OK: 'text-mint', WARN: 'text-sun', ERROR: 'text-coral' }

export default function EvidenceStep() {
  const p = useProgress()
  const sc = scenario(p.failure) ?? SCENARIOS[1]
  const [tab, setTab] = useState<'logs' | 'shots' | 'table'>('logs')
  const [copied, setCopied] = useState(false)
  const cells = p.evidence
  const md = `| Metric | Before | During failure | After fix |\n|---|---|---|---|\n${ROWS.map((r, i) => `| ${r} | ${cells[i].join(' | ')} |`).join('\n')}`
  const copy = async () => { try { await navigator.clipboard.writeText(md); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* blocked */ } }
  const loadExample = () => sc.table.forEach((row, r) => row.forEach((v, c) => p.setEvidenceCell(r, c, v)))

  const isBad = (i: number, j: number) => {
    const c = cells[i][j].trim().toLowerCase()
    if (i < 3) return c !== cells[0][j].trim().toLowerCase() || c === 'down'
    return c.startsWith('no') || c.includes('wrong')
  }

  const tabs = [
    { k: 'logs', label: 'Logs', icon: Terminal, color: 'bg-ink text-white', task: 'e1' },
    { k: 'shots', label: 'Screenshots', icon: Camera, color: 'bg-sky', task: 'e2' },
    { k: 'table', label: 'Before / After', icon: Table2, color: 'bg-sun', task: 'e3' },
  ] as const

  const Collected = ({ task, label }: { task: string; label: string }) => (
    <button onClick={() => p.toggle(task)} aria-pressed={!!p.done[task]} className={`btn ${p.done[task] ? 'bg-mint' : 'bg-white'}`}>
      {p.done[task] ? <><CheckCircle2 className="h-4 w-4" /> {label} collected</> : <>Mark: I saved my {label.toLowerCase()}</>}
    </button>
  )

  return (
    <Section title="The 3 pieces of evidence" icon={ScrollText}>
      <div className={`mb-4 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink ${sc.soft} px-4 py-2.5 text-sm font-bold`}>
        <sc.icon className="h-4 w-4" /> Examples below are for <b>{sc.name}</b>.
        {!p.failure && <Link to="/journey/break" className="underline">Pick your failure in Step 3 →</Link>}
      </div>

      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {tabs.map(t => (
          <button key={t.k} role="tab" aria-selected={tab === t.k} onClick={() => setTab(t.k)} className={`btn ${tab === t.k ? t.color : 'bg-white'}`}>
            <t.icon className="h-4 w-4" /> {t.label} {p.done[t.task] && <Check className="h-4 w-4" strokeWidth={3} />}
          </button>
        ))}
      </div>

      {tab === 'logs' && (
        <div className="card overflow-hidden p-0">
          <div className="border-b-[3px] border-ink bg-ink px-4 py-2 font-mono text-xs text-white/70">replication.log — example ({sc.name.toLowerCase()} test)</div>
          <div className="overflow-x-auto bg-[#1F1A3D] p-4 font-mono text-[12.5px] leading-7">
            <div className="whitespace-nowrap text-white/40">TIME     DATABASE    STATUS VERSION EVENT</div>
            {sc.log.map((l, i) => (
              <div key={i} className="whitespace-nowrap text-white/85">
                <span className="text-white/40">{l[0]}</span>{' '}
                <span className="inline-block w-24 text-sky">{l[1]}</span>
                <span className={`inline-block w-14 ${LVL[l[3]]}`}>{l[3]}</span>
                <span className="inline-block w-14 text-white/60">{l[4]}</span>
                {l[2]}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 p-4 text-sm font-bold">
            Every line needs: <span className="chip bg-mint-soft">time</span><span className="chip bg-sky-soft">database</span><span className="chip bg-coral-soft">event</span><span className="chip bg-sun-soft">status</span><span className="chip bg-violet-soft">version</span>
            <span className="ml-auto"><Collected task="e1" label="Logs" /></span>
          </div>
          <p className="px-4 pb-4 text-xs font-bold text-ink/55">Tip: the Replication Lab’s event log is a good source if you also demo the simulation.</p>
        </div>
      )}

      {tab === 'shots' && (
        <>
          <p className="mb-3 text-sm font-bold text-ink/60">Take these three screenshots of <b>your own</b> system:</p>
          <div className="grid gap-4 sm:grid-cols-3">
            {sc.shots.map(s => (
              <div key={s.label} className="card overflow-hidden p-0">
                <div className="flex items-center gap-1.5 border-b-2 border-ink bg-cream px-3 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-coral" /><span className="h-2.5 w-2.5 rounded-full bg-sun" /><span className="h-2.5 w-2.5 rounded-full bg-mint" />
                  <span className={`chip ml-auto py-0 ${s.label === 'During' ? 'bg-coral text-white' : s.label === 'After' ? 'bg-mint' : 'bg-white'}`}>{s.label}</span>
                </div>
                <div className="flex items-end justify-around px-2 pb-2 pt-4">
                  {(['leader', 'f1', 'f2'] as const).map((id, i) => (
                    <div key={id} className="flex flex-col items-center">
                      <DbIcon role={id === 'leader' ? 'leader' : 'follower'} tone={id} status={s.st[i]} size={44} bounce={false} />
                      <span className={`mt-1 rounded border-2 border-ink px-1.5 font-mono text-xs font-bold ${s.v[i] !== s.v[0] || s.v[i] === '950' || s.v[i] === '✖' ? 'bg-coral text-white' : 'bg-white'}`}>{s.v[i]}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t-2 border-ink px-3 py-2 text-sm font-bold">{s.caption}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end"><Collected task="e2" label="Screenshots" /></div>
        </>
      )}

      {tab === 'table' && (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[540px] text-left">
            <thead className="border-b-[3px] border-ink bg-sun-soft font-display">
              <tr><th className="px-4 py-2.5">Metric</th><th className="px-3">Before</th><th className="px-3">During failure</th><th className="px-3">After fix</th></tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => (
                <tr key={r} className="border-b-2 border-ink/10">
                  <td className="px-4 py-2 font-bold">{r}</td>
                  {cells[i].map((c, j) => (
                    <td key={j} className="px-2 py-1.5">
                      <input value={c} aria-label={`${r} — ${['before', 'during failure', 'after fix'][j]}`} onChange={e => p.setEvidenceCell(i, j, e.target.value)}
                        className={`input py-1 font-mono text-sm ${isBad(i, j) ? 'bg-coral-soft' : 'bg-mint-soft'}`} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap items-center gap-2 p-4">
            <span className="mr-auto text-sm font-bold text-ink/60">Type your own results. <span className="text-coral">Red</span> = differs from the Leader / problem, <span className="text-ink">green</span> = matches. Saved automatically.</span>
            <button onClick={loadExample} className="btn bg-white"><Wand2 className="h-4 w-4" /> Fill {sc.name} example</button>
            <button onClick={p.resetEvidence} className="btn bg-white px-3" aria-label="Reset table"><RotateCcw className="h-4 w-4" /></button>
            <button onClick={copy} className="btn bg-sun">{copied ? <><Check className="h-4 w-4" /> Copied</> : <><ClipboardCopy className="h-4 w-4" /> Copy as Markdown</>}</button>
            <Collected task="e3" label="Table" />
          </div>
        </div>
      )}
    </Section>
  )
}
