export const UNITS = [
  'g',
  'kg',
  'ml',
  'l',
  'tsp',
  'tbsp',
  'cup',
  'piece',
  'clove',
  'pinch',
  'sprig',
  'leaf',
  'bunch',
  'slice',
] as const;
export type Unit = (typeof UNITS)[number];

export const MASS_UNITS = ['g', 'kg'] as const satisfies readonly Unit[];
export const VOLUME_UNITS = [
  'ml',
  'l',
  'tsp',
  'tbsp',
  'cup',
] as const satisfies readonly Unit[];
export const COUNT_UNITS = [
  'piece',
  'clove',
  'pinch',
  'sprig',
  'leaf',
  'bunch',
  'slice',
] as const satisfies readonly Unit[];

/** Millilitres in one of each volume unit (metric spoons and cup). */
export const ML_PER_UNIT: Record<(typeof VOLUME_UNITS)[number], number> = {
  ml: 1,
  l: 1000,
  tsp: 5,
  tbsp: 15,
  cup: 240,
};

export const G_PER_UNIT: Record<(typeof MASS_UNITS)[number], number> = {
  g: 1,
  kg: 1000,
};

/** Typical weights for count units that do not depend on the ingredient. */
export const FIXED_COUNT_GRAMS: Partial<Record<Unit, number>> = {
  pinch: 0.3,
  sprig: 2,
  leaf: 0.5,
  bunch: 100,
};
