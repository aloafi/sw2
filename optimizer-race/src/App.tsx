import { motion } from 'framer-motion'
import Character from './components/Character'
import { OPT_COLOR } from './components/Chart'
import Mountain from './components/Mountain'
import Race from './components/Race'
import { useExperiment } from './hooks/useExperiment'
import { CONFIG, OPT_NAMES, type Experiment, type OptName } from './engine/optimizers'
import { KIND, PERSONA } from './shared'

export default function App() {
  // Training runs in a Web Worker, so the page stays responsive while it runs.
  const exp = useExperiment()
  const ready = exp !== null

  const scrollToRace = () => document.getElementById('race')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* HEADER */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <a href="#top" className="flex items-center gap-2 font-display text-xl font-extrabold">
          <span className="grid h-9 w-9 place-items-center rounded-xl border-[3px] border-brown bg-sun text-lg" aria-hidden>🏁</span>
          Optimizer Race
        </a>
        <nav className="hidden gap-5 font-display text-base font-bold sm:flex" aria-label="Sections">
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
        <button
          onClick={scrollToRace}
          disabled={!ready}
          aria-busy={!ready}
          className="btn mt-12 bg-orange px-12 py-5 text-2xl text-white transition-transform hover:scale-105 active:scale-95 disabled:cursor-wait disabled:opacity-70 sm:text-3xl"
        >
          {ready ? '🏁 START RACE' : '⏳ Warming up…'}
        </button>
        <p className="mt-3 text-base font-bold text-brown/60">The race runs on real training results. Nothing is random.</p>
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
          {([
            ['SGD', 'Takes steps toward the goal.'],
            ['Momentum', 'Uses its previous movement to build speed.'],
            ['Adam', 'Adjusts its steps depending on what it learns.'],
          ] as [OptName, string][]).map(([o, text], i) => (
            <motion.div key={o} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="card card-lift p-6 text-center">
              <div className="font-display text-2xl font-extrabold" style={{ color: OPT_COLOR[o] }}>{o}</div>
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
                {bullets.map(b => <li key={b} className="flex gap-2 text-lg font-bold"><span aria-hidden>•</span>{b}</li>)}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. THE RACE (waits for the worker to finish training) */}
      {exp ? <Race exp={exp} /> : <RaceLoading />}

      {/* 5. RESULTS */}
      {exp && <Results exp={exp} />}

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
        {exp && exp.bumps.Momentum > exp.bumps.SGD && (
          <div className="card mx-auto mt-12 max-w-3xl bg-orange-soft p-6">
            <div className="text-lg font-extrabold">🔍 Look closer at this run</div>
            <p className="mt-2 text-lg font-bold">
              In this experiment, Momentum jumped up and down the most (the loss went up {exp.bumps.Momentum.toFixed(0)} times on average, compared with {exp.bumps.SGD.toFixed(0)} for SGD).
              It is moving fast, but with this learning rate it overshoots the bottom of the valley.
              Lower its learning rate in <code>src/engine/optimizers.ts</code> and watch the orange line calm down.
              Settings matter as much as the algorithm.
            </p>
          </div>
        )}
        <p className="mt-12 text-center font-display text-3xl font-extrabold sm:text-4xl">
          Every optimizer has a different way of learning. The best one depends on the task! 🎉
        </p>
        <div className="mt-8 flex justify-center">
          <button className="btn bg-orange px-10 text-white disabled:opacity-60" onClick={scrollToRace} disabled={!ready}>
            🔁 Race them again
          </button>
        </div>
      </section>

      <footer className="border-t-[3px] border-brown/20 py-8 text-center text-base font-bold text-brown/60">
        Built with real training runs: logistic regression, {CONFIG.steps} updates, {CONFIG.seeds.length} seeds, one shared dataset.
      </footer>
    </div>
  )
}

function RaceLoading() {
  return (
    <section id="race" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16">
      <h2 className="text-center text-4xl font-extrabold sm:text-5xl">The actual race</h2>
      <div className="card mt-10 flex flex-col items-center gap-4 p-10 text-center" role="status">
        <motion.div className="text-6xl" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }} aria-hidden>🏃</motion.div>
        <div className="font-display text-2xl font-extrabold">Training the three runners…</div>
        <p className="font-bold text-brown/70">Each one runs 5 real training runs of {CONFIG.steps} updates. This takes about a second.</p>
      </div>
    </section>
  )
}

function Results({ exp }: { exp: Experiment }) {
  const ranking = [...OPT_NAMES].sort((a, b) => exp.finalMean[a] - exp.finalMean[b])
  const fastest = OPT_NAMES.reduce((a, b) => (exp.stepsToNinetyPercent[b] < exp.stepsToNinetyPercent[a] ? b : a))
  const smoothest = OPT_NAMES.reduce((a, b) => (exp.bumps[b] < exp.bumps[a] ? b : a))
  return (
    <section id="results" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16">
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
        <span className="text-3xl" aria-hidden>💡</span>
        <p className="text-lg font-bold">
          The winner can change depending on the dataset and the training settings. Change the learning rate or the data, and the order can flip.
        </p>
      </div>
    </section>
  )
}

function ResultCard({ emoji, question, answer, detail }: { emoji: string; question: string; answer: string; detail: string }) {
  return (
    <motion.div whileHover={{ y: -6 }} className="card p-6">
      <div className="text-4xl" aria-hidden>{emoji}</div>
      <div className="mt-2 text-lg font-extrabold text-brown/70">{question}</div>
      <div className="font-display text-4xl font-extrabold" style={{ color: OPT_COLOR[answer as OptName] }}>{answer}</div>
      <p className="mt-2 text-base font-bold text-brown/75">{detail}</p>
    </motion.div>
  )
}
