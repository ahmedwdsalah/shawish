import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useSession } from '@/data/store';
import { isRtlLocale, localeDirection, type AppLocale } from '@/i18n';

export function useLocale() {
  const locale = useSession((s) => s.locale) as AppLocale;
  const setLocale = useSession((s) => s.setLocale);
  const { i18n } = useTranslation();

  useEffect(() => {
    if (i18n.language !== locale) {
      void i18n.changeLanguage(locale);
    }
  }, [i18n, locale]);

  const direction = localeDirection[locale] ?? 'ltr';
  return { locale, setLocale, direction, isRTL: direction === 'rtl' };
}

export function useIsRTL() {
  const locale = useSession((s) => s.locale);
  return isRtlLocale(locale);
}
