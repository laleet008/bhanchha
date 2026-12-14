import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { Suggestion } from '@shared/search/suggest';
import { Button } from '@/components/Button/Button';
import { Combobox } from '@/components/Combobox/Combobox';
import { Highlight } from '@/components/Highlight/Highlight';
import { Icon, type IconName } from '@/components/Icon/Icon';
import { queries } from '@/lib/queries';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { useRecentSearches } from './recentSearches';
import styles from './SearchBox.module.css';

export const SUGGEST_DEBOUNCE_MS = 150;

type Option =
  | { kind: 'recent'; query: string }
  | { kind: 'suggestion'; suggestion: Suggestion };

const SUGGESTION_ICONS: Record<Suggestion['type'], IconName> = {
  recipe: 'pot',
  ingredient: 'leaf',
  cuisine: 'globe',
  festival: 'sparkle',
};

interface SearchBoxProps {
  value: string;
  onValueChange: (value: string) => void;
  /** Enter, or a recent search chosen. */
  onSubmit: (query: string) => void;
  onPickSuggestion: (suggestion: Suggestion) => void;
  size?: 'md' | 'lg';
  id?: string;
}

/**
 * The recipe search field: recent searches while empty, live suggestions
 * (recipes, ingredients, cuisines, festivals) while typing.
 */
export function SearchBox({
  value,
  onValueChange,
  onSubmit,
  onPickSuggestion,
  size = 'lg',
  id,
}: SearchBoxProps) {
  const { t } = useTranslation();
  const recent = useRecentSearches((state) => state.items);
  const clearRecent = useRecentSearches((state) => state.clear);
  const addRecent = useRecentSearches((state) => state.add);
  const typed = useDebouncedValue(value.trim(), SUGGEST_DEBOUNCE_MS);
  const suggestions = useQuery({
    ...queries.suggest(typed),
    enabled: typed.length > 0 && value.trim() !== '',
  });

  const showingRecent = value.trim() === '';
  const options: Option[] = showingRecent
    ? recent.map((query) => ({ kind: 'recent', query }))
    : (suggestions.data?.suggestions ?? []).map((suggestion) => ({
        kind: 'suggestion',
        suggestion,
      }));

  const labelFor = (suggestion: Suggestion) => {
    switch (suggestion.type) {
      case 'recipe':
      case 'ingredient':
        return suggestion.label;
      case 'cuisine':
        return t(`cuisine.${suggestion.id}`);
      case 'festival':
        return t(`festival.${suggestion.id}`);
    }
  };

  return (
    <search className={styles.search}>
      <Combobox<Option>
        id={id}
        label={t('search.label')}
        hideLabel
        size={size}
        icon="search"
        value={value}
        onValueChange={onValueChange}
        placeholder={t('search.placeholder')}
        clearLabel={t('search.clear')}
        listLabel={showingRecent ? t('search.recent') : t('search.suggestions')}
        listTitle={showingRecent ? t('search.recent') : undefined}
        options={options}
        busy={suggestions.isFetching}
        getKey={(option) =>
          option.kind === 'recent'
            ? `recent-${option.query}`
            : `${option.suggestion.type}-${option.suggestion.id}`
        }
        renderOption={(option) => {
          if (option.kind === 'recent') {
            return (
              <>
                <Icon name="clock" size={16} />
                <span className={styles.text}>{option.query}</span>
              </>
            );
          }
          const { suggestion } = option;
          return (
            <>
              <Icon name={SUGGESTION_ICONS[suggestion.type]} size={16} />
              <span className={styles.text}>
                {suggestion.type === 'recipe' ||
                suggestion.type === 'ingredient' ? (
                  <span>
                    <Highlight
                      text={suggestion.label}
                      ranges={suggestion.highlights}
                    />
                  </span>
                ) : (
                  labelFor(suggestion)
                )}
                {suggestion.type === 'recipe' &&
                  suggestion.native !== suggestion.label && (
                    <span className={styles.native}>{suggestion.native}</span>
                  )}
              </span>
              <span className={styles.type}>
                {t(`search.suggestionType.${suggestion.type}`)}
              </span>
            </>
          );
        }}
        onSelect={(option) => {
          if (option.kind === 'recent') {
            onValueChange(option.query);
            onSubmit(option.query);
          } else {
            if (value.trim()) addRecent(value);
            onPickSuggestion(option.suggestion);
          }
        }}
        onSubmit={(query) => {
          addRecent(query);
          onSubmit(query.trim());
        }}
        footer={
          showingRecent && recent.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={clearRecent}>
              {t('search.clearRecent')}
            </Button>
          ) : undefined
        }
        status={
          showingRecent
            ? t('search.recentCount', { count: recent.length })
            : suggestions.data
              ? t('search.suggestionsCount', { count: options.length })
              : ''
        }
      />
    </search>
  );
}
