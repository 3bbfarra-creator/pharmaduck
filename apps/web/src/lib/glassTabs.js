/* Glass tab bars: a dark pill slides behind the active tab (see the .gt rules at the end of index.css).
   One observer finds every tab bar in SELECTORS, marks it .gt and keeps four CSS variables
   (--gx --gy --gw --gh) pointing at the active tab. No markup is added, so React never sees the change. */
const SELECTORS = '.pd-top-links, .pd-off-tabs, .pt-tabs';
const ACTIVE = '.on, [aria-selected="true"], [aria-current="page"]';

function sync(bar) {
  const a = bar.querySelector(ACTIVE);
  // (2026-11-26) touch the class only when it really changes: classList.add/remove write the attribute even when
  // nothing changes, which woke the observer below, which measured again… every frame, forever (a hidden bar on phones)
  if (!a || a.offsetParent === null || bar.offsetParent === null) { if (bar.classList.contains('gt-ready')) bar.classList.remove('gt-ready'); return; }
  const s = bar.style;
  s.setProperty('--gx', `${a.offsetLeft}px`);
  s.setProperty('--gy', `${a.offsetTop}px`);
  s.setProperty('--gw', `${a.offsetWidth}px`);
  s.setProperty('--gh', `${a.offsetHeight}px`);
  if (!bar.classList.contains('gt-ready')) bar.classList.add('gt-ready');
}

export function initGlassTabs() {
  if (typeof window === 'undefined' || window.__pdGlassTabs) return;
  window.__pdGlassTabs = true;
  const seen = new WeakSet();
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver((es) => es.forEach((e) => sync(e.target))) : null;
  let queued = false;
  const run = () => {
    queued = false;
    document.querySelectorAll(SELECTORS).forEach((bar) => {
      if (!seen.has(bar)) { seen.add(bar); bar.classList.add('gt'); if (ro) ro.observe(bar); }
      sync(bar);
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  // (2026-11-26) battery: only changes that touch a tab bar count (before, any class change anywhere on the page
  // measured every bar), and nothing is measured while a game is open; closing it measures once (pd:power)
  const touchesBar = (m) => (m.type === 'attributes'
    ? !!(m.target.closest && m.target.closest(SELECTORS))
    : [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches(SELECTORS) || n.closest(SELECTORS) || n.querySelector(SELECTORS))));
  // (2026-11-30) a page that is itself a game (/fun) keeps pdPause on while the top bar is still shown: the active tab
  // changing (class / aria-current on a bar) is always measured, or the pill stayed under the page you came from and,
  // in light mode, the active tab's white text disappeared on the light bar. Added nodes still wait while paused.
  new MutationObserver((muts) => { if (muts.some((m) => (m.type === 'attributes' || !window.pdPause) && touchesBar(m))) queue(); })
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-selected', 'aria-current'] });
  window.addEventListener('pd:power', () => { if (!window.pdPause) queue(); });
  window.addEventListener('resize', queue);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  queue();
}
