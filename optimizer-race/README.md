# The Optimizer Race!

An interactive, cartoon-style learning site that compares **SGD**, **Momentum** and **Adam** on the same dataset and model.

- All training happens in the browser (`src/engine/optimizers.ts`): real logistic regression, 300 updates, 5 random seeds.
- Same data, same model, same number of updates, and the same starting weights and batch order for each seed.
- Change the learning rates, batch size or dataset in `CONFIG` at the top of that file to see how the winner changes.

## Run locally
```bash
npm install
npm run dev
```

## Test the engine
```bash
npm run test:engine
```

## Features
Real SGD / Momentum / Adam training in a Web Worker, race controls and time slider, loss-landscape map with real paths, prediction game, per-seed results, a playground to change settings and retrain, a short quiz, and an English/Arabic toggle.
