import type { Ingredient } from '../schema/ingredient';
import {
  FIXED_COUNT_GRAMS,
  G_PER_UNIT,
  ML_PER_UNIT,
  type Unit,
} from '../schema/units';

type WeightFacts = Pick<Ingredient, 'gramsPerPiece' | 'density'>;

const isMass = (unit: Unit): unit is keyof typeof G_PER_UNIT =>
  unit in G_PER_UNIT;
const isVolume = (unit: Unit): unit is keyof typeof ML_PER_UNIT =>
  unit in ML_PER_UNIT;

/**
 * Converts a quantity of an ingredient to grams. Returns `undefined` when
 * the weight cannot be known (a "piece" of something with no piece weight).
 * A quantity without a unit means pieces.
 */
export function toGrams(
  qty: number,
  unit: Unit | undefined,
  ingredient: WeightFacts,
): number | undefined {
  const u = unit ?? 'piece';
  if (isMass(u)) return qty * G_PER_UNIT[u];
  if (isVolume(u)) return qty * ML_PER_UNIT[u] * ingredient.density;
  if (u === 'piece' || u === 'clove' || u === 'slice') {
    return ingredient.gramsPerPiece === undefined
      ? undefined
      : qty * ingredient.gramsPerPiece;
  }
  if (u === 'bunch' && ingredient.gramsPerPiece !== undefined) {
    return qty * ingredient.gramsPerPiece;
  }
  const fixed = FIXED_COUNT_GRAMS[u];
  return fixed === undefined ? undefined : qty * fixed;
}
