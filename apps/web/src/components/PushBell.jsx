import React from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { usePush, usePushNews, pushAvailable, openPushPanel } from '@/lib/push';

/* 🔔 next to the theme switch (2026-11-28): opens «الإشعارات» (the list + on/off, components/PushPanel.jsx).
   Filled while notifications are on; a number for unread news, or a small dot while they are off. */
export default function PushBell() {
  const { t } = useLanguage();
  const st = usePush();
  const { unread } = usePushNews();
  if (!pushAvailable) return null;
  const label = t('pd.push.title') + (unread ? ' · ' + String(t('pd.push.unread')).replace('{n}', unread) : '');
  return (
    <button type="button" className={`pd-push fd ${st}`} style={{ animationDelay: '.13s' }} onClick={openPushPanel} aria-label={label} title={label}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill={st === 'on' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        {st === 'blocked' && <path d="M3 3l18 18" />}
      </svg>
      {unread > 0 ? <b>{unread > 9 ? '9+' : unread}</b> : (st === 'off' && <i aria-hidden="true" />)}
    </button>
  );
}
