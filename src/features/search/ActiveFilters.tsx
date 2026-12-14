import { useTranslation } from 'react-i18next';
import type { IngredientOption } from '@shared/api/responses';
import type { SearchQuery } from '@shared/search/types';
import { Button } from '@/components/Button/Button';
import { RemovableChip } from '@/components/Chip/Chip';
import { formatMinutes } from '@/lib/format';
import { localName } from '@/lib/localName';
import { CLEARED_FILTERS, countActiveFilters } from './filterState';
import styles from './ActiveFilters.module.css';

interface ActiveFiltersProps {
  query: SearchQuery;
  ingredients: readonly IngredientOption[];
  onChange: (patch: Partial<SearchQuery>) => void;
}

interface Chip {
  key: string;
  label: string;
  remove: Partial<SearchQuery>;
}

/** Removable chips for every active filter, plus "clear all". */
export function ActiveFilters({
  query,
  ingredients,
  onChange,
}: ActiveFiltersProps) {
  const { t, i18n } = useTranslation();
  if (countActiveFilters(query) === 0) return null;

  const nameOf = (id: string) => {
    const ingredient = ingredients.find((option) => option.id === id);
    return ingredient ? localName(ingredient.name, i18n.language) : id;
  };
  const without = <T,>(list: readonly T[], value: T) =>
    list.filter((item) => item !== value);

  const chips: Chip[] = [
    ...query.diets.map((diet) => ({
      key: `diet-${diet}`,
      label: t(`diet.${diet}`),
      remove: { diets: without(query.diets, diet) },
    })),
    ...query.cuisines.map((cuisine) => ({
      key: `cuisine-${cuisine}`,
      label: t(`cuisine.${cuisine}`),
      remove: { cuisines: without(query.cuisines, cuisine) },
    })),
    ...query.regions.map((region) => ({
      key: `region-${region}`,
      label: t(`region.${region}`),
      remove: { regions: without(query.regions, region) },
    })),
    ...query.courses.map((course) => ({
      key: `course-${course}`,
      label: t(`course.${course}`),
      remove: { courses: without(query.courses, course) },
    })),
    ...query.festivals.map((festival) => ({
      key: `festival-${festival}`,
      label: t(`festival.${festival}`),
      remove: { festivals: without(query.festivals, festival) },
    })),
    ...query.difficulties.map((difficulty) => ({
      key: `difficulty-${difficulty}`,
      label: t(`difficulty.${difficulty}`),
      remove: { difficulties: without(query.difficulties, difficulty) },
    })),
    ...query.include.map((id) => ({
      key: `with-${id}`,
      label: t('filters.withIngredient', { name: nameOf(id) }),
      remove: { include: without(query.include, id) },
    })),
    ...query.exclude.map((id) => ({
      key: `without-${id}`,
      label: t('filters.withoutIngredient', { name: nameOf(id) }),
      remove: { exclude: without(query.exclude, id) },
    })),
  ];
  if (query.maxTime !== undefined) {
    chips.push({
      key: 'time',
      label: t('filters.upTo', { time: formatMinutes(query.maxTime, t) }),
      remove: { maxTime: undefined },
    });
  }
  if (query.maxSpice !== undefined) {
    chips.push({
      key: 'spice',
      label: t('filters.spiceUpTo', { level: t(`spice.${query.maxSpice}`) }),
      remove: { maxSpice: undefined },
    });
  }

  return (
    <section className={styles.active} aria-label={t('filters.active')}>
      <ul className={styles.list} role="list">
        {chips.map((chip) => (
          <li key={chip.key}>
            <RemovableChip
              removeLabel={t('filters.remove', { label: chip.label })}
              onRemove={() => {
                onChange(chip.remove);
              }}
            >
              {chip.label}
            </RemovableChip>
          </li>
        ))}
      </ul>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          onChange(CLEARED_FILTERS);
        }}
      >
        {t('filters.clearAll')}
      </Button>
    </section>
  );
}
