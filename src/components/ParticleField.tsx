import { useEffect, useRef, useState } from 'react'
import { subscribeParticles, type ParticleKind } from '../lib/particles'
import { PixelTexture, TILE_URL, TINT_COLOR } from './PixelTexture'

interface FallingParticle {
  readonly id: number
  readonly kind: ParticleKind
  readonly left: number       // 0..100 (vw %)
  readonly size: number       // px
  readonly drift: number      // px (horizontal end offset)
  readonly duration: number   // ms
  readonly delay: number      // ms
  readonly rotStart: number
  readonly rotEnd: number
}

const MAX_PARTICLES = 80

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

export function ParticleField() {
  const [particles, setParticles] = useState<FallingParticle[]>([])
  const [activeKind, setActiveKind] = useState<ParticleKind | null>(null)
  const idRef = useRef(0)
  const settleTimer = useRef<number | null>(null)

  useEffect(() => {
    const off = subscribeParticles(({ kind, count }) => {
      const newOnes: FallingParticle[] = []
      for (let i = 0; i < count; i++) {
        newOnes.push({
          id: idRef.current++,
          kind,
          left: rand(0, 100),
          size: Math.round(rand(18, 32)),
          drift: rand(-100, 100),
          duration: rand(2400, 3800),
          delay: i * rand(20, 90),
          rotStart: rand(-90, 90),
          rotEnd: rand(-540, 540),
        })
      }
      setParticles((prev) => {
        const next = [...prev, ...newOnes]
        return next.length > MAX_PARTICLES ? next.slice(next.length - MAX_PARTICLES) : next
      })
      setActiveKind(kind)
      if (settleTimer.current) window.clearTimeout(settleTimer.current)
      settleTimer.current = window.setTimeout(() => setActiveKind(null), 1400)
    })
    return off
  }, [])

  // Sweep old particles every few seconds so memory stays bounded.
  useEffect(() => {
    const t = window.setInterval(() => {
      setParticles((prev) => (prev.length > 0 ? prev.slice(-MAX_PARTICLES) : prev))
    }, 4000)
    return () => window.clearInterval(t)
  }, [])

  const tileUrl = activeKind ? TILE_URL[activeKind] : 'none'
  const tintColor = activeKind ? TINT_COLOR[activeKind] : 'transparent'

  return (
    <>
      {/* Tiled texture wash */}
      <div
        className="pointer-events-none fixed inset-0 -z-[1] transition-opacity duration-700 ease-out"
        style={{
          backgroundImage: tileUrl,
          backgroundSize: '40px 40px',
          backgroundRepeat: 'repeat',
          imageRendering: 'pixelated',
          opacity: activeKind ? 0.07 : 0,
        }}
        aria-hidden="true"
      />
      {/* Color tint wash */}
      <div
        className="pointer-events-none fixed inset-0 -z-[1] transition-colors duration-700 ease-out"
        style={{ background: tintColor }}
        aria-hidden="true"
      />
      {/* Falling pixel particles */}
      <div
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        aria-hidden="true"
      >
        {particles.map((p) => (
          <Particle key={p.id} p={p} />
        ))}
      </div>
    </>
  )
}

interface ParticleProps {
  p: FallingParticle
}

function Particle({ p }: ParticleProps) {
  return (
    <span
      className="absolute"
      style={{
        left: `${p.left}%`,
        top: '-40px',
        width: p.size,
        height: p.size,
        // CSS custom props for the keyframe
        ['--drift' as string]: `${p.drift}px`,
        ['--rot-start' as string]: `${p.rotStart}deg`,
        ['--rot-end' as string]: `${p.rotEnd}deg`,
        animation: `pixelDrop ${p.duration}ms linear ${p.delay}ms forwards`,
        willChange: 'transform, opacity',
        filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.18))',
      }}
    >
      <PixelTexture kind={p.kind} size={p.size} />
    </span>
  )
}
