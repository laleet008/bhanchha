import type { TFunction } from 'i18next';

/** "45 min", "2 h", "1 h 30 min", in the interface language. */
export function formatMinutes(minutes: number, t: TFunction): string {
  const whole = Math.round(minutes);
  if (whole < 60) return t('time.minutes', { count: whole });
  const hours = Math.floor(whole / 60);
  const rest = whole % 60;
  if (rest === 0) return t('time.hours', { count: hours });
  return t('time.hoursMinutes', { hours, minutes: rest });
}

/** Locale-aware number formatting for the current interface language. */
export function formatNumber(
  value: number,
  language: string,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(language, options).format(value);
}
