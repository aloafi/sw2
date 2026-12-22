import { useState } from 'react'
import { useLang } from '../i18n'

export default function Quiz() {
  const { t } = useLang()
  const [picked, setPicked] = useState<Record<number, number>>({})

  const questions = [
    {
      q: t('Which optimizer remembers its previous steps to build speed?', 'أي خوارزمية تتذكر خطواتها السابقة لتكسب سرعة؟'),
      options: ['SGD', 'Momentum'], right: 1,
      why: t('Momentum keeps a “velocity” from earlier steps. Adam remembers them too.', 'Momentum يحتفظ «بسرعة» من خطواته السابقة، وAdam يتذكرها أيضاً.'),
    },
    {
      q: t('The loss keeps jumping up and down. What should you try first?', 'الخسارة تقفز فوق وتحت. وش تجرب أول؟'),
      options: [t('A smaller step size', 'خطوة أصغر'), t('A bigger step size', 'خطوة أكبر')], right: 0,
      why: t('Big steps overshoot the bottom of the valley.', 'الخطوات الكبيرة تتجاوز قاع الوادي.'),
    },
    {
      q: t('Is one optimizer always the best?', 'هل توجد خوارزمية هي الأفضل دائماً؟'),
      options: [t('Yes, always Adam', 'نعم، دائماً Adam'), t('No, it depends on the task', 'لا، يعتمد على المهمة')], right: 1,
      why: t('Change the data or settings and the winner can change.', 'غيّر البيانات أو الإعدادات وقد يتغير الفائز.'),
    },
  ]
  const score = questions.filter((x, i) => picked[i] === x.right).length
  const finished = Object.keys(picked).length === questions.length

  return (
    <section id="quiz" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-14 sm:px-5">
      <h2 className="text-center text-4xl font-extrabold sm:text-5xl">{t('Quick quiz 🧠', 'اختبار سريع 🧠')}</h2>
      <div className="mt-8 space-y-5">
        {questions.map((x, i) => (
          <div key={i} className="card p-5">
            <p className="text-xl font-extrabold">{x.q}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {x.options.map((o, j) => {
                const chosen = picked[i] !== undefined
                const style = chosen && j === x.right ? 'bg-green text-white' : chosen && picked[i] === j ? 'bg-red text-white' : 'bg-white'
                return (
                  <button key={j} className={`btn text-base ${style}`} disabled={chosen} onClick={() => setPicked(p => ({ ...p, [i]: j }))}>
                    {chosen && j === x.right ? '✓ ' : chosen && picked[i] === j ? '✗ ' : ''}<bdi>{o}</bdi>
                  </button>
                )
              })}
            </div>
            {picked[i] !== undefined && <p role="status" className="mt-3 font-bold text-brown/75">{picked[i] === x.right ? '🎉 ' : '💡 '}{x.why}</p>}
          </div>
        ))}
      </div>
      {finished && (
        <div className="mt-6 rounded-3xl border-[3px] border-brown bg-sun p-6 text-center">
          <div className="font-display text-3xl font-extrabold">{score === 3 ? '🏆 ' : '⭐ '}<bdi>{score}/3</bdi></div>
          <button className="btn mt-3 bg-white text-base" onClick={() => setPicked({})}>{t('Try again', 'حاول مرة ثانية')}</button>
        </div>
      )}
    </section>
  )
}
