import { motion, useScroll } from 'framer-motion'
import { useCallback, useState } from 'react'
import Character from './components/Character'
import Lab from './components/Lab'
import Mountain from './components/Mountain'
import Quiz from './components/Quiz'
import Race from './components/Race'
import { useExperiment } from './hooks/useExperiment'
import { CONFIG, OPT_NAMES, type Experiment, type OptName } from './engine/optimizers'
import { useLang } from './i18n'
import { KIND, OPT_BG, OPT_COLOR } from './shared'

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

export default function App() {
  const { t, toggle } = useLang()
  const { exp } = useExperiment(true)
  const { scrollYProgress } = useScroll()
  const [unlocked, setUnlocked] = useState(false)
  const unlock = useCallback(() => setUnlocked(true), [])

  const info: Record<OptName, { tag: string; line: string; short: string; bullets: string[] }> = {
    SGD: {
      tag: t('The Steady Walker', 'المشّاء الثابت'),
      line: t('I take one step at a time.', 'أمشي خطوة خطوة.'),
      short: t('Takes steps toward the goal.', 'يمشي خطوات نحو الهدف.'),
      bullets: [t('Simple and straightforward.', 'بسيط ومباشر.'), t('Takes one step at a time.', 'خطوة وحدة كل مرة.'), t('Can sometimes move slowly or unevenly.', 'أحياناً بطيء أو متعرّج.')],
    },
    Momentum: {
      tag: t('The Speedy Runner', 'العدّاء السريع'),
      line: t('I remember where I was going!', 'أتذكر وين كنت رايح!'),
      short: t('Uses its previous movement to build speed.', 'يستغل حركته السابقة ليتسارع.'),
      bullets: [t('Remembers previous steps.', 'يتذكر خطواته السابقة.'), t('Builds speed in the right direction.', 'يتسارع في الاتجاه الصحيح.'), t('Can move more smoothly.', 'ممكن تكون حركته أنعم.')],
    },
    Adam: {
      tag: t('The Smart Runner', 'العدّاء الذكي'),
      line: t('I change my steps as I learn.', 'أعدّل خطواتي وأنا أتعلم.'),
      short: t('Adjusts its steps depending on what it learns.', 'يعدّل خطواته حسب ما يتعلمه.'),
      bullets: [t('Adapts its learning steps.', 'يكيّف حجم خطواته.'), t('Combines momentum with adaptive learning rates.', 'يجمع بين الزخم ومعدلات التعلم المتكيفة.'), t('Often reaches a good solution quickly.', 'غالباً يوصل لحل جيد بسرعة.')],
    },
  }

  const nav = [['what', t('Idea', 'الفكرة')], ['race', t('Race', 'السباق')], ['results', t('Results', 'النتائج')], ['lab', t('Lab', 'المعمل')], ['quiz', t('Quiz', 'اختبار')]]

  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="sticky top-0 z-40 border-b-[3px] border-brown/15 bg-cream/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:px-5">
          <a href="#top" className="flex items-center gap-2 font-display text-lg font-extrabold">
            <span className="grid h-9 w-9 place-items-center rounded-xl border-[3px] border-brown bg-sun" aria-hidden>🏁</span>
            <span className="hidden md:inline">Optimizer Race</span>
          </a>
          <nav className="flex min-w-0 gap-3 overflow-x-auto font-display text-sm font-bold sm:gap-5 sm:text-base">
            {nav.map(([id, label]) => <a key={id} href={`#${id}`} className="whitespace-nowrap py-1 hover:text-orange">{label}</a>)}
          </nav>
          <button className="pill shrink-0 cursor-pointer bg-white" onClick={toggle}>{t('العربية', 'English')}</button>
        </div>
        <motion.div className="h-1 origin-left bg-orange rtl:origin-right" style={{ scaleX: scrollYProgress }} />
      </header>

      <section id="top" className="mx-auto max-w-6xl px-4 pb-14 pt-10 text-center sm:px-5">
        <h1 className="font-display text-5xl font-extrabold leading-tight sm:text-7xl">
          {t('THE OPTIMIZER', 'سباق')} <span className="text-orange">{t('RACE!', 'الخوارزميات!')}</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-xl font-bold text-brown/75 sm:text-2xl">
          {t('Three algorithms. One goal. Who learns faster?', 'ثلاث خوارزميات. هدف واحد. مين يتعلم أسرع؟')}
        </p>
        <div dir="ltr" className="mt-8 flex items-end justify-center gap-4 sm:gap-10">
          {OPT_NAMES.map((o, i) => (
            <motion.div key={o} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.12 * i, type: 'spring' }} className="flex flex-col items-center">
              <Character kind={KIND[o]} size={i === 1 ? 124 : 100} />
              <span className="pill mt-2 bg-white">{o}</span>
            </motion.div>
          ))}
        </div>
        <button onClick={() => go('race')} className="btn mt-10 bg-orange px-10 py-4 text-2xl text-white sm:text-3xl">{t('🏁 START RACE', '🏁 ابدأ السباق')}</button>
      </section>

      <section id="what" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-5">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">{t('What is an optimizer?', 'وش هو المُحسِّن (Optimizer)؟')}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-xl font-bold text-brown/75">
          {t('An AI model is like a hiker trying to reach the bottom of a mountain. The optimizer helps it find the best way down.', 'نموذج الذكاء الاصطناعي مثل متسلق يبي يوصل قاع الجبل. والمُحسِّن يساعده يلقى أفضل طريق للنزول.')}
        </p>
        <div className="card mt-8 overflow-hidden p-3 sm:p-6"><div dir="ltr"><Mountain /></div></div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {OPT_NAMES.map(o => (
            <div key={o} className="card card-lift p-5 text-center">
              <div className="font-display text-2xl font-extrabold" style={{ color: OPT_COLOR[o] }}><bdi>{o}</bdi></div>
              <p className="mt-1 text-lg font-bold">{info[o].short}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">{t('Meet the competitors', 'تعرّف على المتنافسين')}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {OPT_NAMES.map(o => (
            <motion.div key={o} whileHover={{ y: -8 }} className={`card p-5 ${OPT_BG[o]}`}>
              <div className="flex items-center gap-3">
                <Character kind={KIND[o]} size={84} />
                <div>
                  <div className="font-display text-3xl font-extrabold"><bdi>{o}</bdi></div>
                  <div className="font-extrabold text-brown/70">{info[o].tag}</div>
                </div>
              </div>
              <p className="mt-3 rounded-2xl bg-white/70 px-4 py-2 text-lg font-extrabold">“{info[o].line}”</p>
              <ul className="mt-3 list-disc space-y-1 ps-5 text-lg font-bold">{info[o].bullets.map(b => <li key={b}>{b}</li>)}</ul>
            </motion.div>
          ))}
        </div>
      </section>

      {exp ? <Race exp={exp} onFinish={unlock} /> : (
        <section id="race" className="px-4 py-14 text-center" role="status">
          <div className="card mx-auto max-w-xl p-10 font-display text-2xl font-extrabold">{t('⏳ Training the three runners…', '⏳ جاري تدريب العدّائين الثلاثة…')}</div>
        </section>
      )}

      <section id="results" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-5">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">{t('Understanding the results', 'فهم النتائج')}</h2>
        {exp && unlocked ? <Results exp={exp} /> : (
          <div className="card mx-auto mt-8 max-w-xl p-8 text-center">
            <div className="text-5xl" aria-hidden>🔒</div>
            <p className="mt-3 text-xl font-extrabold">{t('Finish the race to unlock the results.', 'أنهِ السباق عشان تنفتح النتائج.')}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button className="btn bg-orange text-base text-white" onClick={() => go('race')}>{t('Go to the race', 'روح للسباق')}</button>
              <button className="btn bg-white text-base" onClick={unlock}>{t('Show them now', 'اعرضها الآن')}</button>
            </div>
          </div>
        )}
      </section>

      <Lab />

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">{t('What did we learn?', 'وش تعلمنا؟')}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {([
            ['SGD', t('is simple but may need careful tuning.', 'بسيط، لكن ممكن يحتاج ضبطاً دقيقاً.')],
            ['Momentum', t('can make learning smoother and faster.', 'ممكن يخلي التعلم أنعم وأسرع.')],
            ['Adam', t('adapts its learning steps and is often a strong starting choice.', 'يكيّف خطواته، وغالباً خيار قوي للبداية.')],
          ] as [OptName, string][]).map(([o, text], i) => (
            <div key={o} className={`card card-lift p-6 ${OPT_BG[o]}`}>
              <div className="font-display text-5xl font-extrabold opacity-30">{i + 1}</div>
              <p className="text-xl font-bold"><bdi className="font-extrabold" style={{ color: OPT_COLOR[o] }}>{o}</bdi> {text}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center font-display text-3xl font-extrabold">
          {t('Every optimizer has a different way of learning. The best one depends on the task! 🎉', 'كل مُحسِّن له طريقته في التعلم. والأفضل يعتمد على المهمة! 🎉')}
        </p>
      </section>

      <Quiz />

      <footer className="border-t-[3px] border-brown/20 px-4 py-8 text-center font-bold text-brown/60">
        {t(`Real training in your browser: logistic regression, ${CONFIG.steps} updates, ${CONFIG.seeds.length} seeds, one shared dataset.`, `تدريب حقيقي داخل متصفحك: انحدار لوجستي، ${CONFIG.steps} تحديث، ${CONFIG.seeds.length} بذور عشوائية، وبيانات واحدة للجميع.`)}
      </footer>
    </div>
  )
}

function Results({ exp }: { exp: Experiment }) {
  const { t } = useLang()
  const ranking = [...OPT_NAMES].sort((a, b) => exp.finalMean[a] - exp.finalMean[b])
  const fastest = OPT_NAMES.reduce((a, b) => (exp.stepsToNinetyPercent[b] < exp.stepsToNinetyPercent[a] ? b : a))
  const smoothest = OPT_NAMES.reduce((a, b) => (exp.bumps[b] < exp.bumps[a] ? b : a))
  const cards: [string, string, OptName, string][] = [
    ['🎯', t('Lowest validation loss?', 'أقل خسارة تحقق؟'), exp.winner,
      t(`${exp.finalMean[exp.winner].toFixed(3)} on average. Next is ${ranking[1]}: ${exp.finalMean[ranking[1]].toFixed(3)} — very close!`, `المتوسط ${exp.finalMean[exp.winner].toFixed(3)}، ويليه ${ranking[1]} بـ ${exp.finalMean[ranking[1]].toFixed(3)} — متقاربين جداً!`)],
    ['⚡', t('Learned faster?', 'مين تعلم أسرع؟'), fastest,
      t(`Got 90% of its improvement in ${exp.stepsToNinetyPercent[fastest]} updates.`, `حقق 90% من تحسّنه خلال ${exp.stepsToNinetyPercent[fastest]} تحديث.`)],
    ['🌊', t('Smoothest curve?', 'أنعم منحنى؟'), smoothest,
      t(`Its loss went up only ${exp.bumps[smoothest].toFixed(0)} times out of ${CONFIG.steps}.`, `خسارته ارتفعت ${exp.bumps[smoothest].toFixed(0)} مرة فقط من ${CONFIG.steps}.`)],
  ]
  return (
    <>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {cards.map(([emoji, question, answer, detail]) => (
          <motion.div key={emoji} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
            <div className="text-4xl" aria-hidden>{emoji}</div>
            <div className="mt-2 text-lg font-extrabold text-brown/70">{question}</div>
            <bdi className="font-display text-4xl font-extrabold" style={{ color: OPT_COLOR[answer] }}>{answer}</bdi>
            <p className="mt-2 font-bold text-brown/75">{detail}</p>
          </motion.div>
        ))}
      </div>

      <div className="card mt-6 overflow-x-auto p-4">
        <h3 className="text-xl font-extrabold">{t('All 5 runs (final validation loss)', 'المحاولات الخمس (الخسارة النهائية)')}</h3>
        <p className="text-sm font-bold text-brown/60">{t('A “seed” is a different random start. ★ = best in that run.', '«البذرة» بداية عشوائية مختلفة. ★ = الأفضل في تلك المحاولة.')}</p>
        <table className="mt-3 w-full text-center font-extrabold">
          <thead><tr><th className="p-1 text-start">{t('Seed', 'البذرة')}</th>{OPT_NAMES.map(o => <th key={o} className="p-1" style={{ color: OPT_COLOR[o] }}>{o}</th>)}</tr></thead>
          <tbody>
            {CONFIG.seeds.map((seed, i) => {
              const best = Math.min(...OPT_NAMES.map(o => exp.finalPerSeed[o][i]))
              return (
                <tr key={seed} className="border-t-2 border-brown/10">
                  <td className="p-1 text-start">{seed}</td>
                  {OPT_NAMES.map(o => <td key={o} className="p-1"><bdi>{exp.finalPerSeed[o][i].toFixed(3)}{exp.finalPerSeed[o][i] === best ? ' ★' : ''}</bdi></td>)}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="card mt-6 bg-sun-soft p-6 text-lg font-bold">
        <p>
          {t('💡 The winner can change with the data and training settings. Momentum jumps a lot here because its steps are too big for this narrow valley.', '💡 الفائز ممكن يتغير حسب البيانات وإعدادات التدريب. Momentum يقفز كثيراً هنا لأن خطواته كبيرة على هذا الوادي الضيق.')}
        </p>
        <button className="btn mt-4 bg-white text-base" onClick={() => go('lab')}>{t('🧪 Test it yourself', '🧪 جرّبها بنفسك')}</button>
      </div>
    </>
  )
}
