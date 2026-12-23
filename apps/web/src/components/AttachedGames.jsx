import React, { Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { Gamepad2, X, ChevronLeft } from 'lucide-react';
import { TwIcon } from '@/lib/tweaks';
import { useLiveChallenges, getChallenge, realPath } from '@/lib/devchal';
import { xgKeyOf } from '@/lib/builder/xgTargets';

const ExtGame = React.lazy(() => import('@/components/ExtGame'));

/* «لعبة جوّا تحدي» (owner, 2026-12-14): games developers uploaded for a challenge (grp 'pgx', `for` = the challenge's
   key, lib/builder/extgame.js XG_TARGETS / 'cc-<slug>'). Every challenge draws its own tab bar in its own script, so
   this adds one more button, «ألعاب إضافية», to the first tab bar on the page (role="tablist", styled like its
   neighbours); a page with no tab bar gets a small floating button instead. The button opens a sheet with the games,
   and a game plays above the challenge in components/ExtGame.jsx; closing it returns to the challenge where it was. */

const ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-inline-end:5px"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>';
const SKIP = '.pd-ge,.pd-bd,.pd-dv,.pd-xg,.pd-cc-chips,header,nav.pd-bnav';

export default function AttachedGames() {
  const loc = useLocation();
  const key = xgKeyOf(realPath(loc.pathname));
  const live = useLiveChallenges();
  const games = key ? live.filter((m) => m.grp === 'pgx' && m.for === key) : [];
  const n = games.length;
  const [sheet, setSheet] = useState(false);
  const [play, setPlay] = useState(null);
  const [busy, setBusy] = useState('');
  const [float, setFloat] = useState(false);
  const open = useRef(() => {}); open.current = () => setSheet(true);
  useEffect(() => { setSheet(false); setPlay(null); }, [key]);
  // the «ألعاب إضافية» button in the challenge's own tab bar, put back whenever the challenge redraws it
  useEffect(() => {
    if (!n) { setFloat(false); return undefined; }
    let raf = 0;
    const put = () => {
      raf = 0;
      const tl = Array.from(document.querySelectorAll('[role="tablist"]')).find((el) => !el.closest(SKIP) && el.offsetParent !== null && el.querySelector('[role="tab"]'));
      if (tl && !tl.querySelector('[data-pd-xg]')) {
        const sib = tl.querySelector('[role="tab"]');
        const b = document.createElement('button');
        b.type = 'button'; b.setAttribute('data-pd-xg', '1');
        b.className = `${sib ? sib.className : ''} pd-xg-tab`.trim();
        b.innerHTML = `${ICON}<span>ألعاب +</span>`; b.title = 'ألعاب إضافية'; b.setAttribute('aria-label', 'ألعاب إضافية');
        b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); open.current(); });
        tl.appendChild(b);
      }
      setFloat(!tl);
    };
    const later = () => { if (!raf) raf = requestAnimationFrame(put); };
    const t = setTimeout(put, 600);
    const mo = new MutationObserver(later);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { clearTimeout(t); mo.disconnect(); if (raf) cancelAnimationFrame(raf); document.querySelectorAll('[data-pd-xg]').forEach((x) => x.remove()); };
  }, [key, n]);
  useEffect(() => { document.body.classList.toggle('pd-xg-open', !!(sheet || play)); return () => document.body.classList.remove('pd-xg-open'); }, [sheet, play]);
  if (!n) return null;
  const pick = async (m) => {
    setBusy(m.slug);
    try { const j = await getChallenge(m.slug); setPlay(j.ch); setSheet(false); } catch { /* offline */ }
    setBusy('');
  };
  return createPortal(
    <div className="pd-xg" dir="rtl">
      {float && !sheet && !play && <button type="button" className="pd-xg-float" onClick={() => setSheet(true)}><Gamepad2 size={17} /> ألعاب إضافية</button>}
      {sheet && (
        <div className="pd-xg-back" role="presentation" onClick={() => setSheet(false)}>
          <div className="pd-xg-sheet" role="dialog" aria-label="ألعاب إضافية" onClick={(e) => e.stopPropagation()}>
            <div className="pd-xg-head"><b><Gamepad2 size={18} /> ألعاب إضافية</b><button type="button" aria-label="سكّر" onClick={() => setSheet(false)}><X size={18} /></button></div>
            <p className="pd-xg-dim">ألعاب عملها مطورين الموقع لهالمادة.</p>
            <ul>{games.map((m) => (
              <li key={m.slug}><button type="button" disabled={busy === m.slug} onClick={() => pick(m)}>
                <span className="ic"><TwIcon e={m.icon || '🎮'} size={20} /></span><span className="tx"><b>{m.title}</b>{m.en && <small dir="auto">{m.en}</small>}</span>
                <ChevronLeft size={18} />
              </button></li>
            ))}</ul>
          </div>
        </div>
      )}
      {play && (
        <div className="pd-xg-play">
          <Suspense fallback={<p className="pd-xg-dim">لحظة…</p>}><ExtGame game={play} onBack={() => setPlay(null)} /></Suspense>
        </div>
      )}
    </div>,
    document.body,
  );
}
