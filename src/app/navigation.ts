import type { IconName } from '@/components/Icon/Icon';

export interface NavItem {
  to: string;
  labelKey: string;
  icon: IconName;
  /** Primary items appear directly in the header on wide screens. */
  primary: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/search', labelKey: 'nav.search', icon: 'search', primary: true },
  {
    to: '/settings',
    labelKey: 'nav.settings',
    icon: 'sparkle',
    primary: false,
  },
  { to: '/about', labelKey: 'nav.about', icon: 'info', primary: false },
];
