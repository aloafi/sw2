import type { Kind } from './components/Character'
import type { OptName } from './engine/optimizers'

export const KIND: Record<OptName, Kind> = { SGD: 'sgd', Momentum: 'momentum', Adam: 'adam' }
export const OPT_COLOR: Record<OptName, string> = { SGD: '#8A6A4F', Momentum: '#E8691C', Adam: '#2F8A55' }
export const OPT_BG: Record<OptName, string> = { SGD: 'bg-brown-soft', Momentum: 'bg-orange-soft', Adam: 'bg-green-soft' }
export const RACE_MS = 14000 // race length at normal speed
