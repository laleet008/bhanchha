import { useTranslation } from 'react-i18next';
import type { Recipe } from '@shared/types/recipe';
import { Icon, type IconName } from '@/components/Icon/Icon';
import { formatMinutes } from '@/lib/format';
import styles from './RecipeFacts.module.css';

/** Times, effort and heat at a glance. */
export function RecipeFacts({ recipe }: { recipe: Recipe }) {
  const { t } = useTranslation();
  const facts: [string, string, IconName][] = [
    [t('recipe.prep'), formatMinutes(recipe.prep, t), 'clock'],
    [t('recipe.cook'), formatMinutes(recipe.cook, t), 'pot'],
  ];
  if (recipe.rest > 0) {
    facts.push([t('recipe.rest'), formatMinutes(recipe.rest, t), 'timer']);
  }
  facts.push(
    [t('recipe.total'), formatMinutes(recipe.totalMinutes, t), 'clock'],
    [t('recipe.effort'), t(`difficulty.${recipe.difficulty}`), 'scale'],
    [t('recipe.spice'), t(`spice.${recipe.spice}`), 'flame'],
  );
  return (
    <dl className={styles.facts}>
      {facts.map(([label, value, icon]) => (
        <div key={label} className={styles.fact}>
          <dt>
            <Icon name={icon} size={16} />
            {label}
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
