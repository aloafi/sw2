import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Eye, PartyPopper, PencilLine, Play, Rocket, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Stage, { LABEL, POS, type NodeId } from '../components/Stage'
import { STEPS } from '../data/project'
import { useProgress } from '../store/progress'

const EASE = [0.22, 1, 0.36, 1] as const
const JOB: Record<NodeId, string> = {
  leader: 'تستقبل كل الكتابات وتوزّعها.',
  f1: 'تنسخ من الرئيسية وترد على القراءة.',
  f2: 'تنسخ من الرئيسية وترد على القراءة.',
}

export default function HomePage() {
  const { resumePath, started, allDone } = useProgress()
  return (
    <div>
      {/* HERO */}
      <section className="grid items-center gap-10 pt-4 lg:grid-cols-[1fr_1.05fr]">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
          <h1 className="text-5xl font-bold sm:text-6xl">
            مخزن <span className="relative inline-block"><span className="relative z-10">الدرجات</span>
              <motion.span className="absolute inset-x-0 bottom-1 -z-0 h-4 rounded bg-mint/60" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.4, duration: 0.7, ease: EASE }} style={{ originX: 1 }} />
            </span> المنسوخ
          </h1>
          <p className="mt-5 max-w-md text-xl font-medium text-ink/70">ثلاث قواعد بيانات. خرّبها، وشوف كيف ترجع متطابقة.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={resumePath} className="btn bg-violet text-lg text-white">
              {allDone ? <><PartyPopper className="h-5 w-5" /> كفو! خلصت المشروع</> : <><Rocket className="h-5 w-5" /> {started ? 'كمّل من وين وقفت' : 'يلا نبدأ المشروع'}</>}
            </Link>
            <a href="#how" className="btn bg-white text-lg"><Play className="h-5 w-5" /> شوف كيف يشتغل</a>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}>
          <LiveStage />
        </motion.div>
      </section>

      <HowItWorks />

      {/* JOURNEY */}
      <section className="pt-24">
        <Reveal><h2 className="mb-10 text-center text-4xl font-bold">رحلتك في ست خطوات</h2></Reveal>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {STEPS.map((s, i) => (
            <motion.li key={s.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ delay: i * 0.07, duration: 0.6, ease: EASE }}>
              <Link to={`/journey/${s.id}`} className={`card group flex h-full flex-col items-center gap-3 p-5 text-center transition duration-300 hover:-translate-y-1 ${s.soft}`}>
                <span className="text-sm font-bold text-ink/40">{s.num}</span>
                <motion.span whileHover={{ rotate: -6, scale: 1.08 }} className={`grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink ${s.color}`}><s.icon className="h-7 w-7" strokeWidth={2.2} /></motion.span>
                <span className="font-display text-lg font-bold leading-tight">{s.title}</span>
              </Link>
            </motion.li>
          ))}
        </ol>
      </section>
    </div>
  )
}

function Reveal({ children }: { children: React.ReactNode }) {
  return <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, ease: EASE }}>{children}</motion.div>
}

/** Hero: a calm, endless replication loop. Tap a database to see its job. */
function LiveStage() {
  const [sel, setSel] = useState<NodeId>('leader')
  const [v, setV] = useState({ leader: 87, f1: 87, f2: 87 })
  const [wave, setWave] = useState(0)
  useEffect(() => {
    const grades = [95, 91, 98, 87]
    let i = 0
    const t = setInterval(() => {
      const g = grades[i++ % grades.length]
      setV(x => ({ ...x, leader: g }))
      setWave(w => w + 1)
      setTimeout(() => setV(x => ({ ...x, f1: g, f2: g })), 1300)
    }, 3600)
    return () => clearInterval(t)
  }, [])
  const badge = (id: NodeId) => (
    <motion.span key={`${id}-${v[id]}`} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4, ease: EASE }}
      className="mt-1 rounded-lg border-2 border-ink bg-white px-2 font-mono text-sm font-bold">{v[id]}</motion.span>
  )
  return (
    <div className="card p-4 sm:p-6">
      <Stage className="aspect-square sm:aspect-[5/4]" nodes={{
        leader: { onClick: () => setSel('leader'), active: sel === 'leader', badge: badge('leader') },
        f1: { onClick: () => setSel('f1'), active: sel === 'f1', badge: badge('f1') },
        f2: { onClick: () => setSel('f2'), active: sel === 'f2', badge: badge('f2') },
      }}>
        <AnimatePresence>
          {(['f1', 'f2'] as const).map(f => (
            <motion.span key={`${wave}-${f}`} className="absolute z-30 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-sun"
              initial={{ left: `${POS.leader.x}%`, top: `${POS.leader.y + 8}%`, opacity: 0 }}
              animate={{ left: `${POS[f].x}%`, top: `${POS[f].y - 10}%`, opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.3, ease: 'easeInOut' }} />
          ))}
        </AnimatePresence>
      </Stage>
      <AnimatePresence mode="wait">
        <motion.p key={sel} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}
          className="mt-3 rounded-2xl bg-cream px-4 py-3 text-center font-bold">
          <span className="text-violet">{LABEL[sel]}</span> — {JOB[sel]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

const PHASES = [
  { id: 'write', title: 'اكتب', icon: PencilLine, color: 'bg-violet', line: 'الدرجة الجديدة تروح للرئيسية بس.' },
  { id: 'replicate', title: 'انسخ', icon: Share2, color: 'bg-mint', line: 'الرئيسية ترسلها للتابعتين — والثانية ممكن تتأخر.' },
  { id: 'read', title: 'اقرأ', icon: Eye, color: 'bg-sky', line: 'تقرأ من التابعة المتأخرة؟ تطلع لك الدرجة القديمة.' },
] as const
const PHASE_MS = 4200

/** Interactive explainer: plays WRITE → REPLICATE → READ on one stage. Tap a phase to jump. */
function HowItWorks() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => setI(x => (x + 1) % 3), PHASE_MS)
    return () => clearTimeout(t)
  }, [i, paused])
  const ph = PHASES[i]
  const vals: Record<NodeId, number> = i === 0 ? { leader: 95, f1: 87, f2: 87 } : i === 1 ? { leader: 95, f1: 95, f2: 87 } : { leader: 95, f1: 95, f2: 87 }
  const badge = (id: NodeId) => {
    const old = vals[id] !== vals.leader
    return <motion.span key={`${i}-${id}-${vals[id]}`} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className={`mt-1 rounded-lg border-2 border-ink px-2 font-mono text-sm font-bold ${old ? (i === 2 && id === 'f2' ? 'bg-coral text-white' : 'bg-white text-ink/50') : 'bg-mint'}`}>{vals[id]}</motion.span>
  }
  return (
    <section id="how" className="scroll-mt-24 pt-24">
      <Reveal><h2 className="mb-8 text-center text-4xl font-bold">كيف يشتغل؟</h2></Reveal>
      <div className="card mx-auto grid max-w-5xl gap-6 p-5 sm:p-8 lg:grid-cols-[260px_1fr]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="grid grid-cols-3 gap-2 lg:flex lg:flex-col">
          {PHASES.map((p, k) => (
            <button key={p.id} onClick={() => setI(k)} aria-pressed={i === k}
              className={`relative flex min-w-0 flex-col items-center gap-1.5 overflow-hidden rounded-2xl border-2 p-2.5 transition duration-300 sm:flex-row sm:gap-3 sm:p-3 sm:text-start ${i === k ? 'border-ink bg-cream' : 'border-transparent opacity-50 hover:opacity-80'}`}>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink ${p.color}`}><p.icon className="h-5 w-5" /></span>
              <span className="font-display text-base font-bold sm:text-lg">{p.title}</span>
              {i === k && !paused && (
                <motion.span key={`bar-${i}`} className="absolute bottom-0 right-0 h-1 bg-ink/70" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: PHASE_MS / 1000, ease: 'linear' }} />
              )}
            </button>
          ))}
        </div>
        <div>
          <Stage className="aspect-[4/3.4] sm:aspect-[16/10]" size="sm"
            links={{ f1: i === 0 ? 'off' : 'ok', f2: i === 0 ? 'off' : 'slow' }}
            nodes={{
              leader: { badge: badge('leader'), active: i === 0 },
              f1: { badge: badge('f1') },
              f2: { badge: badge('f2'), status: i > 0 ? 'lag' : 'up', active: i === 2 },
            }}>
            <AnimatePresence>
              {i === 0 && (
                <motion.span key="w" className="absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-ink bg-sun px-1.5 font-mono text-xs font-bold"
                  initial={{ left: '92%', top: '10%', opacity: 0 }} animate={{ left: `${POS.leader.x + 9}%`, top: `${POS.leader.y}%`, opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, ease: EASE, delay: 0.3 }}>95</motion.span>
              )}
              {i === 1 && (['f1', 'f2'] as const).map(f => (
                <motion.span key={f} className="absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-ink bg-sun px-1.5 font-mono text-xs font-bold"
                  initial={{ left: `${POS.leader.x}%`, top: `${POS.leader.y + 8}%` }}
                  animate={f === 'f1' ? { left: `${POS.f1.x}%`, top: `${POS.f1.y - 12}%`, opacity: [1, 1, 0] } : { left: `${(POS.leader.x + POS.f2.x) / 2}%`, top: `${(POS.leader.y + POS.f2.y) / 2}%` }}
                  transition={{ duration: f === 'f1' ? 1.3 : 2.6, ease: 'easeInOut' }}>95</motion.span>
              ))}
              {i === 2 && (
                <motion.span key="eye" className="absolute z-30 -translate-x-1/2 -translate-y-1/2 text-3xl" initial={{ left: '6%', top: '50%', opacity: 0 }} animate={{ left: '8%', top: '58%', opacity: 1 }} transition={{ duration: 0.6 }}>👀</motion.span>
              )}
            </AnimatePresence>
          </Stage>
          <AnimatePresence mode="wait">
            <motion.p key={ph.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: EASE }}
              className="mt-2 text-center text-xl font-bold">{ph.line}</motion.p>
          </AnimatePresence>
          <div className="mt-5 text-center">
            <Link to="/lab" className="btn bg-sun">جرّبه بنفسك في المختبر <ArrowLeft className="h-5 w-5" /></Link>
          </div>
        </div>
      </div>
    </section>
  )
}
