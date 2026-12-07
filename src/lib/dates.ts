import type { Locale } from './locale';

// Fixed tables instead of Intl: output must not depend on the runtime's ICU data.
const MONTHS: Record<Locale, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};

const PRESENT: Record<Locale, string> = { en: 'Present', es: 'Actualidad' };

/** Formats a `YYYY-MM` value, e.g. `2021-07` → `Jul 2021`. */
export const formatYearMonth = (value: string, locale: Locale): string => {
  const [year, month] = value.split('-');
  return `${MONTHS[locale][Number(month) - 1]} ${year}`;
};

export const formatPeriod = (start: string, end: string | null, locale: Locale): string =>
  `${formatYearMonth(start, locale)} — ${end ? formatYearMonth(end, locale) : PRESENT[locale]}`;

/** Sort comparator: most recent `start` first. `YYYY-MM` sorts lexicographically. */
export const byStartDesc = (a: { start: string }, b: { start: string }): number =>
  b.start.localeCompare(a.start);
