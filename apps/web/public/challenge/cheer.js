/* «ريش الاحتفال» (2026-12-06): green feathers fly when a challenge's result screen shows a win.
   Loaded once with the shared challenge files (App.jsx loadNotes), so every challenge gets it without its own code:
   it watches for a result screen (<section class="pd…-result">, not «lose») and reads it like a player would:
     - the stars, from aria-label "N من 3 نجوم": 1 star = a light puff, 2 = more, 3 = gold feathers
     - 🏆 on the screen (the chapter's last level, «الزعيم») = the big burst, in two waves
     - no stars (exam or review rounds that were passed) = a light puff
   Off under «reduce motion». Feathers are drawn on one fixed layer above everything, and never catch taps.
   window.pdCheer({ stars, boss }) can also be called directly. */
(() => {
  if (window.pdCheer) return;
  const GREEN = ['#34d399', '#a3e635', '#6EE7B7', '#bef264'];
  const GOLD = ['#FCD34D', '#FBBF24', '#FDE68A', '#34d399'];
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const feather = (c) => `<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true"><path d="M3 19C5 9 11 3 20 2c-1 9-7 15-17 17z" fill="${c}"/><path d="M3 19L15 7" stroke="rgba(6,17,12,.35)" stroke-width="1.2" fill="none"/></svg>`;

  function wave(x, y, n, cols, spread) {
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden';
    document.body.appendChild(layer);
    let left = n;
    for (let i = 0; i < n; i++) {
      const box = document.createElement('div');
      box.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:22px;height:22px;margin:-11px 0 0 -11px;will-change:transform,opacity`;
      box.innerHTML = feather(cols[i % cols.length]);
      layer.appendChild(box);
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const d = spread * (0.55 + Math.random() * 0.6);
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.75 - spread * 0.25;
      const r = Math.random() * 600 - 300, s = 0.8 + Math.random() * 0.6;
      const anim = box.animate([
        { transform: 'translate(0,0) rotate(0deg) scale(.3)', opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(${r}deg) scale(${s})`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx * 1.15}px,${dy + spread * 0.6}px) rotate(${r * 1.5}deg) scale(${s * 0.9})`, opacity: 0 },
      ], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)' });
      anim.onfinish = anim.oncancel = () => { box.remove(); if (--left === 0) layer.remove(); };
    }
  }

  window.pdCheer = ({ stars = 0, boss = false, from = null } = {}) => {
    if (calm() || !document.body || !Element.prototype.animate) return;
    const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
    const x = r && r.width ? r.left + r.width / 2 : window.innerWidth / 2;
    const y = r && r.height ? r.top + Math.min(r.height / 2, 60) : window.innerHeight * 0.35;
    const cols = stars >= 3 ? GOLD : GREEN;
    const spread = Math.min(window.innerWidth, 700) * (boss ? 0.5 : 0.32);
    const n = boss ? 40 : stars >= 3 ? 28 : stars === 2 ? 20 : 12;
    wave(x, y, n, cols, spread);
    if (boss) setTimeout(() => wave(x, y, 26, GOLD, spread * 1.25), 450);
  };

  // a new result screen: each one is celebrated once (paint() replaces the screen, so a replay gets a new one)
  const seen = new WeakSet();
  const isResult = (el) => [...el.classList].some((c) => /^pd[a-z0-9]*-result$/.test(c));
  const check = () => {
    queued = false;
    for (const el of document.querySelectorAll('section[class*="-result"]')) {
      if (seen.has(el) || !isResult(el)) continue;
      seen.add(el);
      if (el.classList.contains('lose')) continue;
      const lab = el.querySelector('[aria-label*="من 3 نجوم"]');
      const stars = lab ? parseInt(lab.getAttribute('aria-label'), 10) || 0 : 0;
      if (lab && !stars) continue;   // a level with no star was not passed
      // 🏆 may already be a line icon (App.jsx useFluentEmoji keeps the emoji in data-e) or a 3D image (alt)
      const boss = el.textContent.includes('🏆') || !!el.querySelector('[data-e^="🏆"],img[alt^="🏆"]');
      const icon = el.querySelector('.big') || el;
      setTimeout(() => { if (el.isConnected) window.pdCheer({ stars, boss, from: icon }); }, 250);
    }
  };
  let queued = false;
  const mo = new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(check); } });
  const start = () => { mo.observe(document.body, { childList: true, subtree: true }); check(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
