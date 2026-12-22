import { AnimatePresence, motion } from 'framer-motion'
import { memo, useEffect, useRef, useState } from 'react'
import Character, { type Mood } from './Character'
import Chart, { OPT_COLOR } from './Chart'
import Confetti from './Confetti'
import { CONFIG, OPT_NAMES, type Experiment, type OptName } from '../engine/optimizers'
import { KIND, PERSONA, RACE_MS } from '../shared'

type Status = 'idle' | 'running' | 'done'

/**
 * The race owns its own state, so the 60 frames per second of movement
 * only re-draw this section and not the whole page.
 */
function Race({ exp }: { exp: Experiment }) {
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const [runId, setRunId] = useState(0)
  const frame = useRef<number | null>(null)
  const section = useRef<HTMLElement>(null)

  const stop = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
  }

  const start = () => {
    stop()
    setStep(0)
    setRunId(r => r + 1)
    setStatus('running')
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - t0) / RACE_MS, 1)
      setStep(Math.round(p * CONFIG.steps))
      if (p < 1) {
        frame.current = requestAnimationFrame(tick)
      } else {
        frame.current = null
        setStatus('done')
      }
    }
    frame.current = requestAnimationFrame(tick)
    section.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Stop the animation if the user leaves the page.
  useEffect(() => stop, [])

  const leader = (o: OptName) => status !== 'idle' && OPT_NAMES.every(x => exp.mean[o][step] <= exp.mean[x][step])
  const moodOf = (o: OptName): Mood => {
    if (status === 'idle') return 'idle'
    if (status === 'done') return o === exp.winner ? 'happy' : 'sad'
    return 'run'
  }
  const gap = (() => {
    const sorted = [...OPT_NAMES].sort((a, b) => exp.finalMean[a] - exp.finalMean[b])
    return exp.finalMean[sorted[1]] - exp.finalMean[sorted[0]]
  })()

  return (
    <section id="race" ref={section} className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16">
      <h2 className="text-center text-4xl font-extrabold sm:text-5xl">The actual race</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-xl font-bold text-brown/75">
        Each runner is a real training run on the same data, same model, same {CONFIG.steps} updates. The lower the loss, the better the model.
      </p>

      <div className="card mt-10 p-5 sm:p-8">
        <div className="space-y-5" aria-live="off">
          {OPT_NAMES.map(o => {
            const pct = (step / CONFIG.steps) * 80
            return (
              <div key={o}>
                <div className="mb-1 flex items-center justify-between font-display text-lg font-extrabold">
                  <span style={{ color: OPT_COLOR[o] }}>{o}</span>
                  <span className="font-sans text-base">
                    loss {exp.mean[o][step].toFixed(3)}
                    {leader(o) && status === 'running' && <span className="pill ml-2 bg-sun">👑 leading</span>}
                  </span>
                </div>
                <div className="relative h-20 rounded-2xl border-[3px] border-brown bg-white"
                  style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 46px, #6B442318 46px 48px)' }}>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-3xl" aria-hidden>🏁</div>
                  <motion.div className="absolute top-1/2 -translate-y-1/2" style={{ marginLeft: -4 }}
                    animate={{ left: `${pct}%` }} transition={{ duration: 0.12, ease: 'linear' }}>
                    <Character kind={KIND[o]} size={60} mood={moodOf(o)} />
                  </motion.div>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full border-2 border-brown bg-brown-soft">
                  <motion.div className="h-full" style={{ background: OPT_COLOR[o] }}
                    animate={{ width: `${(step / CONFIG.steps) * 100}%` }} transition={{ duration: 0.12 }} />
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button className="btn bg-orange px-10 text-white" onClick={start}>
            {status === 'idle' ? '🏁 START RACE' : '🔁 REPLAY RACE'}
          </button>
          <span className="pill bg-white" role="status">Update {step} / {CONFIG.steps}</span>
        </div>

        <div className="mt-10 rounded-3xl border-[3px] border-brown bg-white p-4 sm:p-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-2xl font-extrabold">Validation loss (lower is better)</h3>
            <div className="flex flex-wrap gap-2">
              {OPT_NAMES.map(o => <span key={o} className="pill text-white" style={{ background: OPT_COLOR[o] }}>{o}</span>)}
            </div>
          </div>
          <Chart exp={exp} step={step} showAll={status === 'idle'} />
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {OPT_NAMES.map(o => (
            <div key={o} className={`rounded-3xl border-[3px] border-brown p-5 ${PERSONA[o].bg}`}>
              <div className="font-display text-xl font-extrabold">{o}</div>
              <div className="text-sm font-extrabold text-brown/70">Average final loss, {CONFIG.seeds.length} seeds</div>
              <div className="mt-1 font-display text-4xl font-extrabold">{exp.finalMean[o].toFixed(3)}</div>
              <div className="text-sm font-bold text-brown/70">± {exp.finalStd[o].toFixed(3)} (spread across seeds)</div>
            </div>
          ))}
        </div>

        <AnimatePresence>
          {status === 'done' && (
            <motion.div key={`winner-${runId}`} role="status"
              initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }}
              className="mt-10 rounded-[32px] border-[3px] border-brown bg-sun p-8 text-center shadow-[0_6px_0_0_var(--color-brown)]">
              <div className="font-display text-lg font-extrabold uppercase tracking-widest">And the winner is…</div>
              <div className="mt-2 flex items-center justify-center gap-4">
                <Character kind={KIND[exp.winner]} size={96} mood="happy" />
                <div className="font-display text-6xl font-extrabold">{exp.winner}!</div>
              </div>
              <p className="mx-auto mt-3 max-w-xl text-lg font-bold">
                It ended with the lowest average validation loss: {exp.finalMean[exp.winner].toFixed(3)}.
                {gap < 0.005 && ' The gap is very small, so the other two are close behind.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {status === 'done' && <Confetti key={runId} />}
    </section>
  )
}

export default memo(Race)
