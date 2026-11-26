/* Glass tab bars: a dark pill slides behind the active tab (see the .gt rules at the end of index.css).
   One observer finds every tab bar in SELECTORS, marks it .gt and keeps four CSS variables
   (--gx --gy --gw --gh) pointing at the active tab. No markup is added, so React never sees the change. */
const SELECTORS = '.pd-top-links, .pd-off-tabs, .pt-tabs';
const ACTIVE = '.on, [aria-selected="true"], [aria-current="page"]';

function sync(bar) {
  const a = bar.querySelector(ACTIVE);
  if (!a || a.offsetParent === null || bar.offsetParent === null) { bar.classList.remove('gt-ready'); return; }
  const s = bar.style;
  s.setProperty('--gx', `${a.offsetLeft}px`);
  s.setProperty('--gy', `${a.offsetTop}px`);
  s.setProperty('--gw', `${a.offsetWidth}px`);
  s.setProperty('--gh', `${a.offsetHeight}px`);
  bar.classList.add('gt-ready');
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
  new MutationObserver(queue).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-selected', 'aria-current'] });
  window.addEventListener('resize', queue);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  queue();
}
