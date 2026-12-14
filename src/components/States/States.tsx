import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../Button/Button';
import { Icon, type IconName } from '../Icon/Icon';
import styles from './States.module.css';

interface StateProps {
  title: string;
  message?: ReactNode;
  icon?: IconName;
  actions?: ReactNode;
  headingLevel?: 2 | 3;
}

function StatePanel({
  title,
  message,
  icon,
  actions,
  headingLevel = 2,
  tone,
  role,
}: StateProps & { tone: 'empty' | 'error' | 'offline'; role?: string }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <section
      className={`${styles.state} ${styles[tone]}`}
      role={role}
      aria-live={role === 'alert' ? undefined : 'polite'}
    >
      {icon && (
        <span className={styles.icon}>
          <Icon name={icon} size={28} />
        </span>
      )}
      <Heading className={styles.title}>{title}</Heading>
      {message && <p className={styles.message}>{message}</p>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </section>
  );
}

export function EmptyState(props: StateProps) {
  return <StatePanel icon="pot" {...props} tone="empty" />;
}

interface ErrorStateProps extends Partial<StateProps> {
  error?: unknown;
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry, ...props }: ErrorStateProps) {
  const { t } = useTranslation();
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  if (offline) {
    return <OfflineState onRetry={onRetry} {...props} />;
  }
  const detail = error instanceof Error ? error.message : undefined;
  return (
    <StatePanel
      icon="alert"
      title={props.title ?? t('state.errorTitle')}
      message={props.message ?? detail ?? t('state.errorMessage')}
      actions={
        props.actions ??
        (onRetry && (
          <Button variant="primary" icon="reset" onClick={onRetry}>
            {t('state.retry')}
          </Button>
        ))
      }
      headingLevel={props.headingLevel}
      tone="error"
      role="alert"
    />
  );
}

export function OfflineState({
  onRetry,
  ...props
}: Partial<StateProps> & { onRetry?: (() => void) | undefined }) {
  const { t } = useTranslation();
  return (
    <StatePanel
      icon="wifiOff"
      title={props.title ?? t('state.offlineTitle')}
      message={props.message ?? t('state.offlineMessage')}
      actions={
        props.actions ??
        (onRetry && (
          <Button icon="reset" onClick={onRetry}>
            {t('state.retry')}
          </Button>
        ))
      }
      headingLevel={props.headingLevel}
      tone="offline"
    />
  );
}

export function LoadingState({ label }: { label?: string }) {
  const { t } = useTranslation();
  return (
    <div className={styles.loading} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label ?? t('state.loading')}</span>
    </div>
  );
}
