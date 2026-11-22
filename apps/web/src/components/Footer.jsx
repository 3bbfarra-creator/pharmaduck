import React from 'react';
import EditableText from './EditableText';
import { useLanguage } from '@/hooks/useLanguage';

const Footer = () => {
  const { t } = useLanguage();
  return (
    <footer className="pd pd-footer">
      <div className="foot">
        <p>
          <EditableText contentKey="footer_copyright" defaultText="مقدم لكم من شعبة الأحزان 103- جامعة فلسطين-غزة" />
        </p>
        <p>
          {t('pd.footer.contact')}{' '}
          <a className="mail" href="mailto:PharmaDuck7@hotmail.com" dir="ltr">PharmaDuck7@hotmail.com</a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
