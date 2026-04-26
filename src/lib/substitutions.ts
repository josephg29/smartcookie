import type { BaseIngredient } from './recipes'

export interface DietState {
  readonly glutenFree: boolean
  readonly dairyFree: boolean
  readonly eggFree: boolean
  readonly vegan: boolean
  readonly nutFree: boolean
}

export const DEFAULT_DIET: DietState = {
  glutenFree: false,
  dairyFree: false,
  eggFree: false,
  vegan: false,
  nutFree: false,
}

interface Substitution {
  readonly label: string
  readonly note?: string
  readonly displayOverride?: string
}

export function substituteIngredient(
  ingredient: BaseIngredient,
  diet: Readonly<DietState>,
): Substitution {
  const wantsDairyFree = diet.dairyFree || diet.vegan
  const wantsEggFree = diet.eggFree || diet.vegan

  if (ingredient.id === 'flour' && diet.glutenFree) {
    return {
      label: '1-to-1 gluten-free flour blend (e.g., King Arthur Measure for Measure)',
      note: 'Use a blend that contains xanthan gum.',
    }
  }
  if (ingredient.id === 'butter' && wantsDairyFree) {
    return {
      label: 'vegan butter, melted (e.g., Miyoko’s)',
      note: 'Use a stick-style baking butter, not a soft spread.',
    }
  }
  if (ingredient.id === 'milk' && wantsDairyFree) {
    return {
      label: 'unsweetened oat milk',
    }
  }
  if (ingredient.id === 'chips') {
    if (wantsDairyFree) {
      return {
        label: 'dairy-free semisweet chocolate chips',
      }
    }
    return { label: ingredient.label }
  }
  if (ingredient.id === 'egg' && wantsEggFree) {
    return {
      label: 'flax egg',
      note: 'Per egg: 1 tbsp ground flaxseed + 3 tbsp water, rest 5 min before adding.',
    }
  }
  if (ingredient.id === 'egg-yolk' && wantsEggFree) {
    return {
      label: 'flax egg',
      displayOverride: '½',
      note: 'Per ½ flax egg: 1½ tsp ground flaxseed + 1½ tbsp water, rest 5 min. Texture will be slightly less tender than with a yolk.',
    }
  }

  return { label: ingredient.label }
}
