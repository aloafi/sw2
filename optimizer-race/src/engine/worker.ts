// Runs the whole experiment off the main thread, so the page never freezes while training.
import { runExperiment, type Settings } from './optimizers.ts'

const ctx = self as unknown as {
  onmessage: ((e: MessageEvent<Settings>) => void) | null
  postMessage: (data: unknown) => void
}

ctx.onmessage = e => {
  ctx.postMessage(runExperiment(e.data))
}
