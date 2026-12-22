import type { Kind } from './components/Character'
import type { OptName } from './engine/optimizers'

export const KIND: Record<OptName, Kind> = { SGD: 'sgd', Momentum: 'momentum', Adam: 'adam' }
export const RACE_MS = 9000 // how long the visual race takes

export const PERSONA: Record<OptName, { name: string; line: string; tag: string; bg: string }> = {
  SGD: { name: 'SGD', tag: 'The Steady Walker', line: 'I take one step at a time.', bg: 'bg-brown-soft' },
  Momentum: { name: 'Momentum', tag: 'The Speedy Runner', line: 'I remember where I was going!', bg: 'bg-orange-soft' },
  Adam: { name: 'Adam', tag: 'The Smart Runner', line: 'I change my steps as I learn.', bg: 'bg-green-soft' },
}
