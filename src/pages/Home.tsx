import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, BookOpenCheck, Compass, Eye, FlaskConical, LifeBuoy, ListChecks, MousePointerClick, PartyPopper, PencilLine, Rocket, Share2, Trophy, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DbIcon from '../components/DbIcon'
import Stage, { LABEL, POS, type NodeId } from '../components/Stage'
import { STEPS } from '../data/project'
import { useProgress } from '../store/progress'

const INFO: Record<NodeId, { job: string; points: string[] }> = {
  leader: { job: 'تستقبل كل الكتابات، وتوزّع التحديثات على التابعات.', points: ['الوحيدة اللي تقبل الكتابة', 'ترسل كل تغيير للتابعات', 'عندها أحدث بيانات'] },
  f1: { job: 'تستقبل التحديثات، وترد على طلبات القراءة.', points: ['تنسخ كل تغيير من الرئيسية', 'ترد على القراءة', 'ممكن نرقّيها لو الرئيسية طاحت'] },
  f2: { job: 'تستقبل التحديثات، وترد على طلبات القراءة.', points: ['تشيل جزء من القراءات', 'ممكن تتأخر (Lag)', 'وقتها ترد ببيانات قديمة'] },
}

const QUICK = [
  { to: '/lab', label: 'مختبر النسخ', icon: FlaskConical, color: 'bg-sun' },
  { to: '/team', label: 'الفريق والأدوار', icon: Users, color: 'bg-mint' },
  { to: '/progress', label: 'وش أنجزت؟', icon: ListChecks, color: 'bg-sky' },
  { to: '/rubric', label: 'توزيع الدرجات', icon: Trophy, color: 'bg-violet' },
  { to: '/help', label: 'مساعدة', icon: LifeBuoy, color: 'bg-coral' },
]

export default function HomePage() {
  const [sel, setSel] = useState<NodeId | null>('leader')
  const [tick, setTick] = useState(0)
  const { percent, currentStep, resumePath, started, allDone } = useProgress()
  useEffect(() => { const t = setInterval(() => setTick(x => x + 1), 2200); return () => clearInterval(t) }, [])

  return (
    <div>
      {/* HERO */}
      <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <span className="chip mb-4 bg-sun">مشروع جامعي · قواعد البيانات الموزّعة</span>
          <h1 className="text-5xl font-bold leading-[1.25] sm:text-6xl">
            مخزن <span className="relative inline-block"><span className="relative z-10">الدرجات</span><span className="absolute inset-x-0 bottom-1 -z-0 h-4 rounded bg-mint/70" /></span> المنسوخ
          </h1>
          <div className="mt-1 text-sm font-bold text-ink/50" dir="ltr">Replicated Grades Store</div>
          <p className="mt-5 max-w-lg text-lg font-semibold text-ink/75">
            بتبني قاعدة بيانات لها نسخ، وتخرّبها بنفسك، وتكتشف كيف تخلّي البيانات متطابقة في كل النسخ.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={resumePath} className="btn bg-violet text-lg text-white">
              {allDone ? <><PartyPopper className="h-5 w-5" /> كفو! خلصت المشروع</> : <><Rocket className="h-5 w-5" /> {started ? 'كمّل من وين وقفت' : 'يلا نبدأ المشروع'}</>}
            </Link>
            <a href="#how" className="btn bg-white text-lg"><Compass className="h-5 w-5" /> خلّنا نفهم كيف يشتغل</a>
          </div>
          {percent > 0 && currentStep && (
            <p className="mt-4 text-sm font-bold text-ink/60">أنجزت {percent}% · اللي بعده: الخطوة {currentStep.num} — {currentStep.title}</p>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-4 sm:p-6">
          <div className="mb-1 flex items-center gap-2 text-sm font-extrabold text-ink/60"><MousePointerClick className="h-4 w-4" /> اضغط على أي قاعدة</div>
          <Stage
            className="aspect-[4/3]"
            nodes={{
              leader: { onClick: () => setSel('leader'), active: sel === 'leader' },
              f1: { onClick: () => setSel('f1'), active: sel === 'f1' },
              f2: { onClick: () => setSel('f2'), active: sel === 'f2' },
            }}
          >
            {(['f1', 'f2'] as const).map(f => (
              <motion.div
                key={`${f}-${tick}`}
                className="absolute z-10 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-2 border-ink bg-sun text-[10px] font-extrabold"
                initial={{ left: `${POS.leader.x}%`, top: `${POS.leader.y + 6}%`, opacity: 0 }}
                animate={{ left: `${POS[f].x}%`, top: `${POS[f].y - 8}%`, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.6, ease: 'easeInOut' }}
              >
                95
              </motion.div>
            ))}
          </Stage>
          <AnimatePresence mode="wait">
            {sel && (
              <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`mt-3 rounded-2xl border-2 border-ink p-4 ${sel === 'leader' ? 'bg-violet-soft' : sel === 'f1' ? 'bg-mint-soft' : 'bg-sky-soft'}`}>
                <div className="font-display text-lg font-bold">{LABEL[sel]} <span className="text-sm font-semibold text-ink/55" dir="ltr">{sel === 'leader' ? 'Leader' : 'Follower'}</span></div>
                <div className="font-bold">{INFO[sel].job}</div>
                <ul className="mt-2 grid gap-1 sm:grid-cols-3">
                  {INFO[sel].points.map(p => <li key={p} className="flex items-start gap-1.5 text-sm font-bold"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ink" />{p}</li>)}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-24 pt-20">
        <h2 className="mb-2 text-center text-4xl font-bold">كيف يشتغل؟</h2>
        <p className="mb-8 text-center font-bold text-ink/60">ثلاث حركات بس. هذا النظام كله.</p>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: PencilLine, title: 'اكتب', en: 'WRITE', text: 'الدرجة الجديدة تروح للرئيسية بس.', color: 'bg-violet', soft: 'bg-violet-soft' },
            { icon: Share2, title: 'انسخ', en: 'REPLICATE', text: 'الرئيسية تحفظها وترسلها للتابعات.', color: 'bg-mint', soft: 'bg-mint-soft' },
            { icon: Eye, title: 'اقرأ', en: 'READ', text: 'أي نسخة ترد. بس لو التابعة متأخرة، ترد ببيانات قديمة.', color: 'bg-sky', soft: 'bg-sky-soft' },
          ].map((c, i) => (
            <motion.div key={c.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} className={`card ${c.soft} p-6`}>
              <div className="mb-4 flex items-center gap-3">
                <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-[3px] border-ink ${c.color}`}><c.icon className="h-7 w-7" strokeWidth={2.5} /></div>
                <MiniFlow kind={i} />
              </div>
              <h3 className="flex items-baseline gap-2 text-2xl font-bold">{c.title} <span className="text-sm font-semibold text-ink/50" dir="ltr">{c.en}</span></h3>
              <p className="mt-1 font-bold text-ink/70">{c.text}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-3xl border-[3px] border-dashed border-ink bg-sun-soft p-5 text-center sm:flex-row sm:text-start">
          <span className="font-display text-xl font-bold">تبي تشوفه وهو يخرب قدامك؟</span>
          <Link to="/lab" className="btn bg-sun">افتح مختبر النسخ <ArrowLeft className="h-5 w-5" /></Link>
        </div>
      </section>

      {/* JOURNEY */}
      <section className="pt-20">
        <h2 className="mb-2 text-center text-4xl font-bold">رحلة مشروعك</h2>
        <p className="mb-8 text-center font-bold text-ink/60">خطّط ← ابنِ ← خرّبه ← وثّق ← اشرح ← اعرض</p>
        <ol className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center">
          {STEPS.map((s, i) => (
            <motion.li key={s.id} className="flex flex-1 flex-col items-center gap-2 lg:flex-row" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
              <Link to={`/journey/${s.id}`} className={`card group flex w-full flex-1 items-center gap-3 p-3 transition hover:-translate-y-1 lg:flex-col lg:p-4 lg:text-center ${s.soft}`}>
                <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-[3px] border-ink ${s.color}`}><s.icon className="h-6 w-6" strokeWidth={2.5} /></div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-ink/50">الخطوة {s.num} · <span dir="ltr">{s.en}</span></div>
                  <div className="font-display text-lg font-bold leading-tight">{s.title}</div>
                </div>
              </Link>
              {i < STEPS.length - 1 && <ArrowLeft className="h-5 w-5 shrink-0 -rotate-90 lg:rotate-0" strokeWidth={3} />}
            </motion.li>
          ))}
        </ol>
        <div className="mt-6 text-center">
          <Link to="/help" className="inline-flex items-center gap-2 font-bold underline decoration-2 underline-offset-4"><BookOpenCheck className="h-5 w-5" /> المصطلحات جديدة عليك؟ ابدأ من القاموس</Link>
        </div>
      </section>

      {/* QUICK ACCESS */}
      <section className="pt-16">
        <h2 className="mb-5 text-center text-3xl font-bold">روح على طول لـ</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {QUICK.map(q => (
            <Link key={q.to} to={q.to} className="card flex items-center gap-3 p-3 transition hover:-translate-y-1">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink ${q.color}`}><q.icon className="h-5 w-5" strokeWidth={2.5} /></span>
              <span className="font-display font-bold leading-tight">{q.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

/** Tiny looping illustration for each "How it works" stage. */
function MiniFlow({ kind }: { kind: number }) {
  const pkt = (delay = 0) => (
    <motion.span className="absolute top-1/2 grid h-5 w-6 -translate-y-1/2 place-items-center rounded border-2 border-ink bg-sun text-[9px] font-extrabold"
      initial={{ right: '18%', opacity: 0 }} animate={{ right: ['18%', '62%'], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6, delay }}>95</motion.span>
  )
  return (
    <div className="relative flex h-14 flex-1 items-center justify-between rounded-2xl border-2 border-dashed border-ink/25 bg-white/70 px-2">
      {kind === 0 && <><span className="text-2xl">🧑‍🎓</span>{pkt()}<DbIcon role="leader" size={30} bounce={false} /></>}
      {kind === 1 && <><DbIcon role="leader" size={30} bounce={false} />{pkt()}{pkt(0.3)}<div className="flex"><DbIcon role="follower" tone="f1" size={24} bounce={false} /><DbIcon role="follower" tone="f2" size={24} bounce={false} /></div></>}
      {kind === 2 && <><DbIcon role="follower" tone="f2" status="lag" size={30} bounce={false} /><motion.span className="rounded border-2 border-ink bg-coral px-1 font-mono text-xs font-bold text-white" animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.4 }}>87</motion.span><span className="text-2xl">👀</span></>}
    </div>
  )
}
