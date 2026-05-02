import en from './en.json';
import ar from './ar.json';

export type Locale = 'en' | 'ar';
export type TranslationKeys = typeof en;

const translations: Record<Locale, TranslationKeys> = { en, ar };

export function t(locale: Locale, path: string): string {
  const keys = path.split('.');
  let result: unknown = translations[locale];
  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = (result as Record<string, unknown>)[key];
    } else {
      return path;
    }
  }
  return typeof result === 'string' ? result : path;
}

export function getDirection(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

export function isRTL(locale: Locale): boolean {
  return locale === 'ar';
}
