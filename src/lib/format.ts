// Convert grams of an ingredient to a human-readable household measure
// with smart fraction rounding.

import type { IngredientRole } from './recipes'

interface Density {
  readonly gramsPerCup: number
  readonly preferTbsp: boolean
}

const DENSITIES: Record<string, Density> = {
  flour: { gramsPerCup: 142, preferTbsp: false },
  'baking-soda': { gramsPerCup: 240, preferTbsp: true },
  salt: { gramsPerCup: 288, preferTbsp: true },
  butter: { gramsPerCup: 227, preferTbsp: true },
  'brown-sugar': { gramsPerCup: 198, preferTbsp: false },
  'white-sugar': { gramsPerCup: 198, preferTbsp: false },
  'corn-syrup': { gramsPerCup: 322, preferTbsp: true },
  milk: { gramsPerCup: 245, preferTbsp: true },
  vanilla: { gramsPerCup: 208, preferTbsp: true },
  chips: { gramsPerCup: 170, preferTbsp: false },
}

const FRACTIONS: ReadonlyArray<readonly [number, string]> = [
  [0, ''],
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [3 / 8, '⅜'],
  [1 / 2, '½'],
  [5 / 8, '⅝'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [7 / 8, '⅞'],
  [1, ''],
]

function roundToFraction(value: number): { whole: number; fraction: string } {
  const whole = Math.floor(value)
  const remainder = value - whole

  let bestFraction = ''
  let bestDelta = Infinity
  let carry = 0
  for (const [frac, glyph] of FRACTIONS) {
    const delta = Math.abs(remainder - frac)
    if (delta < bestDelta) {
      bestDelta = delta
      bestFraction = glyph
      carry = frac === 1 ? 1 : 0
    }
  }
  return { whole: whole + carry, fraction: bestFraction }
}

function formatNumber(value: number): string {
  const { whole, fraction } = roundToFraction(value)
  if (whole === 0 && fraction === '') return '¼'
  if (whole === 0) return fraction
  if (fraction === '') return String(whole)
  return `${whole} ${fraction}`
}

export interface FormattedAmount {
  readonly display: string
  readonly grams: number
}

export function formatAmount(
  grams: number,
  ingredientId: string,
  role: IngredientRole,
): FormattedAmount {
  if (grams <= 0) {
    return { display: '—', grams: 0 }
  }

  if (ingredientId === 'egg') {
    const eggs = grams / 50
    if (eggs < 0.75) return { display: '½', grams }
    if (eggs < 1.5) return { display: '1', grams }
    return { display: String(Math.round(eggs)), grams }
  }
  if (ingredientId === 'egg-yolk') {
    const yolks = grams / 18
    if (yolks < 0.75) return { display: '½', grams }
    if (yolks < 1.5) return { display: '1', grams }
    return { display: String(Math.round(yolks)), grams }
  }

  const density = DENSITIES[ingredientId]
  if (!density) {
    return { display: `${Math.round(grams)} g`, grams }
  }

  const cups = grams / density.gramsPerCup
  const tbsps = cups * 16
  const tsps = cups * 48

  if (density.preferTbsp || cups < 0.25) {
    if (tsps < 3) {
      return { display: `${formatNumber(tsps)} tsp`, grams }
    }
    if (tbsps < 4) {
      return { display: `${formatNumber(tbsps)} tbsp`, grams }
    }
  }

  if (role === 'fat') {
    // butter — show in tablespoons (or sticks at large amounts) the way cookbooks read
    if (tbsps >= 8) {
      const sticks = tbsps / 8
      return { display: `${formatNumber(sticks)} stick${sticks >= 1.25 ? 's' : ''}`, grams }
    }
    const rounded = Math.round(tbsps * 2) / 2
    return { display: `${formatNumber(rounded)} tbsp`, grams }
  }

  return { display: `${formatNumber(cups)} cup${cups >= 1.25 ? 's' : ''}`, grams }
}

export function formatTemp(f: number): string {
  return `${Math.round(f / 5) * 5}°F`
}

export function formatTime(minutes: number): string {
  const m = Math.round(minutes)
  return `${m} min`
}

export function formatBallSize(grams: number): string {
  if (grams >= 35) return 'scant ¼-cup'
  if (grams >= 22) return '2-tablespoon'
  return '1¼-inch'
}
