import { useState } from 'react'
import Chart from './Chart'
import MapView from './MapView'
import { useExperiment } from '../hooks/useExperiment'
import { CONFIG, DEFAULT_SETTINGS, OPT_NAMES, type Settings } from '../engine/optimizers'
import { useLang } from '../i18n'
import { OPT_BG, OPT_COLOR } from '../shared'

const RATES = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1]

/** "Your turn": change the settings and train again for real. */
export default function Lab() {
  const { t } = useLang()
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const { exp, busy, run } = useExperiment(false)

  const challenges = [
    { icon: '🐢', label: t('Calm down Momentum', 'هدّئ Momentum'), s: { ...DEFAULT_SETTINGS, lr: { ...DEFAULT_SETTINGS.lr, Momentum: 0.01 } } },
    { icon: '⚪', label: t('Make the mountain round', 'خلّ الجبل دائري'), s: { ...DEFAULT_SETTINGS, stretch: 1 } },
    { icon: '🚀', label: t('Giant steps!', 'خطوات عملاقة!'), s: { ...DEFAULT_SETTINGS, lr: { SGD: 1, Momentum: 1, Adam: 1 } } },
  ]
  const go = (s: Settings) => { setSettings(s); run(s) }

  return (
    <section id="lab" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-5">
      <h2 className="text-center text-4xl font-extrabold sm:text-5xl">{t('Your turn! 🧪', 'دورك الآن! 🧪')}</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-xl font-bold text-brown/75">
        {t('Change one thing. Train again. See who wins now.', 'غيّر شيئاً واحداً، درّب من جديد، وشوف مين يفوز.')}
      </p>

      <div className="card mt-8 p-4 sm:p-8">
        <div className="text-center font-display text-xl font-extrabold">{t('Try a challenge', 'جرّب تحدياً')}</div>
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          {challenges.map(c => (
            <button key={c.icon} className="btn bg-sun-soft text-base" disabled={busy} onClick={() => go(c.s)}>{c.icon} {c.label}</button>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {OPT_NAMES.map(o => (
            <label key={o} className={`block rounded-3xl border-[3px] border-brown p-4 ${OPT_BG[o]}`}>
              <span className="font-display text-xl font-extrabold" style={{ color: OPT_COLOR[o] }}><bdi>{o}</bdi></span>
              <span className="block font-extrabold">{t('Step size', 'حجم الخطوة')} <span className="text-sm text-brown/60">(learning rate)</span>: <bdi>{settings.lr[o]}</bdi></span>
              <input dir="ltr" type="range" min={0} max={RATES.length - 1} value={RATES.indexOf(settings.lr[o])} className="mt-2 w-full accent-orange"
                onChange={e => setSettings(s => ({ ...s, lr: { ...s.lr, [o]: RATES[Number(e.target.value)] } }))} />
            </label>
          ))}
        </div>

        <label className="mt-4 block rounded-3xl border-[3px] border-brown bg-white p-4">
          <span className="font-extrabold">{t('Mountain shape: valley stretch', 'شكل الجبل: ضيق الوادي')} <bdi>{settings.stretch}×</bdi> ({settings.stretch === 1 ? t('round', 'دائري') : t('narrow', 'ضيق')})</span>
          <input dir="ltr" type="range" min={1} max={12} value={settings.stretch} className="mt-2 w-full accent-orange"
            onChange={e => setSettings(s => ({ ...s, stretch: Number(e.target.value) }))} />
        </label>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button className="btn bg-orange px-10 text-white disabled:cursor-wait disabled:opacity-60" disabled={busy} onClick={() => run(settings)}>
            {busy ? t('⏳ Training…', '⏳ جاري التدريب…') : t('🧪 Train with my settings', '🧪 درّب بإعداداتي')}
          </button>
          <button className="btn bg-white" onClick={() => setSettings(DEFAULT_SETTINGS)}>{t('↺ Reset', '↺ استعادة')}</button>
        </div>

        {exp && (
          <div className={`mt-8 transition-opacity ${busy ? 'opacity-40' : ''}`}>
            <p role="status" className="rounded-3xl bg-sun p-4 text-center font-display text-2xl font-extrabold">
              {t(`With these settings, ${exp.winner} wins!`, `بهذه الإعدادات يفوز ${exp.winner}!`)}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {OPT_NAMES.map(o => (
                <div key={o} className={`rounded-2xl border-[3px] border-brown p-2 ${OPT_BG[o]}`}>
                  <div className="font-display font-extrabold"><bdi>{o}</bdi></div>
                  <div className="font-display text-2xl font-extrabold">{exp.finalMean[o].toFixed(3)}</div>
                  <div className="text-xs font-bold text-brown/60"><bdi>lr {exp.settings.lr[o]}</bdi></div>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <MapView exp={exp} step={CONFIG.steps} />
              <Chart exp={exp} step={CONFIG.steps} />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
