/* «البطاقة بتتمدد وبتصير هي الصفحة» (2026-12-05, owner's pick). When a button inside a challenge card (or its sheet)
   opens a page, a copy of the card grows from where the card is to the whole screen, the page loads under it, and
   the copy fades away once the page has drawn. The buttons keep their own onClick (navigate); this only listens.
   Skipped on low power / reduced motion (src/lib/power.js). Other cards can opt in with data-expand-card on the card
   and data-expand on the button. */
import { isLowPower } from './power.js';
import { INTRO_MS, introInner, mountIntroCss } from './challengeIntro.js';

const BTN = '.pd-hub-go, .pd-hub-ghost, [data-expand]';
const CARD = '.pd-hub-card, .pd-hub-sheet, [data-expand-card]';
const BUSY = '.animate-spin, .pd-loading, [aria-busy="true"]';

let live = null;

function settle(el, path0, intro) {
  const t0 = performance.now();
  const gone = () => {
    if (!el.isConnected) return;
    const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = () => { el.remove(); if (live === el) live = null; };
  };
  const wait = () => {
    const dt = performance.now() - t0;
    // the route changed and nothing under the copy is still spinning → the page is there
    const busy = [...document.querySelectorAll(BUSY)].some((n) => !el.contains(n) && n.getClientRects().length);
    const moved = location.pathname + location.search !== path0;
    // nothing opened (the button did something else) → step back quickly
    // never hold the screen: right after the card has grown, the copy goes and the page shows its own loading
    // (owner, 2026-12-05: a blank sheet stayed up until the challenge had loaded)
    // a challenge card turns into the swords intro (challengeIntro.js) and stays until the swords have met; the page
    // under it shows the same intro while it loads, so the hand-over is seamless
    if (intro ? (dt > INTRO_MS + 120 || (!moved && dt > 450)) : ((moved && !busy) || dt > 160)) requestAnimationFrame(gone);
    else setTimeout(wait, 70);
  };
  setTimeout(wait, 330);
}

function expandFrom(card) {
  if (live) live.remove();
  const r = card.getBoundingClientRect();
  if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
  const cs = getComputedStyle(card);
  const el = document.createElement('div');
  el.className = 'pd-expand';
  el.setAttribute('aria-hidden', 'true');
  // the card's own look over the page colour, so a see-through card still gives a solid sheet
  const clear = (c) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);
  const page = [document.body, document.documentElement].map((n) => getComputedStyle(n).backgroundColor).find((c) => !clear(c))
    || (document.documentElement.classList.contains('pd-light') ? '#F3FAF6' : '#07120D');
  const layers = [cs.backgroundImage !== 'none' ? cs.backgroundImage : '', clear(cs.backgroundColor) ? '' : `linear-gradient(${cs.backgroundColor},${cs.backgroundColor})`].filter(Boolean);
  el.style.cssText = `position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:${layers.length ? layers.join(',') + ',' : ''}${page};display:grid;place-items:center;will-change:clip-path`;
  const intro = card.dataset.kind ? { kind: card.dataset.kind, name: card.dataset.name || '', icon: card.dataset.icon || '' } : null;
  const ic = intro ? null : card.querySelector('.pd-hub-ic, .pd-hub-tic, .pd-sheet-ic');
  if (intro) {
    // after the card has grown, its colour gives way to the page colour and the intro appears in it
    mountIntroCss();
    const box = document.createElement('div');
    box.className = 'pd-cload'; box.style.position = 'absolute'; box.style.zIndex = '1';
    box.innerHTML = introInner(intro);
    el.appendChild(box);
    box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 220, easing: 'ease-out', fill: 'both' });
  } else if (ic && ic.textContent.trim()) {
    const s = document.createElement('span');
    s.textContent = ic.textContent.trim();
    s.style.cssText = 'font-size:56px;line-height:1;filter:drop-shadow(0 6px 18px rgba(0,0,0,.35))';
    s.animate([{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'both' });
    el.appendChild(s);
  }
  const rad = parseFloat(cs.borderTopLeftRadius) || 18;
  const from = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round ${rad}px)`;
  document.body.appendChild(el);
  el.animate([{ clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 340, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'both' });
  live = el;
  settle(el, location.pathname + location.search, intro);
}

export function initExpandOpen() {
  if (typeof window === 'undefined' || !Element.prototype.animate || window.__pdExpandOn) return;
  window.__pdExpandOn = true;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey) return;
    const b = e.target.closest && e.target.closest(BTN);
    const card = b && b.closest(CARD);
    if (!card || isLowPower()) return;
    try { expandFrom(card); } catch (err) { /* never block the click */ }
  }, true);
}
