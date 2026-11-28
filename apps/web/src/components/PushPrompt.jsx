import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { usePush, usePushNews, pushAvailable, tapPush } from '@/lib/push';

/* «معلومة صيدلانية سريعة في جيبك» (2026-11-28, from Abdulrahman's design): the invite to turn on the 8-hour tips.
   Opens by itself once on the home page, 6 s after it loads, when notifications are off (or on an iPhone tab that has to be
   added to the Home Screen first) and no other window is open; «لاحقاً» or ✕ keeps it away for 14 days.
   The preview card shows the newest tip already sent, or a sample from the interaction game's checked data. */

const KEY = 'pdx_push_prompt', DAYS = 14;
const dismissedRecently = () => { try { return Date.now() - (+localStorage.getItem(KEY) || 0) < DAYS * 864e5; } catch (e) { return true; } };
const dismiss = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* ignore */ } };

const CSS = `
.ppr-ov{position:fixed;inset:0;z-index:130;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,4,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:pdDimIn .3s ease both}
.ppr-modal{position:relative;width:100%;max-width:430px;max-height:calc(100dvh - 32px);overflow-y:auto;padding:24px 22px 20px;border-radius:24px;color:#E8F5EE;
  background:linear-gradient(165deg,#10201a 0%,#0a1510 100%);border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 48px -12px rgba(0,0,0,.75),0 0 0 1px rgba(52,211,153,.1);
  animation:ppUp .35s cubic-bezier(.16,1,.3,1) both}
@keyframes ppUp{from{transform:translateY(16px) scale(.97);opacity:0}to{transform:none;opacity:1}}
html.pd-light .ppr-modal{color:#0B2A1C;background:linear-gradient(165deg,#fff,#F3FAF6);border-color:rgba(11,42,28,.1)}
.pd .ppr-close{position:absolute;top:16px;inset-inline-end:16px;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-size:15px;opacity:.7;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
.ppr-badge{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.ppr-ring{position:relative;width:50px;height:50px;border-radius:15px;display:grid;place-items:center;flex:none;color:#34d399;background:rgba(52,211,153,.12);border:1px solid rgba(52,211,153,.3);box-shadow:0 0 24px rgba(52,211,153,.18)}
.ppr-pulse{position:absolute;top:9px;inset-inline-end:10px;width:9px;height:9px;border-radius:50%;background:#34d399;animation:ppPulse 2s infinite}
@keyframes ppPulse{0%{box-shadow:0 0 0 0 rgba(52,211,153,.65)}70%{box-shadow:0 0 0 7px rgba(52,211,153,0)}100%{box-shadow:0 0 0 0 rgba(52,211,153,0)}}
@media (prefers-reduced-motion: reduce){.ppr-pulse{animation:none}}
.ppr-pill{font-size:12.5px;font-weight:700;color:#34d399;background:rgba(52,211,153,.1);border:1px solid rgba(52,211,153,.25);padding:4px 12px;border-radius:999px}
html.pd-light .ppr-pill,html.pd-light .ppr-ring{color:#047857}
.ppr-modal h3{margin:0 0 8px;font-size:20px;font-weight:800;line-height:1.35}
.ppr-sub{margin:0 0 16px;font-size:14px;line-height:1.7;opacity:.75}
.ppr-card{padding:12px 14px;margin-bottom:16px;border-radius:15px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09)}
html.pd-light .ppr-card{background:#fff;border-color:rgba(11,42,28,.09)}
.ppr-card-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px;opacity:.7}
.ppr-card-h span:first-child{display:flex;align-items:center;gap:6px;font-weight:700}
.ppr-card-h img{width:18px;height:18px;border-radius:5px}
.ppr-card b{display:block;font-size:13.5px;margin-bottom:3px}
.ppr-card p{margin:0;font-size:13px;line-height:1.6;opacity:.75}
.ppr-ios{padding:12px 14px;margin-bottom:16px;border-radius:15px;font-size:13.5px;line-height:1.7;background:rgba(56,189,248,.08);border:1px solid rgba(56,189,248,.25)}
.ppr-ios strong{color:#7dd3fc}html.pd-light .ppr-ios strong{color:#0369a1}
.ppr-ios ol{margin:6px 0 0;padding-inline-start:20px}
.ppr-share{display:inline-grid;place-items:center;vertical-align:middle;margin-inline-start:4px;padding:2px 5px;border-radius:6px;color:#38bdf8;background:rgba(56,189,248,.18)}
.ppr-acts{display:flex;flex-direction:column;gap:8px}
.pd .ppr-go{width:100%;height:48px;border-radius:14px;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;gap:8px;color:#052e1c;background:linear-gradient(135deg,#34d399,#a3e635);box-shadow:0 8px 20px -6px rgba(52,211,153,.45)}
.pd .ppr-go:disabled{opacity:.7;cursor:wait}
.pd .ppr-later{width:100%;height:40px;border-radius:12px;font-size:13.5px;opacity:.65}
.ppr-note{margin:0 0 14px;font-size:13px;line-height:1.7;opacity:.8}
`;

const Bell = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

export default function PushPrompt({ auto }) {
  const { t, language } = useLanguage();
  const st = usePush();
  const { items } = usePushNews();
  const [open, setOpen] = useState(false);

  // once, on the home page, a few seconds after it loads
  useEffect(() => {
    if (!auto || !pushAvailable || dismissedRecently()) return undefined;
    const id = setTimeout(() => {
      const busy = document.querySelector('.pd-sheet-root, .ppr-ov, [role="dialog"][aria-modal="true"]');
      if (!busy && (st === 'off' || st === 'ios') && !dismissedRecently()) setOpen(true);
    }, 6000);
    return () => clearTimeout(id);
  }, [auto, st]);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener('pd:push-prompt', on);
    return () => window.removeEventListener('pd:push-prompt', on);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  if (!open) return null;

  function close() { dismiss(); setOpen(false); }
  const go = async () => {
    if (st === 'ios' || st === 'blocked') { close(); return; }
    await tapPush(t);
    dismiss();   // answered: don't ask again for 14 days, whatever the browser said
    setOpen(false);
  };
  const tip = items.find((x) => x.title) || { title: t('pd.push.sampleT'), body: t('pd.push.sampleB') };

  return createPortal(
    <div className="pd ppr-ov" dir={language === 'en' ? 'ltr' : 'rtl'} role="dialog" aria-modal="true" aria-labelledby="ppr-title" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <style>{CSS}</style>
      <div className="ppr-modal">
        <button type="button" className="ppr-close" onClick={close} aria-label={t('pd.menu.close')}>✕</button>
        <div className="ppr-badge">
          <span className="ppr-ring"><Bell size={26} /><span className="ppr-pulse" /></span>
          <span className="ppr-pill">{t('pd.push.pPill')}</span>
        </div>
        <h3 id="ppr-title">{t('pd.push.pTitle')}</h3>
        <p className="ppr-sub">{t('pd.push.pSub')}</p>
        <div className="ppr-card" aria-hidden="true">
          <div className="ppr-card-h"><span><img src="/icons/icon-192.png" alt="" />PharmaDuck</span><span>{t('pd.push.pNow')}</span></div>
          <b dir="auto">{tip.title}</b>
          {tip.body ? <p dir="auto">{tip.body}</p> : null}
        </div>
        {st === 'ios' && (
          <div className="ppr-ios">
            <strong>{t('pd.push.pIosHead')}</strong>
            <ol>
              <li>{t('pd.push.pIos1')}<span className="ppr-share" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg></span></li>
              <li>{t('pd.push.pIos2')}</li>
              <li>{t('pd.push.pIos3')}</li>
            </ol>
          </div>
        )}
        {st === 'blocked' && <p className="ppr-note">{t('pd.push.blockedToast')}</p>}
        <div className="ppr-acts">
          <button type="button" className="ppr-go" onClick={go} disabled={st === 'busy'}>
            <Bell size={18} />{st === 'busy' ? t('pd.push.busy') : (st === 'ios' || st === 'blocked') ? t('pd.push.pIosOk') : t('pd.push.pGo')}
          </button>
          <button type="button" className="ppr-later" onClick={close}>{t('pd.push.pLater')}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
