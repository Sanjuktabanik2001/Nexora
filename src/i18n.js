import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enTranslation from './locales/en/en.json';
import esTranslation from './locales/es/es.json';

i18n
  .use(LanguageDetector)       // auto-detects browser language
  .use(initReactI18next)       // connects to React
  .init({
    resources: {
      en: { translation: enTranslation },
      es: { translation: esTranslation },
    },
    fallbackLng: 'en',         // default language if detection fails
    interpolation: {
      escapeValue: false,      // React already escapes values
    },
    detection: {
      order: ['localStorage', 'navigator'], // check localStorage first, then browser
      cacheUserLanguage: true,              // remember user's choice
    },
  });

export default i18n;
