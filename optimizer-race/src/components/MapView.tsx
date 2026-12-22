import { memo, useEffect, useRef } from 'react'
import { OPT_NAMES, type Experiment, type Landscape } from '../engine/optimizers'
import { useLang } from '../i18n'
import { OPT_COLOR } from '../shared'

// Height colours: deep valley (green) -> yellow -> orange -> high ground (brown)
const STOPS = [[76, 175, 115], [185, 228, 201], [255, 243, 199], [255, 215, 106], [255, 170, 100], [190, 130, 90]]

function colour(u: number) {
  const p = Math.min(Math.max(u, 0), 0.999) * (STOPS.length - 1)
  const i = Math.floor(p), f = p - i
  return STOPS[i].map((c, k) => c + (STOPS[i + 1][k] - c) * f)
}

function paint(canvas: HTMLCanvasElement, map: Landscape) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.width = map.cols
  canvas.height = map.rows
  const img = ctx.createImageData(map.cols, map.rows)
  const lo = Math.min(...map.values)
  const top = Math.max(...map.values) - lo
  map.values.forEach((v, i) => {
    const u = Math.log1p((v - lo) * 12) / Math.log1p(top * 12)
    const band = Math.floor(u * 16) % 2 ? 0.94 : 1 // contour stripes
    const [r, g, b] = colour(u)
    img.data.set([r * band, g * band, b * band, 255], i * 4)
  })
  ctx.putImageData(img, 0, 0)
}

/** The real loss landscape seen from above, with the path each optimizer actually took (first seed). */
function MapView({ exp, step }: { exp: Experiment; step: number }) {
  const { t } = useLang()
  const ref = useRef<HTMLCanvasElement>(null)
  const { map } = exp

  useEffect(() => { if (ref.current) paint(ref.current, map) }, [map])

  const px = (w: number) => ((w - map.w1[0]) / (map.w1[1] - map.w1[0])) * 100
  const py = (w: number) => ((map.w2[1] - w) / (map.w2[1] - map.w2[0])) * 100

  let best = 0
  map.values.forEach((v, i) => { if (v < map.values[best]) best = i })
  const star = { x: ((best % map.cols) / (map.cols - 1)) * 100, y: (Math.floor(best / map.cols) / (map.rows - 1)) * 100 }

  return (
    <div dir="ltr" className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border-[3px] border-brown sm:aspect-[16/9]">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img"
        aria-label={t('Paths of the three optimizers on the loss mountain', 'مسارات الخوارزميات الثلاث على جبل الخسارة')}>
        {OPT_NAMES.map(o => (
          <polyline key={o} points={exp.runs[o][0].path.slice(0, step + 1).map(p => `${px(p[0])},${py(p[1])}`).join(' ')}
            fill="none" stroke={OPT_COLOR[o]} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity=".85" />
        ))}
      </svg>
      <span className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl" style={{ left: `${star.x}%`, top: `${star.y}%` }} aria-hidden>⭐</span>
      {OPT_NAMES.map(o => {
        const p = exp.runs[o][0].path[step]
        return (
          <span key={o} className="absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-white font-display text-sm font-extrabold text-white shadow-md"
            style={{ left: `${px(p[0])}%`, top: `${py(p[1])}%`, background: OPT_COLOR[o] }}>
            {o[0]}
          </span>
        )
      })}
      <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-3 py-0.5 text-xs font-extrabold">{t('⭐ lowest point', '⭐ أدنى نقطة')}</span>
    </div>
  )
}

export default memo(MapView)
