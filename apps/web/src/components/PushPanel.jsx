import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { usePush, usePushNews, refreshNews, markNewsSeen, tapPush } from '@/lib/push';

/* «🔔 الإشعارات» (2026-11-28): opened by the bell on the home page and the menu item (event pd:push-panel, mounted in Header).
   Top: notifications on/off for this device. Below: everything sent so far (POST /push/list), newest first, the unread ones
   marked; tapping one opens its page. Works for everyone, even where the browser can't do push (the list still shows). */

const CSS = `
.pp-sheet{height:auto;max-height:82vh;max-height:82dvh}
.pd .pp-x{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:transparent;color:inherit;font-size:16px}
html.pd-light .pd .pp-x{border-color:rgba(11,42,28,.14)}
.pd .pp-st{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font-size:13.5px;line-height:1.6}
html.pd-light .pd .pp-st{background:#fff;border-color:rgba(11,42,28,.08)}
.pd .pp-st p{flex:1;margin:0}
.pd .pp-st.on{background:rgba(52,211,153,.08);border-color:rgba(52,211,153,.3)}
.pd .pp-go{flex:none;height:40px;padding:0 16px;border:0;border-radius:999px;font:inherit;font-weight:700;font-size:13.5px;color:#1c0d02;background:linear-gradient(135deg,#fb923c,#facc15)}
.pd .pp-gh{flex:none;height:36px;padding:0 14px;border-radius:999px;font:inherit;font-size:13px;color:inherit;background:transparent;border:1px solid rgba(255,255,255,.18)}
html.pd-light .pd .pp-gh{border-color:rgba(11,42,28,.15)}
.pd .pp-go:disabled,.pd .pp-gh:disabled{opacity:.6}
.pd .pp-list{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:8px;padding-bottom:4px}
.pd .pp-it{display:flex;gap:12px;align-items:flex-start;width:100%;padding:12px 14px;border-radius:18px;text-align:start;font:inherit;color:inherit;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}
html.pd-light .pd .pp-it{background:#fff;border-color:rgba(11,42,28,.08)}
.pd .pp-it.new{background:rgba(251,146,60,.08);border-color:rgba(251,146,60,.35)}
html.pd-light .pd .pp-it.new{background:#FFF7ED;border-color:#fdba74}
.pd .pp-ic{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:rgba(253,230,138,.12)}
.pd .pp-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.pd .pp-tx b{font-size:14.5px;line-height:1.5}
.pd .pp-tx span{font-size:13px;line-height:1.6;opacity:.8}
.pd .pp-tx small{font-size:11.5px;opacity:.55;margin-top:2px}
.pd .pp-dot{flex:none;width:9px;height:9px;margin-top:6px;border-radius:50%;background:#fb923c}
.pd .pp-empty{padding:28px 10px;text-align:center;font-size:13.5px;line-height:1.8;opacity:.7}
`;

// «قبل 5 د» · «قبل 3 س» · after a day the date
function when(ms, en) {
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 1) return en ? 'just now' : 'هلأ';
  if (m < 60) return en ? `${m} min ago` : `قبل ${m} د`;
  if (m < 1440) return en ? `${Math.round(m / 60)} h ago` : `قبل ${Math.round(m / 60)} س`;
  const d = new Date(ms);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

export default function PushPanel() {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const st = usePush();
  const { items, seen } = usePushNews();
  const [open, setOpen] = useState(false);
  const [seenAtOpen, setSeenAtOpen] = useState(0);

  useEffect(() => {
    const on = () => { setSeenAtOpen(seen); setOpen(true); refreshNews(true); };
    window.addEventListener('pd:push-panel', on);
    return () => window.removeEventListener('pd:push-panel', on);
  }, [seen]);
  // opening the list counts as reading it; the highlight stays until it closes
  useEffect(() => { if (open) markNewsSeen(); }, [open, items]);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);
  if (!open) return null;

  const en = language === 'en';
  const go = (url) => { setOpen(false); navigate(url || '/'); };
  let status;
  if (st === 'on') status = <div className="pp-st on"><p>{t('pd.push.statusOn')}</p><button type="button" className="pp-gh" onClick={() => tapPush(t)}>{t('pd.push.turnOff')}</button></div>;
  else if (st === 'off' || st === 'busy') status = <div className="pp-st"><p>{t('pd.push.offSub')}</p><button type="button" className="pp-go" disabled={st === 'busy'} onClick={() => tapPush(t)}>{t(st === 'busy' ? 'pd.push.busy' : 'pd.push.turnOn')}</button></div>;
  else if (st === 'blocked') status = <div className="pp-st"><p>{t('pd.push.blockedToast')}</p></div>;
  else if (st === 'ios') status = <div className="pp-st"><p>{t('pd.push.iosSub')}</p></div>;
  else status = <div className="pp-st"><p>{t('pd.push.noSupport')}</p></div>;

  return createPortal(
    <div className="pd pd-sheet-root" dir={en ? 'ltr' : 'rtl'} role="dialog" aria-modal="true" aria-label={t('pd.push.title')}>
      <style>{CSS}</style>
      <div className="pd-sheet-dim" onClick={() => setOpen(false)} />
      <div className="pd-sheet pp-sheet">
        <span className="pd-sheet-grip" aria-hidden="true" />
        <div className="pd-sheet-head">
          <span className="pd-sheet-ic" aria-hidden="true">🔔</span>
          <b>{t('pd.push.title')}<small style={{ display: 'block', fontSize: 12.5, fontWeight: 400, opacity: 0.7 }}>{t('pd.push.listSub')}</small></b>
          <button type="button" className="pp-x" onClick={() => setOpen(false)} aria-label={t('pd.menu.close')}>✕</button>
        </div>
        {status}
        <div className="pp-list">
          {items.length === 0 && <div className="pp-empty">{t('pd.push.empty')}</div>}
          {items.map((x) => (
            <button key={x.id} type="button" className={`pp-it${x.id > seenAtOpen ? ' new' : ''}`} onClick={() => go(x.url)}>
              <span className="pp-ic" aria-hidden="true">🦆</span>
              <span className="pp-tx">
                <b>{x.title}</b>
                {x.body ? <span>{x.body}</span> : null}
                <small>{when(x.sent, en)}{x.id > seenAtOpen ? ` · ${t('pd.push.newTag')}` : ''}</small>
              </span>
              {x.id > seenAtOpen && <span className="pp-dot" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
