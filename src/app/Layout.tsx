import { Suspense, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useLocation, useNavigation } from 'react-router';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/States/States';
import { ToastRegion } from '@/components/Toast/ToastRegion';
import { useApplySettings } from '@/features/settings/useApplySettings';
import { useOnlineStatus } from '@/lib/useOnlineStatus';
import { Header } from './Header';
import styles from './Layout.module.css';

/**
 * Moves focus to <main> after client-side navigation so keyboard and screen
 * reader users start at the new page content, not the old link.
 */
function useFocusMainOnNavigate() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return mainRef;
}

export function Layout() {
  const { t } = useTranslation();
  useApplySettings();
  const online = useOnlineStatus();
  const navigation = useNavigation();
  const mainRef = useFocusMainOnNavigate();

  return (
    <div className={styles.shell}>
      <a className={`${styles.skip} no-print`} href="#main">
        {t('nav.skip')}
      </a>
      {navigation.state === 'loading' && (
        <div className={styles.progress} aria-hidden="true" />
      )}
      <Header />
      {!online && (
        <p className={styles.offline} role="status">
          <Icon name="wifiOff" size={16} />
          {t('state.offlineBanner')}
        </p>
      )}
      <main id="main" ref={mainRef} tabIndex={-1} className={styles.main}>
        <Suspense fallback={<LoadingState />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className={`${styles.footer} no-print`}>
        <div className={`container ${styles.footerInner}`}>
          <p>{t('footer.note')}</p>
          <ul className={styles.footerLinks} role="list">
            <li>
              <Link to="/about">{t('nav.about')}</Link>
            </li>
            <li>
              <Link to="/settings">{t('nav.settings')}</Link>
            </li>
          </ul>
        </div>
      </footer>
      <ToastRegion />
    </div>
  );
}
