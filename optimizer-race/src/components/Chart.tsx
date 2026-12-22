import { CONFIG, OPT_NAMES, type Experiment, type OptName } from '../engine/optimizers'

export const OPT_COLOR: Record<OptName, string> = { SGD: '#8A6A4F', Momentum: '#FF8A3D', Adam: '#4CAF73' }

const W = 640, H = 300, PAD = { l: 52, r: 16, t: 16, b: 36 }
const Y_MIN = 0.46, Y_MAX = 0.70

const x = (step: number) => PAD.l + (step / CONFIG.steps) * (W - PAD.l - PAD.r)
const y = (v: number) => PAD.t + ((Y_MAX - Math.min(Math.max(v, Y_MIN), Y_MAX)) / (Y_MAX - Y_MIN)) * (H - PAD.t - PAD.b)

/** Live validation-loss chart: lines are drawn up to the current step. */
export default function Chart({ exp, step, showAll }: { exp: Experiment; step: number; showAll: boolean }) {
  const ticks = [0.5, 0.55, 0.6, 0.65, 0.7]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Validation loss chart">
      {ticks.map(t => (
        <g key={t}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="#6B4423" strokeOpacity=".12" strokeDasharray="4 6" />
          <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" fontSize="13" fontWeight="800" fill="#6B4423" opacity=".6">{t.toFixed(2)}</text>
        </g>
      ))}
      <text x={PAD.l} y={H - 8} fontSize="13" fontWeight="800" fill="#6B4423" opacity=".6">0 updates</text>
      <text x={W - PAD.r} y={H - 8} textAnchor="end" fontSize="13" fontWeight="800" fill="#6B4423" opacity=".6">{CONFIG.steps} updates</text>

      {OPT_NAMES.map(opt => {
        const curve = exp.mean[opt]
        const upTo = showAll ? CONFIG.steps : Math.min(step, CONFIG.steps)
        const pts = curve.slice(0, upTo + 1).map((v, i) => `${x(i)},${y(v)}`).join(' ')
        const head = curve[upTo]
        return (
          <g key={opt}>
            <polyline points={pts} fill="none" stroke={OPT_COLOR[opt]} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={x(upTo)} cy={y(head)} r="8" fill={OPT_COLOR[opt]} stroke="#6B4423" strokeWidth="3" />
          </g>
        )
      })}
    </svg>
  )
}
