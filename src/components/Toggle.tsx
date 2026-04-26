import { emitParticles, type ParticleKind } from '../lib/particles'

interface ToggleProps {
  label: string
  description?: string
  checked: boolean
  particleKind?: ParticleKind
  onChange: (checked: boolean) => void
}

export function Toggle({
  label,
  description,
  checked,
  particleKind,
  onChange,
}: ToggleProps) {
  const handleClick = () => {
    const next = !checked
    onChange(next)
    if (particleKind) emitParticles(particleKind, next ? 9 : 4)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={handleClick}
      className="invert-hover group flex items-center justify-between w-full py-2.5 px-2 -mx-2 text-left"
    >
      <div className="flex-1 pr-4">
        <div className="text-[0.75rem] tracking-[0.06em] lowercase">{label}</div>
        {description && (
          <div className="text-[0.55rem] tracking-[0.1em] text-fg-muted lowercase mt-0.5 group-hover:text-fg-dim">
            {description}
          </div>
        )}
      </div>
      <span
        className={`flex-shrink-0 w-4 h-4 border border-current relative transition-colors ${
          checked ? 'bg-current' : ''
        }`}
        aria-hidden="true"
      />
    </button>
  )
}
