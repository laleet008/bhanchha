import { useTranslation } from 'react-i18next';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Button, ButtonLink } from '@/components/Button/Button';
import { ErrorState } from '@/components/States/States';

/** Shown when a route throws, including when a lazy chunk fails to load. */
export function RouteError() {
  const { t } = useTranslation();
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : undefined;
  return (
    <div className="container" style={{ paddingBlock: 'var(--space-6)' }}>
      <ErrorState
        title={t('state.routeErrorTitle')}
        message={message ?? t('state.errorMessage')}
        actions={
          <>
            <Button
              variant="primary"
              icon="reset"
              onClick={() => window.location.reload()}
            >
              {t('state.reload')}
            </Button>
            <ButtonLink to="/" icon="home">
              {t('nav.home')}
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
