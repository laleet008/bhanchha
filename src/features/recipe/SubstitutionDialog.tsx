import { useTranslation } from 'react-i18next';
import type { SubstitutionOption } from '@shared/api/responses';
import type { ResolvedIngredient } from '@shared/types/recipe';
import { Badge } from '@/components/Chip/Chip';
import { Button } from '@/components/Button/Button';
import { Dialog } from '@/components/Dialog/Dialog';
import { localName } from '@/lib/localName';
import styles from './SubstitutionDialog.module.css';

interface SubstitutionDialogProps {
  ingredient: ResolvedIngredient;
  options: readonly SubstitutionOption[];
  /** Index of the option in use, if any. */
  chosen: number | undefined;
  /** Scaled quantity text for a given ratio. */
  quantity: (ratio: number) => string;
  /** An option index, or undefined to go back to the original. */
  onChoose: (option: number | undefined) => void;
  onClose: () => void;
}

export function SubstitutionDialog({
  ingredient,
  options,
  chosen,
  quantity,
  onChoose,
  onClose,
}: SubstitutionDialogProps) {
  const { t, i18n } = useTranslation();
  const original = localName(ingredient.name, i18n.language);
  return (
    <Dialog
      open
      onClose={onClose}
      title={t('recipe.swapTitle', { name: original })}
      footer={
        chosen !== undefined ? (
          <Button
            variant="secondary"
            onClick={() => {
              onChoose(undefined);
            }}
          >
            {t('recipe.useOriginal', { name: original })}
          </Button>
        ) : undefined
      }
    >
      <ul className={styles.options} role="list">
        {options.map((option, index) => {
          const name = option.name
            ? localName(option.name, i18n.language)
            : (option.text ?? '');
          return (
            <li key={option.id ?? option.text} className={styles.option}>
              <div className={styles.text}>
                <p className={styles.name}>
                  {name}{' '}
                  {ingredient.qty !== undefined && (
                    <span className={styles.amount}>
                      {quantity(option.ratio)}
                    </span>
                  )}
                </p>
                <p className={styles.note}>{option.note}</p>
                {option.makes.length > 0 && (
                  <p className={styles.makes}>
                    {option.makes.map((diet) => (
                      <Badge key={diet} tone="success" icon="leaf">
                        {t(`diet.${diet}`)}
                      </Badge>
                    ))}
                  </p>
                )}
              </div>
              <Button
                variant={index === chosen ? 'primary' : 'secondary'}
                size="sm"
                aria-pressed={index === chosen}
                aria-label={t('recipe.useSubstitute', { name })}
                onClick={() => {
                  onChoose(index);
                }}
              >
                {index === chosen ? t('recipe.inUse') : t('recipe.use')}
              </Button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
