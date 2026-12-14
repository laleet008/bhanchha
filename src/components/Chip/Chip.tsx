import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from '../Icon/Icon';
import styles from './Chip.module.css';

interface ToggleChipProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange'
> {
  pressed: boolean;
  onChange: (pressed: boolean) => void;
  tone?: 'include' | 'exclude';
  children: ReactNode;
}

export function ToggleChip({
  pressed,
  onChange,
  tone = 'include',
  children,
  className,
  ...rest
}: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={[styles.chip, tone === 'exclude' && styles.exclude, className]
        .filter(Boolean)
        .join(' ')}
      onClick={() => onChange(!pressed)}
      {...rest}
    >
      {pressed && (
        <Icon name={tone === 'exclude' ? 'close' : 'check'} size={14} />
      )}
      {children}
    </button>
  );
}

interface RemovableChipProps {
  children: ReactNode;
  onRemove: () => void;
  removeLabel: string;
}

export function RemovableChip({
  children,
  onRemove,
  removeLabel,
}: RemovableChipProps) {
  return (
    <span className={styles.chip}>
      {children}
      <button
        type="button"
        className={styles.remove}
        aria-label={removeLabel}
        onClick={onRemove}
      >
        <Icon name="close" size={14} />
      </button>
    </span>
  );
}

export type BadgeTone =
  'neutral' | 'success' | 'warning' | 'danger' | 'primary';

export function Badge({
  children,
  tone = 'neutral',
  icon,
  title,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: IconName;
  title?: string;
}) {
  return (
    <span
      className={[styles.badge, tone !== 'neutral' && styles[tone]]
        .filter(Boolean)
        .join(' ')}
      title={title}
    >
      {icon && <Icon name={icon} size={12} />}
      {children}
    </span>
  );
}
