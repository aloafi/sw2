import { useState, type PointerEvent } from 'react'
import { CONFIG, OPT_NAMES, type Experiment } from '../engine/optimizers'
import { useLang } from '../i18n'
import { OPT_COLOR } from '../shared'

const W = 640, H = 300, PAD = { l: 48, r: 14, t: 14, b: 14 }

/** Validation loss up to the current update. Point at it to read the exact numbers. */
export default function Chart({ exp, step }: { exp: Experiment; step: number }) {
  const { t } = useLang()
  const [zoom, setZoom] = useState(false)
  const [hover, setHover] = useState<number | null>(null)

  const all = OPT_NAMES.flatMap(o => exp.mean[o])
  const yMin = Math.floor(Math.min(...all) * 50) / 50
  const full = Math.ceil(Math.max(...all) * 10) / 10
  const yMax = zoom ? Math.min(full, yMin + 0.12) : full

  const x = (s: number) => PAD.l + (s / CONFIG.steps) * (W - PAD.l - PAD.r)
  const y = (v: number) => PAD.t + ((yMax - v) / (yMax - yMin)) * (H - PAD.t - PAD.b)
  const ticks = Array.from({ length: 5 }, (_, i) => yMin + (i * (yMax - yMin)) / 4)

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const s = Math.round((((e.clientX - box.left) / box.width) * W - PAD.l) / (W - PAD.l - PAD.r) * CONFIG.steps)
    setHover(Math.max(0, Math.min(step, s)))
  }
  const shown = hover !== null ? Math.min(hover, step) : step

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {OPT_NAMES.map(o => (
            <span key={o} className="pill text-white" style={{ background: OPT_COLOR[o] }}>
              <bdi>{o}</bdi> <bdi>{exp.mean[o][shown].toFixed(3)}</bdi>
            </span>
          ))}
        </div>
        <button className="pill cursor-pointer bg-white hover:bg-sun-soft" onClick={() => setZoom(z => !z)} aria-pressed={zoom}>
          {zoom ? t('🔎 Show everything', '🔎 اعرض الكل') : t('🔎 Zoom in', '🔎 تكبير')}
        </button>
      </div>
      <svg direction="ltr" viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y" role="img"
        aria-label={t('Validation loss chart', 'رسم خسارة التحقق')} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}>
        <defs><clipPath id={zoom ? 'clip-zoom' : 'clip-full'}><rect x={PAD.l - 6} y={PAD.t - 6} width={W - PAD.l - PAD.r + 12} height={H - PAD.t - PAD.b + 12} /></clipPath></defs>
        {ticks.map(v => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="#6B4423" strokeOpacity=".12" strokeDasharray="4 6" />
            <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" fontSize="13" fontWeight="800" fill="#6B4423" opacity=".6">{v.toFixed(2)}</text>
          </g>
        ))}
        <g clipPath={`url(#${zoom ? 'clip-zoom' : 'clip-full'})`}>
          {OPT_NAMES.map(o => (
            <g key={o}>
              <polyline points={exp.mean[o].slice(0, step + 1).map((v, i) => `${x(i)},${y(v)}`).join(' ')}
                fill="none" stroke={OPT_COLOR[o]} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" opacity=".92" />
              <circle cx={x(shown)} cy={y(exp.mean[o][shown])} r="6" fill={OPT_COLOR[o]} stroke="#6B4423" strokeWidth="2.5" />
            </g>
          ))}
        </g>
        {hover !== null && <line x1={x(shown)} x2={x(shown)} y1={PAD.t} y2={H - PAD.b} stroke="#6B4423" strokeWidth="2" strokeDasharray="3 4" />}
      </svg>
      <div className="flex justify-between text-sm font-extrabold text-brown/60">
        <span>{t('Lower is better ↓', 'الأقل أفضل ↓')}</span>
        <span>{t('Update', 'التحديث')} <bdi>{shown}/{CONFIG.steps}</bdi></span>
      </div>
      {zoom && <p className="mt-1 text-sm font-bold text-brown/60">{t('Zoomed: lines above the top are cut off.', 'مكبّر: الخطوط الأعلى من الحد مقصوصة.')}</p>}
    </div>
  )
}
