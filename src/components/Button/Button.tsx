import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { Icon, type IconName } from '../Icon/Icon';
import styles from './Button.module.css';
import {
  buttonClassName,
  type ButtonSize,
  type ButtonVariant,
} from './buttonClassName';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  icon?: IconName;
  iconEnd?: IconName;
  loading?: boolean;
  /** Renders an icon-only button; `label` becomes its accessible name. */
  label?: string;
  children?: ReactNode;
}

export function Button({
  variant,
  size,
  block,
  icon,
  iconEnd,
  loading = false,
  label,
  children,
  className,
  type = 'button',
  disabled,
  ...rest
}: ButtonProps) {
  const iconOnly = !children && Boolean(label);
  const pressed =
    rest['aria-pressed'] === true || rest['aria-pressed'] === 'true';
  return (
    <button
      type={type}
      className={buttonClassName({
        variant,
        size,
        block,
        iconOnly,
        pressed,
        className,
      })}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      aria-busy={loading || undefined}
      disabled={disabled ?? loading}
      {...rest}
    >
      {loading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        icon && <Icon name={icon} size={size === 'sm' ? 16 : 20} />
      )}
      {children}
      {iconEnd && <Icon name={iconEnd} size={size === 'sm' ? 16 : 20} />}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  icon?: IconName;
  iconEnd?: IconName;
}

export function ButtonLink({
  variant,
  size,
  block,
  icon,
  iconEnd,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={buttonClassName({
        variant,
        size,
        block,
        className: typeof className === 'string' ? className : undefined,
      })}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 20} />}
      {children}
      {iconEnd && <Icon name={iconEnd} size={size === 'sm' ? 16 : 20} />}
    </Link>
  );
}
