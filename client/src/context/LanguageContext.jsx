import React, { createContext, useContext, useState } from 'react';
import translations from '../i18n/translations';

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(
    localStorage.getItem('wm_lang') || 'en'
  );

  const switchLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('wm_lang', lang);
  };

  const t = (key) => {
    const val = translations[language]?.[key];
    if (!val) {
      const fallback = translations['en']?.[key];
      return fallback || key;
    }
    return val;
  };

  return (
    <LanguageContext.Provider value={{ language, switchLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);