import { useTranslation } from 'react-i18next';
import type { Allergen } from '@shared/domain';
import type { Nutrition } from '@shared/nutrition';
import { formatNumber } from '@/lib/format';
import styles from './NutritionPanel.module.css';

/** Estimated nutrition per serving, and allergens. */
export function NutritionPanel({
  nutrition,
  allergens,
}: {
  nutrition: Nutrition;
  allergens: readonly Allergen[];
}) {
  const { t, i18n } = useTranslation();
  const number = (value: number) => formatNumber(value, i18n.language);
  const rows: [string, string][] = [
    [
      t('nutrition.calories'),
      t('nutrition.kcal', { value: number(nutrition.calories) }),
    ],
    [
      t('nutrition.protein'),
      t('nutrition.grams', { value: number(nutrition.protein) }),
    ],
    [
      t('nutrition.carbs'),
      t('nutrition.grams', { value: number(nutrition.carbs) }),
    ],
    [
      t('nutrition.fat'),
      t('nutrition.grams', { value: number(nutrition.fat) }),
    ],
    [
      t('nutrition.fiber'),
      t('nutrition.grams', { value: number(nutrition.fiber) }),
    ],
  ];
  return (
    <section className={styles.panel} aria-labelledby="nutrition-heading">
      <h2 id="nutrition-heading">{t('nutrition.title')}</h2>
      <dl className={styles.table}>
        {rows.map(([label, value]) => (
          <div key={label} className={styles.row}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.note}>{t('nutrition.note')}</p>
      <h3 className={styles.allergenTitle}>{t('recipe.allergens')}</h3>
      <p className={styles.allergens}>
        {allergens.length > 0
          ? allergens.map((allergen) => t(`allergen.${allergen}`)).join(', ')
          : t('recipe.noAllergens')}
      </p>
    </section>
  );
}
