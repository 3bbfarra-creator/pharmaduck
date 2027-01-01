import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import QuackDuck from '@/components/QuackDuck.jsx';
import { duckOpen } from '@/lib/duck';
import { useAccount } from '@/lib/account';
import { flyFrom, loadQuack, noIcon } from '@/lib/quackFly';

/* «اسأل البطة» (2026-12-20): the floating button. It opens the chat page /ask-duck (pages/DuckChatPage.jsx) and tells it
   which page it came from, so the search leans to that challenge and «رجوع» goes back there.
   The jump from it to his screen is components/QuackStage.jsx; the pages without it: noIcon() in lib/quackFly.js.
   Who sees it: the owner's switch on /dev/quack (lib/duck.js duckOpen). */

export default function DuckAsk() {
  const { t } = useLanguage();
  const loc = useLocation();
  const navigate = useNavigate();
  const acct = useAccount();
  // the owner's switch on /dev: developers, the first accounts, or everyone
  const [open, setOpen] = useState(false), who = (acct && acct.token) || '';
  useEffect(() => {
    const ask = () => { if (!document.hidden) duckOpen().then(setOpen).catch(() => {}); };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => document.removeEventListener('visibilitychange', ask);
  }, [who, loc.pathname]);
  // his page's code comes while the browser is idle, so it is here at the press
  useEffect(() => {
    if (!open) return undefined;
    if (!window.requestIdleCallback) { const id = setTimeout(loadQuack, 2500); return () => clearTimeout(id); }
    const id = window.requestIdleCallback(loadQuack);
    return () => window.cancelIdleCallback(id);
  }, [open]);
  if (!open || noIcon(loc.pathname)) return null;
  return createPortal(
    <button type="button" className="pd-dk-fab" onPointerDown={loadQuack} onClick={(e) => { flyFrom(e.currentTarget); navigate('/ask-duck', { state: { from: loc.pathname + loc.search } }); }} aria-label={t('duck.title')} title={t('duck.title')}>
      <QuackDuck size={40} />
    </button>,
    document.body,
  );
}
