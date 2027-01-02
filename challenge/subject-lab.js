/* PharmaDuck — «طبّق معلوماتك» of an uploaded challenge — window.pdSubjectLab(data) (2026-12-14)
   A copy of pathophys-lab.js (the seven games, the same look, classes pdpl-*), made into a factory so every uploaded
   challenge brings its own data (owner, 2026-12-14: «اكتب البرومبت منه بنفس التسميات ونفس شو انعمل فيه»):
     data = { key, ch: [{ id, ar, en, ic }], chain, clinic, lab, twin, arrow, body, why }  (the shapes of pathophys-games.js)
   It returns { mount, back } like window.PD_PHYS_LAB; a game with no rounds is left out of the list. The body map
   keeps pathophys-games.js's organs (PD_PP_ORGANS, copied below), and the scores are kept per challenge. */
(() => {
  if (window.pdSubjectLab) return;
  const ORGANS = {
    brain: ['الدماغ', 170, 27, 'Brain'], eye: ['العين', 161, 38, 'Eye'], pituitary: ['الغدة النخامية', 178, 45, 'Pituitary gland'],
    thyroid: ['الغدة الدرقية', 170, 59, 'Thyroid gland'], esoph: ['المريء', 170, 77, 'Esophagus'], lung: ['الرئة', 151, 90, 'Lung'],
    heart: ['القلب', 183, 101, 'Heart'], liver: ['الكبد', 150, 118, 'Liver'], gall: ['المرارة', 157, 132, 'Gallbladder'],
    stomach: ['المعدة', 189, 120, 'Stomach'], pancreas: ['البنكرياس', 175, 134, 'Pancreas'], adrenal: ['الغدة الكظرية', 194, 139, 'Adrenal gland'],
    kidney: ['الكلية', 194, 153, 'Kidney'], intestine: ['الأمعاء', 170, 152, 'Small intestine'], colon: ['القولون', 145, 156, 'Colon'],
    bladder: ['المثانة', 170, 171, 'Bladder'], vessel: ['الأوعية الدموية', 152, 268, 'Blood vessels'], skin: ['الجلد', 190, 196, 'Skin'],
    bone: ['العظام', 152, 232, 'Bones'], nerve: ['الأعصاب الطرفية', 188, 244, 'Peripheral nerves'], foot: ['القدمان', 188, 303, 'Feet']
  };
  window.pdSubjectLab = (DATA) => {
  const CH = DATA.ch || [];
  const ORG = ORGANS;
  const D = {
    chain: DATA.chain || [], clinic: DATA.clinic || [], lab: DATA.lab || [],
    twin: DATA.twin || [], arrow: DATA.arrow || [], body: DATA.body || [],
    why: DATA.why || []
  };
  const GAMES_ALL = [
    ['chain', '🧩', 'سلسلة الدومينو', 'رتّب خطوات المرض، وطلّع الكرت الدخيل', '#4f8df7'],
    ['clinic', '🦆', 'عيادة البطة', 'الحالة بتنكشف شوي شوي — خمّن بأقل قرائن', '#17b877'],
    ['lab', '🔬', 'المحقّق المخبري', 'من لوحة التحاليل للتشخيص والعضو المتضرّر', '#9b6bf2'],
    ['twin', '⚖️', 'توأم الأمراض', 'مرضان بيتشابهوا — وزّع الملامح صح', '#e0a52b'],
    ['arrow', '↕️', 'فوق ولا تحت؟', 'كل قيمة: ↑ ولا ↓ ولا طبيعية', '#e2574c'],
    ['body', '🫀', 'خريطة الجسم', 'من وين بيبلّش المرض، ووين بيوصل', '#d9638f'],
    ['why', '💡', 'ليش بيصير هيك؟', 'أربع آليات معقولة، وحدة بس صح', '#0ea5a5']
  ];
  const GAMES = GAMES_ALL.filter(([id]) => D[id] && D[id].length);
  const ROUND = { chain: 5, clinic: 6, lab: 6, twin: 3, arrow: 5, body: 4, why: 8 };

  const S = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: scores just aren't kept */ } }
  };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let mdBase = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<mark>$1</mark>');   // replaced by the engine's lt() on mount
  // names are written 'عربي|English': the Arabic stays its own line and the English sits under it,
  // small and isolated, so the two scripts never share a line (no bidi reordering)
  const md = (s) => {
    const str = String(s == null ? '' : s), k = str.indexOf('|');
    if (k < 0) return /[\u0600-\u06FF]/.test(str) ? mdBase(str) : `<bdi dir="ltr">${mdBase(str)}</bdi>`;   // an all-English name keeps its order inside RTL
    return `<span class="pdpl-bi"><span class="ar">${mdBase(str.slice(0, k))}</span><span class="en" dir="ltr" lang="en">${esc(str.slice(k + 1))}</span></span>`;
  };
  const plain = (s) => String(s == null ? '' : s).split('|')[0].replace(/\*\*/g, '');
  const orgAr = (o) => (ORG[o] || [o])[0];
  const orgBi = (o) => (ORG[o] && ORG[o][3] ? md(`${ORG[o][0]}|${ORG[o][3]}`) : esc(orgAr(o)));
  const chName = (id) => { const c = CH.find((x) => x.id === id); return c ? c.ar : id; };
  const chIcon = (id) => { const c = CH.find((x) => x.id === id); return c ? c.ic : '•'; };

  /* العربية بتعدّ بالمثنّى: قرينة، قرينتان، تلات قرائن. "2 قرائن" غلط. */
  const count = (n, one, two, many) => (n === 1 ? one : n === 2 ? two : n + ' ' + many);
  const clues = (n) => count(n, 'قرينة واحدة', 'قرينتين', 'قرائن');
  const points = (n) => count(n, 'نقطة واحدة', 'نقطتان', 'نقاط');

  const BEST = 'pdpl_best_' + (DATA.key || ''), WRONG = 'pdpl_wrong_' + (DATA.key || '');
  const best = () => S.get(BEST, {});
  function saveBest(g, pct) { const b = best(); if (!(b[g] >= pct)) { b[g] = pct; S.set(BEST, b); } }
  function addWrong(g, id) {
    const w = S.get(WRONG, []);
    if (!w.some((x) => x.g === g && x.id === id)) { w.push({ g, id, at: Date.now() }); S.set(WRONG, w.slice(-80)); }
  }
  const clearWrong = (g, id) => S.set(WRONG, S.get(WRONG, []).filter((x) => !(x.g === g && x.id === id)));

  /* ---------------- styles: the site variables, so the light theme (html.pd-light) just works ---------------- */
  const CSS = `
.pdpl{--ok:#34D399;--bad:#F87171;--okb:rgba(52,211,153,.14);--badb:rgba(248,113,113,.12)}
html.pd-light .pdpl{--ok:#059669;--bad:#DC2626;--okb:rgba(5,150,105,.10);--badb:rgba(220,38,38,.08)}
.pdpl *{box-sizing:border-box}
.pdpl mark{background:none;color:inherit;font-weight:700}
.pdpl bdi{unicode-bidi:isolate}
.pdpl-lead{margin:2px 0 14px;color:var(--pd-muted);font-size:14.5px;line-height:1.8}
.pdpl-hub{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.pdpl-hub button{display:flex;align-items:center;gap:14px;width:100%;min-height:76px;padding:14px 16px;border:1px solid var(--pd-line);border-inline-start:5px solid var(--c);border-radius:20px;background:var(--pd-glass);color:inherit;font:inherit;text-align:start;cursor:pointer;transition:transform .2s var(--pd-ease),border-color .2s,box-shadow .2s}
.pdpl-hub button:hover{transform:translateY(-2px);box-shadow:0 16px 36px -22px var(--c)}
html.pd-light .pdpl-hub button{background:#fff}
.pdpl-hub .ic{font-size:28px;line-height:1}
.pdpl-hub b{display:block;font-size:16px}
.pdpl-hub small{display:block;color:var(--pd-muted);font-size:13px;line-height:1.55;margin-top:2px}
.pdpl-hub .sc{margin-inline-start:auto;font-weight:700;font-size:13px;color:var(--c);white-space:nowrap}
html.pd-light .pdpl-hub .sc{filter:brightness(.8)}
.pdpl-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 16px;border:1px solid var(--pd-line-2);border-radius:999px;background:var(--pd-glass);color:inherit;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.pdpl-btn:hover{background:var(--pd-glass-2)}
.pdpl-btn.main{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));border:0;color:#06110C}
.pdpl-btn:disabled{opacity:.45;cursor:default}
.pdpl-q{padding:16px 18px;border:1px solid var(--pd-line);border-radius:20px;background:var(--pd-glass);margin-bottom:12px}
html.pd-light .pdpl-q{background:#fff}
.pdpl-q p{margin:0 0 6px;font-size:13px;color:var(--pd-faint)}
.pdpl-q h2{margin:0;font-size:17px;font-weight:600;line-height:1.7}
.pdpl-prog{display:flex;align-items:center;gap:10px;margin-bottom:12px;font-size:13.5px;font-weight:600;color:var(--pd-muted)}
.pdpl-prog .bar{flex:1;height:6px;border-radius:9px;background:var(--pd-line);overflow:hidden}
.pdpl-prog .bar i{display:block;height:100%;background:var(--pd-accent);transition:width .3s}
.pdpl-opts{display:grid;gap:10px}
.pdpl-bi{display:inline-flex;flex-direction:column;align-items:flex-start;vertical-align:middle;line-height:1.3;gap:1px;max-width:100%}
.pdpl-bi .en{font-size:.78em;font-weight:500;opacity:.68;unicode-bidi:isolate;letter-spacing:.1px}
.pdpl-opt .pdpl-bi,.pdpl-side .pdpl-bi{display:flex}
.pdpl-opt{padding:13px 15px;border:1px solid var(--pd-line-2);border-radius:16px;background:var(--pd-glass);color:inherit;font:inherit;font-size:15px;text-align:start;line-height:1.65;cursor:pointer}
html.pd-light .pdpl-opt{background:#fff}
.pdpl-opt:hover:not([disabled]){border-color:var(--pd-accent)}
.pdpl-opt.ok{border-color:var(--ok);background:var(--okb);font-weight:600}
.pdpl-opt.no{border-color:var(--bad);background:var(--badb)}
.pdpl-fb{margin-top:14px;padding:14px 16px;border:1px solid;border-radius:18px;line-height:1.8;animation:pdplIn .3s var(--pd-ease)}
.pdpl-fb.ok{border-color:var(--ok);background:var(--okb)}
.pdpl-fb.no{border-color:var(--bad);background:var(--badb)}
.pdpl-fb h3{margin:0 0 6px;font-size:15.5px}
.pdpl-fb p{margin:0 0 8px;font-size:14.5px}
@keyframes pdplIn{from{opacity:0;transform:translateY(6px)}}
.pdpl-sl{font-size:12.5px;color:var(--pd-faint)}
.pdpl-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
/* سلسلة الدومينو */
.pdpl-slots{display:grid;gap:8px;margin-bottom:14px}
.pdpl-slot{display:flex;align-items:center;gap:10px;min-height:52px;padding:10px 12px;border:1.5px dashed var(--pd-line-2);border-radius:14px;font-size:14.5px;line-height:1.55}
.pdpl-slot .n{flex:none;width:26px;height:26px;display:grid;place-items:center;border-radius:99px;background:rgba(79,141,247,.18);font-weight:700;font-size:12.5px}
.pdpl-slot.full{border-style:solid;background:rgba(79,141,247,.08);cursor:pointer}
.pdpl-slot.ok{border-style:solid;border-color:var(--ok);background:var(--okb)}
.pdpl-slot.no{border-style:solid;border-color:var(--bad);background:var(--badb)}
.pdpl-cards{display:grid;gap:8px}
.pdpl-card{padding:12px 14px;border:1px solid var(--pd-line-2);border-radius:14px;background:var(--pd-glass);color:inherit;font:inherit;font-size:14.5px;text-align:start;line-height:1.6;cursor:pointer}
html.pd-light .pdpl-card{background:#fff}
.pdpl-card.out{opacity:.35;text-decoration:line-through}
.pdpl-bin{margin-top:10px;padding:12px;border:1.5px dashed var(--bad);border-radius:14px;text-align:center;font-size:14px;color:var(--pd-muted);cursor:pointer}
/* عيادة البطة */
.pdpl-clue{padding:11px 14px;border-inline-start:4px solid var(--ok);border-radius:12px;background:var(--okb);margin-bottom:8px;line-height:1.7;font-size:14.5px;animation:pdplIn .28s var(--pd-ease)}
.pdpl-pts{display:inline-block;padding:3px 10px;border-radius:99px;background:var(--okb);color:var(--ok);font-weight:700;font-size:12.5px}
/* المحقّق المخبري */
.pdpl-labs{display:grid;gap:6px;margin-bottom:12px}
.pdpl-lab{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--pd-line);border-radius:12px;background:var(--pd-glass);font-size:14.5px}
html.pd-light .pdpl-lab{background:#fff}
.pdpl-lab .nm{flex:1;font-weight:600}
.pdpl-lab .vl{font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate;color:var(--pd-muted)}
.pdpl-lab .ar{width:22px;text-align:center;font-weight:900}
.pdpl-lab .ar.up{color:var(--bad)}.pdpl-lab .ar.dn{color:#4f8df7}.pdpl-lab .ar.eq{color:var(--pd-faint)}
/* توأم الأمراض */
.pdpl-sides{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.pdpl-side{min-height:52px;padding:11px;border:1.5px solid;border-radius:14px;color:inherit;font:inherit;font-weight:700;font-size:14.5px;line-height:1.4;cursor:pointer}
.pdpl-side.a{border-color:#4f8df7;background:rgba(79,141,247,.1)}
.pdpl-side.b{border-color:#e0a52b;background:rgba(224,165,43,.1)}
.pdpl-item{padding:14px;border:1px solid var(--pd-line-2);border-radius:16px;background:var(--pd-glass);text-align:center;line-height:1.7;font-size:15px;margin-bottom:10px}
html.pd-light .pdpl-item{background:#fff}
/* فوق ولا تحت */
.pdpl-arr{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid var(--pd-line);border-radius:14px;margin-bottom:8px;font-size:14.5px}
.pdpl-arr .nm{flex:1;font-weight:600}
.pdpl-arr button{width:44px;height:44px;border:1px solid var(--pd-line-2);border-radius:12px;background:transparent;color:inherit;font-size:17px;font-weight:900;cursor:pointer}
.pdpl-arr button.sel{border-color:var(--pd-accent);background:var(--okb)}
.pdpl-arr button.ok{border-color:var(--ok);background:var(--okb)}
.pdpl-arr button.no{border-color:var(--bad);background:var(--badb)}
/* خريطة الجسم */
.pdpl-body{display:block;width:100%;max-width:420px;margin:0 auto 12px;touch-action:manipulation}
.pdpl-body .sil>*{fill:var(--pd-glass-2);stroke:var(--pd-line-2);stroke-width:1.2}
html.pd-light .pdpl-body .sil>*{fill:rgba(11,42,28,.06)}
.pdpl-body .tag{cursor:pointer}
.pdpl-body .side{font-size:7.5px;fill:var(--pd-faint);text-anchor:middle}
.pdpl-body .tag rect{fill:var(--pd-bg-2);stroke:var(--pd-line-2);stroke-width:1.2}
.pdpl-body .tag text{font-size:9.5px;font-weight:600;fill:var(--pd-text);text-anchor:middle;pointer-events:none}
.pdpl-body .tag .tie{fill:none;stroke:var(--pd-faint);stroke-width:1.1}
.pdpl-body .tag .dot{fill:var(--pd-faint);stroke:none}
.pdpl-body .tag:hover rect,.pdpl-body .tag:focus-visible rect{stroke:var(--pd-accent);stroke-width:2}
.pdpl-body .tag.pick rect{fill:#17b877;stroke:#0e8f5c}
.pdpl-body .tag.pick text{fill:#fff}
.pdpl-body .tag.pick .tie{stroke:#17b877;fill:none}
.pdpl-body .tag.pick .dot{fill:#17b877}
.pdpl-body .tag.start rect{fill:#4f8df7;stroke:#2c6fd6}
.pdpl-body .tag.start text{fill:#fff}
.pdpl-body .tag.start .tie{stroke:#4f8df7}
.pdpl-body .tag.start .dot{fill:#4f8df7}
.pdpl-body .tag.bad rect{fill:#e2574c;stroke:#b8382e}
.pdpl-body .tag.bad text{fill:#fff}
.pdpl-body .tag.bad .tie{stroke:#e2574c}
.pdpl-body .tag.bad .dot{fill:#e2574c}
.pdpl-chips{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px}
.pdpl-chip{padding:7px 12px;border:1px solid var(--pd-line-2);border-radius:99px;font-size:13px}
.pdpl-chip.on{border-color:var(--ok);background:var(--okb);font-weight:700}
.pdpl-end{text-align:center;padding:26px 12px;border:1px solid var(--pd-line);border-radius:26px;background:var(--pd-glass)}
html.pd-light .pdpl-end{background:#fff}
.pdpl-end .big{font-size:44px;font-weight:800;line-height:1.1}
@media (prefers-reduced-motion:reduce){.pdpl *{animation:none!important;transition:none!important}}
`;
  let cssDone = false;
  function mountCss() {
    if (cssDone || document.getElementById('pdpl-css')) return;
    cssDone = true;
    const st = document.createElement('style'); st.id = 'pdpl-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------------- state ---------------- */
  let host = null, run = null, playSound = () => false;
  const $ = (s) => host && host.querySelector(s);
  // the engine's root (.pdph) is the scrolling element; bring the top of the tab into view under its sticky header
  function toTop() {
    if (!host) return;
    const sc = host.closest('.pdph'); if (!sc) return;
    const y = host.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 86;
    if (sc.scrollTop > y) sc.scrollTop = Math.max(0, y);
  }

  // a redraw removes the button that had focus; keep focus inside the challenge so Escape still works
  const keepFocus = () => { const sc = host.closest('.pdph'); if (sc && !sc.contains(document.activeElement)) sc.focus({ preventScroll: true }); };
  function drawHub() {
    run = null;
    const b = best();
    host.innerHTML = `<div class="pdpl">
      <p class="pdpl-lead">السؤال هون دايماً <b>ليش</b>: ليش بيصير هيك، وشو بيجي بعده. كل لعبة بتختبر السلسلة نفسها، مش الحفظ، وكل جولة آخرها رقم الشريحة.</p>
      <div class="pdpl-hub">
        ${GAMES.filter(([g]) => D[g].length).map(([g, ic, t, d, c]) => `
          <button type="button" data-game="${g}" style="--c:${c}">
            <span class="ic" aria-hidden="true">${ic}</span>
            <span><b>${esc(t)}</b><small>${esc(d)}</small></span>
            <span class="sc">${b[g] != null ? `🏅 ${b[g]}%` : `${D[g].length} ${g === 'twin' ? 'مقارنة' : g === 'clinic' ? 'حالة' : 'جولة'}`}</span>
          </button>`).join('')}
      </div></div>`;
    keepFocus();
  }

  const prog = () => `<div class="pdpl-prog"><span>${run.i + 1} من ${run.qs.length}</span>
    <span class="bar"><i style="width:${Math.round((run.i / run.qs.length) * 100)}%"></i></span><span>✓ ${run.ok}</span></div>`;
  const backBar = () => `<div class="pdpl-row" style="margin:0 0 12px"><button type="button" class="pdpl-btn" data-pl="hub">كل الألعاب</button></div>`;
  const slLine = (sl, extra) => `<p class="pdpl-sl">من الشرائح: <bdi dir="ltr">${esc(sl)}</bdi>${extra ? ' · ' + md(extra) : ''}</p>`;
  const nextBtn = () => `<div class="pdpl-row"><button type="button" class="pdpl-btn main" data-pl="next">${run.i >= run.qs.length - 1 ? 'شوف النتيجة' : 'التالي'} ←</button></div>`;
  const view = (html) => { host.innerHTML = `<div class="pdpl">${html}</div>`; keepFocus(); };

  function startGame(g) {
    const n = Math.min(ROUND[g] || 6, D[g].length);
    run = { g, qs: shuffle(D[g]).slice(0, n), i: 0, ok: 0, answered: false, state: null };
    draw();
  }
  function draw() {
    if (!run) return drawHub();
    if (run.i >= run.qs.length) return drawEnd();
    ({ chain: drawChain, clinic: drawClinic, lab: drawLab, twin: drawTwin, arrow: drawArrow, body: drawBody, why: drawWhy })[run.g]();
  }
  function drawEnd() {
    const pct = Math.round((run.ok / run.qs.length) * 100), g = run.g;
    saveBest(g, pct);
    beep(pct >= 60 ? 'win' : 'lose');
    view(`<div class="pdpl-end">
      <div class="big">${pct}%</div>
      <p class="pdpl-lead" style="margin-top:8px">${run.ok} من ${run.qs.length} ${pct >= 80 ? '— ممتاز! 👏' : pct >= 50 ? '— منيح، كمان جولة؟' : '— راجع الشرح وجرّب كمان مرّة'}</p>
      <div class="pdpl-row" style="justify-content:center">
        <button type="button" class="pdpl-btn main" data-game="${g}">كمان جولة</button>
        <button type="button" class="pdpl-btn" data-pl="hub">كل الألعاب</button>
      </div></div>`);
    run = null;
    toTop();
  }

  /* a short tone, like the rest of the challenge (respects the 🔊 button) */
  let actx;
  function beep(type) {
    if (!playSound()) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const seq = { ok: [[660, 0], [880, .08]], bad: [[220, 0], [160, .1]], win: [[523, 0], [659, .1], [784, .2]], lose: [[392, 0], [330, .15]] }[type];
      seq.forEach(([f, t]) => {
        const o = actx.createOscillator(), gn = actx.createGain();
        o.type = type === 'bad' || type === 'lose' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
        gn.gain.setValueAtTime(0.0001, actx.currentTime + t);
        gn.gain.exponentialRampToValueAtTime(0.1, actx.currentTime + t + 0.02);
        gn.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.18);
        o.connect(gn).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.2);
      });
    } catch (e) { /* no audio */ }
  }

  function mark(ok, id) {
    run.answered = true;
    if (ok) { run.ok++; clearWrong(run.g, id); } else addWrong(run.g, id);
    beep(ok ? 'ok' : 'bad');
  }
  function fb(ok, title, text, sl, extra) {
    return `<div class="pdpl-fb ${ok ? 'ok' : 'no'}" role="status"><h3>${ok ? 'صح! 👏' : 'مش هيك'} ${title || ''}</h3>
      <p>${md(text)}</p>${slLine(sl, extra)}${nextBtn()}</div>`;
  }
  const head = (q, label, h) => `<div class="pdpl-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))}${label ? ' · ' + label : ''}</p><h2>${h}</h2></div>`;

  /* ---------------- 1. سلسلة الدومينو ---------------- */
  function drawChain() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) {
      run.state = { id: q.id, placed: [], out: null, cards: shuffle(q.steps.concat([q.decoy])) };
      run.answered = false;
    }
    const st = run.state, n = q.steps.length;
    const slot = (i) => {
      const v = st.placed[i];
      const cls = !run.answered ? (v ? 'full' : '') : (v === q.steps[i] ? 'ok' : 'no');
      return `<div class="pdpl-slot ${cls}"${v && !run.answered ? ` data-unplace="${i}" role="button" tabindex="0" aria-label="شيل الخطوة ${i + 1}"` : ''}>
        <span class="n">${i + 1}</span><span>${v ? md(v) : '…'}</span></div>`;
    };
    view(`${backBar()}${prog()}${head(q, '', md(q.t))}
      <p class="pdpl-lead">اضغط الكروت بالترتيب الصح. في <b>كرت واحد دخيل</b> — حطّه بالسلّة. وإذا غلطت بخطوة اضغط عليها لتشيلها.</p>
      <div class="pdpl-slots">${Array.from({ length: n }, (_, i) => slot(i)).join('')}</div>
      <div class="pdpl-cards">${st.cards.map((c, k) => {
        const used = st.placed.indexOf(c) >= 0 || st.out === c;
        return `<button type="button" class="pdpl-card ${used ? 'out' : ''}" data-card="${k}" ${used || run.answered ? 'disabled' : ''}>${md(c)}</button>`;
      }).join('')}</div>
      <div class="pdpl-bin" ${run.answered ? '' : 'data-bin="1" role="button" tabindex="0"'}>🗑️ السلّة${st.out ? ' — ' + md(st.out) : ' (حطّ الكرت الدخيل هون)'}</div>
      <div id="pdplFb"></div>`);
    if (run.answered) {
      const okAll = st.placed.every((v, i) => v === q.steps[i]) && st.out === q.decoy;
      $('#pdplFb').innerHTML = fb(okAll, '', q.why, q.sl, st.out === q.decoy ? '' : 'الكرت الدخيل كان: ' + q.decoy);
    }
  }
  function chainTap(k) {
    const q = run.qs[run.i], st = run.state, card = st.cards[k];
    if (card == null || run.answered || st.placed.indexOf(card) >= 0 || st.out === card) return;
    if (st.placed.length < q.steps.length) st.placed.push(card); else return;
    if (st.placed.length === q.steps.length && st.out == null) st.out = st.cards.find((c) => st.placed.indexOf(c) < 0) || null;
    finishChainIfReady();
  }
  function chainBin() {
    const st = run.state;
    if (run.answered || st.out) return;
    const free = st.cards.filter((c) => st.placed.indexOf(c) < 0);
    if (free.length !== 1) { window.pdToast && window.pdToast('السلّة بتاخد آخر كرت بيضلّ — رتّب الخطوات أول'); return; }
    st.out = free[0];
    finishChainIfReady();
  }
  function finishChainIfReady() {
    const q = run.qs[run.i], st = run.state;
    if (st.placed.length === q.steps.length && st.out) mark(st.placed.every((v, i) => v === q.steps[i]) && st.out === q.decoy, q.id);
    drawChain();
  }

  /* ---------------- 2. عيادة البطة ---------------- */
  function drawClinic() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) {
      run.state = { id: q.id, shown: 1, pick: -1, opts: shuffle(q.o.map((t, i) => [t, i])) };
      run.answered = false;
    }
    const st = run.state, pts = Math.max(1, q.clues.length - st.shown + 1);
    view(`${backBar()}${prog()}${head(q, 'عيادة البطة 🦆', 'شو تشخيصك؟')}
      ${run.answered ? '' : `<p class="pdpl-lead">كل قرينة إضافية بتقلّل النقاط. <span class="pdpl-pts">${points(pts)}</span></p>`}
      <div>${q.clues.slice(0, st.shown).map((c) => `<div class="pdpl-clue">${md(c)}</div>`).join('')}</div>
      ${!run.answered && st.shown < q.clues.length ? `<div class="pdpl-row"><button type="button" class="pdpl-btn" data-clue="1">أعطيني قرينة كمان ↓</button></div>` : ''}
      <div class="pdpl-opts" style="margin-top:12px">${st.opts.map(([t, i]) => {
        const cls = run.answered ? (i === q.c ? 'ok' : i === st.pick ? 'no' : '') : '';
        return `<button type="button" class="pdpl-opt ${cls}" data-dx="${i}" ${run.answered ? 'disabled' : ''}>${md(t)}</button>`;
      }).join('')}</div>
      <div id="pdplFb"></div>`);
    if (run.answered) $('#pdplFb').innerHTML = fb(st.pick === q.c, md(q.dx), q.why, q.sl, st.pick === q.c ? `خمّنت بعد ${clues(st.shown)} — ${points(pts)}` : '');
  }

  /* ---------------- 3. المحقّق المخبري ---------------- */
  const arrowOf = (d) => (d > 0 ? ['↑', 'up', 'مرتفع'] : d < 0 ? ['↓', 'dn', 'منخفض'] : ['=', 'eq', 'طبيعي']);
  function drawLab() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: -1, opts: shuffle(q.o.map((t, i) => [t, i])) }; run.answered = false; }
    const st = run.state;
    view(`${backBar()}${prog()}${head(q, 'المحقّق المخبري 🔬', md(q.q))}
      <div class="pdpl-labs">${q.labs.map(([nm, vl, d]) => {
        const [a, c, sr] = arrowOf(d);
        return `<div class="pdpl-lab"><span class="nm">${md(nm)}</span><span class="vl">${esc(vl)}</span><span class="ar ${c}" aria-label="${sr}">${a}</span></div>`;
      }).join('')}</div>
      <div class="pdpl-opts">${st.opts.map(([t, i]) => {
        const cls = run.answered ? (i === q.c ? 'ok' : i === st.pick ? 'no' : '') : '';
        return `<button type="button" class="pdpl-opt ${cls}" data-dx="${i}" ${run.answered ? 'disabled' : ''}>${md(t)}</button>`;
      }).join('')}</div>
      <div id="pdplFb"></div>`);
    if (run.answered) {
      const o = q.organ && ORG[q.organ];
      $('#pdplFb').innerHTML = fb(st.pick === q.c, '', q.why, q.sl, o ? 'العضو المتضرّر: ' + o[0] : '');
    }
  }

  /* ---------------- 4. توأم الأمراض ---------------- */
  function drawTwin() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, j: 0, ok: 0, items: shuffle(q.items), last: null }; run.answered = false; }
    const st = run.state, pass = Math.ceil(st.items.length * 0.75);
    if (st.j >= st.items.length) {
      if (!run.answered) mark(st.ok >= pass, q.id);
      view(`${backBar()}${prog()}${head(q, '', `${md(q.a)} ⚖️ ${md(q.b)}`)}
        <div class="pdpl-fb ${st.ok >= pass ? 'ok' : 'no'}"><h3>${st.ok} من ${st.items.length} صح</h3>
          <p>راجع اللي غلط: كل ملمح تحت مكتوب جنبه المرض الصح.</p>${slLine(q.sl)}${nextBtn()}</div>
        <div style="margin-top:12px">${q.items.map(([t, side]) => `<div class="pdpl-item" style="text-align:start"><b style="color:${side ? '#d4941c' : '#4f8df7'}">${md(side ? q.b : q.a)}</b> — ${md(t)}</div>`).join('')}</div>`);
      return;
    }
    const [text] = st.items[st.j];
    view(`${backBar()}${prog()}${head(q, `ملمح ${st.j + 1} من ${st.items.length} · ✓ ${st.ok}`, 'هاد الملمح لمين؟')}
      <div class="pdpl-item">${md(text)}</div>
      ${st.last ? `<div class="pdpl-fb ${st.last.ok ? 'ok' : 'no'}" style="margin:0 0 12px"><h3>${st.last.ok ? 'صح 👏' : 'مش هيك'}</h3><p>${md(st.last.txt)} — <b>${md(st.last.side ? q.b : q.a)}</b></p></div>` : ''}
      <div class="pdpl-sides">
        <button type="button" class="pdpl-side a" data-side="0">${md(q.a)}</button>
        <button type="button" class="pdpl-side b" data-side="1">${md(q.b)}</button>
      </div>`);
  }

  /* ---------------- 5. فوق ولا تحت؟ ---------------- */
  function drawArrow() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: {} }; run.answered = false; }
    const st = run.state, all = q.items.every((_, i) => st.pick[i] != null);
    view(`${backBar()}${prog()}${head(q, 'فوق ولا تحت؟ ↕️', md(q.t))}
      <div>${q.items.map(([nm, want], i) => {
        const p = st.pick[i];
        const cell = (v, lbl, sr) => {
          const cls = run.answered ? (v === want ? 'ok' : p === v ? 'no' : '') : (p === v ? 'sel' : '');
          return `<button type="button" class="${cls}" data-arr="${i}:${v}" ${run.answered ? 'disabled' : ''} aria-pressed="${p === v}" aria-label="${esc(plain(nm))}: ${sr}">${lbl}</button>`;
        };
        return `<div class="pdpl-arr"><span class="nm">${md(nm)}</span>${cell(1, '↑', 'مرتفع')}${cell(0, '=', 'طبيعي')}${cell(-1, '↓', 'منخفض')}</div>`;
      }).join('')}</div>
      ${!run.answered ? `<div class="pdpl-row"><button type="button" class="pdpl-btn main" data-pl="arrdone" ${all ? '' : 'disabled'}>${all ? 'تأكّد' : 'جاوب على الكل'}</button></div>` : ''}
      <div id="pdplFb"></div>`);
    if (run.answered) {
      const good = q.items.filter(([, w], i) => st.pick[i] === w).length;
      $('#pdplFb').innerHTML = fb(good === q.items.length, `${good} من ${q.items.length}`, q.why, q.sl);
    }
  }

  /* ---------------- 6. خريطة الجسم ---------------- */
  /* 2026-12-03: الجسم بالنص مرسوم من الأمام، والأسماء بلوحات على الجنبين وكل لوحة موصولة بخط رفيع لنقطة
     العضو. مواضع الأعضاء بملف البيانات هي إحداثيات هاي الرسمة نفسها، و**يمين المريض على يسار الشاشة**.
     اللوحات بتنرتّب بالعمود حسب ارتفاع نقطتها مع فراغ ثابت، فما بتتراكب. مجرَّبة على 600 جولة عشوائية. */
  const MIN_GAP = 20;            // أقل مسافة بين نقطتين معروضتين
  const MID = 170, L_EDGE = 106, R_EDGE = 234, L_KNEE = 112, R_KNEE = 228, ROW = 26, TOP = 14, BOT = 316;
  const far = (a, b) => Math.hypot(ORG[a][1] - ORG[b][1], ORG[a][2] - ORG[b][2]) >= MIN_GAP;
  /* نقطتان على نفس الارتفاع تقريباً وبنفس الجهة: الخط الأفقي لوحدة بيمرق فوق التانية؛ فالمشتّت ما بينختار */
  const clash = (a, b) => {
    const [, ax, ay] = ORG[a], [, bx, by] = ORG[b];
    return Math.abs(ay - by) < 12 && !((ax < MID && bx > MID) || (ax > MID && bx < MID));
  };
  function pickOrgans(q) {
    const need = [q.start].concat(q.then).filter((o) => ORG[o]);
    const out = need.slice();
    shuffle(Object.keys(ORG)).forEach((o) => {
      if (out.length >= need.length + 3 || out.indexOf(o) >= 0) return;
      if (out.every((p) => far(o, p) && !clash(o, p))) out.push(o);
    });
    return out;
  }
  const chipW = (t) => Math.max(54, Math.min(98, t.length * 5.2 + 16));
  function column(list) {
    let y = TOP;
    const out = list.map(([id, ax, ay]) => { y = Math.max(ay, y); const r = { id, ax, ay, cy: y }; y += ROW; return r; });
    for (let i = out.length - 1; i >= 0; i--) out[i].cy = Math.min(out[i].cy, i === out.length - 1 ? BOT : out[i + 1].cy - ROW);
    return out;
  }
  function silhouette(shown, marks) {
    const pos = shown.filter((id) => ORG[id]).map((id) => [id, ORG[id][1], ORG[id][2]]);
    const L = pos.filter(([, x]) => x < MID), R = pos.filter(([, x]) => x > MID);
    /* أعضاء خط النص بتروح للجهة اللي طريق خطّها فاضي؛ وإذا الجهتين فاضيين، للأخفّ */
    const blocked = (side, y) => (side === 'l' ? L : R).some(([, x, oy]) => Math.abs(oy - y) < 12 && (side === 'l' ? x > L_KNEE : x < R_KNEE));
    pos.filter(([, x]) => x === MID).sort((a, b) => a[2] - b[2]).forEach((o) => {
      const bl = blocked('l', o[2]), br = blocked('r', o[2]);
      (bl === br ? (L.length <= R.length ? L : R) : bl ? R : L).push(o);
    });
    const byY = (a, b) => a[2] - b[2];
    const left = column(L.sort(byY)), right = column(R.sort(byY));
    const chip = (r, side) => {
      const nm = ORG[r.id][0], w = chipW(nm), cls = marks[r.id] || '';
      const x = side === 'l' ? L_EDGE - w : R_EDGE;
      const edge = side === 'l' ? L_EDGE : R_EDGE, knee = side === 'l' ? L_KNEE : R_KNEE;
      return `<g class="tag ${cls}" data-org="${r.id}" role="button" tabindex="0" aria-label="${esc(nm)}">
        <path class="tie" d="M${edge} ${r.cy} L${knee} ${r.cy} L${r.ax} ${r.ay}"></path>
        <circle class="dot" cx="${r.ax}" cy="${r.ay}" r="4"></circle>
        <rect x="${x}" y="${r.cy - 11}" width="${w}" height="22" rx="11"></rect>
        <text x="${x + w / 2}" y="${r.cy + 3.5}">${esc(nm)}</text>
      </g>`;
    };
    return `<svg class="pdpl-body" viewBox="0 0 340 346" role="group" aria-label="خريطة الجسم">
      <g class="sil">
        <circle cx="170" cy="34" r="20"></circle>
        <rect x="163" y="52" width="14" height="12"></rect>
        <rect x="134" y="62" width="72" height="116" rx="18"></rect>
        <rect x="116" y="70" width="14" height="98" rx="7"></rect>
        <rect x="210" y="70" width="14" height="98" rx="7"></rect>
        <rect x="139" y="170" width="27" height="130" rx="12"></rect>
        <rect x="174" y="170" width="27" height="130" rx="12"></rect>
        <ellipse cx="152" cy="304" rx="15" ry="6"></ellipse>
        <ellipse cx="188" cy="304" rx="15" ry="6"></ellipse>
      </g>
      <text class="side" x="140" y="340">يمين المريض</text><text class="side" x="200" y="340">يسار المريض</text>
      ${left.map((r) => chip(r, 'l')).join('')}
      ${right.map((r) => chip(r, 'r')).join('')}
    </svg>`;
  }
  function drawBody() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, phase: 'start', picked: [], wrong: [], shown: pickOrgans(q) }; run.answered = false; }
    const st = run.state, marks = {};
    if (st.phase !== 'start') marks[q.start] = 'start';
    st.picked.forEach((o) => { marks[o] = 'pick'; });
    st.wrong.forEach((o) => { marks[o] = 'bad'; });
    if (run.answered) q.then.forEach((o) => { if (!marks[o]) marks[o] = 'pick'; });
    view(`${backBar()}${prog()}${head(q, 'خريطة الجسم 🫀', md(q.t))}
      <p class="pdpl-lead">${st.phase === 'start' ? 'اضغط العضو اللي <b>بيبلّش</b> منه المرض.' : run.answered ? 'الأخضر = صح، الأحمر = غلط، والأزرق هو عضو البداية.' : `عضو البداية صح 👏 — هلّق اضغط الأعضاء اللي بتتأثر بعدين (<b>${count(q.then.length, 'عضو واحد', 'عضوين', 'أعضاء')}</b>).`}</p>
      ${silhouette(st.shown, marks)}
      ${st.picked.length || st.wrong.length ? `<div class="pdpl-chips">${st.picked.map((o) => `<span class="pdpl-chip on">${orgBi(o)}</span>`).join('')}${st.wrong.map((o) => `<span class="pdpl-chip">✗ ${orgBi(o)}</span>`).join('')}</div>` : ''}
      <div id="pdplFb"></div>`);
    if (run.answered) {
      const lines = [q.start].concat(q.then).map((o) => `<b>${orgBi(o)}</b> — ${md(q.why[o] || '')}`).join('<br><br>');
      $('#pdplFb').innerHTML = `<div class="pdpl-fb ${st.wrong.length ? 'no' : 'ok'}" role="status"><h3>${st.wrong.length ? 'في أعضاء ناقصة أو زايدة' : 'ضبطت كل الأعضاء 👏'}</h3>
        <p>${lines}</p>${slLine(q.sl)}${nextBtn()}</div>`;
    }
  }
  function bodyTap(o) {
    const q = run.qs[run.i], st = run.state;
    if (run.answered) return;
    if (st.phase === 'start') {
      if (o === q.start) { st.phase = 'then'; beep('ok'); } else { st.wrong.push(o); mark(false, q.id); }
      return drawBody();
    }
    if (st.picked.indexOf(o) >= 0 || st.wrong.indexOf(o) >= 0 || o === q.start) return;
    if (q.then.indexOf(o) >= 0) st.picked.push(o); else st.wrong.push(o);
    if (st.picked.length === q.then.length || st.wrong.length >= 2) mark(st.picked.length === q.then.length && !st.wrong.length, q.id);
    drawBody();
  }

  /* ---------------- 7. ليش بيصير هيك؟ ---------------- */
  function drawWhy() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: -1, opts: shuffle(q.o.map((t, i) => [t, i])) }; run.answered = false; }
    const st = run.state;
    view(`${backBar()}${prog()}${head(q, 'ليش بيصير هيك؟ 💡', md(q.q))}
      <div class="pdpl-opts">${st.opts.map(([t, i]) => {
        const cls = run.answered ? (i === q.c ? 'ok' : i === st.pick ? 'no' : '') : '';
        return `<button type="button" class="pdpl-opt ${cls}" data-dx="${i}" ${run.answered ? 'disabled' : ''}>${md(t)}</button>`;
      }).join('')}</div>
      <div id="pdplFb"></div>`);
    if (run.answered) $('#pdplFb').innerHTML = fb(st.pick === q.c, '', q.why, q.sl);
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    const t = e.target.closest('[data-pl],[data-game],[data-card],[data-bin],[data-unplace],[data-clue],[data-dx],[data-side],[data-arr],[data-org]');
    if (!t || !host || !host.contains(t) || t.disabled) return;
    const act = t.dataset.pl;
    if (act === 'hub') { drawHub(); return toTop(); }
    if (t.dataset.game) { startGame(t.dataset.game); return toTop(); }
    if (!run) return;
    if (act === 'next') { run.i++; run.state = null; run.answered = false; draw(); return toTop(); }
    if (act === 'arrdone') {
      const q = run.qs[run.i], st = run.state;
      mark(q.items.every(([, w], i) => st.pick[i] === w), q.id);
      drawArrow();
      const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    if (t.dataset.card != null) return chainTap(+t.dataset.card);
    if (t.dataset.bin) return chainBin();
    if (t.dataset.unplace != null) {
      if (run.answered) return;
      run.state.placed.splice(+t.dataset.unplace, 1);
      run.state.out = null;
      return drawChain();
    }
    if (t.dataset.clue) { run.state.shown++; return drawClinic(); }
    if (t.dataset.dx != null) {
      const q = run.qs[run.i], st = run.state;
      if (run.answered) return;
      st.pick = +t.dataset.dx;
      mark(st.pick === q.c, q.id);
      (run.g === 'clinic' ? drawClinic : run.g === 'lab' ? drawLab : drawWhy)();
      const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    if (t.dataset.side != null) {
      const st = run.state;
      const [text, side] = st.items[st.j], ok = +t.dataset.side === side;
      if (ok) st.ok++;
      beep(ok ? 'ok' : 'bad');
      st.last = { ok, txt: text, side };
      st.j++;
      return drawTwin();
    }
    if (t.dataset.arr) {
      /* بس الصفّ المضغوط بيتحدّث، عشان ما يضيع مكان المستخدم بالصفحة */
      const q = run.qs[run.i], st = run.state;
      const [i, v] = t.dataset.arr.split(':');
      st.pick[+i] = +v;
      t.parentNode.querySelectorAll('button').forEach((x) => { x.classList.toggle('sel', x === t); x.setAttribute('aria-pressed', String(x === t)); });
      const done = q.items.every((_, k) => st.pick[k] != null), go = $('[data-pl=arrdone]');
      if (go) { go.disabled = !done; go.textContent = done ? 'تأكّد' : 'جاوب على الكل'; }
      return;
    }
    if (t.dataset.org) return bodyTap(t.dataset.org);
  }
  function onKey(e) {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.dataset && (t.dataset.org || t.dataset.bin || t.dataset.unplace != null)) {
      e.preventDefault();
      onClick({ target: t });
    }
  }

  return {
    mount(el, h) {
      mountCss();
      if (h && h.esc) esc = h.esc;
      if (h && h.lt) mdBase = h.lt;         // **x** → highlight, English runs isolated inside Arabic
      if (h && h.sound) playSound = h.sound;
      host = el;
      el.addEventListener('click', onClick);
      el.addEventListener('keydown', onKey);
      if (run) draw(); else drawHub();   // coming back to the tab keeps the game you were in
    },
    back() { if (run) { drawHub(); toTop(); return true; } return false; }
  };
  };
})();
