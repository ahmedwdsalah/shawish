import type { AppLocale } from '@/i18n';

const tags: Record<AppLocale, string> = {
  en: 'en-GB',
  ar: 'ar-u-nu-latn',
};

const tag = (locale: AppLocale) => tags[locale] ?? tags.en;

export function formatDate(value?: string, locale: AppLocale = 'en', style: 'short' | 'medium' | 'long' = 'medium') {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const options: Intl.DateTimeFormatOptions =
    style === 'short'
      ? { day: '2-digit', month: '2-digit', year: 'numeric' }
      : style === 'long'
        ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
        : { day: 'numeric', month: 'short', year: 'numeric' };
  return new Intl.DateTimeFormat(tag(locale), options).format(date);
}

export function formatTime(value?: string, locale: AppLocale = 'en') {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(tag(locale), { hour: '2-digit', minute: '2-digit' }).format(date);
}

export function formatMonthYear(value: Date, locale: AppLocale = 'en') {
  return new Intl.DateTimeFormat(tag(locale), { month: 'long', year: 'numeric' }).format(value);
}

export function formatWeekday(value: Date, locale: AppLocale = 'en') {
  return new Intl.DateTimeFormat(tag(locale), { weekday: 'short' }).format(value);
}

export function formatNumber(value: number, locale: AppLocale = 'en') {
  return new Intl.NumberFormat(tag(locale)).format(value);
}

export function formatMoney(value: number, locale: AppLocale = 'en') {
  return new Intl.NumberFormat(tag(locale), {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatBytes(bytes: number, locale: AppLocale = 'en') {
  if (bytes < 1024) return `${formatNumber(bytes, locale)} B`;
  if (bytes < 1024 * 1024) return `${formatNumber(Math.round(bytes / 1024), locale)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export type RelativeUnit = 'now' | 'minutes' | 'hours' | 'days';

export function relativeBucket(value: string): { unit: RelativeUnit; count: number } {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return { unit: 'now', count: 0 };
  if (minutes < 60) return { unit: 'minutes', count: minutes };
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return { unit: 'hours', count: hours };
  return { unit: 'days', count: Math.floor(hours / 24) };
}

export function startOfDay(value: Date) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function dayDiff(value: string) {
  const today = startOfDay(new Date()).getTime();
  const target = startOfDay(new Date(value)).getTime();
  return Math.round((target - today) / 86_400_000);
}

export function dueState(value: string): 'overdue' | 'today' | 'soon' | 'later' {
  const diff = dayDiff(value);
  if (diff < 0) return 'overdue';
  if (diff === 0) return 'today';
  if (diff <= 2) return 'soon';
  return 'later';
}

export function initials(first?: string, last?: string) {
  return `${(first ?? '').charAt(0)}${(last ?? '').charAt(0)}`.toUpperCase();
}

export function percent(part: number, total: number) {
  if (!total) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}

export function monthGrid(base: Date, locale: AppLocale = 'en') {
  const first = new Date(base.getFullYear(), base.getMonth(), 1);
  const offsetMonday = (first.getDay() + 6) % 7;
  const start = new Date(first);
  start.setDate(first.getDate() - offsetMonday);
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return {
      date,
      key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
      inMonth: date.getMonth() === base.getMonth(),
      label: date.getDate().toString(),
      weekday: formatWeekday(date, locale),
    };
  });
}

export function truncate(value: string, max = 80) {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}
