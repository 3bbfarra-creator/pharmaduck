import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bell, Download, Maximize, WifiOff, Zap } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { useInstall, promptInstall } from '@/lib/utils';

/* «ثبّت التطبيق» (owner, 2026-12-27): an icon in the top bar beside the chick, whenever the browser can install the site.
   A tap opens a small window with what the app gives; its button installs, or on iPhone opens the 3 steps below. */
const INSTALL_TXT = {
  ar: { cta: 'ثبّت التطبيق', sub: 'بيشتغل بدون نت', close: 'إغلاق', iosTitle: 'ثبّت PharmaDuck على الآيفون', iosSub: '3 خطوات من Safari',
    steps: ['اضغط زر المشاركة ⬆️ تحت الشاشة', 'انزل واختار «إضافة إلى الشاشة الرئيسية»', 'اضغط «إضافة»، وبتلاقي البطة على شاشتك'], ok: 'فهمت' },
  en: { cta: 'Install the app', sub: 'works offline', close: 'Close', iosTitle: 'Install PharmaDuck on iPhone', iosSub: '3 steps in Safari',
    steps: ['Tap the Share button ⬆️ at the bottom', 'Scroll and choose “Add to Home Screen”', 'Tap “Add” and the duck is on your screen'], ok: 'Got it' },
};

const PdInstallSteps = ({ tx, onClose }) => createPortal(
  <div onClick={onClose} dir={tx === INSTALL_TXT.en ? 'ltr' : 'rtl'} style={{ position: 'fixed', inset: 0, zIndex: 2147483600, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
    <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 520, background: '#0d1f17', borderTop: '1px solid #1f4a37', borderRadius: '26px 26px 0 0', padding: '18px 18px calc(env(safe-area-inset-bottom) + 24px)', color: '#e8f5ee' }}>
      <div style={{ width: 44, height: 5, borderRadius: 9, background: '#2a4a3b', margin: '0 auto 14px' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <img src="/icons/icon-maskable-192.png" alt="" width="48" height="48" style={{ borderRadius: 13 }} />
        <div><b style={{ fontSize: 17, fontWeight: 900, display: 'block' }}>{tx.iosTitle}</b><small style={{ color: '#9fb8ab' }}>{tx.iosSub}</small></div>
      </div>
      <div style={{ display: 'grid', gap: 9, fontSize: 14.5 }}>
        {tx.steps.map((st, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', background: '#10241b', borderRadius: 14, padding: '10px 12px' }}>
            <span style={{ width: 26, height: 26, flex: 'none', borderRadius: '50%', background: '#34d399', color: '#07120D', fontWeight: 900, display: 'grid', placeItems: 'center' }}>{i + 1}</span>{st}
          </div>
        ))}
      </div>
      <button type="button" onClick={onClose} style={{ width: '100%', marginTop: 14, background: '#34d399', color: '#07120D', fontWeight: 900, border: 0, borderRadius: 14, padding: 11, fontSize: 15, cursor: 'pointer' }}>{tx.ok}</button>
    </div>
  </div>, document.body);

const PERKS = [WifiOff, Bell, Maximize, Zap];

export default function InstallButton() {
  const mode = useInstall();
  const { language, t } = useLanguage();
  const tx = INSTALL_TXT[language === 'en' ? 'en' : 'ar'];
  const [open, setOpen] = useState(false);
  const [steps, setSteps] = useState(false);
  const btn = useRef(null), box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    box.current?.focus({ preventScroll: true });
    const close = () => setOpen(false);
    const onDown = (e) => { if (!box.current?.contains(e.target) && !btn.current?.contains(e.target)) close(); };
    const onKey = (e) => { if (e.key === 'Escape') { close(); btn.current?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, { passive: true });   // the bar slides away then
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); window.removeEventListener('scroll', close); };
  }, [open]);
  const go = () => { setOpen(false); if (mode === 'ios') setSteps(true); else promptInstall(); };
  return (
    <>
      {mode !== 'none' && (
        <button ref={btn} type="button" className="pd-top-ic pd-top-inst" onClick={() => setOpen((o) => !o)} aria-label={tx.cta} title={tx.cta} aria-haspopup="dialog" aria-expanded={open}>
          <Download size={20} aria-hidden="true" />
        </button>
      )}
      {open && mode !== 'none' && (
        <div ref={box} className="pd-inst" role="dialog" aria-label={tx.cta} tabIndex={-1}>
          <b className="pd-inst-h"><img src="/icons/icon-maskable-192.png" alt="" width="40" height="40" />{t('pd.inst.title')}</b>
          <ul>
            {PERKS.map((I, i) => (
              <li key={i}><I size={18} aria-hidden="true" /><span><b>{t(`pd.inst.h${i}`)}</b><small>{t(`pd.inst.d${i}`)}</small></span></li>
            ))}
          </ul>
          <button type="button" className="pd-inst-go" onClick={go}>{tx.cta}</button>
        </div>
      )}
      {steps && <PdInstallSteps tx={tx} onClose={() => setSteps(false)} />}
    </>
  );
}
