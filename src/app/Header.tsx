import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useLocation } from 'react-router';
import { Button } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { LogoMark } from '@/components/Logo/Logo';
import { useResolvedTheme } from '@/features/settings/useApplySettings';
import { useNewSearchHref } from '@/features/search/useNewSearch';
import { useSettingsStore } from '@/features/settings/settingsStore';
import styles from './Header.module.css';
import { NAV_ITEMS } from './navigation';

export function Header() {
  const { t } = useTranslation();
  const location = useLocation();
  // The menu remembers the path it was opened on, so navigating closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const menuOpen = openedOn === location.pathname;
  const menuId = useId();
  const resolvedTheme = useResolvedTheme();
  const setTheme = useSettingsStore((state) => state.setTheme);

  const newSearch = useNewSearchHref();
  const hrefOf = (to: string) => (to === '/search' ? newSearch : to);
  const primary = NAV_ITEMS.filter((item) => item.primary);
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';

  return (
    <header className={`${styles.header} no-print`}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand}>
          <LogoMark />
          <span>
            {t('app.name')}{' '}
            <span className={styles.brandNative} lang="ne">
              भान्छा
            </span>
          </span>
        </Link>
        <nav className={styles.primaryNav} aria-label={t('nav.primary')}>
          <ul className={styles.primaryList} role="list">
            {primary.map((item) => (
              <li key={item.to}>
                <NavLink to={hrefOf(item.to)} className={styles.link}>
                  <Icon name={item.icon} size={18} />
                  {t(item.labelKey)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.tools}>
          <Button
            variant="ghost"
            icon={resolvedTheme === 'dark' ? 'sun' : 'moon'}
            label={t(`settings.switchTo.${nextTheme}`)}
            onClick={() => setTheme(nextTheme)}
          />
          <Button
            variant="ghost"
            icon={menuOpen ? 'close' : 'menu'}
            label={t('nav.menu')}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setOpenedOn(menuOpen ? null : location.pathname)}
          />
        </div>
      </div>
      <div id={menuId} className={styles.menuPanel} hidden={!menuOpen}>
        <nav className="container" aria-label={t('nav.all')}>
          <ul className={styles.menuList} role="list">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={hrefOf(item.to)} className={styles.link}>
                  <Icon name={item.icon} size={18} />
                  {t(item.labelKey)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
