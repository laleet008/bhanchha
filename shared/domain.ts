/**
 * Closed vocabularies shared by the data schema, the API and the UI.
 * Labels live in the i18n resources, keyed by these ids.
 */

export const CUISINES = [
  'nepali',
  'indian',
  'tibetan',
  'bhutanese',
  'chinese',
  'thai',
  'japanese',
  'korean',
  'middle-eastern',
  'italian',
  'greek',
  'mexican',
  'ethiopian',
] as const;
export type Cuisine = (typeof CUISINES)[number];

/** Regions grouped by the cuisine they belong to. */
export const REGIONS_BY_CUISINE = {
  nepali: ['kathmandu-valley', 'hills', 'himalaya', 'terai'],
  indian: ['north', 'south', 'east', 'west', 'central', 'northeast'],
  tibetan: ['tibet'],
  bhutanese: ['bhutan'],
  chinese: ['sichuan', 'cantonese', 'northern-china', 'eastern-china'],
  thai: ['central-thailand', 'northeast-thailand', 'southern-thailand'],
  japanese: ['kanto', 'kansai', 'japan'],
  korean: ['korea'],
  'middle-eastern': ['levant', 'persia', 'maghreb', 'arabia'],
  italian: ['northern-italy', 'central-italy', 'southern-italy'],
  greek: ['greece'],
  mexican: ['central-mexico', 'northern-mexico', 'yucatan', 'oaxaca'],
  ethiopian: ['ethiopia'],
} as const satisfies Record<Cuisine, readonly string[]>;

export type Region = (typeof REGIONS_BY_CUISINE)[Cuisine][number];

export const REGIONS: readonly Region[] =
  Object.values(REGIONS_BY_CUISINE).flat();

export const COURSES = [
  'breakfast',
  'main',
  'side',
  'soup',
  'snack',
  'bread',
  'condiment',
  'dessert',
  'drink',
] as const;
export type Course = (typeof COURSES)[number];

export const FESTIVALS = [
  'dashain',
  'tihar',
  'teej',
  'maghe-sankranti',
  'diwali',
  'holi',
  'yomari-punhi',
  'losar',
  'janai-purnima',
  'chhath',
  'pongal',
  'onam',
  'ganesh-chaturthi',
  'navratri',
  'eid',
  'lunar-new-year',
] as const;
export type Festival = (typeof FESTIVALS)[number];

/** Festivals featured in the festival guide, in guide order. */
export const FEATURED_FESTIVALS = [
  'dashain',
  'tihar',
  'teej',
  'maghe-sankranti',
  'diwali',
  'holi',
] as const satisfies readonly Festival[];

export const DIETS = [
  'vegetarian',
  'vegan',
  'jain',
  'gluten-free',
  'dairy-free',
  'nut-free',
] as const;
export type Diet = (typeof DIETS)[number];

export const ALLERGENS = [
  'gluten',
  'dairy',
  'egg',
  'tree-nuts',
  'peanuts',
  'soy',
  'sesame',
  'fish',
  'shellfish',
  'mustard',
] as const;
export type Allergen = (typeof ALLERGENS)[number];

/**
 * What an ingredient *is*, independent of allergens. Diet compatibility is
 * derived from these traits (see shared/ingredients/diet.ts).
 */
export const TRAITS = [
  'meat',
  'poultry',
  'fish',
  'shellfish',
  'egg',
  'dairy',
  'honey',
  'root',
  'allium',
  'fungus',
] as const;
export type Trait = (typeof TRAITS)[number];

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** 0 = not spicy … 4 = very hot. */
export const SPICE_LEVELS = [0, 1, 2, 3, 4] as const;
export type SpiceLevel = (typeof SPICE_LEVELS)[number];

export const INGREDIENT_CATEGORIES = [
  'vegetable',
  'fruit',
  'grain',
  'flour',
  'legume',
  'dairy',
  'meat',
  'seafood',
  'egg',
  'spice',
  'herb',
  'oil',
  'sweetener',
  'nut-seed',
  'sauce',
  'other',
] as const;
export type IngredientCategory = (typeof INGREDIENT_CATEGORIES)[number];

export const SORTS = [
  'relevance',
  'name',
  'time-asc',
  'time-desc',
  'spice-asc',
  'spice-desc',
  'calories-asc',
] as const;
export type Sort = (typeof SORTS)[number];

export const PAGE_SIZES = [12, 24, 48] as const;
export type PageSize = (typeof PAGE_SIZES)[number];
export const DEFAULT_PAGE_SIZE: PageSize = 12;

/** Upper bounds offered by the "total time" filter, in minutes. */
export const TIME_LIMITS = [15, 30, 45, 60, 90, 120] as const;

export const LANGUAGES = ['en', 'ne', 'hi'] as const;
export type Language = (typeof LANGUAGES)[number];

export function isOneOf<T extends string | number>(
  list: readonly T[],
  value: unknown,
): value is T {
  return (list as readonly unknown[]).includes(value);
}
