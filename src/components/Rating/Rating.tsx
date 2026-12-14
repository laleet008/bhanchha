import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../Icon/Icon';
import styles from './Rating.module.css';

interface RatingProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
}

/**
 * Five-star rating built from native radio inputs so arrow keys, form
 * semantics and screen reader announcements work without extra code.
 * Hover previews are pure CSS.
 */
export function Rating({ value, onChange, label }: RatingProps) {
  const { t } = useTranslation();
  const name = useId();
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{label}</legend>
      {[1, 2, 3, 4, 5].map((star) => (
        <label
          key={star}
          className={[styles.star, star <= value && styles.filled]
            .filter(Boolean)
            .join(' ')}
        >
          <input
            type="radio"
            name={name}
            value={star}
            checked={value === star}
            onChange={() => onChange(star)}
            aria-label={t('rating.stars', { count: star })}
          />
          <Icon name="star" size={22} />
        </label>
      ))}
    </fieldset>
  );
}

export function RatingDisplay({ value }: { value: number }) {
  const { t } = useTranslation();
  return (
    <span
      className={styles.readonly}
      role="img"
      aria-label={t('rating.outOfFive', { count: value })}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon key={star} name="star" size={14} filled={star <= value} />
      ))}
    </span>
  );
}
