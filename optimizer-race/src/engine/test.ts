import { runExperiment, OPT_NAMES } from './optimizers.ts'
const t0 = Date.now()
const e = runExperiment()
console.log('time ms', Date.now() - t0, 'start loss', e.start.toFixed(4))
for (const o of OPT_NAMES) {
  console.log(o.padEnd(9), 'final mean', e.finalMean[o].toFixed(4), '±', e.finalStd[o].toFixed(4),
    'per-seed', e.finalPerSeed[o].map(x => x.toFixed(3)).join(' '),
    '| steps to 90%', e.stepsToNinetyPercent[o], '| bumps', e.bumps[o].toFixed(1))
}
console.log('winner:', e.winner)
