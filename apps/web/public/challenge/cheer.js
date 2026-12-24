/* «ريش الاحتفال» (2026-12-06): green feathers fly when a challenge's result screen shows a win.
   Loaded once with the shared challenge files (App.jsx loadNotes), so every challenge gets it without its own code:
   it watches for a result screen (<section class="pd…-result">, not «lose») and reads it like a player would:
     - the stars, from aria-label "N من 3 نجوم": 1 star = a light puff, 2 = more, 3 = gold feathers
     - 🏆 on the screen (the chapter's last level, «الزعيم») = the big burst, in two waves
     - no stars (exam or review rounds that were passed) = a light puff
   Off under «reduce motion». Feathers are drawn on one fixed layer above everything, and never catch taps.
   window.pdCheer({ stars, boss }) can also be called directly.
   2026-12-24 (owner's page of motions): the same watcher also moves what every challenge draws the same way, so none of
   the seventeen files has code for it: the stars drop one by one (feathers with the last), the exam's score is a ring that
   fills, a lost heart breaks in two, a level that just opened unlocks on the map, and an answer in the chemistry pages
   hops or shakes. The keyframes, the times and the drawings are the ones of the owner's page, copied («بالزبط»). */
(() => {
  if (window.pdCheer) return;
  const GREEN = ['#34d399', '#a3e635', '#6EE7B7', '#bef264'];
  const GOLD = ['#FCD34D', '#FBBF24', '#FDE68A', '#34d399'];
  const light = () => document.documentElement.classList.contains('pd-light');
  // the pale feathers would be lost on the light theme
  const DEEP = { '#34d399': '#059669', '#a3e635': '#65a30d', '#6EE7B7': '#10b981', '#bef264': '#84cc16', '#FCD34D': '#F59E0B', '#FBBF24': '#D97706', '#FDE68A': '#FBBF24' };
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || document.documentElement.classList.contains('pd-lowpower');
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
      box.innerHTML = feather(light() ? DEEP[cols[i % cols.length]] : cols[i % cols.length]);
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

  const go = (el, frames, duration, delay = 0, easing = 'cubic-bezier(.2,.8,.2,1)') => (
    calm() || !el || !el.animate ? null : el.animate(frames, { duration, delay, easing, fill: 'backwards' }));
  const POP = 'cubic-bezier(.3,1.6,.4,1)';
  const STAR = 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z';

  // the road between the levels, and what the drawings below need; one style for the seventeen files
  const css = document.createElement('style');
  css.textContent = `[class^="pd"][class*="-lvls"]{column-gap:var(--rd)!important}
[class^="pd"][class*="-lvls"]{--rd:min(4.2vw,18px)}
@media (min-width:641px){[class^="pd"][class*="-lvls"]{--rd:12px}[class^="pd"][class*="-lvls"]>button{padding-inline:2px!important}}
button[class*="-lv"][data-play]:not(:first-child)::before{content:"";position:absolute;top:calc(50% - 3.5px);inset-inline-start:calc(-1*var(--rd) - 1px);width:var(--rd);height:7px;background:var(--pd-accent,#34d399);pointer-events:none}
button[class*="-lv"][data-play].locked::before{background:currentColor;opacity:.5}
button[class*="-lv"][data-play].pd-noroad::before{display:none}
[class$="-hearts"]{display:flex;align-items:center;justify-content:center;gap:8px;min-height:36px!important}
[class$="-hearts"]>span{line-height:0}[class$="-hearts"]>.lost{filter:none!important;opacity:1!important}
.pd-hrt{width:34px;height:34px;overflow:visible}.pd-hrt .off{fill:rgba(255,255,255,.2)}html.pd-light .pd-hrt .off{fill:#CFE5DA}
[class*="-result"] .stars.pd-drawn{display:flex;justify-content:center;gap:10px;letter-spacing:0!important}
.stars.pd-drawn svg{width:56px;height:56px;overflow:visible;display:block}`;
  document.head.appendChild(css);

  /* the stars of a result: each falls and hits its place; gives back when the last one lands */
  function drop(row) {
    const all = [...row.children], on = all.filter((x) => !x.classList.contains('off'));
    row.classList.add('pd-drawn');
    all.forEach((x) => { x.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}" fill="#FACC15" stroke="#CA8A04" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`; });
    on.forEach((x, i) => go(x.firstElementChild, [{ transform: 'translateY(-90px) scale(1.7) rotate(-50deg)', opacity: 0 }, { transform: 'translateY(5px) scale(.9)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 520, i * 300));
    return calm() || !on.length ? 0 : (on.length - 1) * 300 + 364;
  }

  /* «42% · …» or «خلّصت الامتحان: 42%»: the number goes into a ring that fills with it, coloured by the grade */
  function ring(el) {
    const h = el.querySelector('h2'), big = el.querySelector('.big');
    const m = h && big && /^(?:(\d+)% · (.+)|(خلّصت الامتحان): (\d+)%)$/.exec(h.textContent.trim());
    if (!m) return 0;
    const pct = +(m[1] || m[4]);
    const col = pct >= 90 ? (light() ? '#059669' : '#34d399') : pct >= 80 ? (light() ? '#65a30d' : '#84cc16') : pct >= 70 ? '#eab308' : pct >= 60 ? '#fb923c' : '#f87171';
    h.textContent = m[2] || m[3];
    big.removeAttribute('aria-hidden');
    big.setAttribute('role', 'img'); big.setAttribute('aria-label', `${pct}%`);
    big.innerHTML = `<span style="position:relative;display:inline-grid;place-items:center"><svg viewBox="0 0 120 120" width="126" height="126" aria-hidden="true" style="display:block;transform:rotate(-90deg)">
      <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" stroke-opacity=".13" stroke-width="11"/>
      <circle class="pd-ring pd-keep" cx="60" cy="60" r="50" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - pct}"${pct ? '' : ' opacity="0"'}/></svg>
      <b dir="ltr" style="position:absolute;font-size:28px;font-weight:700;line-height:1"><span>${pct}</span>%</b></span>`;
    const q = big.querySelector('b span');
    if (!go(big.querySelector('.pd-ring'), [{ strokeDashoffset: 100 }, { strokeDashoffset: 100 - pct }], 1100)) return 0;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1100));
      q.textContent = Math.round(pct * (1 - (1 - k) ** 3));
      if (k < 1 && q.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return 1000;
  }

  /* the hearts are drawn, and one that was just lost splits: two red halves come apart and fall, the grey stays in its place */
  const HEART = 'M12 21C3 15 2 10 3.5 7 5.5 3.5 10 4 12 7.5 14 4 18.5 3.5 20.5 7 22 10 21 15 12 21z';
  const HALF = [['M12 7.5C10 4 5.5 3.5 3.5 7 2 10 3 15 12 21l-2-5 3-3-2-3z', -1], ['M12 7.5C14 4 18.5 3.5 20.5 7 22 10 21 15 12 21l-2-5 3-3-2-3z', 1]];
  const lostN = new WeakMap();
  function hearts() {
    for (const box of document.querySelectorAll('[class$="-hearts"]')) {
      const all = [...box.children];
      if (all.length < 2) continue;   // practice: «∞»
      all.forEach((x) => {
        const p = x.querySelector('.pd-hrt path');
        if (!p) x.innerHTML = `<svg class="pd-hrt" viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART}" fill="#EF4444"/></svg>`;
        const h = x.querySelector('.pd-hrt path'), off = x.classList.contains('lost');
        h.setAttribute('class', off ? 'off' : '');
        if (off) h.removeAttribute('fill');
      });
      const lost = all.filter((x) => x.classList.contains('lost')), was = lostN.get(box);
      lostN.set(box, lost.length);
      if (was === undefined || lost.length <= was || calm()) continue;
      const svg = lost[0].firstElementChild;
      HALF.forEach(([d, k]) => {
        const e = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        e.setAttribute('d', d); e.setAttribute('fill', '#EF4444'); svg.appendChild(e);
        const a = go(e, [{ transform: 'none', opacity: 1 }, { transform: `translate(${k * 2}px,-1px) rotate(${k * 6}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${k * 8}px,20px) rotate(${k * 45}deg)`, opacity: 0 }], 900, 350, 'ease-in');
        a.onfinish = a.oncancel = () => e.remove();
      });
    }
  }

  /* a level that was locked the last time its map was on screen: the road fills, the lock opens, its colour comes back */
  const shut = new Set();
  function levels() {
    for (const b of document.querySelectorAll('button[class*="-lv"][data-play]')) {
      if (!/^pd[a-z0-9]*-lv$/.test(b.classList[0])) continue;
      const k = `${location.pathname}|${b.classList[0]}|${b.dataset.play}`;
      if (b.classList.contains('locked')) { shut.add(k); continue; }
      if (shut.delete(k) && !calm()) onScreen(b, () => unlock(b));
    }
  }
  function onScreen(el, fn) {
    if (!window.IntersectionObserver) { fn(); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: 0.6 });
    io.observe(el);
  }
  function unlock(b) {
    const p = b.previousElementSibling, rtl = p && p.offsetLeft > b.offsetLeft;
    const add = (host, style, html) => {
      const e = document.createElement('span');
      e.setAttribute('aria-hidden', 'true');
      e.style.cssText = `position:absolute;pointer-events:none;${style}`; e.innerHTML = html || '';
      host.appendChild(e); return e;
    };
    if (p) {   // beside the button, not in it: the button is still dim while the road fills
      const x = rtl ? b.offsetLeft + b.offsetWidth : p.offsetLeft + p.offsetWidth, w = Math.abs(b.offsetLeft - p.offsetLeft) - (rtl ? b : p).offsetWidth;
      const road = add(b.parentElement, `left:${x}px;top:${b.offsetTop + b.offsetHeight / 2 - 3.5}px;width:${w}px;height:7px;background:color-mix(in srgb,currentColor 18%,transparent)`,
        `<i style="display:block;height:100%;background:var(--pd-accent,#34d399);transform-origin:${rtl ? 'right' : 'left'}"></i>`);
      b.classList.add('pd-noroad');
      const a = go(road.firstElementChild, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 550);
      setTimeout(() => { road.remove(); b.classList.remove('pd-noroad'); }, 1350);
      if (!a) return;
    }
    const lock = add(b, 'inset:-1px;border-radius:inherit;border:2px solid var(--pd-accent,#34d399)');
    const ic = b.querySelector('.ic'), pic = add(b, `left:50%;top:${ic ? ic.offsetTop + ic.offsetHeight / 2 : b.offsetHeight / 3}px;margin:-16px 0 0 -16px;width:32px;height:32px`,
      '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="var(--pd-accent,#34d399)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:block;overflow:visible"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>');
    pic.querySelector('path').animate([{ transform: 'none' }, { transform: 'translateY(-4px)', offset: 0.4 }, { transform: 'translate(5px,-4px) rotate(22deg)' }], { duration: 420, delay: 560, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
    go(b, [{ transform: 'none', filter: 'grayscale(1)', opacity: 0.45 }, { transform: 'scale(1.16)', filter: 'none', opacity: 1, offset: 0.6 }, { transform: 'none', filter: 'none', opacity: 1 }], 520, 600);
    // the open lock stays a moment, then the level's own picture takes its place
    go(ic, [{ opacity: 0 }, { opacity: 0, offset: 0.86 }, { opacity: 1 }], 1700, 0, 'linear');
    [lock, pic].forEach((e) => { const a = go(e, [{ opacity: 1 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], 1700, 0, 'linear'); a.onfinish = a.oncancel = () => e.remove(); });
  }

  /* chemistry pages: the wrong answer shakes once, then the right one hops and its ✓ is drawn at the end of its row. Some of
     these screens are drawn again after the answer, so what was already marked is known by its words. */
  let marks = new Set();
  function answers() {
    const now = new Set(), wait = document.querySelector('.pdmc-opt.no') ? 0 : 470;   // right at the first try: nothing to wait for
    for (const b of document.querySelectorAll('.pdmc-opt.ok,.pdmc-opt.no')) {
      const ok = b.classList.contains('ok'), k = `${ok}|${b.textContent}`, first = !marks.has(k);
      now.add(k);
      if (ok && !b.querySelector('.pd-tick')) {
        b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.gap = '10px';
        b.insertAdjacentHTML('beforeend', `<svg class="pd-tick" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${light() ? '#059669' : '#34d399'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-inline-start:auto"><path d="M4 12.5 10 18 20 6" pathLength="1" stroke-dasharray="1"/></svg>`);
        if (first) go(b.querySelector('.pd-tick path'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 380, 680 - wait);
      }
      if (!first) continue;
      if (ok) go(b, [{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'none' }], 420, 620 - wait, POP);
      else go(b, [0, -8, 7, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 420, 150, 'linear');
    }
    marks = now;
  }

  // a new result screen: each one is celebrated once (paint() replaces the screen, so a replay gets a new one)
  const seen = new WeakSet();
  const isResult = (el) => [...el.classList].some((c) => /^pd[a-z0-9]*-result$/.test(c));
  const check = () => {
    queued = false;
    hearts(); levels(); answers();
    for (const el of document.querySelectorAll('section[class*="-result"]')) {
      if (seen.has(el) || !isResult(el)) continue;
      seen.add(el);
      const row = el.querySelector('.stars'), wait = Math.max(ring(el), row ? drop(row) : 0);
      if (el.classList.contains('lose')) continue;
      const lab = el.querySelector('[aria-label*="من 3 نجوم"]');
      const stars = lab ? parseInt(lab.getAttribute('aria-label'), 10) || 0 : 0;
      if (lab && !stars) continue;   // a level with no star was not passed
      // 🏆 may already be a line icon (App.jsx useFluentEmoji keeps the emoji in data-e) or a 3D image (alt)
      const boss = el.textContent.includes('🏆') || !!el.querySelector('[data-e^="🏆"],img[alt^="🏆"]');
      const icon = el.querySelector('.big') || el;
      setTimeout(() => { if (el.isConnected) window.pdCheer({ stars, boss, from: icon }); }, wait || 250);
    }
  };
  let queued = false;
  const mo = new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(check); } });
  const start = () => { mo.observe(document.body, { childList: true, subtree: true }); check(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
