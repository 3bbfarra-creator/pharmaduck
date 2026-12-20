import React from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageCircleQuestion } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage.jsx';

/* «اسأل البطة» (2026-12-20): the floating button. It opens the chat page /ask-duck (pages/DuckChatPage.jsx) and tells it
   which page it came from, so the search leans to that challenge and «رجوع» goes back there.
   Only on the test site and in local dev for now (App.jsx SHOW_DUCK). */

const SKIP = /^\/(dev|admin|account|fun|c\/|ge-demo|ask-duck)/;

export default function DuckAsk() {
  const { t } = useLanguage();
  const loc = useLocation();
  const navigate = useNavigate();
  if (SKIP.test(loc.pathname)) return null;
  return createPortal(
    <button type="button" className="pd-dk-fab" onClick={() => navigate('/ask-duck', { state: { from: loc.pathname + loc.search } })} aria-label={t('duck.title')}>
      <MessageCircleQuestion size={20} aria-hidden="true" /><span>{t('duck.title')}</span>
    </button>,
    document.body,
  );
}
