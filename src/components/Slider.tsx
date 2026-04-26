import { useId, useRef } from 'react'
import { emitParticles, type ParticleKind } from '../lib/particles'

interface SliderProps {
  label: string
  leftLabel: string
  rightLabel: string
  value: number
  min: number
  max: number
  step?: number
  centerNeutral?: boolean
  display?: string
  particleKind?: ParticleKind
  onChange: (value: number) => void
}

export function Slider({
  label,
  leftLabel,
  rightLabel,
  value,
  min,
  max,
  step = 1,
  centerNeutral = false,
  display,
  particleKind,
  onChange,
}: SliderProps) {
  const id = useId()
  const lastEmit = useRef(0)
  const range = max - min
  const pct = ((value - min) / range) * 100

  const fillStyle = centerNeutral
    ? value >= (min + max) / 2
      ? { left: '50%', width: `${pct - 50}%` }
      : { left: `${pct}%`, width: `${50 - pct}%` }
    : { left: '0%', width: `${pct}%` }

  const handleChange = (next: number) => {
    onChange(next)
    if (!particleKind) return
    const now = performance.now()
    if (now - lastEmit.current < 60) return
    lastEmit.current = now
    emitParticles(particleKind, 1)
  }

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2 gap-3">
        <label htmlFor={id} className="text-[0.7rem] tracking-[0.08em] lowercase">
          {label}
        </label>
        <span
          key={display}
          className="text-[0.65rem] tabular tracking-[0.08em] lowercase animate-shimmer"
        >
          {display ?? ''}
        </span>
      </div>

      <div className="relative h-8 flex items-center">
        <div className="absolute inset-x-0 h-px bg-fg" />
        <div
          className="absolute h-px bg-fg transition-[left,width] duration-100 ease-linear"
          style={fillStyle}
        />
        {centerNeutral && (
          <div className="absolute left-1/2 -translate-x-1/2 w-px h-2 bg-fg" />
        )}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => handleChange(Number(e.target.value))}
          className="slider-input absolute inset-0 w-full appearance-none bg-transparent cursor-pointer"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
        />
      </div>

      <div className="flex justify-between mt-1 text-[0.55rem] tracking-[0.16em] text-fg-muted lowercase">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  )
}
