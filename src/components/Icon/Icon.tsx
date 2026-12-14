import type { SVGProps } from 'react';

/**
 * A small hand-drawn line icon set on a 24px grid. Each entry is a list of
 * SVG path `d` strings drawn with `currentColor` strokes.
 */
const ICONS = {
  search: ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z', 'm15.5 15.5 5 5'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  heart: [
    'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z',
  ],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
  flame: [
    'M12 21c3.6 0 6-2.4 6-5.8 0-3.6-2.6-5.2-3.6-8.7-.3-1-.9-2.2-2.4-3.5.2 2.5-1.2 4-2.6 5.5C7.9 10.1 6 12 6 15.2 6 18.6 8.4 21 12 21Z',
    'M12 21c-1.7 0-2.8-1.1-2.8-2.6 0-1.8 1.6-2.7 2.3-4.4.9 1.1 3.3 2.4 3.3 4.4 0 1.5-1.1 2.6-2.8 2.6Z',
  ],
  users: [
    'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
    'M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5',
    'M16 4.3a3.5 3.5 0 0 1 0 6.4',
    'M18 14.8c2 .7 3.2 2.4 3.5 5.2',
  ],
  chevronDown: ['m6 9 6 6 6-6'],
  chevronUp: ['m6 15 6-6 6 6'],
  chevronLeft: ['m15 6-6 6 6 6'],
  chevronRight: ['m9 6 6 6-6 6'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  trash: ['M4 7h16', 'M10 11v6', 'M14 11v6', 'M6 7l1 13h10l1-13', 'M9 7V4h6v3'],
  check: ['m5 12.5 4.5 4.5L19 7.5'],
  print: [
    'M7 9V3h10v6',
    'M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2',
    'M7 14h10v7H7z',
  ],
  share: [
    'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    'M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    'M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    'm8.6 13.5 6.8 4',
    'm15.4 6.5-6.8 4',
  ],
  timer: ['M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'M12 9v4l2 2', 'M10 2h4'],
  play: ['M7 4.5v15l12-7.5Z'],
  pause: ['M8 5v14', 'M16 5v14'],
  reset: ['M4 12a8 8 0 1 0 2.3-5.7', 'M4 4v4h4'],
  calendar: [
    'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z',
    'M4 10h16',
    'M8 2v4',
    'M16 2v4',
  ],
  cart: [
    'M3 4h2l2.4 11h10.2L20 7H6.2',
    'M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    'M17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
  ],
  sun: [
    'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    'M12 2v2',
    'M12 20v2',
    'm4.9 4.9 1.4 1.4',
    'm17.7 17.7 1.4 1.4',
    'M2 12h2',
    'M20 12h2',
    'm4.9 19.1 1.4-1.4',
    'm17.7 6.3 1.4-1.4',
  ],
  moon: ['M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z'],
  globe: [
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
    'M3 12h18',
    'M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z',
  ],
  filter: ['M4 5h16', 'M7 12h10', 'M10 19h4'],
  sort: ['M7 4v16', 'm4 7 3-3 3 3', 'M17 20V4', 'm14 17 3 3 3-3'],
  star: [
    'm12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z',
  ],
  download: ['M12 3v12', 'm7 10 5 5 5-5', 'M4 20h16'],
  upload: ['M12 15V3', 'm7 8 5-5 5 5', 'M4 20h16'],
  edit: ['M4 20h4L19 9l-4-4L4 16Z', 'm13.5 6.5 4 4'],
  compare: ['M8 3v18', 'M16 3v18', 'M3 8h5', 'M16 16h5'],
  leaf: ['M5 19c0-8 5-13 15-14-.5 9.5-5.5 15-14 15', 'M5 19c3-4 6-6.5 9-8'],
  home: ['M4 11 12 4l8 7', 'M6 9.5V20h12V9.5'],
  book: [
    'M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5Z',
    'M5 19.5A1.5 1.5 0 0 0 6.5 21H19',
  ],
  arrowLeft: ['M19 12H5', 'm11 6-6 6 6 6'],
  arrowRight: ['M5 12h14', 'm13 6 6 6-6 6'],
  pot: [
    'M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z',
    'M2 10h2',
    'M20 10h2',
    'M9 6c0-1 1-1 1-2',
    'M14 6c0-1 1-1 1-2',
  ],
  scale: ['M12 4v16', 'M5 20h14', 'M4 8h16', 'm4 8-2 5h4Z', 'm20 8-2 5h4Z'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 11v5', 'M12 8h.01'],
  alert: ['M12 3 2 20h20Z', 'M12 10v4', 'M12 17h.01'],
  wifiOff: [
    'M2 8.5a15 15 0 0 1 4.2-2.6',
    'M10.5 5a15 15 0 0 1 11.5 3.5',
    'M5 12a10 10 0 0 1 4-2.2',
    'M15 10.2a10 10 0 0 1 4 1.8',
    'M8.5 15.5a5 5 0 0 1 7 0',
    'M12 19h.01',
    'm3 3 18 18',
  ],
  grip: [
    'M9 6h.01',
    'M15 6h.01',
    'M9 12h.01',
    'M15 12h.01',
    'M9 18h.01',
    'M15 18h.01',
  ],
  copy: [
    'M9 9h11v11H9Z',
    'M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
  ],
  external: [
    'M14 4h6v6',
    'm20 4-9 9',
    'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  ],
  sparkle: [
    'M12 3v4',
    'M12 17v4',
    'M3 12h4',
    'M17 12h4',
    'm6 6 2.5 2.5',
    'm15.5 15.5 2.5 2.5',
    'm6 18 2.5-2.5',
    'm15.5 8.5 2.5-2.5',
  ],
  note: ['M5 3h10l4 4v14H5Z', 'M14 3v5h5', 'M8 13h8', 'M8 17h5'],
  folder: [
    'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z',
  ],
} as const satisfies Record<string, readonly string[]>;

export type IconName = keyof typeof ICONS;

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
  /** When set the icon is announced; otherwise it is hidden from assistive tech. */
  label?: string;
  filled?: boolean;
}

export function Icon({
  name,
  size = 20,
  label,
  filled = false,
  ...rest
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    >
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
