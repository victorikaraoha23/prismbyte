export const locales = ['es', 'pt-BR', 'fr', 'de', 'ja'] as const;

export type Locale = (typeof locales)[number];
export type LocaleCode = 'en' | Locale;

export const localeDetails: Record<Locale, { label: string; nativeLabel: string; htmlLang: string }> = {
  es: { label: 'Spanish', nativeLabel: 'Español', htmlLang: 'es' },
  'pt-BR': { label: 'Brazilian Portuguese', nativeLabel: 'Português (Brasil)', htmlLang: 'pt-BR' },
  fr: { label: 'French', nativeLabel: 'Français', htmlLang: 'fr' },
  de: { label: 'German', nativeLabel: 'Deutsch', htmlLang: 'de' },
  ja: { label: 'Japanese', nativeLabel: '日本語', htmlLang: 'ja' },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function localePath(locale: Locale, path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `/${locale.toLowerCase()}${normalized.endsWith('/') ? normalized : `${normalized}/`}`;
}
