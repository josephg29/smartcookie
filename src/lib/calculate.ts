// Pure recipe-calculation engine.
// Blends two base recipes, scales to batch size, applies user adjustments,
// and emits a fully-resolved Recipe object the UI can render directly.

import {
  CHEWY,
  CRISPY,
  type BaseIngredient,
  type BaseRecipe,
  type IngredientRole,
} from './recipes'
import {
  formatAmount,
  formatBallSize,
  formatTemp,
  formatTime,
  type FormattedAmount,
} from './format'
import { substituteIngredient, type DietState } from './substitutions'

export interface Controls {
  readonly texture: number       // 0 = chewy, 100 = crispy
  readonly sweetness: number     // -30 .. +30 (% delta on sugars)
  readonly saltiness: number     // -50 .. +50 (% delta on salt)
  readonly count: number         // 6 .. 48
  readonly excluded: ReadonlySet<string>
  readonly diet: DietState
}

export interface ResolvedIngredient {
  readonly id: string
  readonly label: string
  readonly role: IngredientRole
  readonly amount: FormattedAmount
  readonly note?: string
  readonly added?: boolean
}

export interface Recipe {
  readonly title: string
  readonly subtitle: string
  readonly ingredients: readonly ResolvedIngredient[]
  readonly method: readonly string[]
  readonly tempF: number
  readonly bakeMinutes: number
  readonly cookieCount: number
  readonly cookieWeightGrams: number
}

const ROLE_PRIORITY: Record<IngredientRole, number> = {
  flour: 0,
  leavening: 1,
  salt: 2,
  fat: 3,
  'sweetener-brown': 4,
  'sweetener-white': 5,
  'sweetener-syrup': 6,
  liquid: 7,
  'egg-whole': 8,
  'egg-yolk': 9,
  flavor: 10,
  'add-in': 11,
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function totalDoughGrams(recipe: BaseRecipe): number {
  return recipe.ingredients.reduce((sum, ing) => sum + ing.grams, 0)
}

interface NormalizedIngredient extends BaseIngredient {
  readonly fraction: number  // 0..1 of total dough mass
}

function normalize(recipe: BaseRecipe): NormalizedIngredient[] {
  const total = totalDoughGrams(recipe)
  return recipe.ingredients.map((ing) => ({ ...ing, fraction: ing.grams / total }))
}

function blendRecipes(t: number): {
  readonly fractions: ReadonlyMap<string, NormalizedIngredient>
  readonly tempF: number
  readonly bakeMinutes: number
  readonly cookieWeightGrams: number
} {
  const chewy = normalize(CHEWY)
  const crispy = normalize(CRISPY)

  const allIds = new Set<string>([
    ...chewy.map((i) => i.id),
    ...crispy.map((i) => i.id),
  ])

  const blended = new Map<string, NormalizedIngredient>()
  for (const id of allIds) {
    const c = chewy.find((i) => i.id === id)
    const k = crispy.find((i) => i.id === id)
    const reference = c ?? k!
    const fracChewy = c?.fraction ?? 0
    const fracCrispy = k?.fraction ?? 0
    const fraction = lerp(fracChewy, fracCrispy, t)
    if (fraction <= 0) continue
    blended.set(id, {
      ...reference,
      fraction,
      grams: 0, // placeholder — will be set after total dough is known
    })
  }

  return {
    fractions: blended,
    tempF: lerp(CHEWY.ovenTempF, CRISPY.ovenTempF, t),
    bakeMinutes: lerp(CHEWY.bakeMinutes, CRISPY.bakeMinutes, t),
    cookieWeightGrams: lerp(CHEWY.cookieWeightGrams, CRISPY.cookieWeightGrams, t),
  }
}

function describeTexture(texture: number): string {
  if (texture < 15) return 'Thick & Chewy'
  if (texture < 40) return 'Soft & Chewy'
  if (texture < 60) return 'Balanced'
  if (texture < 85) return 'Crisp-Edged'
  return 'Thin & Crisp'
}

function describeFlavorAdjustments(c: Controls): string[] {
  const parts: string[] = []
  if (c.sweetness > 5) parts.push('Sweeter')
  if (c.sweetness < -5) parts.push('Less Sweet')
  if (c.saltiness > 5) parts.push('Saltier')
  if (c.saltiness < -10) parts.push('Less Salty')

  const dietWords: string[] = []
  if (c.diet.vegan) dietWords.push('Vegan')
  else {
    if (c.diet.dairyFree) dietWords.push('Dairy-Free')
    if (c.diet.eggFree) dietWords.push('Egg-Free')
  }
  if (c.diet.glutenFree) dietWords.push('Gluten-Free')
  if (c.diet.nutFree) dietWords.push('Nut-Free')

  return [...dietWords, ...parts]
}

export function calculate(controls: Controls): Recipe {
  const t = controls.texture / 100
  const blend = blendRecipes(t)

  const totalDough = controls.count * blend.cookieWeightGrams

  const sweetnessFactor = 1 + controls.sweetness / 100
  const saltinessFactor = 1 + controls.saltiness / 100

  const ingredients: ResolvedIngredient[] = []

  for (const norm of blend.fractions.values()) {
    if (controls.excluded.has(norm.id)) continue

    let grams = norm.fraction * totalDough

    if (
      norm.role === 'sweetener-brown' ||
      norm.role === 'sweetener-white' ||
      norm.role === 'sweetener-syrup'
    ) {
      grams *= sweetnessFactor
    }
    if (norm.role === 'salt') {
      grams *= saltinessFactor
    }

    if (grams <= 0.05) continue

    const sub = substituteIngredient(norm, controls.diet)
    const amount = sub.displayOverride
      ? { display: sub.displayOverride, grams }
      : formatAmount(grams, norm.id, norm.role)

    ingredients.push({
      id: norm.id,
      label: sub.label,
      role: norm.role,
      amount,
      note: sub.note,
    })
  }

  // Consolidate dual flax-egg substitutions into a single line.
  const eggIdx = ingredients.findIndex((i) => i.id === 'egg' && i.label === 'flax egg')
  const yolkIdx = ingredients.findIndex((i) => i.id === 'egg-yolk' && i.label === 'flax egg')
  if (eggIdx !== -1 && yolkIdx !== -1) {
    const merged: ResolvedIngredient = {
      ...ingredients[eggIdx],
      amount: { display: '1', grams: ingredients[eggIdx].amount.grams + ingredients[yolkIdx].amount.grams },
      note: 'Per flax egg: 1 tbsp ground flaxseed + 3 tbsp water, rest 5 min before adding.',
    }
    const next = ingredients.filter((_, i) => i !== eggIdx && i !== yolkIdx)
    next.push(merged)
    ingredients.length = 0
    ingredients.push(...next)
  }

  ingredients.sort((a, b) => ROLE_PRIORITY[a.role] - ROLE_PRIORITY[b.role])

  const ballSize = formatBallSize(blend.cookieWeightGrams)
  const hasVanilla = ingredients.some((i) => i.id === 'vanilla')
  const vanillaPhrase = hasVanilla ? ', and vanilla' : ''
  const addInList = ingredients.filter((i) => i.role === 'add-in').map((i) => i.label)
  const addInPhrase = addInList.length > 0 ? `the ${addInList.join(' and ')}` : 'any add-ins'

  const baseMethod = t < 0.5 ? CHEWY.method : CRISPY.method
  const method = baseMethod.map((step) =>
    step
      .replace('{tempF}', String(Math.round(blend.tempF / 5) * 5))
      .replace('{bakeMinutes}', String(Math.round(blend.bakeMinutes)))
      .replace('{vanillaPhrase}', vanillaPhrase)
      .replace('{addInPhrase}', addInPhrase)
      .replace('{ballSize}', ballSize),
  )

  const flavorAdjectives = describeFlavorAdjustments(controls)
  const textureName = describeTexture(controls.texture)
  const subtitleParts = [
    ...flavorAdjectives,
    `${controls.count} cookie${controls.count === 1 ? '' : 's'}`,
  ]

  return {
    title: `Your ${textureName} Chocolate Chip Cookie`,
    subtitle: subtitleParts.join(' · '),
    ingredients,
    method,
    tempF: blend.tempF,
    bakeMinutes: blend.bakeMinutes,
    cookieCount: controls.count,
    cookieWeightGrams: blend.cookieWeightGrams,
  }
}

export const DEFAULT_CONTROLS: Controls = {
  texture: 25,
  sweetness: 0,
  saltiness: 0,
  count: 18,
  excluded: new Set<string>(),
  diet: {
    glutenFree: false,
    dairyFree: false,
    eggFree: false,
    vegan: false,
    nutFree: false,
  },
}

export { formatTemp, formatTime }
