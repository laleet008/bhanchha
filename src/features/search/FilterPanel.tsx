import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  COURSES,
  CUISINES,
  DIETS,
  DIFFICULTIES,
  FESTIVALS,
  REGIONS_BY_CUISINE,
  SPICE_LEVELS,
  TIME_LIMITS,
  type SpiceLevel,
} from '@shared/domain';
import type { IngredientOption } from '@shared/api/responses';
import type {
  FacetCounts,
  SearchFacets,
  SearchQuery,
} from '@shared/search/types';
import { RemovableChip } from '@/components/Chip/Chip';
import { Checkbox, SelectField } from '@/components/Field/Field';
import { IngredientPicker } from '@/features/ingredients/IngredientPicker';
import { formatMinutes } from '@/lib/format';
import { localName } from '@/lib/localName';
import { toggleValue } from './filterState';
import styles from './FilterPanel.module.css';

interface FilterPanelProps {
  query: SearchQuery;
  facets: SearchFacets | undefined;
  ingredients: readonly IngredientOption[];
  onChange: (patch: Partial<SearchQuery>) => void;
}

function Section({
  title,
  open,
  children,
}: {
  title: string;
  open: boolean;
  children: ReactNode;
}) {
  return (
    <details className={styles.section} open={open}>
      <summary className={styles.summary}>{title}</summary>
      <fieldset className={styles.fieldset}>
        <legend className="visually-hidden">{title}</legend>
        {children}
      </fieldset>
    </details>
  );
}

interface CheckListProps<K extends string> {
  values: readonly K[];
  selected: readonly K[];
  counts?: FacetCounts<K> | undefined;
  label: (value: K) => string;
  onToggle: (value: K) => void;
  /** Hide options with no results, rather than disabling them. */
  hideEmpty?: boolean;
}

function CheckList<K extends string>({
  values,
  selected,
  counts,
  label,
  onToggle,
  hideEmpty,
}: CheckListProps<K>) {
  return (
    <ul className={styles.checks} role="list">
      {values.map((value) => {
        const count = counts ? (counts[value] ?? 0) : undefined;
        const checked = selected.includes(value);
        if (hideEmpty && count === 0 && !checked) return null;
        return (
          <li key={value}>
            <Checkbox
              checked={checked}
              disabled={count === 0 && !checked}
              onChange={() => {
                onToggle(value);
              }}
              label={
                <span className={styles.option}>
                  <span>{label(value)}</span>
                  {count !== undefined && (
                    <span className={styles.count}>{count}</span>
                  )}
                </span>
              }
            />
          </li>
        );
      })}
    </ul>
  );
}

/** Every search filter, grouped in collapsible sections. */
export function FilterPanel({
  query,
  facets,
  ingredients,
  onChange,
}: FilterPanelProps) {
  const { t, i18n } = useTranslation();
  const nameOf = (id: string) => {
    const ingredient = ingredients.find((option) => option.id === id);
    return ingredient ? localName(ingredient.name, i18n.language) : id;
  };
  const regions = query.cuisines.flatMap(
    (cuisine) => REGIONS_BY_CUISINE[cuisine] as readonly string[],
  );

  return (
    <div className={styles.panel}>
      <Section title={t('filters.diet')} open>
        <CheckList
          values={DIETS}
          selected={query.diets}
          counts={facets?.diets}
          label={(diet) => t(`diet.${diet}`)}
          onToggle={(diet) => {
            onChange({ diets: toggleValue(query.diets, diet) });
          }}
        />
      </Section>

      <Section title={t('filters.cuisine')} open>
        <CheckList
          values={CUISINES}
          selected={query.cuisines}
          counts={facets?.cuisines}
          label={(cuisine) => t(`cuisine.${cuisine}`)}
          onToggle={(cuisine) => {
            const cuisines = toggleValue(query.cuisines, cuisine);
            const allowed = cuisines.flatMap(
              (c) => REGIONS_BY_CUISINE[c] as readonly string[],
            );
            onChange({
              cuisines,
              regions: query.regions.filter((r) => allowed.includes(r)),
            });
          }}
        />
      </Section>

      {regions.length > 1 && (
        <Section title={t('filters.region')} open={query.regions.length > 0}>
          <CheckList
            values={regions}
            selected={query.regions}
            label={(region) => t(`region.${region}`)}
            onToggle={(region) => {
              onChange({ regions: toggleValue(query.regions, region) });
            }}
          />
        </Section>
      )}

      <Section title={t('filters.course')} open>
        <CheckList
          values={COURSES}
          selected={query.courses}
          counts={facets?.courses}
          label={(course) => t(`course.${course}`)}
          onToggle={(course) => {
            onChange({ courses: toggleValue(query.courses, course) });
          }}
        />
      </Section>

      <Section
        title={t('filters.timeAndSpice')}
        open={query.maxTime !== undefined || query.maxSpice !== undefined}
      >
        <div className={styles.selects}>
          <SelectField
            label={t('filters.time')}
            value={query.maxTime === undefined ? '' : String(query.maxTime)}
            onChange={(event) => {
              const value = event.target.value;
              onChange({ maxTime: value === '' ? undefined : Number(value) });
            }}
            options={[
              { value: '', label: t('filters.anyTime') },
              ...TIME_LIMITS.map((minutes) => ({
                value: String(minutes),
                label: t('filters.upTo', { time: formatMinutes(minutes, t) }),
              })),
            ]}
          />
          <SelectField
            label={t('filters.spice')}
            value={query.maxSpice === undefined ? '' : String(query.maxSpice)}
            onChange={(event) => {
              const value = event.target.value;
              onChange({
                maxSpice:
                  value === '' ? undefined : (Number(value) as SpiceLevel),
              });
            }}
            options={[
              { value: '', label: t('filters.anySpice') },
              ...SPICE_LEVELS.slice(0, -1).map((level) => ({
                value: String(level),
                label: t('filters.spiceUpTo', { level: t(`spice.${level}`) }),
              })),
            ]}
          />
        </div>
      </Section>

      <Section
        title={t('filters.ingredients')}
        open={query.include.length > 0 || query.exclude.length > 0}
      >
        <div className={styles.ingredients}>
          <IngredientPicker
            label={t('filters.include')}
            ingredients={ingredients}
            chosen={[...query.include, ...query.exclude]}
            onPick={(id) => {
              onChange({ include: [...query.include, id] });
            }}
          />
          {query.include.length > 0 && (
            <ul className={styles.chips} role="list">
              {query.include.map((id) => (
                <li key={id}>
                  <RemovableChip
                    removeLabel={t('filters.remove', { label: nameOf(id) })}
                    onRemove={() => {
                      onChange({
                        include: query.include.filter((i) => i !== id),
                      });
                    }}
                  >
                    {nameOf(id)}
                  </RemovableChip>
                </li>
              ))}
            </ul>
          )}
          <IngredientPicker
            label={t('filters.exclude')}
            ingredients={ingredients}
            chosen={[...query.include, ...query.exclude]}
            onPick={(id) => {
              onChange({ exclude: [...query.exclude, id] });
            }}
          />
          {query.exclude.length > 0 && (
            <ul className={styles.chips} role="list">
              {query.exclude.map((id) => (
                <li key={id}>
                  <RemovableChip
                    removeLabel={t('filters.remove', { label: nameOf(id) })}
                    onRemove={() => {
                      onChange({
                        exclude: query.exclude.filter((i) => i !== id),
                      });
                    }}
                  >
                    {nameOf(id)}
                  </RemovableChip>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      <Section
        title={t('filters.difficulty')}
        open={query.difficulties.length > 0}
      >
        <CheckList
          values={DIFFICULTIES}
          selected={query.difficulties}
          counts={facets?.difficulties}
          label={(difficulty) => t(`difficulty.${difficulty}`)}
          onToggle={(difficulty) => {
            onChange({
              difficulties: toggleValue(query.difficulties, difficulty),
            });
          }}
        />
      </Section>

      <Section title={t('filters.festival')} open={query.festivals.length > 0}>
        <CheckList
          values={FESTIVALS}
          selected={query.festivals}
          counts={facets?.festivals}
          hideEmpty
          label={(festival) => t(`festival.${festival}`)}
          onToggle={(festival) => {
            onChange({ festivals: toggleValue(query.festivals, festival) });
          }}
        />
      </Section>
    </div>
  );
}
