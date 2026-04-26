import type { Recipe as RecipeT } from '../lib/calculate'
import { formatTemp, formatTime } from '../lib/calculate'

interface RecipeProps {
  recipe: RecipeT
}

export function Recipe({ recipe }: RecipeProps) {
  return (
    <article className="border border-fg bg-bg">
      <header className="border-b border-fg p-6 sm:p-8">
        <div className="text-[0.55rem] tracking-[0.2em] text-fg-muted lowercase mb-3">
          your recipe
        </div>
        <h2
          key={recipe.title}
          className="text-[clamp(1.2rem,2.6vw,1.8rem)] tracking-[0.08em] lowercase leading-[1.25] mb-3 animate-shimmer"
        >
          {recipe.title.toLowerCase().replace('your ', '')}
        </h2>
        <p
          key={recipe.subtitle}
          className="text-[0.65rem] tracking-[0.1em] text-fg-muted lowercase animate-shimmer"
        >
          {recipe.subtitle.toLowerCase()}
        </p>
      </header>

      <div className="grid grid-cols-2 border-b border-fg">
        <Stat label="oven" value={formatTemp(recipe.tempF)} />
        <Stat label="bake" value={formatTime(recipe.bakeMinutes)} bordered />
      </div>

      <section className="p-6 sm:p-8 border-b border-fg">
        <h3 className="text-[0.55rem] tracking-[0.2em] text-fg-muted lowercase mb-5">
          ingredients
        </h3>
        <ul className="space-y-2">
          {recipe.ingredients.map((ing) => (
            <li key={ing.id} className="flex items-baseline gap-4 py-0.5">
              <span
                key={`${ing.id}-${ing.amount.display}`}
                className="text-[0.75rem] tabular w-24 flex-shrink-0 animate-shimmer"
              >
                {ing.amount.display}
              </span>
              <div className="flex-1">
                <span className="text-[0.75rem] lowercase tracking-[0.04em]">
                  {ing.label.toLowerCase()}
                </span>
                {ing.note && (
                  <div className="text-[0.55rem] text-fg-muted lowercase mt-0.5 tracking-[0.06em]">
                    {ing.note.toLowerCase()}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="p-6 sm:p-8">
        <h3 className="text-[0.55rem] tracking-[0.2em] text-fg-muted lowercase mb-5">
          method
        </h3>
        <ol className="space-y-3.5">
          {recipe.method.map((step, i) => (
            <li key={i} className="flex gap-4">
              <span className="text-[0.7rem] tabular leading-relaxed w-5 flex-shrink-0">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="text-[0.75rem] leading-relaxed lowercase tracking-[0.04em]">
                {step.toLowerCase()}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="border-t border-fg p-4 sm:p-6 flex items-center justify-between gap-4 no-print">
        <div className="text-[0.55rem] tracking-[0.1em] text-fg-muted lowercase">
          makes {recipe.cookieCount} · ~{Math.round(recipe.cookieWeightGrams)}g each
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-hard"
          aria-label="print recipe"
        >
          print
        </button>
      </footer>
    </article>
  )
}

interface StatProps {
  label: string
  value: string
  bordered?: boolean
}

function Stat({ label, value, bordered }: StatProps) {
  return (
    <div className={`p-5 sm:p-6 ${bordered ? 'border-l border-fg' : ''}`}>
      <div className="text-[0.55rem] tracking-[0.2em] text-fg-muted lowercase mb-1.5">
        {label}
      </div>
      <div
        key={value}
        className="text-[1.1rem] tabular tracking-[0.04em] lowercase animate-shimmer"
      >
        {value}
      </div>
    </div>
  )
}
