// Real training on one fixed dataset with three optimizers.
// Everything is computed in the browser (plain JavaScript numbers, no random winners).

export type OptName = 'SGD' | 'Momentum' | 'Adam'
export const OPT_NAMES: OptName[] = ['SGD', 'Momentum', 'Adam']

export const CONFIG = {
  seeds: [1, 2, 3, 4, 5],
  steps: 300,          // number of training updates (same for every optimizer)
  batchSize: 32,
  datasetSeed: 2024,   // one dataset for everyone
  nTrain: 700,
  nVal: 300,
  // Learning rates: each optimizer's common default, written here so you can change them.
  lr: { SGD: 0.1, Momentum: 0.1, Adam: 0.01 } as Record<OptName, number>,
  momentumBeta: 0.9,
  adam: { beta1: 0.9, beta2: 0.999, eps: 1e-8 },
}

// ---------- seeded random numbers (same seed => same numbers) ----------
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-12)
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

const sigmoid = (z: number) => (z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)))

// ---------- dataset ----------
export interface Dataset {
  xTrain: Float64Array[]; yTrain: number[]
  xVal: Float64Array[]; yVal: number[]
}

// Two input features on very different scales (x2 is 8x wider).
// This makes the "landscape" a narrow valley, which is what makes the optimizers behave differently.
export function makeDataset(): Dataset {
  const rand = mulberry32(CONFIG.datasetSeed)
  const trueW = [1.5, 0.12]
  const n = CONFIG.nTrain + CONFIG.nVal
  const xs: Float64Array[] = []
  const ys: number[] = []
  for (let i = 0; i < n; i++) {
    const x1 = gaussian(rand)
    const x2 = 8 * gaussian(rand)
    const p = sigmoid(trueW[0] * x1 + trueW[1] * x2)
    ys.push(rand() < p ? 1 : 0)
    xs.push(Float64Array.from([x1, x2, 1])) // last value = bias
  }
  return {
    xTrain: xs.slice(0, CONFIG.nTrain), yTrain: ys.slice(0, CONFIG.nTrain),
    xVal: xs.slice(CONFIG.nTrain), yVal: ys.slice(CONFIG.nTrain),
  }
}

// ---------- model: logistic regression ----------
function dot(w: Float64Array, x: Float64Array) {
  let s = 0
  for (let i = 0; i < w.length; i++) s += w[i] * x[i]
  return s
}

export function loss(w: Float64Array, xs: Float64Array[], ys: number[]) {
  let total = 0
  for (let i = 0; i < xs.length; i++) {
    const p = Math.min(Math.max(sigmoid(dot(w, xs[i])), 1e-12), 1 - 1e-12)
    total += ys[i] === 1 ? -Math.log(p) : -Math.log(1 - p)
  }
  return total / xs.length
}

function gradient(w: Float64Array, xs: Float64Array[], ys: number[], idx: number[]) {
  const g = new Float64Array(w.length)
  for (const i of idx) {
    const err = sigmoid(dot(w, xs[i])) - ys[i]
    for (let j = 0; j < w.length; j++) g[j] += err * xs[i][j]
  }
  for (let j = 0; j < w.length; j++) g[j] /= idx.length
  return g
}

// ---------- one training run ----------
export interface RunResult {
  valCurve: number[]   // validation loss before training (index 0) and after each update
  trainCurve: number[]
}

export function train(opt: OptName, seed: number, data: Dataset): RunResult {
  const dim = 3
  // Same starting weights for every optimizer with the same seed (fair start).
  const initRand = mulberry32(seed * 7919)
  const w = Float64Array.from({ length: dim }, () => 0.01 * gaussian(initRand))
  // Same mini-batch order for every optimizer with the same seed (fair data).
  const batchRand = mulberry32(seed * 104729 + 13)
  const lr = CONFIG.lr[opt]

  const velocity = new Float64Array(dim)   // momentum
  const m = new Float64Array(dim)          // adam first moment
  const v = new Float64Array(dim)          // adam second moment
  const { beta1, beta2, eps } = CONFIG.adam

  const valCurve = [loss(w, data.xVal, data.yVal)]
  const trainCurve = [loss(w, data.xTrain, data.yTrain)]

  for (let t = 1; t <= CONFIG.steps; t++) {
    const idx: number[] = []
    for (let k = 0; k < CONFIG.batchSize; k++) idx.push(Math.floor(batchRand() * data.xTrain.length))
    const g = gradient(w, data.xTrain, data.yTrain, idx)

    if (opt === 'SGD') {
      for (let j = 0; j < dim; j++) w[j] -= lr * g[j]
    } else if (opt === 'Momentum') {
      for (let j = 0; j < dim; j++) {
        velocity[j] = CONFIG.momentumBeta * velocity[j] + g[j]
        w[j] -= lr * velocity[j]
      }
    } else {
      for (let j = 0; j < dim; j++) {
        m[j] = beta1 * m[j] + (1 - beta1) * g[j]
        v[j] = beta2 * v[j] + (1 - beta2) * g[j] * g[j]
        const mHat = m[j] / (1 - Math.pow(beta1, t))
        const vHat = v[j] / (1 - Math.pow(beta2, t))
        w[j] -= (lr * mHat) / (Math.sqrt(vHat) + eps)
      }
    }
    valCurve.push(loss(w, data.xVal, data.yVal))
    trainCurve.push(loss(w, data.xTrain, data.yTrain))
  }
  return { valCurve, trainCurve }
}

// ---------- whole experiment: 3 optimizers x 5 seeds ----------
export interface Experiment {
  runs: Record<OptName, RunResult[]>   // one per seed
  mean: Record<OptName, number[]>      // average validation loss per step
  min: Record<OptName, number[]>
  max: Record<OptName, number[]>
  finalMean: Record<OptName, number>
  finalStd: Record<OptName, number>
  finalPerSeed: Record<OptName, number[]>
  winner: OptName
  stepsToNinetyPercent: Record<OptName, number>  // how many updates to get 90% of the total improvement
  bumps: Record<OptName, number>                 // average number of steps where validation loss went UP
  start: number
}

export function runExperiment(): Experiment {
  const data = makeDataset()
  const runs = {} as Record<OptName, RunResult[]>
  const mean = {} as Record<OptName, number[]>
  const min = {} as Record<OptName, number[]>
  const max = {} as Record<OptName, number[]>
  const finalMean = {} as Record<OptName, number>
  const finalStd = {} as Record<OptName, number>
  const finalPerSeed = {} as Record<OptName, number[]>
  const stepsToNinetyPercent = {} as Record<OptName, number>
  const bumps = {} as Record<OptName, number>

  const T = CONFIG.steps + 1
  for (const opt of OPT_NAMES) {
    runs[opt] = CONFIG.seeds.map(s => train(opt, s, data))
    mean[opt] = new Array(T).fill(0)
    min[opt] = new Array(T).fill(Infinity)
    max[opt] = new Array(T).fill(-Infinity)
    for (const r of runs[opt]) {
      for (let t = 0; t < T; t++) {
        const val = r.valCurve[t]
        mean[opt][t] += val / CONFIG.seeds.length
        min[opt][t] = Math.min(min[opt][t], val)
        max[opt][t] = Math.max(max[opt][t], val)
      }
    }
    const finals = runs[opt].map(r => r.valCurve[CONFIG.steps])
    finalPerSeed[opt] = finals
    finalMean[opt] = finals.reduce((a, b) => a + b, 0) / finals.length
    finalStd[opt] = Math.sqrt(finals.reduce((a, b) => a + (b - finalMean[opt]) ** 2, 0) / finals.length)

    const start = mean[opt][0]
    const target = start - 0.9 * (start - mean[opt][CONFIG.steps])
    stepsToNinetyPercent[opt] = mean[opt].findIndex(x => x <= target)

    bumps[opt] = runs[opt].reduce((acc, r) => {
      let up = 0
      for (let t = 1; t < T; t++) if (r.valCurve[t] > r.valCurve[t - 1]) up++
      return acc + up
    }, 0) / runs[opt].length
  }

  const winner = OPT_NAMES.reduce((a, b) => (finalMean[b] < finalMean[a] ? b : a))
  return {
    runs, mean, min, max, finalMean, finalStd, finalPerSeed,
    winner, stepsToNinetyPercent, bumps, start: mean.SGD[0],
  }
}
