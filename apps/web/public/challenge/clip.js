/* PharmaDuck — مقطع شرح متحرك window.pdClip (2027-01-02، عيّنة على موقع التجربة: /clip-demo/<id>)
   صوت بيحكي، وكلمات بتطلع مع كلامه، ومشهد من scenes/ داخل «شاشة» ماشي على نفس الساعة.

   pdClip.def('id', { title, beats: [beat…] })، والـ beat:
     k      'open' (افتتاحية) | 'scene' (شاشة وجنبها كلمات) | 'cards' (كروت) | 'sum' (الخلاصة)
     n, t   رقم المجموعة وعنوانها بالإنجليزي · tab اسمه بالأزرار تحت
     scene  'gaba:bzd' (اسم المشهد وتبويبه)
     lines  [[ثواني, 'الجملة'], …]  الجملة هي الصوت وهي المكتوب تحت
     el     [[at, kind, 'نص', 'نص تاني'], …]  at = رقم السطر (من صفر) وكسره: 1.5 = نص السطر الثاني
            kind: big (عنوان كبير) · navy · red · violet · up (↑) · ok (استخدام ✓) · warn (تحذير) · row (سطرين متقابلين)
   shortcut: الصوت هو صوت الجهاز، فكل سطر إله مدة تقديرية والساعة بتستنى الصوت بآخره. لما تيجي ملفات صوت، الساعة بتصير audio.currentTime. */
(() => {
  if (window.pdClip) return;
  const DEFS = {};
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ar = (s) => /[؀-ۿ]/.test(s);
  const HOLD = 6;        // the longest wait for a slow voice, so a voice that never ends does not stop the clip
  const SFX = { open: 'whoosh', big: 'pop', navy: 'pop', violet: 'pop', up: 'pop', row: 'pop', red: 'pop', ok: 'tick', warn: 'warn' };
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = { play: svg('<path fill="currentColor" d="M7 4v16l13-8z"/>'), pause: svg('<path d="M8 5v14M16 5v14"/>'), again: svg('<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>'),
    on: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>'), off: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>'), ok: svg('<path d="m5 12 5 5 9-10"/>'), warn: svg('<path d="M12 4 2.500 20h19zM12 10v4M12 17v.1"/>') };

  const CSS = `
.cl{--i:#170b3b;--p:#f5f3fc;--c:#fff;--r:#e4002b;--v:#6438e0;--m:#5b5378;--l:#d9d2f3;max-width:1000px;margin:0 auto;color:var(--i);font-family:inherit}
html:not(.pd-light) .cl{--i:#f4f1ff;--p:#150b33;--c:#21144a;--r:#ff4d68;--v:#9a7bff;--m:#b9b0dc;--l:#3b2b70}
html.pd-dusk .cl{--i:#fff3ea;--p:#2a1526;--c:#3b1f33;--r:#ff6a6a;--v:#e59a5a;--m:#dcb9ad;--l:#6a3b52}
.cl-st{position:relative;aspect-ratio:16/9;container-type:inline-size;overflow:hidden;border-radius:20px;background:var(--p);border:1px solid var(--l);font-size:16px}
.cl-in{position:absolute;inset:0;font-size:1.9cqw}
.cl-bt{position:absolute;inset:1.8em 1.6em 6em;display:flex;flex-direction:column;gap:1em;opacity:0;visibility:hidden;transform:translateY(1.2em);transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1),visibility 0s .35s}
.cl-bt.on{opacity:1;visibility:visible;transform:none;transition-delay:0s}
.cl-h{display:flex;align-items:center;gap:.5em;font:800 2.2em/1.1 Inter,system-ui,sans-serif;letter-spacing:-.02em;text-transform:uppercase;margin:0}
.cl-h b{display:grid;place-items:center;min-width:1.7em;height:1.35em;border-radius:.35em;background:var(--r);color:#fff;font-size:.8em}
html:not(.pd-light) .cl-h b{color:#1a0710}
.cl-two{flex:1;min-height:0;display:grid;grid-template-columns:1.2fr 1fr;gap:1.2em;align-items:center}
.cl-scr{border:.4em solid #170b3b;border-radius:1.1em;overflow:hidden;background:#071417;box-shadow:0 .6em 1.8em -.9em rgba(20,8,60,.7)}
html:not(.pd-light) .cl-scr{border-color:var(--v)}
.cl-side{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.8em}
.cl-grid{flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:1em;align-content:center}
.cl-e{opacity:0;transform:translateY(.5em) scale(.8);transition:opacity .2s,transform .4s cubic-bezier(.3,1.6,.4,1)}
.cl-e.on{opacity:1;transform:none}
.cl-t{display:inline-block;max-width:100%;padding:.4em .8em;border-radius:.5em;font:700 1.45em/1.25 Inter,'Readex Pro',system-ui,sans-serif;text-align:center;color:#fff}
.cl-t.navy{background:#170b3b}.cl-t.red{background:#d60029}.cl-t.violet,.cl-t.up{background:#5b30d6}
html:not(.pd-light) .cl-t.navy{background:#f4f1ff;color:#170b3b}
.cl-ok,.cl-warn,.cl-row{display:flex;align-items:center;gap:.7em;padding:.8em 1em;border-radius:.8em;background:var(--c);border:1px solid var(--l);font:700 1.35em/1.35 Inter,'Readex Pro',system-ui,sans-serif}
.cl-ok{justify-content:center;flex-direction:column;padding:.9em .8em;text-align:center}
.cl svg{width:1.25em;height:1.25em;flex:none}
.cl-ok svg{width:2em;height:2em;color:var(--v)}
.cl-warn{grid-column:1/-1;border-color:var(--r);color:var(--r)}
.cl-row{grid-column:1/-1;justify-content:space-between}
.cl-row span:last-child{color:var(--r)}
.cl-bt.open{align-items:center;justify-content:center;text-align:center}
.cl-big{font:800 4em/1.3 'Readex Pro',Inter,system-ui,sans-serif;padding-bottom:.25em}
.cl-wrap{display:flex;flex-wrap:wrap;justify-content:center;gap:.8em;max-width:46em}
.cl-cap{position:absolute;inset-inline:1em;bottom:1.1em;display:flex;justify-content:center;pointer-events:none}
.cl-cap span{padding:.45em 1em;border-radius:.6em;background:#170b3b;color:#fff;font-weight:600;font-size:1.5em;line-height:1.5;text-align:center}
html:not(.pd-light) .cl-cap span{background:#f4f1ff;color:#170b3b}
.cl-go{position:absolute;inset:0;margin:auto;width:76px;height:76px;border:0;border-radius:50%;background:#d60029;color:#fff;display:grid;place-items:center;cursor:pointer;font-size:24px;box-shadow:0 12px 34px -8px rgba(20,8,60,.6)}
.cl-go[hidden]{display:none}
.cl-prog{display:flex;gap:4px;height:26px;align-items:center;margin-top:8px;cursor:pointer;direction:ltr}
.cl-prog i{flex:1;height:6px;border-radius:9px;background:var(--l);overflow:hidden;position:relative}
.cl-prog i::after{content:'';position:absolute;inset:0;background:var(--r);transform-origin:left;transform:scaleX(var(--f,0))}
.cl-bar{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}
.cl-bar button{min-height:44px;min-width:44px;padding:6px 14px;border-radius:12px;border:1px solid var(--l);background:var(--c);color:var(--i);font:600 14px/1.3 inherit;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.cl-bar button[aria-current=true]{border-color:var(--r);box-shadow:inset 0 0 0 1px var(--r)}
.cl :focus-visible{outline:2px solid var(--v);outline-offset:2px}
@container (max-width:560px){.cl-in{font-size:3.1cqw}.cl-bt{inset:1.6em 1.4em 6.4em}.cl-two{grid-template-columns:1fr;grid-template-rows:auto 1fr;gap:.8em}.cl-side{flex-flow:row wrap;align-content:flex-start;gap:.5em}.cl-t{font-size:1.25em}.cl-big{font-size:3.2em}.cl-h{font-size:1.9em}.cl-grid{gap:.8em}.cl-ok,.cl-warn,.cl-row{font-size:1.15em}}
@media (max-width:640px){.cl-st{aspect-ratio:4/5}}
@media (prefers-reduced-motion:reduce){.cl-bt,.cl-e{transition:none}}
html.pd-lowpower :is(.cl-bt,.cl-e){transition:none}`;

  const EL = {
    big: (a) => `<div class="cl-big">${esc(a)}</div>`,
    up: (a) => `<span class="cl-t up" dir="ltr">↑ ${esc(a)}</span>`,
    ok: (a) => `<div class="cl-ok">${I.ok}<span>${esc(a)}</span></div>`,
    warn: (a) => `<div class="cl-warn" dir="ltr">${I.warn}<span>${esc(a)}</span></div>`,
    row: (a, b) => `<div class="cl-row" dir="ltr"><span>${esc(a)}</span><span>${esc(b)}</span></div>`,
  };
  const draw = (e) => (EL[e[1]] || ((a) => `<span class="cl-t ${e[1]}" dir="${ar(a) ? 'rtl' : 'ltr'}">${esc(a)}</span>`))(e[2], e[3]);

  function mount(host, id) {
    const D = DEFS[id], NB = window.pdNotes;
    if (!document.getElementById('cl-css')) { const st = document.createElement('style'); st.id = 'cl-css'; st.textContent = CSS; document.head.appendChild(st); }
    // one list of lines over the whole clip; every word gets its second from the line it belongs to
    const L = [], E = [];
    let t0 = 0;
    D.beats.forEach((b, bi) => {
      b.from = t0;
      const own = b.lines.map(([d, text]) => { const l = { at: t0, d, text, bi }; t0 += d; L.push(l); return l; });
      b.to = t0;
      E.push({ at: b.from, k: 'open' });
      b.el.forEach((e) => { const l = own[Math.floor(e[0])]; E.push({ at: l.at + (e[0] % 1) * l.d + 0.05, k: e[1] }); });
    });
    const END = t0;
    const body = (b) => {
      const els = b.el.map((e) => `<div class="cl-e"${e[1] === 'warn' || e[1] === 'row' ? ' style="grid-column:1/-1"' : ''}>${draw(e)}</div>`).join('');
      const head = b.t ? `<h3 class="cl-h" dir="ltr">${b.n ? `<b>${b.n}</b>` : ''}${esc(b.t)}</h3>` : '';
      if (b.k === 'scene') return `${head}<div class="cl-two"><div class="cl-scr"></div><div class="cl-side">${els}</div></div>`;
      if (b.k === 'open') return `<div class="cl-wrap">${els}</div>`;
      return `${head}<div class="cl-grid">${els}</div>`;
    };
    host.innerHTML = `<div class="cl" dir="rtl" data-noi18n><div class="cl-st"><div class="cl-in">${D.beats.map((b) => `<div class="cl-bt ${b.k}">${body(b)}</div>`).join('')}<div class="cl-cap"><span></span></div></div>
      <button type="button" class="cl-go" data-a="play" aria-label="شغّل المقطع">${I.play}</button></div>
      <div class="cl-prog">${L.map(() => '<i></i>').join('')}</div>
      <div class="cl-bar"><button type="button" data-a="play"></button><button type="button" data-a="mute"></button>${D.beats.map((b, i) => `<button type="button" data-b="${i}">${esc(b.tab)}</button>`).join('')}</div></div>`;
    const $ = (q) => host.querySelector(q), $$ = (q) => [...host.querySelectorAll(q)];
    const bts = $$('.cl-bt'), segs = $$('.cl-prog i'), cap = $('.cl-cap span'), els = $$('.cl-e'), elAt = E.filter((e) => e.k !== 'open').map((e) => e.at);
    const tabs = $$('[data-b]'), playB = $('.cl-bar [data-a=play]'), muteB = $('[data-a=mute]');
    let t = 0, run = false, mute = false, raf = 0, last = 0, said = -1, busy = false, held = 0, dead = false;
    const scn = D.beats.map(() => null);
    D.beats.forEach((b, i) => { if (b.scene) window.pdScenes.mount(bts[i].querySelector('.cl-scr'), b.scene, { ext: true }).then((h) => { if (!dead) { scn[i] = { h, t: Math.max(0, t - b.from) }; h.at(scn[i].t); } }).catch(() => {}); });   // a scene that did not load: the words and the voice go on

    /* sounds: decoded at the first tap, since a phone allows sound only after one */
    let ac = null; const buf = {};
    const wake = () => {
      if (ac || !(window.AudioContext || window.webkitAudioContext)) return;
      ac = new (window.AudioContext || window.webkitAudioContext)();
      [...new Set(Object.values(SFX).concat('done'))].forEach((n) => fetch(`/challenge/clips/sfx/${n}.mp3`).then((r) => r.arrayBuffer()).then((a) => ac.decodeAudioData(a)).then((b) => { buf[n] = b; }).catch(() => {}));
    };
    const sfx = (n) => { if (mute || !ac || !buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = n === 'whoosh' ? 0.12 : 0.18; s.buffer = buf[n]; s.connect(g); g.connect(ac.destination); s.start(); };

    const hush = () => { busy = false; said = -1; if (NB.canSay) speechSynthesis.cancel(); };
    function speak(i) {
      said = i; held = 0; busy = false;
      if (mute || !NB.canSay) return;
      const parts = NB.runs(L[i].text); let left = parts.length; busy = left > 0;
      parts.forEach(([l, txt]) => {
        const u = new SpeechSynthesisUtterance(txt), v = NB.voiceFor(l);
        u.lang = l === 'en' ? 'en-US' : 'ar-SA'; if (v) u.voice = v;
        u.onend = u.onerror = () => { left -= 1; if (!left && said === i) busy = false; };
        speechSynthesis.speak(u);
      });
    }
    const lineAt = (x) => { let i = L.length - 1; while (i > 0 && L[i].at > x) i -= 1; return i; };
    function show() {
      const i = lineAt(t), b = L[i].bi;
      bts.forEach((x, k) => x.classList.toggle('on', k === b));
      tabs.forEach((x, k) => x.setAttribute('aria-current', k === b));
      els.forEach((x, k) => x.classList.toggle('on', elAt[k] <= t));
      segs.forEach((x, k) => x.style.setProperty('--f', Math.max(0, Math.min(1, (t - L[k].at) / L[k].d))));
      if (cap.textContent !== L[i].text) cap.textContent = L[i].text;
      if (scn[b]) scn[b].h.at(scn[b].t);
    }
    function setRun(v) {
      run = v; const over = t >= END;
      const name = v ? 'وقّف' : over ? 'من الأول' : 'شغّل';
      playB.innerHTML = `${v ? I.pause : over ? I.again : I.play}${name}`;
      $('.cl-go').hidden = v; $('.cl-go').innerHTML = over ? I.again : I.play;
      muteB.innerHTML = mute ? I.off : I.on; muteB.setAttribute('aria-label', mute ? 'شغّل الصوت' : 'اكتم الصوت');
      cancelAnimationFrame(raf); last = 0;
      if (v) raf = requestAnimationFrame(loop); else hush();
    }
    function seek(x) {
      t = Math.max(0, Math.min(END, x)); hush();
      const b = L[lineAt(t)].bi; if (scn[b]) scn[b].t = t - D.beats[b].from;
      show();
    }
    function loop(ts) {
      if (!host.isConnected) { stop(); return; }
      const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
      const i = lineAt(t); if (said !== i) speak(i);
      const before = t, end = L[i].at + L[i].d;
      // the line's time is over and the voice is not: the words wait, the scene goes on
      if (t + dt >= end && busy && held < HOLD) held += dt;
      else t = Math.min(t + dt, END);
      const b = L[i].bi; if (scn[b]) scn[b].t += dt;
      const ev = E.find((e) => (e.at > before || (!before && !e.at)) && e.at <= t && t > before); if (ev) sfx(SFX[ev.k]);
      show();
      if (t >= END) { sfx('done'); setRun(false); return; }
      raf = requestAnimationFrame(loop);
    }
    const onClick = (e) => {
      const b = e.target.closest('button'), p = e.target.closest('.cl-prog');
      if (p) { const k = segs.findIndex((x) => e.clientX <= x.getBoundingClientRect().right + 4); wake(); seek(L[k < 0 ? L.length - 1 : k].at); setRun(true); return; }
      if (!b) return;
      if (b.dataset.b) { wake(); seek(D.beats[+b.dataset.b].from); setRun(true); }
      else if (b.dataset.a === 'mute') { mute = !mute; if (mute) hush(); said = mute ? lineAt(t) : said; setRun(run); }
      else { wake(); if (run) setRun(false); else { seek(t >= END ? 0 : L[lineAt(t)].at); setRun(true); } }   // a stopped line is said again from its start
    };
    const onHide = () => { if (document.hidden && run) setRun(false); };
    host.addEventListener('click', onClick); document.addEventListener('visibilitychange', onHide);
    function stop() { if (dead) return; dead = true; cancelAnimationFrame(raf); hush(); host.removeEventListener('click', onClick); document.removeEventListener('visibilitychange', onHide); if (ac) ac.close(); }
    show(); setRun(false);
    return { stop, seek, end: END };
  }
  window.pdClip = { def: (id, d) => { DEFS[id] = d; }, mount, has: (id) => !!DEFS[id] };
})();
