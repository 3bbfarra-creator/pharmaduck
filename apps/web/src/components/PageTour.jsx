import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/* «جولة تعريفية» (2026-12-06, owner's request): the first time a page is opened, a spotlight walks over its buttons in
   order, one card each: what it is and when to press it. Usable on any page:

     <PageTour id="rg-map" open={…} onClose={…} steps={[{ sel: '.css-selector', t: 'title', b: 'text' }, …]} />

   A step whose element is not on the page is skipped; a step with no sel is a card in the middle of the screen.
   Seen tours are kept in localStorage (pd_tour_<id>); tourSeen / markTour / resetTour read and change that. The page
   decides when to open it (e.g. open={!tourSeen('x')} once its content is there) and can replay it from a menu. */

const K = (id) => `pd_tour_${id}`;
export const tourSeen = (id) => { try { return localStorage.getItem(K(id)) === '1'; } catch (e) { return true; } };
export const markTour = (id) => { try { localStorage.setItem(K(id), '1'); } catch (e) { /* storage blocked */ } };
export const resetTour = (...ids) => { try { ids.forEach((id) => localStorage.removeItem(K(id))); } catch (e) { /* storage blocked */ } };

const PAD = 6;
const find = (sel) => { if (!sel) return null; try { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return r.width || r.height ? el : null; } catch (e) { return null; } };

export default function PageTour({ id, steps, open, onClose }) {
  const [list, setList] = useState([]);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState(null);
  const [cardH, setCardH] = useState(160);
  const card = useRef(null);

  // which steps exist right now (taken when the tour opens)
  useEffect(() => {
    if (!open) return;
    setList(steps.filter((s) => !s.sel || find(s.sel)));
    setI(0);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const s = list[i];
  const measure = useCallback(() => {
    const el = s && find(s.sel);
    if (!el) { setRect(null); return; }
    const r = el.getBoundingClientRect();
    setRect({ x: r.left, y: r.top, w: r.width, h: r.height });
  }, [s]);

  // bring the element into view, then follow it on scroll and resize
  useLayoutEffect(() => {
    if (!open || !s) return undefined;
    const el = find(s.sel);
    if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    measure();
    let raf = 0;
    const loop = () => { measure(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const stop = setTimeout(() => cancelAnimationFrame(raf), 900);   // follow the smooth scroll, then rest
    const on = () => measure();
    window.addEventListener('resize', on); window.addEventListener('scroll', on, true);
    return () => { cancelAnimationFrame(raf); clearTimeout(stop); window.removeEventListener('resize', on); window.removeEventListener('scroll', on, true); };
  }, [open, s, measure]);

  useLayoutEffect(() => { if (card.current) setCardH(card.current.offsetHeight); }, [open, i, list]);
  useEffect(() => { if (open && card.current) card.current.focus({ preventScroll: true }); }, [open, i]);

  const end = () => { markTour(id); onClose && onClose(); };
  const next = () => (i < list.length - 1 ? setI(i + 1) : end());
  const prev = () => i > 0 && setI(i - 1);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') end(); else if (e.key === 'ArrowLeft') next(); else if (e.key === 'ArrowRight') prev(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (!open || !s) return null;
  const vw = window.innerWidth, vh = window.innerHeight;
  const cw = Math.min(340, vw - 24);
  let style;
  if (rect) {
    const below = rect.y + rect.h + PAD + 12, above = rect.y - PAD - 12 - cardH;
    const top = below + cardH < vh - 8 || above < 8 ? Math.min(below, vh - cardH - 8) : above;
    const left = Math.max(12, Math.min(vw - cw - 12, rect.x + rect.w / 2 - cw / 2));
    style = { top: Math.max(8, top), left, width: cw };
  } else style = { top: Math.max(12, vh / 2 - cardH / 2), left: (vw - cw) / 2, width: cw };

  return createPortal(
    <div className="pd-tour" dir="rtl" role="dialog" aria-modal="true" aria-label={s.t}>
      <style>{CSS}</style>
      {rect
        ? <div className="pd-tour-hole" style={{ top: rect.y - PAD, left: rect.x - PAD, width: rect.w + PAD * 2, height: rect.h + PAD * 2 }} />
        : <div className="pd-tour-dim" />}
      <div className="pd-tour-card" ref={card} tabIndex={-1} style={style}>
        <div className="pd-tour-n">{i + 1} من {list.length}</div>
        <b className="pd-tour-t">{s.t}</b>
        <p className="pd-tour-b">{s.b}</p>
        <div className="pd-tour-a">
          <button type="button" className="pd-tour-skip" onClick={end}>{i < list.length - 1 ? 'تخطّي الجولة' : ''}</button>
          <span>
            {i > 0 && <button type="button" className="pd-tour-prev" onClick={prev}>السابق</button>}
            <button type="button" className="pd-tour-next" onClick={next}>{i < list.length - 1 ? 'التالي' : (s.done || 'تمام')}</button>
          </span>
        </div>
        <div className="pd-tour-dots" aria-hidden="true">{list.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
      </div>
    </div>,
    document.body
  );
}

const CSS = `
.pd-tour{position:fixed;inset:0;z-index:2147483000;font-family:inherit}
.pd-tour-dim{position:fixed;inset:0;background:rgba(3,8,6,.72)}
.pd-tour-hole{position:fixed;border-radius:14px;box-shadow:0 0 0 9999px rgba(3,8,6,.72),0 0 0 2px #34d399,0 0 24px rgba(52,211,153,.55);transition:top .3s ease,left .3s ease,width .3s ease,height .3s ease;pointer-events:none}
.pd-tour-card{position:fixed;background:#0f1d17;color:#e7f5ee;border:1px solid rgba(110,231,183,.35);border-radius:16px;padding:14px 16px 10px;box-shadow:0 14px 40px rgba(0,0,0,.5);transition:top .3s ease,left .3s ease;outline:none}
.pd-tour-n{font-size:12px;color:#6ee7b7;margin-bottom:2px}
.pd-tour-t{display:block;font-size:17px;margin-bottom:4px}
.pd-tour-b{margin:0 0 10px;font-size:14.5px;line-height:1.75;color:#cfe9dd}
.pd-tour-a{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pd-tour-a span{display:flex;gap:8px}
.pd-tour-a button{font:inherit;border:0;cursor:pointer;border-radius:999px;padding:7px 14px;font-size:14px}
.pd-tour-skip{background:none;color:#94b8a8;padding-inline:4px!important}
.pd-tour-prev{background:rgba(255,255,255,.08);color:#e7f5ee}
.pd-tour-next{background:linear-gradient(135deg,#34d399,#a3e635);color:#06281a;font-weight:700}
.pd-tour-dots{display:flex;justify-content:center;gap:5px;margin-top:9px}
.pd-tour-dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.2)}
.pd-tour-dots i.on{background:#34d399;width:16px;border-radius:3px}
@media (prefers-reduced-motion:reduce){.pd-tour-hole,.pd-tour-card{transition:none}}
`;
