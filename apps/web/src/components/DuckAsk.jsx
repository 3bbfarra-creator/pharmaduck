import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import QuackDuck from '@/components/QuackDuck.jsx';
import { duckOpen } from '@/lib/duck';
import { useAccount } from '@/lib/account';

/* «اسأل البطة» (2026-12-20): the floating button. It opens the chat page /ask-duck (pages/DuckChatPage.jsx) and tells it
   which page it came from, so the search leans to that challenge and «رجوع» goes back there.
   Not on /ecg: it covered the strip's buttons (owner, 2026-12-23).
   Only on the test site and in local dev for now (App.jsx SHOW_DUCK). */

const SKIP = /^\/(dev|admin|account|fun|c\/|ge-demo|ask-duck|ecg)/;

export default function DuckAsk() {
  const { t } = useLanguage();
  const loc = useLocation();
  const navigate = useNavigate();
  const acct = useAccount();
  // the owner's switch on /dev: developers, the first accounts, or everyone
  const [open, setOpen] = useState(false), who = (acct && acct.token) || '';
  useEffect(() => { duckOpen().then(setOpen).catch(() => {}); }, [who]);
  if (!open || SKIP.test(loc.pathname)) return null;
  return createPortal(
    <button type="button" className="pd-dk-fab" onClick={() => navigate('/ask-duck', { state: { from: loc.pathname + loc.search } })} aria-label={t('duck.title')} title={t('duck.title')}>
      <QuackDuck size={40} />
    </button>,
    document.body,
  );
}
