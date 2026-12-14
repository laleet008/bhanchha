import { useTranslation } from 'react-i18next';
import type { RecipeStep } from '@shared/schema/recipe';
import { Badge } from '@/components/Chip/Chip';
import { formatMinutes } from '@/lib/format';
import styles from './MethodSteps.module.css';

export function MethodSteps({
  steps,
  tips,
}: {
  steps: readonly RecipeStep[];
  tips: readonly string[];
}) {
  const { t } = useTranslation();
  return (
    <section className={styles.method} aria-labelledby="method-heading">
      <h2 id="method-heading">{t('recipe.method')}</h2>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={index} className={styles.step}>
            <p>{step.text}</p>
            {step.timerMinutes !== undefined && (
              <Badge icon="timer" tone="primary">
                {t('recipe.timer', {
                  time: formatMinutes(step.timerMinutes, t),
                })}
              </Badge>
            )}
          </li>
        ))}
      </ol>
      {tips.length > 0 && (
        <aside className={styles.tips} aria-labelledby="tips-heading">
          <h3 id="tips-heading">{t('recipe.tips')}</h3>
          <ul>
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </aside>
      )}
    </section>
  );
}
