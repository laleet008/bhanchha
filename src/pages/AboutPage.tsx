import { useTranslation } from 'react-i18next';
import { PageMeta } from '@/components/PageMeta/PageMeta';
import styles from './Page.module.css';

const SECTIONS = ['data', 'diet', 'nutrition', 'privacy', 'access'] as const;

export default function AboutPage() {
  const { t } = useTranslation();
  return (
    <div className={`container ${styles.page}`}>
      <PageMeta
        title={t('about.title')}
        description={t('about.lede')}
        path="/about"
      />
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t('app.name')}</p>
        <h1 className={styles.title}>{t('about.title')}</h1>
        <p className={styles.lede}>{t('about.lede')}</p>
      </header>
      <div className={styles.prose}>
        {SECTIONS.map((section) => (
          <section key={section} aria-labelledby={`about-${section}`}>
            <h2 id={`about-${section}`}>{t(`about.${section}.title`)}</h2>
            <p>{t(`about.${section}.body`)}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
