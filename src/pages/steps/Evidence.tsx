import { Camera, Check, ClipboardCopy, ScrollText, Table2, Terminal } from 'lucide-react'
import { useState } from 'react'
import DbIcon from '../../components/DbIcon'
import { Section } from '../../components/ui'

const LOG = [
  ['10:02:11', 'leader', 'INFO', 'write STU-001 grade=87 v1', 'text-mint'],
  ['10:02:11', 'follower1', 'INFO', 'applied v1', 'text-mint'],
  ['10:02:11', 'follower2', 'INFO', 'applied v1', 'text-mint'],
  ['10:03:40', 'tester', 'WARN', 'lag injected on follower2 (10s)', 'text-sun'],
  ['10:03:42', 'leader', 'INFO', 'write STU-001 grade=95 v2', 'text-mint'],
  ['10:03:42', 'follower1', 'INFO', 'applied v2', 'text-mint'],
  ['10:03:43', 'client', 'ERROR', 'read follower2 STU-001 -> 87 (expected 95) STALE', 'text-coral'],
  ['10:03:52', 'follower2', 'INFO', 'caught up: applied v2', 'text-mint'],
  ['10:03:53', 'client', 'INFO', 'read follower2 STU-001 -> 95 OK', 'text-mint'],
]

const SHOTS = [
  { label: 'Before', caption: 'All nodes = 87', st: ['up', 'up', 'up'] as const, v: ['87', '87', '87'] },
  { label: 'During', caption: 'F2 still 87 → stale', st: ['up', 'up', 'lag'] as const, v: ['95', '95', '87'] },
  { label: 'After', caption: 'All nodes = 95', st: ['up', 'up', 'up'] as const, v: ['95', '95', '95'] },
]

const ROWS = ['Leader value', 'Follower 1 value', 'Follower 2 value', 'Writes accepted?', 'Data consistent?']
const INIT: string[][] = [['87', '95', '95'], ['87', '95', '95'], ['87', '87', '95'], ['Yes', 'Yes', 'Yes'], ['Yes', 'No', 'Yes']]

export default function EvidenceStep() {
  const [tab, setTab] = useState<'logs' | 'shots' | 'table'>('logs')
  const [cells, setCells] = useState(INIT)
  const [copied, setCopied] = useState(false)
  const md = `| Metric | Before | During failure | After fix |\n|---|---|---|---|\n${ROWS.map((r, i) => `| ${r} | ${cells[i].join(' | ')} |`).join('\n')}`
  const copy = async () => { try { await navigator.clipboard.writeText(md); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* blocked */ } }

  const tabs = [
    { k: 'logs', label: 'Logs', icon: Terminal, color: 'bg-ink text-white' },
    { k: 'shots', label: 'Screenshots', icon: Camera, color: 'bg-sky' },
    { k: 'table', label: 'Before / After', icon: Table2, color: 'bg-sun' },
  ] as const

  return (
    <Section title="The 3 pieces of evidence" icon={ScrollText}>
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} className={`btn ${tab === t.k ? t.color : 'bg-white'}`} aria-pressed={tab === t.k}>
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'logs' && (
        <div className="card overflow-hidden p-0">
          <div className="border-b-[3px] border-ink bg-ink px-4 py-2 font-mono text-xs text-white/70">replication.log — example (lag test)</div>
          <div className="overflow-x-auto bg-[#1F1A3D] p-4 font-mono text-[12.5px] leading-7">
            {LOG.map((l, i) => (
              <div key={i} className="whitespace-nowrap text-white/85">
                <span className="text-white/40">{l[0]}</span> <span className="text-sky">[{l[1]}]</span> <span className={l[4]}>{l[2]}</span> {l[3]}
              </div>
            ))}
          </div>
          <div className="p-4 text-sm font-bold">Good logs have: <span className="chip bg-mint-soft">time</span> <span className="chip bg-sky-soft">node</span> <span className="chip bg-sun-soft">level</span> <span className="chip bg-violet-soft">version</span></div>
        </div>
      )}

      {tab === 'shots' && (
        <div className="grid gap-4 sm:grid-cols-3">
          {SHOTS.map(s => (
            <div key={s.label} className="card overflow-hidden p-0">
              <div className="flex items-center gap-1.5 border-b-2 border-ink bg-cream px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full bg-coral" /><span className="h-2.5 w-2.5 rounded-full bg-sun" /><span className="h-2.5 w-2.5 rounded-full bg-mint" />
                <span className="ml-auto chip py-0 bg-white">{s.label}</span>
              </div>
              <div className="flex items-end justify-around px-2 pb-2 pt-4">
                {(['leader', 'f1', 'f2'] as const).map((id, i) => (
                  <div key={id} className="flex flex-col items-center">
                    <DbIcon role={id === 'leader' ? 'leader' : 'follower'} tone={id} status={s.st[i]} size={44} bounce={false} />
                    <span className={`mt-1 rounded border-2 border-ink px-1.5 font-mono text-xs font-bold ${s.v[i] !== s.v[0] ? 'bg-coral text-white' : 'bg-white'}`}>{s.v[i]}</span>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-ink px-3 py-2 text-sm font-bold">{s.caption}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'table' && (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[520px] text-left">
            <thead className="border-b-[3px] border-ink bg-sun-soft font-display">
              <tr><th className="px-4 py-2.5">Metric</th><th className="px-3">Before</th><th className="px-3">During failure</th><th className="px-3">After fix</th></tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => (
                <tr key={r} className="border-b-2 border-ink/10">
                  <td className="px-4 py-2 font-bold">{r}</td>
                  {cells[i].map((c, j) => (
                    <td key={j} className="px-2 py-1.5">
                      <input value={c} aria-label={`${r} column ${j + 1}`}
                        onChange={e => setCells(cs => cs.map((row, ri) => ri === i ? row.map((x, ci) => ci === j ? e.target.value : x) : row))}
                        className={`input py-1 font-mono text-sm ${c === 'No' || (i < 3 && c !== cells[0][j]) ? 'bg-coral-soft' : ''}`} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap items-center gap-3 p-4">
            <span className="text-sm font-bold text-ink/60">Edit the cells with your own results, then paste into your report.</span>
            <button onClick={copy} className="btn ml-auto bg-sun">{copied ? <><Check className="h-4 w-4" /> Copied</> : <><ClipboardCopy className="h-4 w-4" /> Copy as Markdown</>}</button>
          </div>
        </div>
      )}
    </Section>
  )
}
