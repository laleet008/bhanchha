import type { TFunction } from 'i18next';
import type { Unit } from '@shared/schema/units';
import {
  convertQuantity,
  formatAmount,
  pluralCount,
  type UnitSystem,
} from '@shared/units/display';

/**
 * "1½ tsp", "250 g", "2 cloves", "8.8 oz", or "to taste" when a line has
 * no quantity. `factor` scales for servings and substitution ratios.
 */
export function quantityText(
  qty: number | undefined,
  unit: Unit | undefined,
  factor: number,
  system: UnitSystem,
  t: TFunction,
  locale: string,
): string {
  if (qty === undefined) return t('recipe.toTaste');
  const converted = convertQuantity(qty * factor, unit, system);
  const amount = formatAmount(converted.amount, converted.unit, locale);
  if (converted.unit === undefined || converted.unit === 'piece') {
    return amount;
  }
  const label = t(`unit.${converted.unit}`, {
    count: pluralCount(converted.amount, converted.unit),
  });
  return `${amount} ${label}`;
}
