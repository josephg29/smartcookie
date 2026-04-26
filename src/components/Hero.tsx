interface HeroProps {
  onBegin: () => void
}

export function Hero({ onBegin }: HeroProps) {
  return (
    <section className="relative min-h-[calc(100vh-3rem)] flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="text-[2rem] sm:text-[2.5rem] mb-5 opacity-15 leading-none select-none">
        ✾
      </div>

      <h1 className="text-[clamp(1.4rem,4vw,2.8rem)] tracking-[0.12em] lowercase leading-[1.2] mb-5 font-normal">
        smart cookie
      </h1>

      <p className="text-[0.55rem] sm:text-[0.7rem] tracking-[0.2em] text-fg-muted lowercase mb-12 max-w-md">
        tune your perfect chocolate chip cookie. real math, real recipes.
      </p>

      <button
        type="button"
        onClick={onBegin}
        className="btn-hard"
      >
        <span>start baking</span>
        <span aria-hidden="true">↓</span>
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[0.55rem] tracking-[0.2em] text-fg-dim lowercase">
        scroll
      </div>
    </section>
  )
}
