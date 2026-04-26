import { emitParticles, type ParticleKind } from '../lib/particles'

interface IngredientCheckProps {
  label: string
  checked: boolean        // true = excluded
  particleKind?: ParticleKind
  onChange: (excluded: boolean) => void
}

export function IngredientCheck({
  label,
  checked,
  particleKind,
  onChange,
}: IngredientCheckProps) {
  const handleClick = () => {
    onChange(!checked)
    if (particleKind) emitParticles(particleKind, 5)
  }

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={handleClick}
      className="invert-hover flex items-center gap-2.5 w-full py-1.5 px-2 -mx-2 text-left"
    >
      <span className="text-[0.75rem] tabular leading-none w-4 text-center" aria-hidden="true">
        {checked ? '[x]' : '[ ]'}
      </span>
      <span className={`text-[0.7rem] tracking-[0.06em] lowercase ${checked ? 'line-through opacity-60' : ''}`}>
        skip {label}
      </span>
    </button>
  )
}
