import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertOctagon, ArrowLeft, BookOpenCheck, CheckCircle2, Clock, Crown, Eraser, Eye, FlaskConical, HeartPulse, Hourglass,
  Info, PencilLine, Power, RotateCcw, ScrollText, ShieldCheck, Sparkles, Target, XCircle,
} from 'lucide-react'
import { useEffect, useReducer, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Celebrate from '../components/Celebrate'
import DbIcon from '../components/DbIcon'
import Stage, { LABEL, POS } from '../components/Stage'
import { Bidi, PageHeader } from '../components/ui'
import { LAB_MISSIONS, STUDENTS } from '../data/project'
import { scenario } from '../data/failures'
import { DB_NAME, initLab, labReducer, TRAVEL_MS, type FollowerId, type LabState, type Level, type NodeId, type ReadResult } from '../lab/engine'
import { useProgress } from '../store/progress'

const LEVEL_CLS: Record<Level, string> = { INFO: 'text-sky', WARN: 'text-sun', ERROR: 'text-coral', SUCCESS: 'text-mint' }

export default function LabPage() {
  const p = useProgress()
  const [s, dispatch] = useReducer(labReducer, undefined, initLab)
  const [student, setStudent] = useState('STU-001')
  const [value, setValue] = useState('95')
  const [readFrom, setReadFrom] = useState<FollowerId>('f2')
  const [party, setParty] = useState(0)
  const timers = useRef(new Map<number, number>())

  // Deliver every flying packet after its travel time. The reducer is the only place values change.
  useEffect(() => {
    for (const pk of s.flying) {
      if (timers.current.has(pk.id)) continue
      timers.current.set(pk.id, window.setTimeout(() => { timers.current.delete(pk.id); dispatch({ type: 'deliver', id: pk.id }) }, pk.delay + TRAVEL_MS))
    }
  }, [s.flying])
  useEffect(() => () => { timers.current.forEach(clearTimeout); timers.current.clear() }, [])

  // Missions are saved in the shared store so Progress sees them too.
  const missionsBefore = useRef(p.missionsDone)
  useEffect(() => {
    if (!s.hits.length) return
    s.hits.forEach(h => p.completeMission(h))
    dispatch({ type: 'ackHits' })
  }, [s.hits, p])
  useEffect(() => {
    if (missionsBefore.current < LAB_MISSIONS.length && p.missionsDone === LAB_MISSIONS.length) setParty(x => x + 1)
    missionsBefore.current = p.missionsDone
  }, [p.missionsDone])

  const reset = () => { timers.current.forEach(clearTimeout); timers.current.clear(); dispatch({ type: 'reset' }) }
  const example = () => { timers.current.forEach(clearTimeout); timers.current.clear(); setStudent('STU-001'); setValue('95'); setReadFrom('f2'); dispatch({ type: 'example' }) }
  const doWrite = () => dispatch({ type: 'write', student, value: value.trim() === '' ? NaN : Number(value) })

  const picked = scenario(p.failure)
  const readRes = s.result?.kind === 'read' ? s.result : null
  const v = (id: NodeId) => s.grades[id][student]
  const badge = (id: NodeId) => {
    const behind = v(id) !== v('leader')
    return (
      <motion.span key={`${id}-${v(id)}-${s.ver[id]}`} initial={{ scale: 0.3 }} animate={{ scale: 1 }}
        className={`mt-1 flex items-baseline gap-1 rounded-xl border-2 border-ink px-2 font-mono font-bold ${id === 'leader' ? (s.leaderUp ? 'bg-white' : 'bg-ink/15') : behind ? 'bg-coral text-white' : 'bg-mint'}`}>
        <span className="text-lg">{v(id)}</span><span className="text-[10px] opacity-70">v{s.ver[id]}</span>
      </motion.span>
    )
  }
  const mid = { x: POS.leader.x + (POS.f2.x - POS.leader.x) * 0.55, y: POS.leader.y + 6 + (POS.f2.y - 8 - POS.leader.y - 6) * 0.55 }

  return (
    <div>
      <Celebrate fire={party} />
      <PageHeader icon={FlaskConical} color="bg-sun" kicker="التجربة الأساسية" title="مختبر النسخ التفاعلي" sub="اكتب درجة، خرّب النظام، وشوف وش يصير." />

      {picked && (
        <div className={`mb-4 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink ${picked.soft} px-4 py-2.5 text-sm font-bold`}>
          <picked.icon className="h-4 w-4 shrink-0" /> العطل اللي اخترته في الخطوة 3: <b>{picked.name}</b>.
          {picked.id === 'lag' && <span>جرّب: شغّل التأخير ← اكتب ← اقرأ من التابعة 2.</span>}
          {picked.id === 'crash' && <span>جرّب: طيّح الرئيسية ← اكتب (بتنرفض) ← رجّع النظام.</span>}
          {!picked.inLab && <span>هذا العطل محاكى في <Link className="underline" to="/journey/break">الخطوة 3</Link>. وهنا تقدر تجرب التأخير والتعطّل.</span>}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* 1. write */}
          <form className="card flex flex-wrap items-end gap-3 p-4" onSubmit={e => { e.preventDefault(); doWrite() }}>
            <label className="flex min-w-[170px] flex-1 flex-col gap-1 text-xs font-extrabold text-ink/60">
              الطالب (وهمي)
              <select className="input text-ink" value={student} onChange={e => setStudent(e.target.value)}>
                {STUDENTS.map(st => <option key={st.id} value={st.id}>{st.id} · {st.name}</option>)}
              </select>
            </label>
            <label className="flex w-28 flex-col gap-1 text-xs font-extrabold text-ink/60">
              الدرجة الجديدة
              <input type="number" inputMode="numeric" min={0} max={100} className="input text-ink" value={value} onChange={e => setValue(e.target.value)} />
            </label>
            <button type="submit" className="btn bg-violet text-white"><PencilLine className="h-5 w-5" /> اكتب الدرجة</button>
          </form>

          {/* 2. stage */}
          <div className="card relative p-3 sm:p-5">
            <div className="absolute start-3 top-3 z-30 flex flex-wrap gap-1.5 sm:start-4 sm:top-4">
              <span className={`chip ${s.leaderUp ? 'bg-mint' : 'bg-coral text-white'}`}><HeartPulse className="h-3.5 w-3.5" /> الرئيسية {s.leaderUp ? 'شغّالة' : 'طايحة'}</span>
              {s.lag && <span className="chip bg-sun"><Hourglass className="h-3.5 w-3.5" /> تأخير على التابعة 2{s.pending.length ? ` · ${s.pending.length} ينتظر` : ''}</span>}
              {s.ryw && <span className="chip bg-violet text-white"><ShieldCheck className="h-3.5 w-3.5" /> RYW شغّال</span>}
            </div>
            <Stage
              className="aspect-[4/5] sm:aspect-[16/9]"
              links={{ f1: s.leaderUp ? 'ok' : 'off', f2: s.lag ? 'slow' : s.leaderUp ? 'ok' : 'off' }}
              nodes={{
                leader: { status: s.leaderUp ? 'up' : 'down', badge: badge('leader'), active: readRes?.from === 'leader' },
                f1: { badge: badge('f1'), active: readRes?.from === 'f1' },
                f2: { status: s.lag ? 'lag' : 'up', badge: badge('f2'), active: readRes?.from === 'f2' },
              }}
            >
              <AnimatePresence>
                {s.flying.map(pk => (
                  <motion.div key={pk.id}
                    className="absolute z-30 grid h-8 min-w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-2 border-ink bg-sun px-1 font-mono text-xs font-extrabold shadow-[0_3px_0_0_var(--color-ink)]"
                    initial={{ left: `${pk.delay ? mid.x : POS.leader.x}%`, top: `${pk.delay ? mid.y : POS.leader.y + 6}%` }}
                    animate={{ left: `${POS[pk.to].x}%`, top: `${POS[pk.to].y - 12}%` }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: TRAVEL_MS / 1000, delay: pk.delay / 1000, ease: 'easeInOut' }}>
                    {pk.value}
                  </motion.div>
                ))}
                {s.pending.map((pk, i) => (
                  <motion.div key={pk.id}
                    className="absolute z-30 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-lg border-2 border-ink bg-sun-soft px-1.5 py-0.5 font-mono text-xs font-extrabold"
                    initial={{ left: `${POS.leader.x}%`, top: `${POS.leader.y + 6}%`, opacity: 0 }}
                    animate={{ left: `${mid.x + i * 2}%`, top: `${mid.y - i * 5}%`, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9 }}>
                    <Clock className="h-3 w-3" /> {pk.value}
                  </motion.div>
                ))}
              </AnimatePresence>
            </Stage>
            {s.note === 'example' && (
              <div className="mt-2 rounded-xl border-2 border-ink bg-sun-soft p-2.5 text-sm font-bold">
                المثال جاهز: الرئيسية = 95، التابعة 1 = 95، التابعة 2 = 87. <b>ليش؟</b> التأخير شغّال، فالـ95 للحين تنتظر في طابور التابعة 2.
              </div>
            )}
          </div>

          {/* 3. controls — kept simple: read from any database, two on/off switches */}
          <div className="card flex flex-col gap-5 p-4 sm:p-5">
            <div>
              <div className="mb-2 font-display text-lg font-bold">اقرأ الدرجة من</div>
              <div className="grid grid-cols-3 gap-2">
                {([
                  ['leader', 'الرئيسية', 'bg-violet text-white', Crown],
                  ['f1', 'التابعة 1', 'bg-mint', Eye],
                  ['f2', 'التابعة 2', 'bg-sky', Eye],
                ] as const).map(([id, label, cls, Icon]) => (
                  <button key={id} className={`btn whitespace-nowrap px-2 ${cls}`}
                    onClick={() => dispatch(id === 'leader' ? { type: 'readLeader', student } : { type: 'readFollower', student, from: id })}>
                    <Icon className="hidden h-5 w-5 shrink-0 sm:block" /> {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-px bg-ink/10" />
            <div className="flex flex-col gap-3">
              <div className="font-display text-lg font-bold">خرّب النظام</div>
              <Switch on={s.lag} onChange={() => dispatch({ type: 'toggleLag' })} icon={Hourglass} color="bg-sun"
                label="أخّر التابعة 2" hint={s.lag ? (s.pending.length ? `${s.pending.length} تحديث ينتظر` : 'التحديثات الجاية بتتأخر') : 'تشتغل طبيعي'} />
              <Switch on={!s.leaderUp} onChange={() => dispatch({ type: s.leaderUp ? 'crash' : 'restart' })} icon={Power} color="bg-coral"
                label="طيّح الرئيسية" hint={s.leaderUp ? 'شغّالة' : 'طايحة — الكتابة تنرفض. طفّ المفتاح عشان ترجع'} />
            </div>
            <div className="h-px bg-ink/10" />
            <Switch on={s.ryw} onChange={() => dispatch({ type: 'toggleRyw' })} icon={ShieldCheck} color="bg-violet"
              label="شوف آخر شي كتبته" hint="Read-Your-Writes" />
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-bold text-ink/60">
              <button onClick={example} className="flex items-center gap-1.5 hover:text-ink"><Sparkles className="h-4 w-4" /> مثال جاهز (95 و87)</button>
              <button onClick={reset} className="flex items-center gap-1.5 hover:text-ink"><RotateCcw className="h-4 w-4" /> ابدأ من جديد</button>
            </div>
          </div>
        </div>

        {/* right column */}
        <div className="flex flex-col gap-5">
          <ResultCard s={s} />
          <div className="card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold"><Target className="h-5 w-5" /> المهام</h3>
              <span className="chip bg-mint">{p.missionsDone} من {LAB_MISSIONS.length}</span>
            </div>
            <ol className="flex flex-col gap-1.5">
              {LAB_MISSIONS.map((m, i) => {
                const ok = !!p.labMissions[m.id]
                return (
                  <li key={m.id} className={`flex items-start gap-2 rounded-xl px-2 py-1.5 text-sm font-bold ${ok ? 'bg-mint-soft text-ink/60 line-through' : ''}`}>
                    {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 border-ink text-[9px]">{i + 1}</span>}
                    {m.text}
                  </li>
                )
              })}
            </ol>
            {p.missionsDone === LAB_MISSIONS.length && (
              <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="mt-3 rounded-xl border-2 border-ink bg-sun p-2 text-center font-display font-bold">
                🏆 كفو! خلصت المختبر. <Link to="/journey/evidence" className="underline">لا تنسى توثّق النتيجة ←</Link>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {readRes && !readRes.routed && readRes.value !== readRes.latest && <Timeline key={`t-${readRes.n}`} r={readRes} s={s} />}
      </AnimatePresence>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <RywCard on={s.ryw} />
        <div className="card overflow-x-auto p-0">
          <div className="border-b-2 border-ink bg-mint-soft px-4 py-2.5 font-display text-lg font-bold">كل البيانات جنب بعض</div>
          <table className="w-full min-w-[340px] text-start">
            <thead className="font-display text-sm"><tr className="border-b-2 border-ink/15"><th className="px-4 py-2 text-start">الطالب</th><th className="text-start">الرئيسية</th><th className="text-start">التابعة 1</th><th className="text-start">التابعة 2</th></tr></thead>
            <tbody className="font-mono">
              {STUDENTS.map(st => (
                <tr key={st.id} className={`border-b-2 border-ink/10 last:border-0 ${st.id === student ? 'bg-sun-soft' : ''}`}>
                  <td className="px-4 py-2 text-sm font-bold" dir="ltr">{st.id}</td>
                  {(['leader', 'f1', 'f2'] as const).map(n => {
                    const off = s.grades[n][st.id] !== s.grades.leader[st.id]
                    return <td key={n} className={`py-2 font-bold ${off ? 'text-coral' : ''}`}>{s.grades[n][st.id]}{off && ' ⚠'}</td>
                  })}
                </tr>
              ))}
              <tr className="bg-cream text-xs text-ink/60"><td className="px-4 py-1.5 font-sans font-bold">الإصدار</td>{(['leader', 'f1', 'f2'] as const).map(n => <td key={n} className="py-1.5 font-bold">v{s.ver[n]}</td>)}</tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* event log */}
      <div className="card mt-5 overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-2 border-b-2 border-ink bg-ink px-4 py-2 font-display text-white">
          <ScrollText className="h-4 w-4" /> سجل الأحداث
          <span className="font-sans text-xs text-white/50">— تقدر تستخدمه كدليل</span>
          <button onClick={() => dispatch({ type: 'clearLog' })} className="ms-auto flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 font-sans text-xs font-bold hover:bg-white/20"><Eraser className="h-3.5 w-3.5" /> امسح السجل</button>
        </div>
        <div className="max-h-72 overflow-auto bg-[#1F1A3D] p-3 font-sans text-[13px] leading-7">
          {s.logs.length === 0 && <div className="text-white/40">السجل فاضي. جرّب شي في المختبر.</div>}
          {s.logs.map(l => (
            <motion.div key={l.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="flex flex-wrap items-baseline gap-x-2 border-b border-white/5 py-0.5 text-white/85 sm:grid sm:grid-cols-[4.2rem_4.5rem_5rem_1fr]">
              <span className="font-mono text-xs text-white/40" dir="ltr">{l.t}</span>
              <span className={`font-mono text-xs ${LEVEL_CLS[l.level]}`} dir="ltr">{l.level}</span>
              <span className="text-white/60">{l.db}</span>
              <span className="basis-full sm:basis-auto"><Bidi>{l.text}</Bidi></span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Switch({ on, onChange, label, hint, icon: Icon, color }: { on: boolean; onChange: () => void; label: string; hint: string; icon: typeof Power; color: string }) {
  return (
    <button role="switch" aria-checked={on} onClick={onChange}
      className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-start transition duration-300 ${on ? 'border-ink bg-cream' : 'border-ink/15 hover:border-ink/40'}`}>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink transition ${on ? color : 'bg-white'}`}><Icon className={`h-5 w-5 ${on && color.includes('violet') ? 'text-white' : ''}`} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-bold leading-tight">{label}</span>
        <span className="block text-sm font-medium text-ink/55">{hint}</span>
      </span>
      <span className={`relative h-8 w-14 shrink-0 rounded-full border-2 border-ink transition-colors duration-300 ${on ? color : 'bg-ink/10'}`}>
        <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          className={`absolute top-0.5 h-6 w-6 rounded-full border-2 border-ink bg-white ${on ? 'left-0.5' : 'right-0.5'}`} />
      </span>
    </button>
  )
}

function ResultCard({ s }: { s: LabState }) {
  const r = s.result
  return (
    <div className="card overflow-hidden p-0" aria-live="polite">
      <div className="border-b-2 border-ink bg-sky-soft px-4 py-2.5 font-display text-lg font-bold">آخر نتيجة</div>
      <AnimatePresence mode="wait">
        {!r ? (
          <motion.div key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-start gap-2 p-4 text-sm font-bold text-ink/55">
            <Info className="h-5 w-5 shrink-0" /> خلّنا نجرب: اكتب درجة، وبعدين اقرأها من الرئيسية أو من تابعة.
          </motion.div>
        ) : r.kind === 'error' ? (
          <motion.div key={`e${r.n}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-3 bg-coral-soft p-4">
            <AlertOctagon className="h-7 w-7 shrink-0 text-coral" /><span className="font-bold">{r.text}</span>
          </motion.div>
        ) : (
          <motion.div key={r.n} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-4">
            <div className="flex items-center gap-3">
              <DbIcon role={r.from === 'leader' ? 'leader' : 'follower'} tone={r.from} size={44} bounce={false} />
              <div className="flex-1">
                <div className="text-xs font-extrabold text-ink/55"><span dir="ltr">{r.student}</span> من {LABEL[r.from]}</div>
                <div className="flex items-baseline gap-2"><span className="font-display text-4xl font-bold">{r.value}</span><span className="font-mono text-xs font-bold text-ink/50">v{r.version}</span></div>
              </div>
              {r.value === r.latest ? <span className="chip bg-mint">محدّثة</span> : <span className="chip bg-coral text-white">قديمة</span>}
            </div>
            {r.routed ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl border-2 border-ink bg-violet-soft p-2.5 text-sm font-bold">
                <ShieldCheck className="h-5 w-5 shrink-0" /> <span>طلبت من {LABEL[r.asked]}، بس ما وصلها اللي كتبته للحين. فـ<bdi dir="ltr" className="inline-block">Read-Your-Writes</bdi> ودّى القراءة للرئيسية، وشفت {r.written}.</span>
              </div>
            ) : r.value === r.latest ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-ink bg-mint-soft p-2.5 text-sm font-bold"><CheckCircle2 className="h-5 w-5" /> نفس اللي عند الرئيسية.</div>
            ) : (
              <div className="mt-3 flex items-start gap-2 rounded-xl border-2 border-ink bg-coral-soft p-2.5 text-sm font-bold">
                <XCircle className="h-5 w-5 shrink-0 text-coral" /> <span>هنا عندنا مشكلة: قراءة بيانات قديمة <bdi dir="ltr" className="inline-block">(Stale Read)</bdi>! الرئيسية عندها {r.latest} <bdi dir="ltr">(v{r.latestVersion})</bdi>.{r.rywBroken && ` كتبت ${r.written} وطلع لك ${r.value}.`}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Timeline({ r, s }: { r: ReadResult; s: LabState }) {
  const other: FollowerId = r.from === 'f1' ? 'f2' : 'f1'
  const otherHas = s.grades[other][r.student] === r.latest
  const frames = [
    { who: 'leader' as NodeId, status: 'up' as const, title: `الرئيسية استلمت ${r.latest}`, val: String(r.latest), ok: true },
    { who: other as NodeId, status: otherHas ? ('up' as const) : ('lag' as const), title: otherHas ? `${DB_NAME[other]} استلمت ${r.latest}` : `${DB_NAME[other]} بعد تنتظر`, val: String(s.grades[other][r.student]), ok: otherHas },
    { who: r.from, status: 'lag' as const, title: `${DB_NAME[r.from]} للحين تنتظر ← ترجّع ${r.value}`, val: String(r.value), ok: false },
  ]
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card mt-5 bg-coral-soft p-5">
      <h3 className="mb-4 flex items-center gap-2 text-2xl font-bold"><BookOpenCheck className="h-6 w-6" /> ليش ظهرت الدرجة القديمة؟</h3>
      <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
        {frames.map((f, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-2 md:flex-row">
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.35 }}
              className={`flex w-full flex-1 items-center gap-3 rounded-2xl border-2 border-ink p-3 ${f.ok ? 'bg-white' : 'bg-sun-soft'}`}>
              <DbIcon role={f.who === 'leader' ? 'leader' : 'follower'} tone={f.who} status={f.status} size={40} bounce={false} />
              <div>
                <div className="text-xs font-extrabold text-ink/55">t{i + 1}</div>
                <div className="font-display font-bold leading-tight">{f.title}</div>
                <div className={`font-bold ${f.ok ? 'text-ink' : 'text-coral'}`}><span className="font-mono">{f.val}</span>{!f.ok && ' (قديمة)'}</div>
              </div>
            </motion.div>
            {i < frames.length - 1 && <ArrowLeft className="h-6 w-6 shrink-0 -rotate-90 md:rotate-0" strokeWidth={3} />}
          </div>
        ))}
      </div>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-4 rounded-2xl border-2 border-ink bg-white p-3 font-bold">
        النسخ هنا <b>غير متزامن</b> <bdi dir="ltr" className="inline-block">(Asynchronous Replication)</bdi>: الرئيسية تحفظ الكتابة وتكمّل بدون ما تنتظر. {DB_NAME[r.from]} ما وصلها التحديث للحين — هالفرق اسمه <b>تأخر وصول التحديث</b> <bdi dir="ltr" className="inline-block">(Replication Lag)</bdi>، واللي يقرأ خلاله تطلع له <b>بيانات قديمة</b> <bdi dir="ltr" className="inline-block">(Stale Read)</bdi>.
      </motion.p>
    </motion.div>
  )
}

function RywCard({ on }: { on: boolean }) {
  return (
    <div className="card bg-violet-soft p-5">
      <h3 className="mb-1 flex items-center gap-2 text-xl font-bold"><ShieldCheck className="h-5 w-5" /> <span dir="ltr">Read-Your-Writes</span></h3>
      <p className="mb-3 text-sm font-bold text-ink/70">تضمن إنك تشوف آخر تحديث سويته: بعد ما تكتب، قراءتك تروح لنسخة عندها كتابتك.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className={`rounded-2xl border-2 border-ink bg-white p-3 ${!on ? 'ring-4 ring-coral/60' : 'opacity-60'}`}>
          <div className="chip mb-2 bg-coral text-white">مطفي = قيمة قديمة</div>
          <div className="text-sm font-bold">تكتب 95 ← تقرأ من تابعة متأخرة ← <span className="text-coral">87</span></div>
        </div>
        <div className={`rounded-2xl border-2 border-ink bg-white p-3 ${on ? 'ring-4 ring-mint' : 'opacity-60'}`}>
          <div className="chip mb-2 bg-mint">شغّال = آخر شي كتبته</div>
          <div className="text-sm font-bold">تكتب 95 ← القراءة تروح للرئيسية ← <span>95</span></div>
        </div>
      </div>
    </div>
  )
}
