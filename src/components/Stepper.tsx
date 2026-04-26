import { emitParticles, type ParticleKind } from '../lib/particles'

interface StepperProps {
  label: string
  value: number
  min: number
  max: number
  unit: string
  particleKind?: ParticleKind
  onChange: (value: number) => void
}

export function Stepper({
  label,
  value,
  min,
  max,
  unit,
  particleKind,
  onChange,
}: StepperProps) {
  const decrement = () => {
    if (value > min) {
      onChange(value - 1)
      if (particleKind) emitParticles(particleKind, 2)
    }
  }
  const increment = () => {
    if (value < max) {
      onChange(value + 1)
      if (particleKind) emitParticles(particleKind, 3)
    }
  }

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-[0.7rem] tracking-[0.08em] lowercase">{label}</span>
        <span className="text-[0.65rem] tabular tracking-[0.08em] lowercase text-fg-muted">
          {value} {unit}
        </span>
      </div>
      <div className="flex items-stretch gap-0 border border-fg">
        <button
          type="button"
          onClick={decrement}
          disabled={value <= min}
          aria-label={`decrease ${label.toLowerCase()}`}
          className="invert-hover w-10 flex items-center justify-center text-base disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-fg border-r border-fg"
        >
          −
        </button>
        <div className="flex-1 flex items-center justify-center py-3">
          <span
            key={value}
            className="text-xl tabular tracking-tight animate-shimmer"
          >
            {value}
          </span>
        </div>
        <button
          type="button"
          onClick={increment}
          disabled={value >= max}
          aria-label={`increase ${label.toLowerCase()}`}
          className="invert-hover w-10 flex items-center justify-center text-base disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-fg border-l border-fg"
        >
          +
        </button>
      </div>
    </div>
  )
}
