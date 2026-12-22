import { useCallback, useEffect, useRef, useState } from 'react'
import { DEFAULT_SETTINGS, runExperiment, type Experiment, type Settings } from '../engine/optimizers'

/**
 * Trains in a Web Worker so the page stays smooth.
 * Falls back to the main thread if workers are not available.
 */
export function useExperiment(initial: boolean) {
  const [exp, setExp] = useState<Experiment | null>(null)
  const [busy, setBusy] = useState(false)
  const worker = useRef<Worker | null>(null)

  const run = useCallback((settings: Settings) => {
    worker.current?.terminate()
    setBusy(true)
    const done = (e: Experiment) => { setExp(e); setBusy(false) }
    const fallback = () => { setTimeout(() => done(runExperiment(settings)), 30) }
    try {
      const w = new Worker(new URL('../engine/worker.ts', import.meta.url), { type: 'module' })
      worker.current = w
      w.onmessage = (m: MessageEvent<Experiment>) => { done(m.data); w.terminate() }
      w.onerror = () => { w.terminate(); fallback() }
      w.postMessage(settings)
    } catch {
      fallback()
    }
  }, [])

  useEffect(() => {
    if (initial) run(DEFAULT_SETTINGS)
    return () => worker.current?.terminate()
  }, [initial, run])

  return { exp, busy, run }
}
