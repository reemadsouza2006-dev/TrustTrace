import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from './translations.js';

const STORAGE_KEY = 'trusttrace.lang';
const VALID_LANGS = new Set(['en', 'hi', 'kn']);

export function getInitialLang() {
  try {
    const saved = typeof window !== 'undefined' ? window.localStorage?.getItem(STORAGE_KEY) : null;
    return VALID_LANGS.has(saved) ? saved : 'en';
  } catch {
    return 'en';
  }
}

export function translate(lang, key, vars = {}) {
  const dict = TRANSLATIONS[VALID_LANGS.has(lang) ? lang : 'en'] || TRANSLATIONS.en;
  let str = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  if (vars && typeof str === 'string') {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v ?? ''));
    }
  }
  return str;
}

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (key, vars) => translate('en', key, vars),
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLang);

  const setLang = useCallback((next) => {
    const safe = VALID_LANGS.has(next) ? next : 'en';
    setLangState(safe);
    try {
      window.localStorage?.setItem(STORAGE_KEY, safe);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const t = useCallback((key, vars) => translate(lang, key, vars), [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useT() {
  return useContext(LanguageContext);
}
