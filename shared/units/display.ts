import { G_PER_UNIT, ML_PER_UNIT, type Unit } from '../schema/units';

export const UNIT_SYSTEMS = ['metric', 'us'] as const;
export type UnitSystem = (typeof UNIT_SYSTEMS)[number];

/** Units a quantity can be shown in: recipe units plus US weights. */
export type DisplayUnit = Unit | 'oz' | 'lb';

export interface Quantity {
  amount: number;
  /** Undefined means a plain count ("2" onions). */
  unit: DisplayUnit | undefined;
}

export const G_PER_OZ = 28.3495;
export const OZ_PER_LB = 16;
export const ML_PER_US_CUP = 236.6;

/**
 * Expresses a recipe quantity in the chosen measuring system. Spoon
 * measures stay as written in both systems (metric and US spoons differ by
 * under 2%), counts never change, weights and larger volumes convert.
 */
export function convertQuantity(
  amount: number,
  unit: Unit | undefined,
  system: UnitSystem,
): Quantity {
  if (unit === 'g' || unit === 'kg') {
    const grams = amount * G_PER_UNIT[unit];
    if (system === 'us') {
      const ounces = grams / G_PER_OZ;
      return ounces >= OZ_PER_LB
        ? { amount: ounces / OZ_PER_LB, unit: 'lb' }
        : { amount: ounces, unit: 'oz' };
    }
    return grams >= 1000
      ? { amount: grams / 1000, unit: 'kg' }
      : { amount: grams, unit: 'g' };
  }
  if (unit === 'ml' || unit === 'l' || unit === 'cup') {
    const ml = amount * ML_PER_UNIT[unit];
    if (system === 'us') {
      if (ml >= ML_PER_US_CUP / 4) {
        return { amount: ml / ML_PER_US_CUP, unit: 'cup' };
      }
      return ml >= ML_PER_UNIT.tbsp
        ? { amount: ml / ML_PER_UNIT.tbsp, unit: 'tbsp' }
        : { amount: ml / ML_PER_UNIT.tsp, unit: 'tsp' };
    }
    return ml >= 1000
      ? { amount: ml / 1000, unit: 'l' }
      : { amount: ml, unit: 'ml' };
  }
  return { amount, unit };
}

const roundTo = (value: number, step: number) =>
  Math.round(value / step) * step;

/** Units read in fractions (½ tsp), as opposed to decimals (250 g). */
const FRACTIONAL: ReadonlySet<DisplayUnit | undefined> = new Set([
  undefined,
  'tsp',
  'tbsp',
  'cup',
  'piece',
  'clove',
  'sprig',
  'leaf',
  'bunch',
  'slice',
  'oz',
  'lb',
]);

/**
 * Rounds to a precision a cook would measure: 37 g stays 37 g but 433 g
 * becomes 435 g; ml rounds to 5 above 20 ml; pinches are whole.
 */
export function roundAmount(amount: number, unit: DisplayUnit | undefined) {
  switch (unit) {
    case 'g':
      if (amount < 10) return Math.max(0.5, roundTo(amount, 0.5));
      if (amount < 100) return roundTo(amount, 1);
      if (amount < 1000) return roundTo(amount, 5);
      return roundTo(amount, 10);
    case 'ml':
      if (amount < 20) return Math.max(1, roundTo(amount, 1));
      return roundTo(amount, 5);
    case 'kg':
    case 'l':
      return Math.max(0.05, roundTo(amount, 0.05));
    case 'pinch':
      return Math.max(1, Math.round(amount));
    default:
      return amount;
  }
}

const FRACTIONS: readonly [number, string][] = [
  [0, ''],
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [1 / 2, '½'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [1, ''],
];

/** 1.5 → "1½", 0.33 → "⅓", 2 → "2". Never rounds a positive amount to 0. */
export function toFraction(amount: number): string {
  let whole = Math.floor(amount);
  const rest = amount - whole;
  let best: [number, string] = [0, ''];
  for (const fraction of FRACTIONS) {
    if (Math.abs(rest - fraction[0]) < Math.abs(rest - best[0])) {
      best = fraction;
    }
  }
  if (best[0] === 1) {
    whole += 1;
    best = [0, ''];
  }
  if (whole === 0 && best[1] === '') return amount > 0 ? '⅛' : '0';
  return whole === 0 ? best[1] : `${String(whole)}${best[1]}`;
}

/** The number to show for an amount, as text, in the given locale. */
export function formatAmount(
  amount: number,
  unit: DisplayUnit | undefined,
  locale = 'en',
): string {
  const rounded = roundAmount(amount, unit);
  if (FRACTIONAL.has(unit)) return toFraction(rounded);
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(
    rounded,
  );
}

/** The amount used for choosing a plural form of the unit label. */
export function pluralCount(amount: number, unit: DisplayUnit | undefined) {
  const rounded = roundAmount(amount, unit);
  return rounded > 1 ? 2 : 1;
}
