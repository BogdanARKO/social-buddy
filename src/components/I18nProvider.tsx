import React, { useState, useEffect, useCallback } from 'react';
import { I18nContext, LANGUAGES, LanguageOption, TRANSLATIONS, TranslationKey } from '../i18n';
import { CORE_LOCALES } from '../locales/core';

const LANG_STORAGE_KEY = 'social-buddy-lang';

function isValidLang(code: string | null): code is LanguageOption['code'] {
  return Boolean(code && LANGUAGES.some((l) => l.code === code));
}

function getInitialLang(): LanguageOption['code'] {
  if (typeof window !== 'undefined') {
    try {
      const urlParam = new URLSearchParams(window.location.search).get('lang');
      if (isValidLang(urlParam)) return urlParam;
    } catch {
      // ignore URL issues
    }
  }
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (isValidLang(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'de';
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageOption['code']>(getInitialLang);

  const opt = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
  const isRtl = Boolean(opt.rtl);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.title = CORE_LOCALES[lang].pageTitle;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang, isRtl]);

  const setLang = useCallback((code: LanguageOption['code']) => {
    if (!isValidLang(code)) return;
    const nextOpt = LANGUAGES.find((l) => l.code === code);
    document.documentElement.lang = code;
    document.documentElement.dir = nextOpt?.rtl ? 'rtl' : 'ltr';
    document.title = CORE_LOCALES[code].pageTitle;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, code);
    } catch {
      // ignore
    }
    setLangState(code);
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.de[key] ?? key;
    },
    [lang],
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t, isRtl }}>
      {children}
    </I18nContext.Provider>
  );
}
