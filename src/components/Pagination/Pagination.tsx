import { useTranslation } from 'react-i18next';
import { Link, type To } from 'react-router';
import { Icon } from '../Icon/Icon';
import { getPageItems } from './pageItems';
import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  pageCount: number;
  /** Returns the location for a page, so pages are real, shareable links. */
  hrefForPage: (page: number) => To;
  label?: string;
  onNavigate?: (page: number) => void;
}

export function Pagination({
  page,
  pageCount,
  hrefForPage,
  label,
  onNavigate,
}: PaginationProps) {
  const { t } = useTranslation();
  if (pageCount <= 1) return null;
  const items = getPageItems(page, pageCount);
  const hasPrevious = page > 1;
  const hasNext = page < pageCount;

  const edge = (target: number, enabled: boolean, next: boolean) => {
    const content = (
      <>
        {!next && <Icon name="chevronLeft" size={18} />}
        <span className={styles.edgeLabel}>
          {next ? t('pagination.next') : t('pagination.previous')}
        </span>
        {next && <Icon name="chevronRight" size={18} />}
      </>
    );
    if (!enabled) {
      return (
        <span
          className={`${styles.link} ${styles.edge} ${styles.disabled}`}
          aria-hidden="true"
        >
          {content}
        </span>
      );
    }
    return (
      <Link
        className={`${styles.link} ${styles.edge}`}
        to={hrefForPage(target)}
        rel={next ? 'next' : 'prev'}
        aria-label={next ? t('pagination.next') : t('pagination.previous')}
        onClick={() => onNavigate?.(target)}
      >
        {content}
      </Link>
    );
  };

  return (
    <nav className={styles.nav} aria-label={label ?? t('pagination.label')}>
      {edge(page - 1, hasPrevious, false)}
      <ol className={styles.list} role="list">
        {items.map((item) =>
          item.type === 'gap' ? (
            <li key={item.key} className={styles.gap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item.page}>
              <Link
                className={styles.link}
                to={hrefForPage(item.page)}
                aria-current={item.page === page ? 'page' : undefined}
                aria-label={t('pagination.page', { page: item.page })}
                onClick={() => onNavigate?.(item.page)}
              >
                {item.page}
              </Link>
            </li>
          ),
        )}
      </ol>
      {edge(page + 1, hasNext, true)}
    </nav>
  );
}
