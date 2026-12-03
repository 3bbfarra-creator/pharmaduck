/* PharmaDuck — الفيزيولوجيا المرضية (Pathophysiology) — window.pdPhys (2026-12-03)
   سبع ألعاب بتختبر **سلسلة السبب والنتيجة**، مش الحفظ:
     chain  سلسلة الدومينو   رتّب الخطوات، وفي كرت دخيل لازم تطلّعه
     clinic عيادة البطة      الحالة بتنكشف قرينة قرينة، وكل ما خمّنت أبكر النقاط أكتر
     lab    المحقّق المخبري   لوحة تحاليل ← التشخيص والعضو المتضرّر
     twin   توأم الأمراض     مرضان متشابهان، وزّع الملامح على الجهة الصح
     arrow  فوق ولا تحت؟     ↑ ولا ↓ ولا طبيعي، بسرعة
     body   خريطة الجسم      اضغط عضو البداية، وبعدين الأعضاء اللي بتتأثر
     why    ليش بيصير هيك؟   أربع آليات كلها بتبيّن معقولة، وحدة بس صح

   البيانات بـ pathophys-data.js. pdPhys.open({ g: 'chain' }), pdPhys.close(); خطّاف الصفحة window.pdPhysOnClose.
   التقدّم: pdpp_best (أفضل نتيجة لكل لعبة), pdpp_wrong (الأخطاء), pdpp_hub (ملخّص لصفحة /challenges). */
(() => {
  if (window.pdPhys) return;

  const CH = window.PD_PP_CH || [];
  const NOTES = window.PD_PP_NOTES || [];
  const ORG = window.PD_PP_ORGANS || {};
  const D = {
    chain: window.PD_PP_CHAIN || [], clinic: window.PD_PP_CLINIC || [], lab: window.PD_PP_LAB || [],
    twin: window.PD_PP_TWIN || [], arrow: window.PD_PP_ARROW || [], body: window.PD_PP_BODY || [],
    why: window.PD_PP_WHY || []
  };
  const GAMES = [
    ['chain', '🧩', 'سلسلة الدومينو', 'رتّب خطوات المرض، وطلّع الكرت الدخيل', '#4f8df7'],
    ['clinic', '🦆', 'عيادة البطة', 'الحالة بتنكشف شوي شوي — خمّن بأقل قرائن', '#17b877'],
    ['lab', '🔬', 'المحقّق المخبري', 'من لوحة التحاليل للتشخيص والعضو المتضرّر', '#9b6bf2'],
    ['twin', '⚖️', 'توأم الأمراض', 'مرضان بيتشابهوا — وزّع الملامح صح', '#e0a52b'],
    ['arrow', '↕️', 'فوق ولا تحت؟', 'كل قيمة: ↑ ولا ↓ ولا طبيعية', '#e2574c'],
    ['body', '🫀', 'خريطة الجسم', 'من وين بيبلّش المرض، ووين بيوصل', '#d9638f'],
    ['why', '💡', 'ليش بيصير هيك؟', 'أربع آليات معقولة، وحدة بس صح', '#0ea5a5']
  ];

  const S = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: scores just aren't kept */ } }
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* **عريض** فقط — نفس ما بتعمل باقي صفحات الموقع */
  const md = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const chName = (id) => { const c = CH.find((x) => x.id === id); return c ? c.ar : id; };
  const chIcon = (id) => { const c = CH.find((x) => x.id === id); return c ? c.ic : '•'; };
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  /* العربية بتعدّ بالمثنّى: قرينة، قرينتان، تلات قرائن. "2 قرائن" غلط. */
  const count = (n, one, two, many) => (n === 1 ? one : n === 2 ? two : n + ' ' + many);
  const clues = (n) => count(n, 'قرينة واحدة', 'قرينتين', 'قرائن');
  const points = (n) => count(n, 'نقطة واحدة', 'نقطتان', 'نقاط');

  const BEST = 'pdpp_best', WRONG = 'pdpp_wrong', HUB = 'pdpp_hub';
  const best = () => S.get(BEST, {});
  function saveBest(g, pct) {
    const b = best();
    if (!(b[g] >= pct)) { b[g] = pct; S.set(BEST, b); }
    writeHub();
  }
  function writeHub() {
    const b = best(), done = GAMES.filter(([g]) => b[g] != null).length;
    S.set(HUB, { done, total: GAMES.length, avg: done ? Math.round(GAMES.reduce((a, [g]) => a + (b[g] || 0), 0) / done) : 0 });
  }
  function addWrong(g, id) {
    const w = S.get(WRONG, []);
    if (!w.some((x) => x.g === g && x.id === id)) { w.push({ g, id, at: Date.now() }); S.set(WRONG, w.slice(-80)); }
  }
  const clearWrong = (g, id) => S.set(WRONG, S.get(WRONG, []).filter((x) => !(x.g === g && x.id === id)));

  /* ---------------- the shell ---------------- */
  let root = null, isOpen = false, lastFocus = null, view = 'hub', run = null, cssDone = false;

  const CSS = `
.pdpp{position:fixed;inset:0;z-index:70;overflow-y:auto;overscroll-behavior:contain;background:var(--pdpp-bg,#f6fbf8);color:#13241c;font-family:inherit;-webkit-tap-highlight-color:transparent}
@media (prefers-color-scheme:dark){.pdpp{--pdpp-bg:#0e1714;color:#e8f3ee}}
.pdpp *{box-sizing:border-box}
.pdpp-top{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:12px 14px;background:inherit;border-bottom:1px solid rgba(127,160,145,.25)}
.pdpp-top h1{flex:1;margin:0;font-size:1.05rem;font-weight:800}
.pdpp-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:9px 14px;border:1px solid rgba(127,160,145,.4);border-radius:12px;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}
.pdpp-btn.main{background:linear-gradient(135deg,#17b877,#0e8f5c);border-color:transparent;color:#fff}
.pdpp-btn:disabled{opacity:.5;cursor:default}
.pdpp-wrap{max-width:720px;margin:0 auto;padding:14px 14px 72px}
.pdpp-lead{margin:2px 0 14px;opacity:.75;font-size:.92rem;line-height:1.7}
.pdpp-hub{display:grid;gap:10px}
.pdpp-hub button{display:flex;align-items:center;gap:12px;width:100%;padding:14px;border:1px solid rgba(127,160,145,.35);border-left:5px solid var(--c);border-radius:14px;background:rgba(255,255,255,.55);color:inherit;font:inherit;text-align:start;cursor:pointer}
@media (prefers-color-scheme:dark){.pdpp-hub button{background:rgba(255,255,255,.05)}}
.pdpp-hub .ic{font-size:1.7rem;line-height:1}
.pdpp-hub b{display:block;font-size:1rem}
.pdpp-hub small{display:block;opacity:.7;font-size:.82rem;line-height:1.5}
.pdpp-hub .sc{margin-inline-start:auto;font-weight:800;font-size:.85rem;color:var(--c);white-space:nowrap}
.pdpp-q{padding:13px 15px;border:1px solid rgba(127,160,145,.3);border-radius:14px;background:rgba(255,255,255,.6);margin-bottom:12px}
@media (prefers-color-scheme:dark){.pdpp-q{background:rgba(255,255,255,.05)}}
.pdpp-q p{margin:0 0 6px;font-size:.82rem;opacity:.7}
.pdpp-q h2{margin:0;font-size:1.06rem;line-height:1.6}
.pdpp-prog{display:flex;align-items:center;gap:10px;margin-bottom:12px;font-size:.85rem;font-weight:700}
.pdpp-prog .bar{flex:1;height:7px;border-radius:99px;background:rgba(127,160,145,.25);overflow:hidden}
.pdpp-prog .bar i{display:block;height:100%;background:#17b877;transition:width .3s}
.pdpp-opts{display:grid;gap:9px}
.pdpp-opts.two{grid-template-columns:1fr 1fr}
.pdpp-opt{padding:13px 14px;border:1px solid rgba(127,160,145,.4);border-radius:12px;background:rgba(255,255,255,.6);color:inherit;font:inherit;text-align:start;line-height:1.6;cursor:pointer}
@media (prefers-color-scheme:dark){.pdpp-opt{background:rgba(255,255,255,.05)}}
.pdpp-opt.ok{border-color:#17b877;background:rgba(23,184,119,.16);font-weight:700}
.pdpp-opt.no{border-color:#e2574c;background:rgba(226,87,76,.14)}
.pdpp-fb{margin-top:14px;padding:13px 15px;border:1px solid;border-radius:14px;line-height:1.75}
.pdpp-fb.ok{border-color:#17b877;background:rgba(23,184,119,.1)}
.pdpp-fb.no{border-color:#e2574c;background:rgba(226,87,76,.09)}
.pdpp-fb h3{margin:0 0 7px;font-size:1rem}
.pdpp-fb p{margin:0 0 8px}
.pdpp-sl{font-size:.8rem;opacity:.65}
.pdpp-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
/* سلسلة الدومينو */
.pdpp-slots{display:grid;gap:8px;margin-bottom:14px}
.pdpp-slot{display:flex;align-items:center;gap:10px;min-height:52px;padding:10px 12px;border:1.5px dashed rgba(127,160,145,.5);border-radius:12px;font-size:.92rem;line-height:1.5}
.pdpp-slot .n{flex:none;width:26px;height:26px;display:grid;place-items:center;border-radius:99px;background:rgba(79,141,247,.18);font-weight:800;font-size:.8rem}
.pdpp-slot.full{border-style:solid;background:rgba(79,141,247,.1);cursor:pointer}
.pdpp-slot.ok{border-color:#17b877;background:rgba(23,184,119,.14)}
.pdpp-slot.no{border-color:#e2574c;background:rgba(226,87,76,.12)}
.pdpp-cards{display:grid;gap:8px}
.pdpp-card{padding:12px 13px;border:1px solid rgba(127,160,145,.45);border-radius:12px;background:rgba(255,255,255,.65);color:inherit;font:inherit;text-align:start;line-height:1.55;cursor:pointer}
@media (prefers-color-scheme:dark){.pdpp-card{background:rgba(255,255,255,.06)}}
.pdpp-card.out{opacity:.35;text-decoration:line-through}
.pdpp-bin{margin-top:10px;padding:11px;border:1.5px dashed rgba(226,87,76,.55);border-radius:12px;text-align:center;font-size:.88rem;opacity:.85}
/* عيادة البطة */
.pdpp-clue{padding:11px 13px;border-inline-start:4px solid #17b877;border-radius:0 10px 10px 0;background:rgba(23,184,119,.09);margin-bottom:8px;line-height:1.6;animation:pdpp-in .28s ease}
@keyframes pdpp-in{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pdpp-clue{animation:none}}
.pdpp-pts{display:inline-block;padding:3px 10px;border-radius:99px;background:rgba(23,184,119,.18);font-weight:800;font-size:.82rem}
/* المحقّق المخبري */
.pdpp-labs{display:grid;gap:6px;margin-bottom:12px}
.pdpp-lab{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid rgba(127,160,145,.3);border-radius:10px;background:rgba(255,255,255,.55);font-size:.92rem}
@media (prefers-color-scheme:dark){.pdpp-lab{background:rgba(255,255,255,.05)}}
.pdpp-lab .nm{flex:1;font-weight:600}
.pdpp-lab .vl{font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}
.pdpp-lab .ar{width:22px;text-align:center;font-weight:900}
.pdpp-lab .ar.up{color:#e2574c}.pdpp-lab .ar.dn{color:#4f8df7}.pdpp-lab .ar.eq{opacity:.45}
/* توأم الأمراض */
.pdpp-sides{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.pdpp-side{padding:11px;border:1.5px solid rgba(127,160,145,.4);border-radius:12px;text-align:center;font-weight:800;font-size:.92rem;line-height:1.4}
.pdpp-side.a{border-color:#4f8df7;background:rgba(79,141,247,.1)}
.pdpp-side.b{border-color:#e0a52b;background:rgba(224,165,43,.1)}
.pdpp-item{padding:13px;border:1px solid rgba(127,160,145,.4);border-radius:12px;background:rgba(255,255,255,.6);text-align:center;line-height:1.6;margin-bottom:10px}
@media (prefers-color-scheme:dark){.pdpp-item{background:rgba(255,255,255,.05)}}
/* فوق ولا تحت */
.pdpp-arr{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid rgba(127,160,145,.3);border-radius:11px;margin-bottom:8px}
.pdpp-arr .nm{flex:1;font-weight:600}
.pdpp-arr button{width:44px;height:40px;border:1px solid rgba(127,160,145,.45);border-radius:10px;background:transparent;color:inherit;font-size:1.05rem;font-weight:900;cursor:pointer}
.pdpp-arr button.sel{border-color:#17b877;background:rgba(23,184,119,.18)}
.pdpp-arr button.ok{border-color:#17b877;background:rgba(23,184,119,.25)}
.pdpp-arr button.no{border-color:#e2574c;background:rgba(226,87,76,.2)}
/* خريطة الجسم */
.pdpp-body{display:block;width:100%;max-width:400px;margin:0 auto 12px;touch-action:manipulation}
.pdpp-body .sil>*{fill:rgba(127,160,145,.18);stroke:rgba(127,160,145,.4);stroke-width:1.2}
.pdpp-body .tag{cursor:pointer}
.pdpp-body .side{font-size:7.5px;fill:currentColor;opacity:.5;text-anchor:middle}
.pdpp-body .tag rect{fill:rgba(255,255,255,.9);stroke:rgba(127,160,145,.65);stroke-width:1.2}
@media (prefers-color-scheme:dark){.pdpp-body .tag rect{fill:rgba(32,48,42,.95)}}
.pdpp-body .tag text{font-size:9.5px;font-weight:600;fill:currentColor;text-anchor:middle;pointer-events:none}
.pdpp-body .tag .tie{fill:none;stroke:rgba(127,160,145,.6);stroke-width:1.1}
.pdpp-body .tag .dot{fill:rgba(127,160,145,.75);stroke:none}
.pdpp-body .tag:hover rect,.pdpp-body .tag:focus-visible rect{stroke-width:2}
.pdpp-body .tag.pick rect{fill:#17b877;stroke:#0e8f5c}
.pdpp-body .tag.pick text{fill:#fff}
.pdpp-body .tag.pick .tie,.pdpp-body .tag.pick .dot{stroke:#17b877;fill:#17b877}
.pdpp-body .tag.pick .tie{fill:none}
.pdpp-body .tag.start rect{fill:#4f8df7;stroke:#2c6fd6}
.pdpp-body .tag.start text{fill:#fff}
.pdpp-body .tag.start .tie{stroke:#4f8df7}
.pdpp-body .tag.start .dot{fill:#4f8df7}
.pdpp-body .tag.bad rect{fill:#e2574c;stroke:#b8382e}
.pdpp-body .tag.bad text{fill:#fff}
.pdpp-body .tag.bad .tie{stroke:#e2574c}
.pdpp-body .tag.bad .dot{fill:#e2574c}
.pdpp-chips{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px}
.pdpp-chip{padding:7px 11px;border:1px solid rgba(127,160,145,.4);border-radius:99px;font-size:.84rem}
.pdpp-chip.on{border-color:#17b877;background:rgba(23,184,119,.16);font-weight:700}
.pdpp-end{text-align:center;padding:22px 10px}
.pdpp-end .big{font-size:2.6rem;font-weight:900;line-height:1.1}
/* شرح الشرائح */
.pdpp-secs{position:sticky;top:60px;z-index:2;display:flex;gap:8px;padding:10px 14px;background:inherit;border-bottom:1px solid rgba(127,160,145,.18)}
.pdpp-secs:empty{display:none}
.pdpp-secs button{flex:1;max-width:220px;padding:9px;border:1px solid rgba(127,160,145,.4);border-radius:11px;background:transparent;color:inherit;font:inherit;font-weight:700;font-size:.9rem;cursor:pointer}
.pdpp-secs button[aria-pressed=true]{background:#17b877;border-color:transparent;color:#fff}
.pdpp-note{margin-bottom:16px;padding:13px 15px;border:1px solid rgba(127,160,145,.3);border-radius:14px;background:rgba(255,255,255,.55)}
@media (prefers-color-scheme:dark){.pdpp-note{background:rgba(255,255,255,.05)}}
.pdpp-note h3{margin:0 0 9px;font-size:1rem;display:flex;flex-wrap:wrap;align-items:baseline;gap:8px}
.pdpp-note h3 span{font-size:.76rem;font-weight:600;opacity:.6}
.pdpp-note ul{margin:0;padding-inline-start:20px}
.pdpp-note li{margin-bottom:7px;line-height:1.85}
.pdpp-note li:last-child{margin-bottom:0}
`;

  function mountCss() {
    if (cssDone) return;
    cssDone = true;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  const $ = (s) => root && root.querySelector(s);
  const body = () => $('#ppBody');
  const X_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  function open(opts) {
    opts = opts || {};
    mountCss();
    if (!isOpen) {
      lastFocus = document.activeElement;
      root = document.createElement('div');
      root.className = 'pdpp';
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-modal', 'true');
      root.setAttribute('aria-label', 'الفيزيولوجيا المرضية');
      document.body.appendChild(root);
      document.body.classList.add('pdq-lock');
      window.pdPause = true;
      isOpen = true;
      root.addEventListener('click', onClick);
    }
    render();
    if (opts.g && D[opts.g] && D[opts.g].length) startGame(opts.g);
    const b = $('.pdpp-btn');
    b && b.focus({ preventScroll: true });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false; run = null; view = 'hub';
    root && root.remove();
    root = null;
    document.body.classList.remove('pdq-lock');
    window.pdPause = false;
    lastFocus && lastFocus.focus && lastFocus.focus();
    try { window.pdPhysOnClose && window.pdPhysOnClose(); } catch (e) { /* host page hook */ }
  }

  function render() {
    root.innerHTML = `<header class="pdpp-top"><h1>🩺 الفيزيولوجيا المرضية</h1>
      <button type="button" class="pdpp-btn" data-act="close" aria-label="إغلاق">${X_ICON}</button></header>
      <nav class="pdpp-secs" id="ppSecs"></nav>
      <div class="pdpp-wrap" id="ppBody"></div>`;
    drawHub();
  }
  function secBar(on) {
    const b = $('#ppSecs');
    if (!b) return;
    b.innerHTML = NOTES.length ? [['games', '🎮 الألعاب'], ['notes', '📖 شرح الشرائح']]
      .map(([k, l]) => `<button type="button" data-sec="${k}" aria-pressed="${k === on}">${l}</button>`).join('') : '';
  }

  /* ---------------- شرح الشرائح ---------------- */
  function drawNotes() {
    view = 'notes'; run = null;
    secBar('notes');
    body().innerHTML = `
      <p class="pdpp-lead">ملخّص كل محاضرة من الشرائح. اضغط على المحاضرة لتفتحها، والأرقام هي أرقام صفحات الملف.</p>
      <div class="pdpp-hub">${NOTES.map((n) => {
        const c = CH.find((x) => x.id === n.id) || {};
        const pts = n.secs.reduce((a, s2) => a + s2.pts.length, 0);
        return `<button type="button" data-note="${esc(n.id)}" style="--c:#4f8df7">
          <span class="ic">${c.ic || '📖'}</span>
          <span><b>${esc(n.t)}</b><small><bdi dir="ltr">${esc(n.en)}</bdi></small></span>
          <span class="sc">${n.secs.length} أقسام · ${pts} نقطة</span></button>`;
      }).join('')}</div>`;
    root.scrollTop = 0;
  }
  function drawNote(id) {
    const n = NOTES.find((x) => x.id === id);
    if (!n) return drawNotes();
    view = 'note';
    secBar('notes');
    body().innerHTML = `
      <div class="pdpp-row" style="margin:0 0 12px"><button type="button" class="pdpp-btn" data-act="notes">كل المحاضرات</button></div>
      <div class="pdpp-q"><p><bdi dir="ltr">${esc(n.en)}</bdi> · شرائح <bdi dir="ltr">${n.sl[0]}–${n.sl[1]}</bdi></p><h2>${esc(n.t)}</h2></div>
      ${n.secs.map((s2) => `<section class="pdpp-note">
        <h3>${esc(s2.h)} <span>شرائح <bdi dir="ltr">${s2.sl[0]}${s2.sl[1] !== s2.sl[0] ? '–' + s2.sl[1] : ''}</bdi></span></h3>
        <ul>${s2.pts.map((t) => `<li>${md(t)}</li>`).join('')}</ul></section>`).join('')}`;
    root.scrollTop = 0;
  }

  function drawHub() {
    view = 'hub'; run = null;
    secBar('games');
    const b = best();
    body().innerHTML = `
      <p class="pdpp-lead">الفيزيولوجيا المرضية سؤالها دايماً <b>ليش</b>: ليش هاد المرض بيعمل هاد العرض بالذات. كل لعبة هون بتختبر السلسلة نفسها، مش الحفظ.</p>
      <div class="pdpp-hub">
        ${GAMES.filter(([g]) => D[g].length).map(([g, ic, t, d, c]) => `
          <button type="button" data-game="${g}" style="--c:${c}">
            <span class="ic">${ic}</span>
            <span><b>${esc(t)}</b><small>${esc(d)}</small></span>
            <span class="sc">${b[g] != null ? b[g] + '%' : D[g].length + ' ' + (g === 'twin' ? 'مقارنة' : g === 'clinic' ? 'حالة' : 'جولة')}</span>
          </button>`).join('')}
      </div>`;
    root.scrollTop = 0;
  }

  const prog = () => `<div class="pdpp-prog"><span>${run.i + 1} من ${run.qs.length}</span>
    <span class="bar"><i style="width:${Math.round((run.i / run.qs.length) * 100)}%"></i></span>
    <span>✓ ${run.ok}</span></div>`;
  const backBar = () => `<div class="pdpp-row" style="margin:0 0 12px"><button type="button" class="pdpp-btn" data-act="hub">كل الألعاب</button></div>`;
  const slLine = (sl, extra) => `<p class="pdpp-sl">من الشرائح: <bdi dir="ltr">${esc(sl)}</bdi>${extra ? ' · ' + esc(extra) : ''}</p>`;
  const nextBtn = () => `<div class="pdpp-row"><button type="button" class="pdpp-btn main" data-act="next">${run.i >= run.qs.length - 1 ? 'شوف النتيجة' : 'التالي'}</button></div>`;

  const ROUND = { chain: 5, clinic: 6, lab: 6, twin: 3, arrow: 5, body: 4, why: 8 };

  function startGame(g) {
    const n = Math.min(ROUND[g] || 6, D[g].length);
    run = { g, qs: shuffle(D[g]).slice(0, n), i: 0, ok: 0, answered: false, state: null };
    view = g;
    draw();
  }

  function draw() {
    if (!run) return drawHub();
    if (run.i >= run.qs.length) return drawEnd();
    ({ chain: drawChain, clinic: drawClinic, lab: drawLab, twin: drawTwin, arrow: drawArrow, body: drawBody, why: drawWhy })[run.g]();
    root.scrollTop = 0;
  }

  function drawEnd() {
    const pct = Math.round((run.ok / run.qs.length) * 100);
    saveBest(run.g, pct);
    const g = run.g;
    body().innerHTML = `<div class="pdpp-end">
      <div class="big">${pct}%</div>
      <p class="pdpp-lead" style="margin-top:6px">${run.ok} من ${run.qs.length} ${pct >= 80 ? '— ممتاز! 👏' : pct >= 50 ? '— كويّس، كمان جولة؟' : '— راجع الشرح وجرّب كمان مرّة'}</p>
      <div class="pdpp-row" style="justify-content:center">
        <button type="button" class="pdpp-btn main" data-game="${g}">كمان جولة</button>
        <button type="button" class="pdpp-btn" data-act="hub">كل الألعاب</button>
      </div></div>`;
    run = null;
    root.scrollTop = 0;
  }

  function mark(ok, id) {
    run.answered = true;
    if (ok) { run.ok++; clearWrong(run.g, id); } else addWrong(run.g, id);
  }
  function fb(ok, title, text, sl, extra) {
    return `<div class="pdpp-fb ${ok ? 'ok' : 'no'}"><h3>${ok ? 'صح! 👏' : 'مش هيك'} ${esc(title || '')}</h3>
      <p>${md(text)}</p>${slLine(sl, extra)}${nextBtn()}</div>`;
  }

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
      return `<div class="pdpp-slot ${cls}"${v && !run.answered ? ` data-unplace="${i}" role="button" tabindex="0"` : ''}>
        <span class="n">${i + 1}</span><span>${v ? md(v) : '…'}</span></div>`;
    };
    body().innerHTML = `${backBar()}${prog()}
      <div class="pdpp-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))}</p><h2>${md(q.t)}</h2></div>
      <p class="pdpp-lead">اضغط الكروت بالترتيب الصح. في <b>كرت واحد دخيل</b> — حطّه بالسلّة.</p>
      <div class="pdpp-slots">${Array.from({ length: n }, (_, i) => slot(i)).join('')}</div>
      <div class="pdpp-cards">${st.cards.map((c) => {
        const used = st.placed.indexOf(c) >= 0 || st.out === c;
        return `<button type="button" class="pdpp-card ${used ? 'out' : ''}" data-card="${esc(c)}" ${used || run.answered ? 'disabled' : ''}>${md(c)}</button>`;
      }).join('')}</div>
      <div class="pdpp-bin" ${run.answered ? '' : 'data-bin="1" role="button" tabindex="0"'}>🗑️ السلّة${st.out ? ' — ' + esc(st.out) : ' (حطّ الكرت الدخيل هون)'}</div>
      <div id="ppFb"></div>`;
    if (run.answered) {
      const okAll = st.placed.every((v, i) => v === q.steps[i]) && st.out === q.decoy;
      $('#ppFb').innerHTML = fb(okAll, '', q.why, q.sl, st.out === q.decoy ? '' : 'الكرت الدخيل كان: ' + q.decoy);
    }
  }
  function chainTap(card) {
    const q = run.qs[run.i], st = run.state;
    if (run.answered || st.placed.indexOf(card) >= 0 || st.out === card) return;
    if (st.placed.length < q.steps.length) st.placed.push(card); else return;
    if (st.placed.length === q.steps.length && st.out == null) {
      st.out = st.cards.find((c) => st.placed.indexOf(c) < 0) || null;
    }
    finishChainIfReady();
  }
  function chainBin() {
    const q = run.qs[run.i], st = run.state;
    if (run.answered || st.out) return;
    const free = st.cards.filter((c) => st.placed.indexOf(c) < 0);
    if (free.length !== 1) return;   // السلّة بتاخد الكرت الأخير اللي ضلّ
    st.out = free[0];
    finishChainIfReady();
  }
  function finishChainIfReady() {
    const q = run.qs[run.i], st = run.state;
    if (st.placed.length === q.steps.length && st.out) {
      mark(st.placed.every((v, i) => v === q.steps[i]) && st.out === q.decoy, q.id);
    }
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
    body().innerHTML = `${backBar()}${prog()}
      <div class="pdpp-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · عيادة البطة 🦆</p>
        <h2>شو تشخيصك؟</h2></div>
      ${run.answered ? '' : `<p class="pdpp-lead">كل قرينة إضافية بتقلّل النقاط. <span class="pdpp-pts">${points(pts)}</span></p>`}
      <div>${q.clues.slice(0, st.shown).map((c) => `<div class="pdpp-clue">${md(c)}</div>`).join('')}</div>
      ${!run.answered && st.shown < q.clues.length ? `<div class="pdpp-row"><button type="button" class="pdpp-btn" data-clue="1">أعطيني قرينة كمان ↓</button></div>` : ''}
      <div class="pdpp-opts" style="margin-top:12px">${st.opts.map(([t, i]) => {
        let cls = '';
        if (run.answered) cls = i === q.c ? 'ok' : (i === st.pick ? 'no' : '');
        return `<button type="button" class="pdpp-opt ${cls}" data-dx="${i}" ${run.answered ? 'disabled' : ''}>${md(t)}</button>`;
      }).join('')}</div>
      <div id="ppFb"></div>`;
    if (run.answered) {
      $('#ppFb').innerHTML = fb(st.pick === q.c, esc(q.dx), q.why, q.sl, st.pick === q.c ? `خمّنت بعد ${clues(st.shown)} — ${points(pts)}` : '');
    }
  }

  /* ---------------- 3. المحقّق المخبري ---------------- */
  const arrowOf = (d) => (d > 0 ? ['↑', 'up'] : d < 0 ? ['↓', 'dn'] : ['=', 'eq']);
  function drawLab() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: -1, opts: shuffle(q.o.map((t, i) => [t, i])) }; run.answered = false; }
    const st = run.state;
    body().innerHTML = `${backBar()}${prog()}
      <div class="pdpp-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · المحقّق المخبري 🔬</p><h2>${md(q.q)}</h2></div>
      <div class="pdpp-labs">${q.labs.map(([nm, vl, d]) => {
        const [a, c] = arrowOf(d);
        return `<div class="pdpp-lab"><span class="nm">${md(nm)}</span><span class="vl">${esc(vl)}</span><span class="ar ${c}">${a}</span></div>`;
      }).join('')}</div>
      <div class="pdpp-opts">${st.opts.map(([t, i]) => {
        let cls = '';
        if (run.answered) cls = i === q.c ? 'ok' : (i === st.pick ? 'no' : '');
        return `<button type="button" class="pdpp-opt ${cls}" data-dx="${i}" ${run.answered ? 'disabled' : ''}>${md(t)}</button>`;
      }).join('')}</div>
      <div id="ppFb"></div>`;
    if (run.answered) {
      const o = q.organ && ORG[q.organ];
      $('#ppFb').innerHTML = fb(st.pick === q.c, '', q.why, q.sl, o ? 'العضو المتضرّر: ' + o[0] : '');
    }
  }

  /* ---------------- 4. توأم الأمراض ---------------- */
  function drawTwin() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) {
      run.state = { id: q.id, j: 0, ok: 0, items: shuffle(q.items), last: null };
      run.answered = false;
    }
    const st = run.state;
    if (st.j >= st.items.length) {
      const good = st.ok === st.items.length;
      if (!run.answered) mark(st.ok >= Math.ceil(st.items.length * 0.75), q.id);
      body().innerHTML = `${backBar()}${prog()}
        <div class="pdpp-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))}</p><h2>${esc(q.a)} ⚖️ ${esc(q.b)}</h2></div>
        <div class="pdpp-fb ${good ? 'ok' : st.ok >= Math.ceil(st.items.length * 0.75) ? 'ok' : 'no'}">
          <h3>${st.ok} من ${st.items.length} صح</h3>
          <p>راجع اللي غلط: كل ملمح بترجعله بتلاقي الجهة الصح تحته.</p>${slLine(q.sl)}${nextBtn()}</div>
        <div style="margin-top:12px">${q.items.map(([t, side]) => `<div class="pdpp-item" style="text-align:start"><b style="color:${side ? '#e0a52b' : '#4f8df7'}">${esc(side ? q.b : q.a)}</b> — ${md(t)}</div>`).join('')}</div>`;
      return;
    }
    const [text] = st.items[st.j];
    body().innerHTML = `${backBar()}${prog()}
      <div class="pdpp-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · ملمح ${st.j + 1} من ${st.items.length} · ✓ ${st.ok}</p>
        <h2>هاد الملمح لمين؟</h2></div>
      <div class="pdpp-item">${md(text)}</div>
      ${st.last ? `<div class="pdpp-fb ${st.last.ok ? 'ok' : 'no'}" style="margin:0 0 12px"><h3>${st.last.ok ? 'صح 👏' : 'مش هيك'}</h3><p>${md(st.last.txt)} — <b>${esc(st.last.side ? q.b : q.a)}</b></p></div>` : ''}
      <div class="pdpp-sides">
        <button type="button" class="pdpp-side a" data-side="0">${esc(q.a)}</button>
        <button type="button" class="pdpp-side b" data-side="1">${esc(q.b)}</button>
      </div>`;
  }

  /* ---------------- 5. فوق ولا تحت؟ ---------------- */
  function drawArrow() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: {} }; run.answered = false; }
    const st = run.state, all = q.items.every((_, i) => st.pick[i] != null);
    body().innerHTML = `${backBar()}${prog()}
      <div class="pdpp-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · فوق ولا تحت؟ ↕️</p><h2>${md(q.t)}</h2></div>
      <div>${q.items.map(([nm, want], i) => {
        const p = st.pick[i];
        const cell = (v, lbl) => {
          let cls = p === v ? 'sel' : '';
          if (run.answered) cls = v === want ? 'ok' : (p === v ? 'no' : '');
          return `<button type="button" class="${cls}" data-arr="${i}:${v}" ${run.answered ? 'disabled' : ''} aria-label="${esc(nm)} ${lbl}">${lbl}</button>`;
        };
        return `<div class="pdpp-arr"><span class="nm">${md(nm)}</span>${cell(1, '↑')}${cell(0, '=')}${cell(-1, '↓')}</div>`;
      }).join('')}</div>
      ${!run.answered ? `<div class="pdpp-row"><button type="button" class="pdpp-btn main" data-act="arrdone" ${all ? '' : 'disabled'}>${all ? 'تأكّد' : 'جاوب على الكل'}</button></div>` : ''}
      <div id="ppFb"></div>`;
    if (run.answered) {
      const good = q.items.filter(([, w], i) => st.pick[i] === w).length;
      $('#ppFb').innerHTML = fb(good === q.items.length, `${good} من ${q.items.length}`, q.why, q.sl);
    }
  }

  /* ---------------- 6. خريطة الجسم ---------------- */
  /* 2026-12-03: الرسمة زي رسمة الكتاب: الجسم بالنص مرسوم من الأمام، والأسماء بلوحات على الجنبين وكل لوحة
     موصولة بخط رفيع لنقطة العضو. مواضع الأعضاء بملف البيانات هي إحداثيات هاي الرسمة نفسها، فما في تحويل
     ممكن يزيح عضواً عن مكانه، و**يمين المريض على يسار الشاشة** (الكبد يسار، القلب والمعدة يمين).
     اللوحات بتنرتّب بالعمود حسب ارتفاع نقطتها مع فراغ ثابت، فما بتتراكب، وهدف الضغط اللوحة كلها. */
  const MIN_GAP = 20;            // أقل مسافة بين نقطتين معروضتين، عشان كل خط يوصل لنقطة واضحة لحالها
  const far = (a, b) => Math.hypot(ORG[a][1] - ORG[b][1], ORG[a][2] - ORG[b][2]) >= MIN_GAP;
  /* نقطتان «بتتصادموا» لما يكونوا تقريباً على نفس الارتفاع ومش على جهتين متعاكستين: خط اللوحة بيمشي أفقياً
     من طرف الرسمة لنقطته، فبيمرق فوق النقطة التانية. المشتّت اللي بيتصادم مع نقطة معروضة ما بينختار. */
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

  const MID = 170, L_EDGE = 106, R_EDGE = 234, L_KNEE = 112, R_KNEE = 228, ROW = 26, TOP = 14, BOT = 316;
  const chipW = (t) => Math.max(54, Math.min(98, t.length * 5.2 + 16));
  /* عمود لوحات: بالترتيب حسب ارتفاع النقطة، كل لوحة بتنزل لحد ما يصير بينها وبين اللي قبلها فراغ كامل،
     وإذا فاتت آخر اللوحات حدّ الرسمة بينرفع العمود من تحت لفوق. */
  function column(list) {
    let y = TOP;
    const out = list.map(([id, ax, ay]) => { y = Math.max(ay, y); const r = { id, ax, ay, cy: y }; y += ROW; return r; });
    for (let i = out.length - 1; i >= 0; i--) out[i].cy = Math.min(out[i].cy, i === out.length - 1 ? BOT : out[i + 1].cy - ROW);
    return out;
  }
  function silhouette(shown, marks) {
    const pos = shown.filter((id) => ORG[id]).map((id) => [id, ORG[id][1], ORG[id][2]]);
    const L = pos.filter(([, x]) => x < MID), R = pos.filter(([, x]) => x > MID);
    /* أعضاء خط النص (الدماغ، الدرقية، المريء، الأمعاء، المثانة) بتروح للجهة اللي طريق خطّها فاضي — لو بجهة
       في نقطة عضو تاني على نفس الارتفاع تقريباً، الخط الأفقي بيمرق فوقها وبيلخبط مين لمين (الأمعاء مع القولون
       يسار والكلية يمين). إذا الجهتين فاضيين بتروح للأخفّ. */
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
    return `<svg class="pdpp-body" viewBox="0 0 340 346" role="group" aria-label="خريطة الجسم">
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
    body().innerHTML = `${backBar()}${prog()}
      <div class="pdpp-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · خريطة الجسم 🫀</p><h2>${md(q.t)}</h2></div>
      <p class="pdpp-lead">${st.phase === 'start' ? 'اضغط العضو اللي <b>بيبلّش</b> منه المرض.' : run.answered ? 'الأخضر = صح، الأحمر = غلط، والأزرق هو عضو البداية.' : `عضو البداية صح 👏 — هلّق اضغط الأعضاء اللي بتتأثر بعدين (<b>${count(q.then.length, 'عضو واحد', 'عضوين', 'أعضاء')}</b>).`}</p>
      ${silhouette(st.shown, marks)}
      ${st.picked.length || st.wrong.length ? `<div class="pdpp-chips">${st.picked.map((o) => `<span class="pdpp-chip on">${esc((ORG[o] || [o])[0])}</span>`).join('')}${st.wrong.map((o) => `<span class="pdpp-chip">✗ ${esc((ORG[o] || [o])[0])}</span>`).join('')}</div>` : ''}
      <div id="ppFb"></div>`;
    if (run.answered) {
      const lines = [q.start].concat(q.then).map((o) => `<b>${esc((ORG[o] || [o])[0])}</b> — ${md(q.why[o] || '')}`).join('<br><br>');
      $('#ppFb').innerHTML = `<div class="pdpp-fb ${st.wrong.length ? 'no' : 'ok'}"><h3>${st.wrong.length ? 'في أعضاء ناقصة أو زايدة' : 'ضبطت كل الأعضاء 👏'}</h3>
        <p>${lines}</p>${slLine(q.sl)}${nextBtn()}</div>`;
    }
  }
  function bodyTap(o) {
    const q = run.qs[run.i], st = run.state;
    if (run.answered) return;
    if (st.phase === 'start') {
      if (o === q.start) { st.phase = 'then'; } else { st.wrong.push(o); mark(false, q.id); run.answered = true; }
      return drawBody();
    }
    if (st.picked.indexOf(o) >= 0 || st.wrong.indexOf(o) >= 0 || o === q.start) return;
    if (q.then.indexOf(o) >= 0) st.picked.push(o); else st.wrong.push(o);
    if (st.picked.length === q.then.length || st.wrong.length >= 2) {
      mark(st.picked.length === q.then.length && !st.wrong.length, q.id);
      run.answered = true;
    }
    drawBody();
  }

  /* ---------------- 7. ليش بيصير هيك؟ ---------------- */
  function drawWhy() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: -1, opts: shuffle(q.o.map((t, i) => [t, i])) }; run.answered = false; }
    const st = run.state;
    body().innerHTML = `${backBar()}${prog()}
      <div class="pdpp-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · ليش بيصير هيك؟ 💡</p><h2>${md(q.q)}</h2></div>
      <div class="pdpp-opts">${st.opts.map(([t, i]) => {
        let cls = '';
        if (run.answered) cls = i === q.c ? 'ok' : (i === st.pick ? 'no' : '');
        return `<button type="button" class="pdpp-opt ${cls}" data-dx="${i}" ${run.answered ? 'disabled' : ''}>${md(t)}</button>`;
      }).join('')}</div>
      <div id="ppFb"></div>`;
    if (run.answered) $('#ppFb').innerHTML = fb(st.pick === q.c, '', q.why, q.sl);
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    const t = e.target.closest('[data-act],[data-game],[data-card],[data-bin],[data-unplace],[data-clue],[data-dx],[data-side],[data-arr],[data-org],[data-sec],[data-note]');
    if (!t || !root.contains(t)) return;
    const act = t.dataset.act;
    if (act === 'close') return close();
    if (act === 'hub') return drawHub();
    if (act === 'notes' || t.dataset.sec === 'notes') return drawNotes();
    if (t.dataset.sec === 'games') return drawHub();
    if (t.dataset.note) return drawNote(t.dataset.note);
    if (t.dataset.game) return startGame(t.dataset.game);
    if (act === 'next') { run.i++; run.state = null; run.answered = false; return draw(); }
    if (act === 'arrdone') {
      const q = run.qs[run.i], st = run.state;
      mark(q.items.every(([, w], i) => st.pick[i] === w), q.id);
      return drawArrow();
    }
    if (t.dataset.card != null) return chainTap(t.dataset.card);
    if (t.dataset.bin) return chainBin();
    if (t.dataset.unplace != null) {
      const st = run.state;
      if (run.answered) return;
      st.placed.splice(+t.dataset.unplace, 1);
      st.out = null;
      return drawChain();
    }
    if (t.dataset.clue) { run.state.shown++; return drawClinic(); }
    if (t.dataset.dx != null) {
      const q = run.qs[run.i], st = run.state;
      if (run.answered) return;
      st.pick = +t.dataset.dx;
      mark(st.pick === q.c, q.id);
      return run.g === 'clinic' ? drawClinic() : run.g === 'lab' ? drawLab() : drawWhy();
    }
    if (t.dataset.side != null) {
      const q = run.qs[run.i], st = run.state;
      const [text, side] = st.items[st.j], ok = +t.dataset.side === side;
      if (ok) st.ok++;
      st.last = { ok, txt: text, side };
      st.j++;
      return drawTwin();
    }
    if (t.dataset.arr) {
      /* 2026-12-03: بتنحدّث الصفّ المضغوط بس. إعادة رسم اللستة كلها مع كل ضغطة بتضيّع مكان
         المستخدم بالصفحة، وهاي لعبة المفروض تنلعب بسرعة. */
      const q = run.qs[run.i], st = run.state;
      const [i, v] = t.dataset.arr.split(':');
      st.pick[+i] = +v;
      t.parentNode.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === t));
      const done = q.items.every((_, k) => st.pick[k] != null), go = $('[data-act=arrdone]');
      if (go) { go.disabled = !done; go.textContent = done ? 'تأكّد' : 'جاوب على الكل'; }
      return;
    }
    if (t.dataset.org) return bodyTap(t.dataset.org);
  }

  addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.dataset && (e.target.dataset.org || e.target.dataset.bin || e.target.dataset.unplace != null)) {
      e.preventDefault();
      e.target.click();
    }
  });

  window.pdPhys = { open, close, isOpen: () => isOpen };
  writeHub();
})();
