import { Children, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RecipeCardSkeleton } from '../RecipeCard/RecipeCard';
import styles from './RecipeGrid.module.css';

/** Responsive list of recipe cards. */
export function RecipeGrid({
  children,
  busy,
  label,
}: {
  children: ReactNode;
  busy?: boolean;
  label?: string;
}) {
  return (
    <ul
      className={styles.grid}
      role="list"
      aria-label={label}
      aria-busy={busy ? true : undefined}
      data-busy={busy ? '' : undefined}
    >
      {Children.map(children, (child) => (
        <li className={styles.item}>{child}</li>
      ))}
    </ul>
  );
}

export function RecipeGridSkeleton({ count = 6 }: { count?: number }) {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t('state.loading')}>
      <ul className={styles.grid} role="list" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className={styles.item}>
            <RecipeCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}
