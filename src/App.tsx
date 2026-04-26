import { useMemo, useRef, useState } from 'react'
import { Hero } from './components/Hero'
import { Studio } from './components/Studio'
import { Recipe } from './components/Recipe'
import { ParticleField } from './components/ParticleField'
import { calculate, DEFAULT_CONTROLS, type Controls } from './lib/calculate'
import { emitParticles } from './lib/particles'

function App() {
  const [controls, setControls] = useState<Controls>(DEFAULT_CONTROLS)
  const studioRef = useRef<HTMLDivElement>(null)

  const recipe = useMemo(() => calculate(controls), [controls])

  const scrollToStudio = () => {
    emitParticles('cookie', 14)
    studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main className="min-h-screen relative">
      <div className="grid-bg" aria-hidden="true" />
      <ParticleField />

      <header className="sticky top-0 z-30 bg-bg border-b border-fg flex items-baseline justify-between flex-wrap gap-4 px-5 sm:px-8 py-3 no-print">
        <div className="text-[0.85rem] tracking-[0.08em] lowercase">
          smart.cookie
        </div>
        <nav className="flex items-baseline gap-1 text-[0.7rem] tracking-[0.04em] lowercase">
          <button
            type="button"
            onClick={() => studioRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="invert-hover px-1.5 py-0.5"
          >
            studio
          </button>
          <span className="text-fg-dim select-none">/</span>
          <button
            type="button"
            onClick={() => emitParticles('cookie', 8)}
            className="invert-hover px-1.5 py-0.5"
          >
            shake
          </button>
          <span className="text-fg-dim select-none">/</span>
          <span className="text-fg-dim px-1.5 py-0.5">[v0.1]</span>
        </nav>
      </header>

      <div className="relative z-10 no-print">
        <Hero onBegin={scrollToStudio} />
      </div>

      <section
        ref={studioRef}
        className="relative z-10 px-5 sm:px-8 lg:px-12 py-12 lg:py-20 max-w-[1400px] mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-12">
          <div className="no-print lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-3 -mr-3 studio-scroll">
            <div className="mb-8">
              <div className="text-[0.55rem] tracking-[0.2em] text-fg-muted lowercase mb-2">
                studio
              </div>
              <h1 className="text-[1.4rem] tracking-[0.08em] lowercase">
                tune your cookie.
              </h1>
            </div>
            <Studio controls={controls} onChange={setControls} />
          </div>

          <div>
            <Recipe recipe={recipe} />
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-border px-5 sm:px-8 py-3 text-[0.55rem] tracking-[0.1em] text-fg-dim lowercase text-right no-print">
        smart.cookie — 2026
      </footer>
    </main>
  )
}

export default App
