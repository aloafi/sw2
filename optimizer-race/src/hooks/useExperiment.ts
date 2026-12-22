import { useEffect, useState } from 'react'
import { runExperiment, type Experiment } from '../engine/optimizers'

/**
 * Runs the training in a Web Worker so the page stays smooth.
 * If workers are not available, it falls back to running on the main thread.
 */
export function useExperiment(): Experiment | null {
  const [exp, setExp] = useState<Experiment | null>(null)

  useEffect(() => {
    let finished = false
    let worker: Worker | null = null

    const fallback = () => {
      if (finished) return
      finished = true
      // Give the browser one frame to paint the loading state first.
      requestAnimationFrame(() => setExp(runExperiment()))
    }

    try {
      worker = new Worker(new URL('../engine/worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (e: MessageEvent<Experiment>) => {
        if (finished) return
        finished = true
        setExp(e.data)
        worker?.terminate()
      }
      worker.onerror = () => { worker?.terminate(); fallback() }
      worker.postMessage('run')
    } catch {
      fallback()
    }

    return () => {
      finished = true
      worker?.terminate()
    }
  }, [])

  return exp
}
