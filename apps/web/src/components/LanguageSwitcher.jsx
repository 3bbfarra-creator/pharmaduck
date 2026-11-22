import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { inventoryService } from '@/services/inventoryService';

const LanguageSwitcher = () => {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
    inventoryService.trackAction('lang_switch', 1);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors text-muted-foreground hover:text-primary hover:bg-accent/50"
      title={language === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
    >
      <Globe size={20} className="mr-1" />
      <span className="text-sm font-bold uppercase">{language === 'ar' ? 'EN' : 'AR'}</span>
    </button>
  );
};

export default LanguageSwitcher;