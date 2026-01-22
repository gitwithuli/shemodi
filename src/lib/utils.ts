import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency: string = 'USD'): string {
  const symbols: Record<string, string> = {
    TRY: '₺',
    AZN: '₼',
    AMD: '֏',
    USD: '$',
    EUR: '€',
    GEL: '₾',
  };

  const formatted = price.toLocaleString('en-US');

  return `${formatted} ${symbols[currency] || currency}`;
}

export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getLocalizedField<T extends Record<string, unknown>>(
  item: T,
  field: string,
  locale: string
): string {
  const localeMap: Record<string, string> = {
    ka: 'Ka',
    tr: 'Tr',
    az: 'Az',
    en: 'En',
    hy: 'Hy',
  };

  const suffix = localeMap[locale] || 'Tr';
  const localizedKey = `${field}${suffix}` as keyof T;
  const fallbackKey = `${field}Tr` as keyof T;

  return (item[localizedKey] as string) || (item[fallbackKey] as string) || '';
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function timeAgo(date: Date | string, locale: string = 'tr'): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  const translations: Record<string, { today: string; yesterday: string; daysAgo: string; weeksAgo: string; monthsAgo: string; yearsAgo: string }> = {
    ka: { today: 'დღეს', yesterday: 'გუშინ', daysAgo: 'დღის წინ', weeksAgo: 'კვირის წინ', monthsAgo: 'თვის წინ', yearsAgo: 'წლის წინ' },
    tr: { today: 'Bugün', yesterday: 'Dün', daysAgo: 'gün önce', weeksAgo: 'hafta önce', monthsAgo: 'ay önce', yearsAgo: 'yıl önce' },
    az: { today: 'Bu gün', yesterday: 'Dünən', daysAgo: 'gün əvvəl', weeksAgo: 'həftə əvvəl', monthsAgo: 'ay əvvəl', yearsAgo: 'il əvvəl' },
    en: { today: 'Today', yesterday: 'Yesterday', daysAgo: 'days ago', weeksAgo: 'weeks ago', monthsAgo: 'months ago', yearsAgo: 'years ago' },
    hy: { today: 'Aysor', yesterday: 'Yerek', daysAgo: 'or araj', weeksAgo: 'shabat araj', monthsAgo: 'amis araj', yearsAgo: 'tari araj' },
  };

  const t = translations[locale] || translations.tr;

  if (diffDays === 0) return t.today;
  if (diffDays === 1) return t.yesterday;
  if (diffDays < 7) return `${diffDays} ${t.daysAgo}`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} ${t.weeksAgo}`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} ${t.monthsAgo}`;
  return `${Math.floor(diffDays / 365)} ${t.yearsAgo}`;
}
