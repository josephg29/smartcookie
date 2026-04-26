// Two base recipes from the family cookbook, normalized to grams.
// Tested originals — interpolating between them produces a recipe that bakes.

export type IngredientRole =
  | 'flour'
  | 'leavening'
  | 'salt'
  | 'fat'
  | 'sweetener-brown'
  | 'sweetener-white'
  | 'sweetener-syrup'
  | 'egg-whole'
  | 'egg-yolk'
  | 'liquid'
  | 'flavor'
  | 'add-in'

export interface BaseIngredient {
  readonly id: string
  readonly label: string
  readonly role: IngredientRole
  readonly grams: number
  readonly optional: boolean
}

export interface BaseRecipe {
  readonly id: string
  readonly name: string
  readonly cookieCount: number
  readonly cookieWeightGrams: number
  readonly ovenTempF: number
  readonly bakeMinutes: number
  readonly ingredients: readonly BaseIngredient[]
  readonly method: readonly string[]
}

export const CHEWY: BaseRecipe = {
  id: 'chewy',
  name: 'Thick & Chewy',
  cookieCount: 18,
  cookieWeightGrams: 50,
  ovenTempF: 325,
  bakeMinutes: 16,
  ingredients: [
    { id: 'flour', label: 'all-purpose flour', role: 'flour', grams: 301, optional: false },
    { id: 'baking-soda', label: 'baking soda', role: 'leavening', grams: 2.5, optional: false },
    { id: 'salt', label: 'salt', role: 'salt', grams: 3, optional: false },
    { id: 'butter', label: 'unsalted butter, melted', role: 'fat', grams: 170, optional: false },
    { id: 'brown-sugar', label: 'light brown sugar, packed', role: 'sweetener-brown', grams: 198, optional: false },
    { id: 'white-sugar', label: 'granulated sugar', role: 'sweetener-white', grams: 99, optional: false },
    { id: 'egg', label: 'large egg', role: 'egg-whole', grams: 50, optional: false },
    { id: 'egg-yolk', label: 'large egg yolk', role: 'egg-yolk', grams: 18, optional: false },
    { id: 'vanilla', label: 'vanilla extract', role: 'flavor', grams: 8, optional: true },
    { id: 'chips', label: 'semisweet chocolate chips', role: 'add-in', grams: 212, optional: false },
  ],
  method: [
    'Heat oven to {tempF}°F. Line two baking sheets with parchment.',
    'Whisk flour, baking soda, and salt in a medium bowl.',
    'Mix the melted butter with both sugars until smooth. Beat in the egg, yolk{vanillaPhrase}.',
    'Add the dry ingredients on low speed until just combined. Stir in {addInPhrase}.',
    'Roll dough into {ballSize} balls. Pull each ball in half, rotate the halves 90°, and rejoin so the jagged surface faces up.',
    'Space balls 2½ inches apart. Bake {bakeMinutes} minutes, rotating sheets halfway, until edges are set and centers stay soft.',
    'Cool on the baking sheet — this is what keeps them chewy.',
  ],
}

export const CRISPY: BaseRecipe = {
  id: 'crispy',
  name: 'Thin & Crisp',
  cookieCount: 40,
  cookieWeightGrams: 16,
  ovenTempF: 375,
  bakeMinutes: 12,
  ingredients: [
    { id: 'flour', label: 'all-purpose flour', role: 'flour', grams: 213, optional: false },
    { id: 'baking-soda', label: 'baking soda', role: 'leavening', grams: 3.75, optional: false },
    { id: 'salt', label: 'salt', role: 'salt', grams: 1.5, optional: false },
    { id: 'butter', label: 'unsalted butter, melted', role: 'fat', grams: 113, optional: false },
    { id: 'white-sugar', label: 'granulated sugar', role: 'sweetener-white', grams: 99, optional: false },
    { id: 'brown-sugar', label: 'light brown sugar, packed', role: 'sweetener-brown', grams: 66, optional: false },
    { id: 'corn-syrup', label: 'light corn syrup', role: 'sweetener-syrup', grams: 40, optional: false },
    { id: 'egg-yolk', label: 'large egg yolk', role: 'egg-yolk', grams: 18, optional: false },
    { id: 'milk', label: 'whole milk', role: 'liquid', grams: 30, optional: false },
    { id: 'vanilla', label: 'vanilla extract', role: 'flavor', grams: 12, optional: true },
    { id: 'chips', label: 'semisweet chocolate chips', role: 'add-in', grams: 130, optional: false },
  ],
  method: [
    'Heat oven to {tempF}°F. Line two baking sheets with parchment.',
    'Whisk flour, baking soda, and salt in a medium bowl.',
    'Beat melted butter, both sugars, and corn syrup on low until blended, about 1 minute. Add yolk, milk{vanillaPhrase}; mix smooth.',
    'On low speed, add the dry ingredients and mix until just combined. Stir in {addInPhrase}.',
    'Roll dough into {ballSize} balls. Place 2 inches apart on the sheets.',
    'Bake one sheet at a time for {bakeMinutes} minutes, rotating halfway, until deep golden and flat.',
    'Cool on the sheet for 3 minutes, then transfer to a rack to crisp.',
  ],
}
