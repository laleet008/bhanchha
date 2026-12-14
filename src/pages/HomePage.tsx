import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ButtonLink } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { PageMeta } from '@/components/PageMeta/PageMeta';
import { NAV_ITEMS } from '@/app/navigation';
import { QuickSearch } from '@/features/search/QuickSearch';
import { searchHref } from '@/features/search/useSearchState';
import page from './Page.module.css';
import styles from './HomePage.module.css';

/** Searches shown as examples; includes Devanagari to show it works. */
const POPULAR = ['momo', 'dal bhat', 'आलु', 'paneer', 'dosa'];

export default function HomePage() {
  const { t } = useTranslation();
  const tools = NAV_ITEMS.filter((item) => item.to !== '/about');
  return (
    <div className={`container ${page.page}`}>
      <PageMeta title={t('app.name')} path="/" />
      <section className={styles.hero} aria-labelledby="home-title">
        <h1 id="home-title" className={styles.heroTitle}>
          {t('home.titleStart')} <span>{t('home.titleAccent')}</span>
        </h1>
        <p className={styles.heroLede}>{t('home.lede')}</p>
        <div className={styles.heroSearch}>
          <QuickSearch id="home-search" />
          <p className={styles.popular}>
            <span>{t('home.popular')}</span>
            {POPULAR.map((q) => (
              <Link
                key={q}
                to={searchHref({ q })}
                className={styles.popularLink}
              >
                {q}
              </Link>
            ))}
          </p>
        </div>
        <div className={styles.heroActions}>
          <ButtonLink to="/about" variant="secondary" icon="info">
            {t('home.learnMore')}
          </ButtonLink>
        </div>
      </section>

      <section className={page.section} aria-labelledby="home-tools">
        <h2 id="home-tools">{t('home.toolsTitle')}</h2>
        <ul className={styles.features} role="list">
          {tools.map((item) => (
            <li key={item.to}>
              <Link to={item.to} className={styles.feature}>
                <span className={styles.featureIcon}>
                  <Icon name={item.icon} size={22} />
                </span>
                <h3>{t(item.labelKey)}</h3>
                <p>{t(`home.tools.${item.to.slice(1)}`)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
