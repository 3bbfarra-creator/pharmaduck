import { useEffect, useRef } from 'react';

/* The phone's back button closes what is open over Quack's chat (a menu, a window) before it leaves the page (owner, 2026-12-23).
   Each open layer is one more history entry with the same address (`pdLayer` = how many are open), so back pops it instead of the
   page. Layers only change the list; sync() then brings the history to it, so closing one and opening another at once is no move.
   Quack's page only: other pages keep their back button as it was. */
const layers = [];
let timer = 0, going = false;
const depth = () => (window.history.state && window.history.state.pdLayer) || 0;
function sync() {
  timer = 0;
  if (going) return;
  const d = depth(), n = layers.length;
  if (d > n) { going = true; window.history.go(n - d); return; }
  // the router's own state (key, idx) is copied: to it nothing moved
  for (let i = d + 1; i <= n; i++) window.history.pushState({ ...window.history.state, pdLayer: i }, '');
}
const later = () => { if (!timer) timer = setTimeout(sync, 0); };
window.addEventListener('popstate', () => {
  if (going) going = false; else while (layers.length > depth()) layers.pop()();
  later();
});

export const onQuack = (path = window.location.pathname) => /^\/ask-duck\/?$/.test(path);

export function useBackClose(open, close) {
  const fn = useRef(close);
  fn.current = close;
  useEffect(() => {
    if (!onQuack()) return undefined;
    later();   // also drops an entry left behind by a link opened from a menu, or by a reload
    if (!open) return undefined;
    const l = () => fn.current();
    layers.push(l);
    return () => { const i = layers.indexOf(l); if (i >= 0) layers.splice(i, 1); later(); };
  }, [open]);
}
