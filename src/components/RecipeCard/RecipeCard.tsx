import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Highlights } from '@shared/search/types';
import type { RecipeSummary } from '@shared/types/recipe';
import { formatMinutes } from '@/lib/format';
import { Badge } from '../Chip/Chip';
import { Highlight } from '../Highlight/Highlight';
import { Icon } from '../Icon/Icon';
import { RecipeArt } from '../RecipeArt/RecipeArt';
import { Skeleton, SkeletonText } from '../Skeleton/Skeleton';
import styles from './RecipeCard.module.css';

interface RecipeCardProps {
  recipe: RecipeSummary;
  highlights?: Highlights | undefined;
  headingLevel?: 2 | 3;
  /** Buttons such as "save"; they sit above the card-wide link. */
  actions?: ReactNode;
  /** Extra content under the meta row (e.g. pantry matches). */
  children?: ReactNode;
}

/** Diet badges worth showing on a card, most informative first. */
const CARD_DIETS = ['vegan', 'vegetarian', 'jain', 'gluten-free'] as const;

export function RecipeCard({
  recipe,
  highlights,
  headingLevel = 2,
  actions,
  children,
}: RecipeCardProps) {
  const { t } = useTranslation();
  const Heading = `h${headingLevel}` as const;
  const diets = CARD_DIETS.filter((diet) => recipe.diet.includes(diet))
    // "Vegan" already implies vegetarian.
    .filter((diet) => !(diet === 'vegetarian' && recipe.diet.includes('vegan')))
    .slice(0, 2);

  return (
    <article className={styles.card}>
      <RecipeArt art={recipe.art} className={styles.art} />
      <div className={styles.body}>
        <p className={styles.kicker}>
          {t(`cuisine.${recipe.cuisine}`)} · {t(`region.${recipe.region}`)}
        </p>
        <Heading className={styles.title}>
          <Link to={`/recipe/${recipe.id}`} className={styles.link}>
            <Highlight text={recipe.name.en} ranges={highlights?.en} />
          </Link>
        </Heading>
        {recipe.name.native !== recipe.name.en && (
          <p className={styles.native} lang={recipe.name.lang}>
            <Highlight text={recipe.name.native} ranges={highlights?.native} />
          </p>
        )}
        <ul className={styles.meta} role="list">
          <li>
            <Icon name="clock" size={16} />
            {formatMinutes(recipe.totalMinutes, t)}
          </li>
          <li>
            <Icon name="flame" size={16} />
            {t(`spice.${recipe.spice}`)}
          </li>
          <li>{t(`difficulty.${recipe.difficulty}`)}</li>
        </ul>
        {diets.length > 0 && (
          <p className={styles.badges}>
            {diets.map((diet) => (
              <Badge key={diet} tone="success" icon="leaf">
                {t(`diet.${diet}`)}
              </Badge>
            ))}
          </p>
        )}
        {children}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </article>
  );
}

export function RecipeCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <Skeleton className={styles.art} variant="block" />
      <div className={styles.body}>
        <Skeleton width="40%" variant="text" />
        <Skeleton width="75%" height="1.5rem" variant="text" />
        <SkeletonText lines={2} />
      </div>
    </div>
  );
}
