import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import Character, { type Kind, type Mood } from './components/Character'
import Chart, { OPT_COLOR } from './components/Chart'
import Confetti from './components/Confetti'
import { CONFIG, OPT_NAMES, runExperiment, type OptName } from './engine/optimizers'

const KIND: Record<OptName, Kind> = { SGD: 'sgd', Momentum: 'momentum', Adam: 'adam' }
const RACE_MS = 9000 // how long the visual race takes

const PERSONA: Record<OptName, { name: string; line: string; tag: string; bg: string }> = {
  SGD: { name: 'SGD', tag: 'The Steady Walker', line: 'I take one step at a time.', bg: 'bg-brown-soft' },
  Momentum: { name: 'Momentum', tag: 'The Speedy Runner', line: 'I remember where I was going!', bg: 'bg-orange-soft' },
  Adam: { name: 'Adam', tag: 'The Smart Runner', line: 'I change my steps as I learn.', bg: 'bg-green-soft' },
}

export default function App() {
  // Real training: computed once in the browser when the page opens.
  const exp = useMemo(() => runExperiment(), [])
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle')
  const [runId, setRunId] = useState(0)
  const raf = useRef<number | null>(null)
  const raceRef = useRef<HTMLDivElement>(null)

  const startRace = () => {
    if (raf.current) cancelAnimationFrame(raf.current)
    setStep(0)
    setRunId(r => r + 1)
    setStatus('running')
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - t0) / RACE_MS, 1)
      const s = Math.round(p * CONFIG.steps)
      setStep(s)
      if (p < 1) raf.current = requestAnimationFrame(tick)
      else { setStatus('done'); raf.current = null }
    }
    raf.current = requestAnimationFrame(tick)
    raceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current) }, [])

  const ranking = [...OPT_NAMES].sort((a, b) => exp.finalMean[a] - exp.finalMean[b])
  const gap = exp.finalMean[ranking[1]] - exp.finalMean[ranking[0]]
  const fastest = OPT_NAMES.reduce((a, b) => (exp.stepsToNinetyPercent[b] < exp.stepsToNinetyPercent[a] ? b : a))
  const smoothest = OPT_NAMES.reduce((a, b) => (exp.bumps[b] < exp.bumps[a] ? b : a))
  const finished = status === 'done'

  const moodOf = (opt: OptName): Mood => {
    if (status === 'idle') return 'idle'
    if (status === 'done') return opt === exp.winner ? 'happy' : 'sad'
    return 'run'
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* HEADER */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <a href="#top" className="flex items-center gap-2 font-display text-xl font-extrabold">
          <span className="grid h-9 w-9 place-items-center rounded-xl border-[3px] border-brown bg-sun text-lg">🏁</span> Optimizer Race
        </a>
        <nav className="hidden gap-5 font-display text-base font-bold sm:flex">
          <a href="#what" className="hover:text-orange">What is it?</a>
          <a href="#race" className="hover:text-orange">Race</a>
          <a href="#results" className="hover:text-orange">Results</a>
        </nav>
      </header>

      {/* 1. WELCOME */}
      <section id="top" className="mx-auto max-w-6xl px-5 pb-16 pt-6 text-center">
        <motion.h1 initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="font-display text-5xl font-extrabold leading-none sm:text-7xl">
          THE OPTIMIZER <span className="text-orange">RACE!</span>
        </motion.h1>
        <p className="mx-auto mt-4 max-w-xl text-xl font-bold text-brown/75 sm:text-2xl">
          Three algorithms. One goal. Who learns faster?
        </p>
        <div className="mt-10 flex items-end justify-center gap-4 sm:gap-10">
          {OPT_NAMES.map((o, i) => (
            <motion.div key={o} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 * i, type: 'spring' }}
              className="flex flex-col items-center">
              <Character kind={KIND[o]} size={i === 1 ? 128 : 104} mood="idle" />
              <span className="pill mt-2 bg-white">{PERSONA[o].name}</span>
            </motion.div>
          ))}
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          animate={{ scale: [1, 1.04, 1] }} transition={{ repeat: Infinity, duration: 1.8 }}
          onClick={startRace}
          className="btn mt-12 bg-orange px-12 py-5 text-2xl text-white sm:text-3xl">
          🏁 START RACE
        </motion.button>
      </section>

      {/* 2. WHAT IS AN OPTIMIZER */}
      <section id="what" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">What is an optimizer?</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-xl font-bold text-brown/75">
          An AI model is like a hiker trying to reach the bottom of a mountain. The <b>optimizer</b> helps it find the best way down.
        </p>
        <div className="card mt-10 overflow-hidden p-4 sm:p-8">
          <Mountain />
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ['SGD', 'Takes steps toward the goal.'],
            ['Momentum', 'Uses its previous movement to build speed.'],
            ['Adam', 'Adjusts its steps depending on what it learns.'],
          ].map(([o, text], i) => (
            <motion.div key={o} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="card card-lift p-6 text-center">
              <div className="font-display text-2xl font-extrabold" style={{ color: OPT_COLOR[o as OptName] }}>{o}</div>
              <p className="mt-2 text-lg font-bold">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. COMPETITORS */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">Meet the competitors</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {([
            ['SGD', ['Simple and straightforward.', 'Takes one step at a time.', 'Can sometimes move slowly or unevenly.']],
            ['Momentum', ['Remembers previous steps.', 'Builds speed in the right direction.', 'Can move more smoothly.']],
            ['Adam', ['Adapts its learning steps.', 'Combines ideas from momentum and adaptive learning rates.', 'Often reaches a good solution quickly.']],
          ] as [OptName, string[]][]).map(([o, bullets]) => (
            <motion.div key={o} whileHover={{ y: -8, rotate: -0.5 }} className={`card p-6 ${PERSONA[o].bg}`}>
              <div className="flex items-center gap-4">
                <Character kind={KIND[o]} size={92} mood="idle" />
                <div>
                  <div className="font-display text-3xl font-extrabold">{o}</div>
                  <div className="text-base font-extrabold text-brown/70">{PERSONA[o].tag}</div>
                </div>
              </div>
              <p className="mt-4 rounded-2xl bg-white/70 px-4 py-2 text-lg font-extrabold">“{PERSONA[o].line}”</p>
              <ul className="mt-4 space-y-2">
                {bullets.map(b => <li key={b} className="flex gap-2 text-lg font-bold"><span>•</span>{b}</li>)}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. THE RACE */}
      <section id="race" ref={raceRef} className="scroll-mt-6 mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">The actual race</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-xl font-bold text-brown/75">
          Each runner is a real training run on the same data, same model, same {CONFIG.steps} updates. The lower the loss, the better the model.
        </p>

        <div className="card mt-10 p-5 sm:p-8">
          {/* track */}
          <div className="space-y-5">
            {OPT_NAMES.map(o => {
              const pct = (step / CONFIG.steps) * 92
              const v = exp.mean[o][step]
              const leading = status !== 'idle' && OPT_NAMES.every(x => exp.mean[o][step] <= exp.mean[x][step])
              return (
                <div key={o}>
                  <div className="mb-1 flex items-center justify-between font-display text-lg font-extrabold">
                    <span style={{ color: OPT_COLOR[o] }}>{o}</span>
                    <span className="font-sans text-base">loss {v.toFixed(3)} {leading && status === 'running' && <span className="pill ml-2 bg-sun">👑 leading</span>}</span>
                  </div>
                  <div className="relative h-20 rounded-2xl border-[3px] border-brown bg-white" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 46px, #6B442318 46px 48px)' }}>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-3xl" aria-label="finish">🏁</div>
                    <motion.div className="absolute top-1/2 -translate-y-1/2"
                      animate={{ left: `${pct}%` }} transition={{ duration: 0.12, ease: 'linear' }} style={{ marginLeft: -4 }}>
                      <Character kind={KIND[o]} size={72} mood={moodOf(o)} />
                    </motion.div>
                  </div>
                  {/* progress bar */}
                  <div className="mt-2 h-3 overflow-hidden rounded-full border-2 border-brown bg-brown-soft">
                    <motion.div className="h-full" style={{ background: OPT_COLOR[o], width: `${(step / CONFIG.steps) * 100}%` }} transition={{ duration: 0.12 }} />
                  </div>
                </div>
              )
            })}
          </div>

          {/* controls */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button className="btn bg-orange px-10 text-white" onClick={startRace}>
              {status === 'idle' ? '🏁 START RACE' : '🔁 REPLAY RACE'}
            </button>
            <span className="pill bg-white">Update {step} / {CONFIG.steps}</span>
          </div>

          {/* chart */}
          <div className="mt-10 rounded-3xl border-[3px] border-brown bg-white p-4 sm:p-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-2xl font-extrabold">Validation loss (lower is better)</h3>
              <div className="flex flex-wrap gap-2">
                {OPT_NAMES.map(o => <span key={o} className="pill text-white" style={{ background: OPT_COLOR[o] }}>{o}</span>)}
              </div>
            </div>
            <Chart exp={exp} step={step} showAll={status === 'idle'} />
          </div>

          {/* average loss cards */}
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

          {/* winner */}
          <AnimatePresence>
            {finished && (
              <motion.div key="winner" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }}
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
      </section>

      {/* 5. RESULTS */}
      <section id="results" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">Understanding the results</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-xl font-bold text-brown/75">
          These numbers come from the training runs above. Each one is the average of {CONFIG.seeds.length} random starts.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <ResultCard emoji="🎯" question="Lowest validation loss?" answer={exp.winner}
            detail={`${exp.finalMean[exp.winner].toFixed(3)} average. The next best is ${ranking[1]} at ${exp.finalMean[ranking[1]].toFixed(3)}.`} />
          <ResultCard emoji="⚡" question="Learned faster?" answer={fastest}
            detail={`Reached 90% of its total improvement after ${exp.stepsToNinetyPercent[fastest]} updates.`} />
          <ResultCard emoji="🌊" question="Smoothest learning curve?" answer={smoothest}
            detail={`The loss went up only ${exp.bumps[smoothest].toFixed(0)} times on average (out of ${CONFIG.steps} updates).`} />
        </div>
        <div className="card mt-8 flex items-start gap-4 bg-sun-soft p-6">
          <span className="text-3xl">💡</span>
          <p className="text-lg font-bold">
            The winner can change depending on the dataset and the training settings. Change the learning rate or the data, and the order can flip.
          </p>
        </div>
      </section>

      {/* 6. TAKEAWAYS */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">What did we learn?</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {([
            ['SGD', 'is simple but may need careful tuning.', 1],
            ['Momentum', 'can make learning smoother and faster.', 2],
            ['Adam', 'adapts its learning steps and is often a strong starting choice.', 3],
          ] as [OptName, string, number][]).map(([o, text, n]) => (
            <div key={o} className={`card card-lift p-6 ${PERSONA[o].bg}`}>
              <div className="font-display text-5xl font-extrabold opacity-30">{n}</div>
              <p className="mt-1 text-xl font-bold"><span className="font-extrabold" style={{ color: OPT_COLOR[o] }}>{o}</span> {text}</p>
            </div>
          ))}
        </div>
        <div className="card mx-auto mt-12 max-w-3xl bg-orange-soft p-6">
          <div className="text-lg font-extrabold">🔍 Look closer at this run</div>
          <p className="mt-2 text-lg font-bold">
            In this experiment, Momentum jumped up and down the most (the loss went up {exp.bumps.Momentum.toFixed(0)} times on average, compared with {exp.bumps.SGD.toFixed(0)} for SGD).
            It is moving fast, but with this learning rate it overshoots the bottom of the valley.
            Lower its learning rate in <code>src/engine/optimizers.ts</code> and watch the orange line calm down.
            Settings matter as much as the algorithm.
          </p>
        </div>
        <p className="mt-12 text-center font-display text-3xl font-extrabold sm:text-4xl">
          Every optimizer has a different way of learning. The best one depends on the task! 🎉
        </p>
        <div className="mt-8 flex justify-center">
          <button className="btn bg-orange px-10 text-white" onClick={startRace}>🔁 Race them again</button>
        </div>
      </section>

      <footer className="border-t-[3px] border-brown/20 py-8 text-center text-base font-bold text-brown/60">
        Built with real training runs: logistic regression, {CONFIG.steps} updates, {CONFIG.seeds.length} seeds, one shared dataset.
      </footer>

      {finished && <Confetti key={runId} />}
    </div>
  )
}

function ResultCard({ emoji, question, answer, detail }: { emoji: string; question: string; answer: string; detail: string }) {
  return (
    <motion.div whileHover={{ y: -6 }} className="card p-6">
      <div className="text-4xl">{emoji}</div>
      <div className="mt-2 text-lg font-extrabold text-brown/70">{question}</div>
      <div className="font-display text-4xl font-extrabold" style={{ color: OPT_COLOR[answer as OptName] }}>{answer}</div>
      <p className="mt-2 text-base font-bold text-brown/75">{detail}</p>
    </motion.div>
  )
}

/** Animated mountain: three runners walking down at their own pace. */
function Mountain() {
  const walkers: { o: OptName; dur: number; delay: number; left: string }[] = [
    { o: 'SGD', dur: 9, delay: 0, left: '6%' },
    { o: 'Momentum', dur: 6.5, delay: 0.5, left: '18%' },
    { o: 'Adam', dur: 7.5, delay: 1, left: '12%' },
  ]
  return (
    <div className="relative mx-auto aspect-[16/9] w-full max-w-3xl">
      <svg viewBox="0 0 800 450" className="absolute inset-0 h-full w-full" aria-hidden>
        <path d="M0 450 L260 110 Q300 60 340 110 L430 210 Q470 240 500 180 L800 450 Z" fill="#FFD9A8" stroke="#6B4423" strokeWidth="6" strokeLinejoin="round" />
        <path d="M260 110 Q300 150 330 128 Q360 110 400 150" fill="none" stroke="#FFFDF8" strokeWidth="8" strokeLinecap="round" />
        <path d="M0 450 L120 330 Q150 300 200 330 L320 450 Z" fill="#B9E4C9" stroke="#6B4423" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="700" cy="110" r="46" fill="#FFD76A" stroke="#6B4423" strokeWidth="6" />
        <path d="M600 420 q30 -40 60 0" fill="none" stroke="#6B4423" strokeWidth="6" strokeLinecap="round" />
        <text x="640" y="430" textAnchor="middle" fontSize="28" fontWeight="800" fill="#6B4423">🏁 bottom</text>
      </svg>
      {walkers.map(w => (
        <motion.div key={w.o} className="absolute"
          style={{ left: w.left, top: '20%' }}
          animate={{ left: ['6%', '70%'], top: ['22%', '82%'] }}
          transition={{ duration: w.dur, delay: w.delay, repeat: Infinity, ease: 'easeInOut' }}>
          <Character kind={KIND[w.o]} size={64} mood="run" />
        </motion.div>
      ))}
    </div>
  )
}
