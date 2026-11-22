import React from 'react';
import { useLanguage } from '@/hooks/useLanguage';

const FooterNotices = () => {
  const { t } = useLanguage();
  return (
    <div className="text-center text-xs text-muted-foreground space-y-2 opacity-60">
      <p>{t('footer.notice1')}</p>
      <p>{t('footer.notice2')}</p>
    </div>
  );
};

export default FooterNotices;