import { motion } from 'framer-motion'
import { BookOpen, Check, ClipboardCopy, CloudCheck, Download, FileText, HelpCircle, Lightbulb, Wrench } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Section } from '../../components/ui'
import { GLOSSARY } from '../../data/project'
import { useProgress, type Report } from '../../store/progress'
import { scenario } from '../../data/failures'

const QS: { k: keyof Report; q: string; example: string; tip: string; icon: typeof HelpCircle; soft: string }[] = [
  { k: 'what', q: 'What happened?', example: 'After we wrote 95 to the Leader, Follower 2 still returned 87 for about 9 seconds.', tip: 'Describe what you saw, with real values and times from your logs.', icon: HelpCircle, soft: 'bg-sky-soft' },
  { k: 'why', q: 'Why did it happen?', example: 'Replication is asynchronous, so the Leader did not wait for Follower 2. Follower 2 was lagging.', tip: 'Name the cause, not the symptom. Which part of the design allowed it?', icon: Lightbulb, soft: 'bg-sun-soft' },
  { k: 'solution', q: 'What was the solution?', example: 'Right after a user writes, we send their reads to the Leader (Read-Your-Writes).', tip: 'Say what you changed or did, and how you checked it worked (your “after” evidence).', icon: Wrench, soft: 'bg-mint-soft' },
  { k: 'concepts', q: 'Which course concepts were used?', example: 'Leader, Follower, Replication Lag, Stale Read, Read-Your-Writes.', tip: 'Tap the terms below, then add one short line on where each one appeared.', icon: BookOpen, soft: 'bg-violet-soft' },
]
const ONE_PAGE = 450

export default function ExplainStep() {
  const p = useProgress()
  const [copied, setCopied] = useState(false)
  const words = Object.values(p.report).join(' ').trim().split(/\s+/).filter(Boolean).length
  const failure = scenario(p.failure)
  const text = `Replicated Grades Store — Report${failure ? ` (failure tested: ${failure.name})` : ''}\n\n` +
    QS.map(x => `${x.q}\n${p.report[x.k] || '—'}`).join('\n\n')
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* blocked */ } }
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    const a = document.createElement('a'); a.href = url; a.download = 'replicated-grades-report.txt'; a.click()
    URL.revokeObjectURL(url)
  }
  const addConcept = (t: string) => {
    const cur = p.report.concepts
    if (cur.toLowerCase().includes(t.toLowerCase())) return
    p.setReport('concepts', cur ? `${cur.replace(/[,\s]+$/, '')}, ${t}` : t)
  }
  const pct = Math.min(100, (words / ONE_PAGE) * 100)

  return (
    <Section title="One-page report builder" icon={FileText}>
      <div className="mb-3 rounded-2xl border-2 border-ink bg-white px-4 py-2.5 font-display text-lg font-semibold">
        Report title: Replicated Grades Store — {failure ? `${failure.name} test` : <Link to="/journey/break" className="font-sans text-base font-bold underline">pick your failure in Step 3</Link>}
      </div>
      <p className="mb-4 text-sm font-bold text-ink/60">Write it in your own words — the examples show the idea, not text to copy.</p>
      <div className="mb-4 flex flex-wrap items-center gap-4 rounded-3xl border-[3px] border-ink bg-white p-4">
        <div className="relative h-16 w-16">
          <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
            <circle cx="18" cy="18" r="15" fill="none" stroke="#1F1A3D18" strokeWidth="5" />
            <motion.circle cx="18" cy="18" r="15" fill="none" stroke={words > ONE_PAGE ? '#FF7A6B' : '#3CCFB4'} strokeWidth="5" strokeLinecap="round"
              strokeDasharray="94.2" animate={{ strokeDashoffset: 94.2 - (94.2 * pct) / 100 }} />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-xs font-extrabold">{words}</span>
        </div>
        <div className="flex-1">
          <div className={`font-display text-lg font-bold ${words > ONE_PAGE ? 'text-coral' : ''}`}>{words > ONE_PAGE ? `Over one page by ${words - ONE_PAGE} words — trim it` : `${words} / ~${ONE_PAGE} words`}</div>
          <div className="flex items-center gap-1.5 text-sm font-bold text-ink/60"><CloudCheck className="h-4 w-4" /> Auto-saved in this browser{p.savedAt ? ` · ${new Date(p.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}</div>
        </div>
        <div className="flex gap-2">
          <button className="btn bg-sun" onClick={copy}>{copied ? <><Check className="h-4 w-4" /> Copied</> : <><ClipboardCopy className="h-4 w-4" /> Copy Report</>}</button>
          <button className="btn bg-white" onClick={download}><Download className="h-4 w-4" /> Download TXT</button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {QS.map(x => (
          <div key={x.k} className={`card ${x.soft} p-4`}>
            <label htmlFor={`r-${x.k}`} className="mb-2 flex items-center gap-2 font-display text-lg font-bold"><x.icon className="h-5 w-5" strokeWidth={2.5} /> {x.q}</label>
            <p className="mb-2 flex items-start gap-1.5 text-xs font-bold text-ink/65"><Lightbulb className="h-3.5 w-3.5 shrink-0" /> {x.tip}</p>
            <textarea id={`r-${x.k}`} rows={4} value={p.report[x.k]} onChange={e => p.setReport(x.k, e.target.value)} placeholder="Write here…"
              className="input resize-y font-semibold placeholder:text-ink/35" />
            <details className="mt-2 text-xs font-bold text-ink/60"><summary className="cursor-pointer">See a short example</summary><p className="mt-1 rounded-lg bg-white/70 p-2 italic">{x.example}</p></details>
            {x.k === 'concepts' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {GLOSSARY.map(g => {
                  const used = p.report.concepts.toLowerCase().includes(g.term.toLowerCase())
                  return <button key={g.id} onClick={() => addConcept(g.term)} className={`chip ${used ? 'bg-mint' : 'bg-white hover:bg-sun-soft'}`}>{used ? '✓' : '+'} {g.term}</button>
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  )
}
