import { AnimatePresence, motion } from 'framer-motion'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Character, { type Mood } from './Character'
import Chart from './Chart'
import Confetti from './Confetti'
import MapView from './MapView'
import { CONFIG, OPT_NAMES, type Experiment, type OptName } from '../engine/optimizers'
import { useLang } from '../i18n'
import { KIND, OPT_COLOR, RACE_MS } from '../shared'

/**
 * Race position = how much of the possible loss drop a runner has reached
 * (averaged over the last 10 updates, so it does not shake).
 */
function positions(exp: Experiment) {
  const best = Math.min(...OPT_NAMES.map(o => exp.finalMean[o]))
  const out = {} as Record<OptName, number[]>
  for (const o of OPT_NAMES) {
    out[o] = exp.mean[o].map((_, i) => {
      const win = exp.mean[o].slice(Math.max(0, i - 9), i + 1)
      const avg = i === CONFIG.steps ? exp.finalMean[o] : win.reduce((a, b) => a + b, 0) / win.length
      return Math.min(Math.max((exp.start - avg) / (exp.start - best), 0), 1)
    })
  }
  return out
}

/** The race owns its own state, so animation frames only re-draw this section. */
function Race({ exp, onFinish }: { exp: Experiment; onFinish: () => void }) {
  const { t } = useLang()
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [guess, setGuess] = useState<OptName | null>(null)
  const [runId, setRunId] = useState(0)
  const exact = useRef(0)
  const section = useRef<HTMLElement>(null)
  const pos = useMemo(() => positions(exp), [exp])
  const done = step === CONFIG.steps

  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      // Cap the time step so a hidden tab does not jump to the end.
      const dt = Math.min(Math.max(now - last, 0), 100)
      exact.current = Math.min(CONFIG.steps, exact.current + (dt / RACE_MS) * CONFIG.steps * speed)
      last = now
      setStep(Math.floor(exact.current))
      if (exact.current < CONFIG.steps) frame = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, speed])

  useEffect(() => { if (done) onFinish() }, [done, onFinish])

  const seek = useCallback((s: number) => { exact.current = s; setStep(s) }, [])
  const restart = () => {
    seek(0)
    setRunId(r => r + 1)
    setPlaying(true)
    section.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const playPause = () => {
    if (done) restart()
    else setPlaying(p => !p)
  }

  const order = [...OPT_NAMES].sort((a, b) => pos[b][step] - pos[a][step])
  const moodOf = (o: OptName): Mood => (done ? (o === exp.winner ? 'happy' : 'sad') : playing ? 'run' : 'idle')
  const rising = OPT_NAMES.find(o => step > 5 && exp.mean[o][step] - exp.mean[o][step - 1] > 0.03)

  const commentary = done
    ? t(`Finish! ${exp.winner} has the lowest loss.`, `انتهى السباق! ${exp.winner} حقق أقل خسارة.`)
    : step === 0
      ? t('Same starting point, same data. Ready?', 'نفس نقطة البداية ونفس البيانات. جاهزين؟')
      : rising
        ? t(`Oops! ${rising} stepped too far and its loss jumped up.`, `أوه! ${rising} قفز خطوة كبيرة فارتفعت خسارته.`)
        : step < 40
          ? t('Big mistakes are fixed first, so the loss falls fast.', 'الأخطاء الكبيرة تتصلّح أولاً، فتنزل الخسارة بسرعة.')
          : t(`${order[0]} is in front right now.`, `${order[0]} في المقدمة الآن.`)

  const medals = ['🥇', '🥈', '🥉']

  return (
    <section id="race" ref={section} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-5">
      <h2 className="text-center text-4xl font-extrabold sm:text-5xl">{t('The actual race', 'السباق الحقيقي')}</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-xl font-bold text-brown/75">
        {t('Three real training runs. Same data, same model, same 300 updates.', 'ثلاث عمليات تدريب حقيقية. نفس البيانات ونفس النموذج ونفس 300 تحديث.')}
        <br />
        {t('Loss = how wrong the model is. Less is better.', 'الخسارة (Loss) = مقدار خطأ النموذج. كل ما قلّت أفضل.')}
      </p>

      <div className="card mt-8 p-4 sm:p-8">
        <div className="rounded-3xl bg-sun-soft p-4 text-center">
          <div className="font-display text-xl font-extrabold">{t('🔮 Who do you think will win?', '🔮 مين تتوقع يفوز؟')}</div>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {OPT_NAMES.map(o => (
              <button key={o} onClick={() => setGuess(o)} disabled={step > 0} aria-pressed={guess === o}
                className={`pill cursor-pointer text-base disabled:cursor-default ${guess === o ? 'text-white' : 'bg-white'}`}
                style={guess === o ? { background: OPT_COLOR[o] } : undefined}>
                <bdi>{o}</bdi>
              </button>
            ))}
          </div>
        </div>

        {/* track (always left to right) */}
        <div dir="ltr" className="mt-6 space-y-3">
          {OPT_NAMES.map(o => (
            <div key={o} className="relative h-[86px] rounded-2xl border-[3px] border-brown bg-white"
              style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 46px, #6B442314 46px 48px)' }}>
              <div className="absolute inset-y-0 left-0 rounded-xl opacity-15" style={{ width: `${pos[o][step] * 100}%`, background: OPT_COLOR[o] }} />
              <div className="absolute left-3 top-1 z-10 flex items-center gap-2 font-display text-base font-extrabold" style={{ color: OPT_COLOR[o] }}>
                {step > 0 && <span aria-hidden>{medals[order.indexOf(o)]}</span>} {o}
              </div>
              <span className="absolute right-3 top-1 z-10 text-sm font-extrabold">loss {exp.mean[o][step].toFixed(3)}</span>
              <span className="absolute bottom-2 right-2 text-2xl" aria-hidden>🏁</span>
              <div className="absolute bottom-0 left-1 right-24">
                <div className="absolute bottom-0 -translate-x-1/2" style={{ left: `calc(30px + (100% - 30px) * ${pos[o][step]})` }}>
                  <Character kind={KIND[o]} size={58} mood={moodOf(o)} />
                </div>
                <div className="h-[58px]" />
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 min-h-14 rounded-2xl border-[3px] border-dashed border-brown/40 px-4 py-3 text-center text-lg font-extrabold">
          🎙️ {commentary}
        </p>

        {/* controls */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button className="btn min-w-48 bg-orange text-white" onClick={playPause}>
            {playing ? t('⏸ Pause', '⏸ إيقاف مؤقت') : done ? t('🔁 Replay race', '🔁 أعد السباق') : step > 0 ? t('▶ Continue', '▶ أكمل') : t('🏁 Start race', '🏁 ابدأ السباق')}
          </button>
          <div className="flex gap-1" role="group" aria-label={t('Speed', 'السرعة')}>
            {[0.5, 1, 3].map(v => (
              <button key={v} onClick={() => setSpeed(v)} aria-pressed={speed === v}
                className={`pill cursor-pointer ${speed === v ? 'bg-brown text-white' : 'bg-white'}`}><bdi>{v}×</bdi></button>
            ))}
          </div>
        </div>
        <label className="mt-4 block text-center text-sm font-extrabold text-brown/70">
          {t('Drag to travel through time — update', 'اسحب للتنقل بين اللحظات — التحديث')} <bdi>{step}/{CONFIG.steps}</bdi>
          <input dir="ltr" type="range" min={0} max={CONFIG.steps} value={step} className="mt-1 w-full accent-orange"
            onChange={e => { setPlaying(false); seek(Number(e.target.value)) }} />
        </label>

        <AnimatePresence>
          {done && (
            <motion.div key="winner" role="status" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ type: 'spring', damping: 13 }} className="mt-6 rounded-[32px] border-[3px] border-brown bg-sun p-6 text-center">
              <div className="font-display text-lg font-extrabold">{t('And the winner is…', 'والفائز هو…')}</div>
              <div className="mt-1 flex items-center justify-center gap-3">
                <Character kind={KIND[exp.winner]} size={84} mood="happy" />
                <bdi className="font-display text-5xl font-extrabold">{exp.winner}!</bdi>
              </div>
              <p className="mt-2 text-lg font-bold">
                {t('Average final loss over 5 runs:', 'متوسط الخسارة النهائية في 5 محاولات:')} <bdi>{exp.finalMean[exp.winner].toFixed(3)}</bdi>
              </p>
              {guess && (
                <p className="mt-2 font-display text-xl font-extrabold">
                  {guess === exp.winner ? t('🎯 You guessed it!', '🎯 توقعك صحيح!') : t(`Nice try! You picked ${guess}.`, `محاولة حلوة! اخترت ${guess}.`)}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <h3 className="mt-10 text-center text-2xl font-extrabold">{t('🗺️ The mountain, seen from above', '🗺️ الجبل من فوق')}</h3>
        <p className="mb-3 mt-1 text-center font-bold text-brown/70">
          {t('Green is low. Watch the path each optimizer really takes to reach the star.', 'الأخضر منخفض. راقب الطريق الحقيقي لكل خوارزمية نحو النجمة.')}
        </p>
        <MapView exp={exp} step={step} />
        <p className="mt-2 text-center text-sm font-bold text-brown/60">
          {t('A real slice of this model’s loss (2 feature weights, bias kept at 0). Paths show the first of 5 runs.', 'شريحة حقيقية من خسارة النموذج (وزنين، مع تثبيت الانحياز على 0). المسارات للمحاولة الأولى من 5.')}
        </p>

        <h3 className="mb-3 mt-10 text-center text-2xl font-extrabold">{t('📈 Validation loss', '📈 خسارة التحقق')}</h3>
        <p className="-mt-2 mb-3 text-center font-bold text-brown/70">{t('Validation = questions the model never practiced on. Average of 5 runs.', 'التحقق = أسئلة ما تدرّب عليها النموذج. المتوسط من 5 محاولات.')}</p>
        <Chart exp={exp} step={step} />
      </div>
      {done && <Confetti key={runId} />}
    </section>
  )
}

export default memo(Race)
