import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { IngredientOption } from '@shared/api/responses';
import { Combobox } from '@/components/Combobox/Combobox';
import { localName } from '@/lib/localName';
import { filterIngredients } from './filterIngredients';
import styles from './IngredientPicker.module.css';

interface IngredientPickerProps {
  label: string;
  ingredients: readonly IngredientOption[];
  /** Ingredients already chosen; they are not offered again. */
  chosen: readonly string[];
  onPick: (id: string) => void;
  hideLabel?: boolean;
  placeholder?: string;
}

/** Type-ahead for adding ingredients, in any language or spelling. */
export function IngredientPicker({
  label,
  ingredients,
  chosen,
  onPick,
  hideLabel,
  placeholder,
}: IngredientPickerProps) {
  const { t, i18n } = useTranslation();
  const [text, setText] = useState('');
  const options = useMemo(
    () =>
      filterIngredients(
        ingredients.filter((option) => !chosen.includes(option.id)),
        text,
      ),
    [ingredients, chosen, text],
  );

  return (
    <Combobox
      label={label}
      hideLabel={hideLabel}
      value={text}
      onValueChange={setText}
      options={options}
      getKey={(option) => option.id}
      renderOption={(option) => {
        const name = localName(option.name, i18n.language);
        return (
          <span className={styles.option}>
            <span>{name}</span>
            {name !== option.name.en && (
              <span className={styles.secondary}>{option.name.en}</span>
            )}
          </span>
        );
      }}
      onSelect={(option) => {
        onPick(option.id);
        setText('');
      }}
      onSubmit={() => {
        const [first] = options;
        if (first) {
          onPick(first.id);
          setText('');
        }
      }}
      placeholder={placeholder ?? t('ingredients.placeholder')}
      listLabel={label}
      emptyMessage={t('ingredients.noMatch')}
      status={
        text.trim() === ''
          ? ''
          : t('ingredients.matches', { count: options.length })
      }
      icon="plus"
    />
  );
}
