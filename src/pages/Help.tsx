import { AnimatePresence, motion } from 'framer-motion'
import { BookA, ChevronDown, LifeBuoy, MessageCircleQuestion } from 'lucide-react'
import { useState } from 'react'
import DbIcon from '../components/DbIcon'
import { Bidi, PageHeader, Section } from '../components/ui'
import { FAQ, GLOSSARY, GLOSSARY_EXAMPLE } from '../data/project'

type GId = (typeof GLOSSARY)[number]['id']

function Mini({ id }: { id: GId }) {
  const db = (tone: 'leader' | 'f1' | 'f2', status: 'up' | 'down' | 'lag' = 'up', s = 34) =>
    <DbIcon role={tone === 'leader' ? 'leader' : 'follower'} tone={tone} status={status} size={s} bounce={false} />
  const arrow = (slow = false) => (
    <svg width="34" height="14" viewBox="0 0 34 14" aria-hidden style={{ transform: 'scaleX(-1)' }}><line x1="2" y1="7" x2="26" y2="7" stroke="#1F1A3D" strokeWidth="3" className={slow ? 'flow-line slow' : 'flow-line'} /><path d="M24 2 L32 7 L24 12 Z" fill="#1F1A3D" /></svg>
  )
  const val = (v: string, bad = false) => <span className={`rounded border-2 border-ink px-1 font-mono text-xs font-bold ${bad ? 'bg-coral text-white' : 'bg-white'}`}>{v}</span>
  switch (id) {
    case 'leader': return <div className="flex items-end gap-1">{db('leader', 'up', 46)}</div>
    case 'follower': return <div className="flex items-center gap-1">{db('leader')}{arrow()}{db('f1', 'up', 40)}</div>
    case 'replication': return <div className="flex items-center gap-1">{db('leader')}{arrow()}<div className="flex">{db('f1', 'up', 28)}{db('f2', 'up', 28)}</div></div>
    case 'lag': return <div className="flex items-center gap-1">{db('leader')}{arrow(true)}{db('f2', 'lag')}</div>
    case 'stale': return <div className="flex items-center gap-2"><div className="flex flex-col items-center">{db('leader', 'up', 30)}{val('95')}</div><div className="flex flex-col items-center">{db('f2', 'lag', 30)}{val('87', true)}</div></div>
    case 'ryw': return <div className="flex items-center gap-1"><span className="text-xl">🧑‍🎓</span>{arrow()}{db('leader')}<span className="text-lg">✓</span></div>
    case 'recovery': return <div className="flex items-center gap-1">{db('leader', 'down', 30)}<span className="text-lg font-black">←</span>{db('leader', 'up', 30)}</div>
  }
}

export default function HelpPage() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div>
      <PageHeader icon={LifeBuoy} color="bg-sky" kicker="علقت؟" title="مساعدة وأسئلة شائعة" sub="إجابات قصيرة، والسبع مصطلحات اللي تحتاجها." />

      <Section title="المصطلحات المهمة" icon={BookA}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GLOSSARY.map((g, i) => (
            <motion.div key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card flex flex-col gap-3 p-5">
              <div className="grid h-20 place-items-center rounded-2xl border-2 border-dashed border-ink/25 bg-cream">
                <Mini id={g.id} />
              </div>
              <div className="font-display text-xl font-bold">{g.ar} <span className="text-sm font-semibold text-ink/55" dir="ltr">{g.term}</span></div>
              <p className="-mt-2 text-sm font-bold text-ink/70"><Bidi>{g.def}</Bidi></p>
              <p className="rounded-xl bg-cream px-3 py-2 text-xs font-bold text-ink/70"><span className="text-ink">مثال:</span> <Bidi>{GLOSSARY_EXAMPLE[g.id]}</Bidi></p>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section title="أسئلة شائعة" icon={MessageCircleQuestion}>
        <div className="grid gap-3 md:grid-cols-2">
          {FAQ.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={f.q} className={`card overflow-hidden p-0 ${isOpen ? 'bg-sun-soft' : ''}`}>
                <button className="flex w-full items-center gap-3 p-4 text-start" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border-2 border-ink bg-white font-display font-bold">?</span>
                  <span className="flex-1 font-display text-lg font-semibold"><Bidi>{f.q}</Bidi></span>
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }}><ChevronDown className="h-5 w-5" /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <p className="px-4 pb-4 ps-15 font-bold text-ink/75"><Bidi>{f.a}</Bidi></p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </Section>
    </div>
  )
}
