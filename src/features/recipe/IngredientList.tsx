import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SubstitutionOption } from '@shared/api/responses';
import type { ResolvedIngredient } from '@shared/types/recipe';
import { Badge } from '@/components/Chip/Chip';
import { Button } from '@/components/Button/Button';
import { Stepper } from '@/components/Field/Field';
import { Segmented } from '@/components/Segmented/Segmented';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { localName } from '@/lib/localName';
import { quantityText } from './quantity';
import { SubstitutionDialog } from './SubstitutionDialog';
import { MAX_SERVINGS, MIN_SERVINGS } from './useServings';
import styles from './IngredientList.module.css';

interface IngredientListProps {
  ingredients: readonly ResolvedIngredient[];
  substitutions: Readonly<Record<string, SubstitutionOption[]>>;
  servings: number;
  baseServings: number;
  onServingsChange: (servings: number) => void;
}

/** Ingredient lines grouped by their `group`, in recipe order. */
function groupLines(lines: readonly ResolvedIngredient[]) {
  const groups: {
    name: string | undefined;
    lines: [number, ResolvedIngredient][];
  }[] = [];
  lines.forEach((line, index) => {
    const last = groups.at(-1);
    if (last && last.name === line.group) last.lines.push([index, line]);
    else groups.push({ name: line.group, lines: [[index, line]] });
  });
  return groups;
}

export function IngredientList({
  ingredients,
  substitutions,
  servings,
  baseServings,
  onServingsChange,
}: IngredientListProps) {
  const { t, i18n } = useTranslation();
  const units = useSettingsStore((state) => state.units);
  const setUnits = useSettingsStore((state) => state.setUnits);
  const [checked, setChecked] = useState<ReadonlySet<number>>(new Set());
  const [swaps, setSwaps] = useState<ReadonlyMap<number, number>>(new Map());
  const [swapping, setSwapping] = useState<number | null>(null);
  const factor = servings / baseServings;
  const language = i18n.language;

  const toggleChecked = (index: number) => {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const swappingLine = swapping === null ? undefined : ingredients[swapping];

  return (
    <section
      className={styles.ingredients}
      aria-labelledby="ingredients-heading"
    >
      <div className={styles.header}>
        <h2 id="ingredients-heading">{t('recipe.ingredients')}</h2>
        <div className={`${styles.controls} no-print`}>
          <Stepper
            label={t('recipe.servings')}
            value={servings}
            min={MIN_SERVINGS}
            max={MAX_SERVINGS}
            onChange={onServingsChange}
            decrementLabel={t('recipe.fewerServings')}
            incrementLabel={t('recipe.moreServings')}
          />
          <Segmented
            legend={t('settings.measurementSystem')}
            value={units}
            onChange={setUnits}
            options={[
              { value: 'metric', label: t('recipe.metric') },
              { value: 'us', label: t('recipe.us') },
            ]}
          />
        </div>
        <p className={styles.scaled}>
          {servings === baseServings
            ? t('recipe.serves', { count: servings })
            : t('recipe.scaled', { count: servings, original: baseServings })}
        </p>
      </div>

      {groupLines(ingredients).map((group) => (
        <div key={`${group.name ?? ''}-${String(group.lines[0]?.[0])}`}>
          {group.name && <h3 className={styles.group}>{group.name}</h3>}
          <ul className={styles.list} role="list">
            {group.lines.map(([index, line]) => {
              const options = substitutions[line.id] ?? [];
              const swapIndex = swaps.get(index);
              const swap =
                swapIndex === undefined ? undefined : options[swapIndex];
              const name = swap
                ? swap.name
                  ? localName(swap.name, language)
                  : (swap.text ?? '')
                : localName(line.name, language);
              const english = swap ? swap.name?.en : line.name.en;
              return (
                <li
                  key={index}
                  className={styles.line}
                  data-checked={checked.has(index) ? '' : undefined}
                >
                  <label className={styles.label}>
                    <input
                      type="checkbox"
                      className="no-print"
                      checked={checked.has(index)}
                      onChange={() => {
                        toggleChecked(index);
                      }}
                    />
                    <span className={styles.amount}>
                      {quantityText(
                        line.qty,
                        line.unit,
                        factor * (swap?.ratio ?? 1),
                        units,
                        t,
                        language,
                      )}
                    </span>
                    <span className={styles.name}>
                      <span>{name}</span>
                      {english && english !== name && (
                        <span className={styles.secondary}>{english}</span>
                      )}
                      {swap && (
                        <span className={styles.secondary}>
                          {t('recipe.insteadOf', {
                            name: localName(line.name, language),
                          })}
                        </span>
                      )}
                      {line.note && !swap && (
                        <span className={styles.note}>{line.note}</span>
                      )}
                      {line.optional && <Badge>{t('recipe.optional')}</Badge>}
                    </span>
                  </label>
                  {options.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="no-print"
                      aria-haspopup="dialog"
                      aria-label={t('recipe.swapFor', {
                        name: localName(line.name, language),
                      })}
                      onClick={() => {
                        setSwapping(index);
                      }}
                    >
                      {swap ? t('recipe.swapped') : t('recipe.swap')}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {swappingLine && swapping !== null && (
        <SubstitutionDialog
          ingredient={swappingLine}
          options={substitutions[swappingLine.id] ?? []}
          chosen={swaps.get(swapping)}
          quantity={(ratio) =>
            quantityText(
              swappingLine.qty,
              swappingLine.unit,
              factor * ratio,
              units,
              t,
              language,
            )
          }
          onChoose={(option) => {
            setSwaps((current) => {
              const next = new Map(current);
              if (option === undefined) next.delete(swapping);
              else next.set(swapping, option);
              return next;
            });
            setSwapping(null);
          }}
          onClose={() => {
            setSwapping(null);
          }}
        />
      )}
    </section>
  );
}
