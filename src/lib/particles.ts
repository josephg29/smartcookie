// Tiny pub-sub for triggering Minecraft-style particle bursts from anywhere
// in the tree. Each ingredient/control has its own kind, and each kind has
// its own pixel texture + background tint.

export type ParticleKind =
  | 'sugar'
  | 'salt'
  | 'cookie'
  | 'flour'
  | 'butter'
  | 'egg'
  | 'chip'
  | 'milk'
  | 'vanilla'
  | 'leaf'
  | 'wheat'

export interface Burst {
  readonly kind: ParticleKind
  readonly count: number
}

type Listener = (burst: Burst) => void

const listeners = new Set<Listener>()

export function emitParticles(kind: ParticleKind, count = 1): void {
  const burst: Burst = { kind, count }
  listeners.forEach((l) => l(burst))
}

export function subscribeParticles(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
