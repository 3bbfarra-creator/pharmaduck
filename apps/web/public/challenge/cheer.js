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
   hops or shakes. Transform and opacity only (and a stroke being drawn), each under a second. */
(() => {
  if (window.pdCheer) return;
  const GREEN = ['#34d399', '#a3e635', '#6EE7B7', '#bef264'];
  const GOLD = ['#FCD34D', '#FBBF24', '#FDE68A', '#34d399'];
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

  const go = (el, frames, duration, delay = 0, easing = 'cubic-bezier(.2,.8,.2,1)') => (
    calm() || !el || !el.animate ? null : el.animate(frames, { duration, delay, easing, fill: 'backwards' }));
  const POP = 'cubic-bezier(.3,1.6,.4,1)';

  /* the stars of a result: each falls and hits its place; gives back when the last one lands */
  function drop(row) {
    const on = [...row.children].filter((x) => !x.classList.contains('off'));
    on.forEach((x, i) => {
      x.style.display = 'inline-block';   // a transform does nothing to an inline span
      go(x, [{ transform: 'translateY(-90px) scale(1.7) rotate(-50deg)', opacity: 0 }, { transform: 'scale(.86)', opacity: 1, offset: 0.62 },
        { transform: 'scale(1.12)', offset: 0.8 }, { transform: 'none', opacity: 1 }], 520, i * 300);
    });
    return calm() ? 0 : (on.length - 1) * 300 + 330;
  }

  /* «42% · …» or «خلّصت الامتحان: 42%»: the number goes into a ring that fills with it, coloured by the grade */
  function ring(el) {
    const h = el.querySelector('h2'), big = el.querySelector('.big');
    const m = h && big && /^(?:(\d+)% · (.+)|(خلّصت الامتحان): (\d+)%)$/.exec(h.textContent.trim());
    if (!m) return 0;
    const pct = +(m[1] || m[4]), R = 52, C = 2 * Math.PI * R;
    const col = pct >= 90 ? '#34d399' : pct >= 80 ? '#84cc16' : pct >= 70 ? '#eab308' : pct >= 60 ? '#fb923c' : '#f87171';
    h.textContent = m[2] || m[3];
    big.removeAttribute('aria-hidden');
    big.setAttribute('role', 'img'); big.setAttribute('aria-label', `${pct}%`);
    big.innerHTML = `<span style="position:relative;display:inline-block;width:128px;height:128px"><svg viewBox="0 0 120 120" width="128" height="128" aria-hidden="true" style="display:block;transform:rotate(-90deg)">
      <circle cx="60" cy="60" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".13" stroke-width="9"/>
      <circle class="pd-ring" cx="60" cy="60" r="${R}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"${pct ? '' : ' opacity="0"'}/></svg>
      <b dir="ltr" style="position:absolute;inset:0;display:grid;place-items:center;font-size:30px;font-weight:800;line-height:1">${pct}%</b></span>`;
    const b = big.querySelector('b');
    if (!go(big.querySelector('.pd-ring'), [{ strokeDashoffset: C }, { strokeDashoffset: C * (1 - pct / 100) }], 950)) return 0;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 950)), e = 1 - (1 - k) ** 3;
      b.textContent = `${Math.round(pct * e)}%`;
      if (k < 1 && b.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return 800;
  }

  /* a heart that was just lost: two red halves come apart and fall; the grey one stays in its place */
  const lostN = new WeakMap();
  function hearts() {
    for (const box of document.querySelectorAll('[class$="-hearts"]')) {
      const lost = [...box.children].filter((x) => x.classList.contains('lost')), was = lostN.get(box);
      lostN.set(box, lost.length);
      if (was === undefined || lost.length <= was || calm()) continue;
      const r = lost[0].getBoundingClientRect(), s = Math.max(20, r.height * 0.8);
      [['M12 21S3 14.6 3 8.4A4.9 4.9 0 0 1 12 5.8L10 9.5l3.4 3.2-2.4 3.4z', -1], ['M12 21s9-6.4 9-12.6a4.9 4.9 0 0 0-9-2.6L10 9.5l3.4 3.2-2.4 3.4z', 1]].forEach(([d, k]) => {
        const e = document.createElement('div');
        e.setAttribute('aria-hidden', 'true');
        e.style.cssText = `position:fixed;left:${r.left + r.width / 2 - s / 2}px;top:${r.top + r.height / 2 - s / 2}px;width:${s}px;height:${s}px;pointer-events:none;z-index:2147483000;transform-origin:50% 90%`;
        e.innerHTML = `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="${d}" fill="#ef4444"/></svg>`;
        document.body.appendChild(e);
        const a = go(e, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${k * 5}px) rotate(${k * 14}deg)`, opacity: 1, offset: 0.3 },
          { transform: `translate(${k * 16}px,46px) rotate(${k * 55}deg)`, opacity: 0 }], 900, 0, 'cubic-bezier(.4,.1,.7,.6)');
        if (a) a.onfinish = a.oncancel = () => e.remove(); else e.remove();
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
    const p = b.previousElementSibling, r = b.getBoundingClientRect(), q = p && p.getBoundingClientRect();
    const add = (css, html) => {   // beside the button, not in it: the button is still dim while the lock opens
      const e = document.createElement('span');
      e.setAttribute('aria-hidden', 'true');
      e.style.cssText = `position:absolute;pointer-events:none;z-index:2;${css}`; e.innerHTML = html || '';
      b.parentElement.appendChild(e); return e;
    };
    if (q && Math.abs(q.top - r.top) < 4) {   // the road from the middle of the level before it (only when they share a row)
      const rtl = q.left > r.left, w = Math.abs(q.left + q.width / 2 - r.left - r.width / 2);
      const road = add(`top:${b.offsetTop + b.offsetHeight + 3}px;left:${b.offsetLeft + b.offsetWidth / 2 - (rtl ? 0 : w)}px;width:${w}px;height:3px;border-radius:3px;background:var(--pd-accent,#34d399);transform-origin:${rtl ? 'right' : 'left'} center`);
      const a = go(road, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.55 }, { transform: 'none', opacity: 0 }], 950);
      if (a) a.onfinish = a.oncancel = () => road.remove();
    }
    const lock = add(`left:${b.offsetLeft}px;top:${b.offsetTop}px;width:${b.offsetWidth}px;height:${b.offsetHeight}px;display:grid;place-items:center`, `<svg viewBox="0 0 24 24" width="30" height="30" style="overflow:visible"><path class="sh" d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" style="transform-box:fill-box;transform-origin:100% 100%"/><rect x="4.5" y="10.5" width="15" height="11" rx="3" fill="#fbbf24"/><circle cx="12" cy="16" r="1.7" fill="#78350f"/></svg>`);
    go(lock.querySelector('.sh'), [{ transform: 'none' }, { transform: 'translateY(-3px) rotate(28deg)' }], 260, 420).effect.updateTiming({ fill: 'both' });
    const a = go(lock, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0, transform: 'scale(1.5)' }], 900);
    a.onfinish = a.oncancel = () => lock.remove();
    go(b, [{ opacity: 0.45, transform: 'none' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.5 }, { opacity: 1, transform: 'none' }], 480, 620);
  }

  /* chemistry pages: the right answer hops and its ✓ is drawn, the wrong one shakes once. Some of these screens are drawn
     again after the answer, so what was already marked is known by its words. */
  let marks = new Set();
  function answers() {
    const now = new Set();
    for (const b of document.querySelectorAll('.pdmc-opt.ok,.pdmc-opt.no')) {
      const ok = b.classList.contains('ok'), k = `${ok}|${b.textContent}`, first = !marks.has(k);
      now.add(k);
      if (ok && !b.querySelector('.pd-tick')) {
        b.insertAdjacentHTML('beforeend', '<svg class="pd-tick" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="var(--pd-accent,#34d399)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-4px;margin-inline-start:8px"><path d="M4.5 12.5l5 5L19.5 7" stroke-dasharray="24"/></svg>');
        if (first) go(b.querySelector('.pd-tick path'), [{ strokeDashoffset: 24 }, { strokeDashoffset: 0 }], 380, 120);
      }
      if (!first) continue;
      if (ok) go(b, [{ transform: 'none' }, { transform: 'scale(1.06)', offset: 0.45 }, { transform: 'none' }], 380, 0, POP);
      else go(b, [0, -8, 7, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 420, 0, 'ease-out');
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
      setTimeout(() => { if (el.isConnected) window.pdCheer({ stars, boss, from: icon }); }, 250 + wait);
    }
  };
  let queued = false;
  const mo = new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(check); } });
  const start = () => { mo.observe(document.body, { childList: true, subtree: true }); check(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
