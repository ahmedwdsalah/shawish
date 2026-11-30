import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ar from './ar';
import en from './en';

export const supportedLocales = ['en', 'ar'] as const;
export type AppLocale = (typeof supportedLocales)[number];

export const localeDirection: Record<AppLocale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  ar: 'rtl',
};

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      ar: { translation: ar },
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });
}

export function isRtlLocale(locale?: string): boolean {
  return locale ? localeDirection[locale as AppLocale] === 'rtl' : false;
}

export default i18n;
