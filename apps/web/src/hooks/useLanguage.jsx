import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../i18n/translations';
import { readGender, genderText } from '../lib/gender';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('language') || 'ar';
  });

  // دكتور / دكتورة: texts with [male|female] follow the student's choice
  const [gender, setGender] = useState(readGender);
  useEffect(() => {
    const on = (e) => setGender(String(e.detail || ''));
    window.addEventListener('pd:gender', on);
    return () => window.removeEventListener('pd:gender', on);
  }, []);

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key) => {
    const keys = key.split('.');
    let value = translations[language];
    for (const k of keys) {
      if (value && value[k] !== undefined) {
        value = value[k];
      } else {
        return key; // fallback to key if not found
      }
    }
    return genderText(value, gender);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, gender }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);