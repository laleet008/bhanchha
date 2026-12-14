import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { ButtonLink } from '@/components/Button/Button';
import { EmptyState } from '@/components/States/States';
import { PageMeta } from '@/components/PageMeta/PageMeta';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  return (
    <div className="container">
      <PageMeta title={t('notFound.title')} />
      <h1 className="visually-hidden">{t('notFound.title')}</h1>
      <EmptyState
        icon="pot"
        title={t('notFound.heading')}
        message={t('notFound.message', { path: pathname })}
        actions={
          <>
            <ButtonLink to="/" variant="primary" icon="home">
              {t('nav.home')}
            </ButtonLink>
            <ButtonLink to="/search" icon="search">
              {t('notFound.search')}
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
