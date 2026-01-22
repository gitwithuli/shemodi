import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

export const locales = ['ka', 'tr', 'ru', 'az', 'en', 'hy'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'ka';

export const localeNames: Record<Locale, string> = {
  ka: 'ქართული',
  tr: 'Türkçe',
  ru: 'Русский',
  az: 'Azərbaycan',
  en: 'English',
  hy: 'Հայdelays',
};

export const localeFlags: Record<Locale, string> = {
  ka: '🇬🇪',
  tr: '🇹🇷',
  ru: '🇷🇺',
  az: '🇦🇿',
  en: '🇬🇧',
  hy: '🇦🇲',
};

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale;

  if (!locale || !locales.includes(locale as Locale)) {
    notFound();
  }

  return {
    locale,
    messages: (await import(`./locales/${locale}.json`)).default,
  };
});
