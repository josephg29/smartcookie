import { Slider } from './Slider'
import { Stepper } from './Stepper'
import { Toggle } from './Toggle'
import { IngredientCheck } from './IngredientCheck'
import type { Controls } from '../lib/calculate'
import type { DietState } from '../lib/substitutions'
import type { ParticleKind } from '../lib/particles'

interface StudioProps {
  controls: Controls
  onChange: (controls: Controls) => void
}

const TEXTURE_LABELS: ReadonlyArray<readonly [number, string]> = [
  [0, 'thick & chewy'],
  [25, 'soft & chewy'],
  [50, 'balanced'],
  [75, 'crisp-edged'],
  [100, 'thin & crisp'],
]

function describeTexture(value: number): string {
  let label = TEXTURE_LABELS[0][1]
  let bestDist = Infinity
  for (const [pos, name] of TEXTURE_LABELS) {
    const d = Math.abs(value - pos)
    if (d < bestDist) {
      bestDist = d
      label = name
    }
  }
  return label
}

function describeSweetness(value: number): string {
  if (value === 0) return 'just right'
  if (value > 0) return `+${value}% sweeter`
  return `${value}% less sweet`
}

function describeSaltiness(value: number): string {
  if (value === 0) return 'just right'
  if (value > 0) return `+${value}% saltier`
  return `${value}% less salty`
}

const OPTIONAL_INGREDIENTS: ReadonlyArray<readonly [string, string, ParticleKind]> = [
  ['vanilla', 'vanilla', 'vanilla'],
  ['chips', 'chocolate chips', 'chip'],
]

export function Studio({ controls, onChange }: StudioProps) {
  const update = (patch: Partial<Controls>) => onChange({ ...controls, ...patch })
  const updateDiet = (patch: Partial<DietState>) =>
    update({ diet: { ...controls.diet, ...patch } })

  const toggleExclude = (id: string, excluded: boolean) => {
    const next = new Set(controls.excluded)
    if (excluded) next.add(id)
    else next.delete(id)
    update({ excluded: next })
  }

  return (
    <div className="space-y-10">
      <Section title="taste">
        <div className="space-y-7">
          <Slider
            label="texture"
            leftLabel="chewy"
            rightLabel="crispy"
            value={controls.texture}
            min={0}
            max={100}
            display={describeTexture(controls.texture)}
            particleKind="cookie"
            onChange={(texture) => update({ texture })}
          />
          <Slider
            label="sweetness"
            leftLabel="less"
            rightLabel="more"
            value={controls.sweetness}
            min={-30}
            max={30}
            centerNeutral
            display={describeSweetness(controls.sweetness)}
            particleKind="sugar"
            onChange={(sweetness) => update({ sweetness })}
          />
          <Slider
            label="salt"
            leftLabel="less"
            rightLabel="more"
            value={controls.saltiness}
            min={-50}
            max={50}
            centerNeutral
            display={describeSaltiness(controls.saltiness)}
            particleKind="salt"
            onChange={(saltiness) => update({ saltiness })}
          />
        </div>
      </Section>

      <Section title="batch">
        <Stepper
          label="cookies"
          value={controls.count}
          min={6}
          max={48}
          unit={controls.count === 1 ? 'cookie' : 'cookies'}
          particleKind="cookie"
          onChange={(count) => update({ count })}
        />
      </Section>

      <Section title="dietary">
        <div className="border-t border-border">
          <Toggle
            label="gluten-free"
            description="1-to-1 gf flour blend"
            checked={controls.diet.glutenFree}
            particleKind="wheat"
            onChange={(glutenFree) => updateDiet({ glutenFree })}
          />
          <Toggle
            label="dairy-free"
            description="vegan butter and df chocolate"
            checked={controls.diet.dairyFree && !controls.diet.vegan}
            particleKind="milk"
            onChange={(dairyFree) => updateDiet({ dairyFree })}
          />
          <Toggle
            label="egg-free"
            description="flax egg substitute"
            checked={controls.diet.eggFree && !controls.diet.vegan}
            particleKind="egg"
            onChange={(eggFree) => updateDiet({ eggFree })}
          />
          <Toggle
            label="vegan"
            description="no dairy, no eggs"
            checked={controls.diet.vegan}
            particleKind="leaf"
            onChange={(vegan) =>
              updateDiet({
                vegan,
                dairyFree: vegan ? true : controls.diet.dairyFree,
                eggFree: vegan ? true : controls.diet.eggFree,
              })
            }
          />
          <Toggle
            label="nut-free"
            description="skip nut variations"
            checked={controls.diet.nutFree}
            particleKind="leaf"
            onChange={(nutFree) => updateDiet({ nutFree })}
          />
        </div>
      </Section>

      <Section title="skip">
        <div>
          {OPTIONAL_INGREDIENTS.map(([id, label, kind]) => (
            <IngredientCheck
              key={id}
              label={label}
              checked={controls.excluded.has(id)}
              particleKind={kind}
              onChange={(excluded) => toggleExclude(id, excluded)}
            />
          ))}
        </div>
      </Section>
    </div>
  )
}

interface SectionProps {
  title: string
  children: React.ReactNode
}

function Section({ title, children }: SectionProps) {
  return (
    <div>
      <h2 className="text-[0.55rem] tracking-[0.2em] text-fg-muted lowercase mb-4 pb-2 border-b border-border">
        {title}
      </h2>
      {children}
    </div>
  )
}
