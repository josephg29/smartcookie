// Quick math sanity check — run with: node --experimental-strip-types sanity-check.mjs
import { calculate, DEFAULT_CONTROLS } from './src/lib/calculate.ts'

const cases = [
  { name: 'Default (chewy, 18)', controls: DEFAULT_CONTROLS },
  {
    name: 'Pure chewy, 12 cookies',
    controls: { ...DEFAULT_CONTROLS, texture: 0, count: 12 },
  },
  {
    name: 'Pure crispy, 24 cookies',
    controls: { ...DEFAULT_CONTROLS, texture: 100, count: 24 },
  },
  {
    name: 'Balanced, sweeter, less salty, vegan, 20',
    controls: {
      ...DEFAULT_CONTROLS,
      texture: 50,
      sweetness: 20,
      saltiness: -30,
      count: 20,
      diet: { ...DEFAULT_CONTROLS.diet, vegan: true, dairyFree: true, eggFree: true },
    },
  },
  {
    name: 'Crispy, GF, no chips',
    controls: {
      ...DEFAULT_CONTROLS,
      texture: 80,
      count: 30,
      diet: { ...DEFAULT_CONTROLS.diet, glutenFree: true },
      excluded: new Set(['chips']),
    },
  },
]

for (const c of cases) {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('▸', c.name)
  const r = calculate(c.controls)
  console.log('  ', r.title)
  console.log('  ', r.subtitle)
  console.log(`   Oven ${Math.round(r.tempF)}°F · ${Math.round(r.bakeMinutes)} min · ~${Math.round(r.cookieWeightGrams)}g/ball`)
  for (const ing of r.ingredients) {
    console.log(`     ${ing.amount.display.padEnd(18)} ${ing.label}`)
  }
}
