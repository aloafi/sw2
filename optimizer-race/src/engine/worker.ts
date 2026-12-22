// Runs the whole experiment off the main thread, so the page never freezes while training.
import { runExperiment } from './optimizers.ts'

const ctx = self as unknown as {
  onmessage: ((e: MessageEvent) => void) | null
  postMessage: (data: unknown) => void
}

ctx.onmessage = () => {
  ctx.postMessage(runExperiment())
}
