/* PharmaDuck — علم الوراثة الجزيئي — «طبّق معلوماتك» window.PD_GEN_LAB (2026-12-06)
   نفس محرّك ألعاب الفسيولوجيا المرضية (pathophys-lab.js)، ببيانات الوراثة (genetics-games.js، window.PD_GN_*)
   وتلات ألعاب جديدة:
     code   مصنع البروتين     من قالب الـ DNA للـ mRNA للبروتين (تسلسلات بتنولّد عشوائياً بجدول الكودونات)
     mut    صيّاد الطفرات      تسلسل طبيعي وطافر: صامتة، خاطئة المعنى، بلا معنى، ولا إزاحة إطار؟ (عشوائي كمان)
     ped    محقّق الشجرة      شجرة عائلة مرسومة: جسمي سائد، جسمي متنحّي، X متنحّي، ولا X سائد؟
   والباقي من المحرّك: chain (رتّب)، clinic (عيادة الجينات)، lab (الكاريوتايب)، twin (توأم المفاهيم)، arrow (مفتاح
   الأوبرون ↑ = ↓)، why (ليش بيصير هيك؟).
   genetics.js بيناديه: LAB.mount(el, { esc, lt, sound })، وLAB.back() مع Escape.
   التقدّم: pdgl_best (أفضل نتيجة لكل لعبة)، pdgl_wrong (الجولات الغلط). */
(() => {
  const CH = window.PD_GN_CH || [];
  const D = {
    code: [1], mut: [1], ped: window.PD_GN_PED || [],
    chain: window.PD_GN_CHAIN || [], clinic: window.PD_GN_CLINIC || [], lab: window.PD_GN_LAB || [],
    twin: window.PD_GN_TWIN || [], arrow: window.PD_GN_ARROW || [], why: window.PD_GN_WHY || []
  };
  const GAMES = [
    ['code', '⚙️', 'مصنع البروتين', 'من قالب الـ DNA للـ mRNA، ومن الـ mRNA للبروتين', '#17b877'],
    ['mut', '🔍', 'صيّاد الطفرات', 'قارن التسلسلين: صامتة، خاطئة المعنى، بلا معنى، ولا إزاحة؟', '#e2574c'],
    ['ped', '🌳', 'محقّق الشجرة', 'من شجرة العائلة لنمط الوراثة', '#9b6bf2'],
    ['chain', '🧩', 'رتّب الخطوات', 'إنزيمات، مراحل، تجارب: رتّبها وطلّع الكرت الدخيل', '#4f8df7'],
    ['clinic', '🦆', 'عيادة الجينات', 'المرض بينكشف قرينة قرينة — خمّن بأقل قرائن', '#0ea5a5'],
    ['lab', '🔬', 'الكاريوتايب', 'من عدد الكروموسومات للتشخيص', '#d9638f'],
    ['arrow', '🎛️', 'مفتاح الأوبرون', 'كل شي: بيرتفع، بيضل، ولا بينزل؟', '#e0a52b'],
    ['twin', '⚖️', 'توأم المفاهيم', 'مفهومين بيتشابهوا — وزّع الصفات صح', '#7c8cf5'],
    ['why', '💡', 'ليش بيصير هيك؟', 'أربع آليات معقولة، وحدة بس صح', '#f08a3c']
  ];
  const ROUND = { code: 4, mut: 6, ped: 5, chain: 5, clinic: 6, lab: 6, twin: 3, arrow: 5, why: 8 };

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
    const chName = (id) => { const c = CH.find((x) => x.id === id); return c ? c.ar : id; };
  const chIcon = (id) => { const c = CH.find((x) => x.id === id); return c ? c.ic : '•'; };

  /* العربية بتعدّ بالمثنّى: قرينة، قرينتان، تلات قرائن. "2 قرائن" غلط. */
  const count = (n, one, two, many) => (n === 1 ? one : n === 2 ? two : n + ' ' + many);
  const clues = (n) => count(n, 'قرينة واحدة', 'قرينتين', 'قرائن');
  const points = (n) => count(n, 'نقطة واحدة', 'نقطتان', 'نقاط');

  const BEST = 'pdgl_best', WRONG = 'pdgl_wrong';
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
.pdpl-seq{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border:1px solid var(--pd-line);border-radius:14px;background:var(--pd-glass);margin-bottom:8px}
html.pd-light .pdpl-seq{background:#fff}
.pdpl-seq .l{font-size:12.5px;color:var(--pd-faint)}
.pdpl-seq .s{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:15px;letter-spacing:.5px;word-break:break-all;line-height:1.7;text-align:left}
.pdpl-seq.mut{border-color:rgba(226,87,76,.45)}
.pdpl-seq mark{background:rgba(226,87,76,.28);color:inherit;font-weight:800;border-radius:3px;padding:0 1px}
.pdpl-mono .pdpl-opt{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:14px;letter-spacing:.4px;text-align:left;direction:ltr}
.pdpl-ped{display:block;width:100%;max-width:440px;margin:0 auto 10px}
.pdpl-ped .ln line{stroke:var(--pd-muted);stroke-width:1.6}
.pdpl-ped .nd>*{fill:var(--pd-bg);stroke:var(--pd-text);stroke-width:1.8}
.pdpl-ped .nd>.aff{fill:#9b6bf2;stroke:#6f45c9}
.pdpl-ped .gn text{font-size:11px;font-weight:700;fill:var(--pd-faint)}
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
    if (cssDone) return;
    cssDone = true;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------------- state ---------------- */
  let host = null, run = null, playSound = () => false;
  const $ = (s) => host && host.querySelector(s);
  // the engine's root (.pdph) is the scrolling element; bring the top of the tab into view under its sticky header
  function toTop() {
    if (!host) return;
    const sc = host.closest('.pdgn'); if (!sc) return;
    const y = host.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 86;
    if (sc.scrollTop > y) sc.scrollTop = Math.max(0, y);
  }

  // a redraw removes the button that had focus; keep focus inside the challenge so Escape still works
  const keepFocus = () => { const sc = host.closest('.pdgn'); if (sc && !sc.contains(document.activeElement)) sc.focus({ preventScroll: true }); };
  function drawHub() {
    run = null;
    const b = best();
    host.innerHTML = `<div class="pdpl">
      <p class="pdpl-lead">الوراثة الجزيئية لغة من أربع أحرف. هون بتقرأها: بتنسخ، بتترجم، بتلقط الطفرة، وبتحلّ شجرة العائلة. مصنع البروتين وصيّاد الطفرات بيعطوك تسلسلات جديدة كل مرة، وكل جولة آخرها رقم الشريحة.</p>
      <div class="pdpl-hub">
        ${GAMES.filter(([g]) => D[g].length).map(([g, ic, t, d, c]) => `
          <button type="button" data-game="${g}" style="--c:${c}">
            <span class="ic" aria-hidden="true">${ic}</span>
            <span><b>${esc(t)}</b><small>${esc(d)}</small></span>
            <span class="sc">${b[g] != null ? `🏅 ${b[g]}%` : g === 'code' || g === 'mut' ? '∞ جولات' : `${D[g].length} ${g === 'twin' ? 'مقارنة' : g === 'clinic' ? 'حالة' : g === 'ped' ? 'أشجار' : 'جولة'}`}</span>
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
    const qs = g === 'code' ? Array.from({ length: ROUND.code }, (_, i) => makeCode(i)) : g === 'mut' ? mutRound() : shuffle(D[g]).slice(0, n);
    run = { g, qs, i: 0, ok: 0, answered: false, state: null };
    draw();
  }
  function draw() {
    if (!run) return drawHub();
    if (run.i >= run.qs.length) return drawEnd();
    ({ code: drawCode, mut: drawMut, ped: drawPed, chain: drawChain, clinic: drawClinic, lab: drawLab, twin: drawTwin, arrow: drawArrow, why: drawWhy })[run.g]();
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
  const head = (q, label, h) => `<div class="pdpl-q"><p>${q.ch ? chIcon(q.ch) + ' ' + esc(chName(q.ch)) : ''}${label ? ' · ' + label : ''}</p><h2>${h}</h2></div>`;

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
      $('#pdplFb').innerHTML = fb(st.pick === q.c, '', q.why, q.sl);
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
    view(`${backBar()}${prog()}${head(q, 'فوق ولا تحت؟ ', md(q.t))}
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

  /* ---------------- الشيفرة: جدول الكودونات وأدوات التسلسل ---------------- */
  const AA = {};
  (() => {
    const B = 'UCAG', T = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
    const N = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', '*': 'Stop', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly' };
    let k = 0;
    for (const x of B) for (const y of B) for (const z of B) AA[x + y + z] = N[T[k++]];
  })();
  const STOPS = ['UAA', 'UAG', 'UGA'];
  const SENSE = Object.keys(AA).filter((c) => AA[c] !== 'Stop' && c !== 'AUG');
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const DNA_C = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const toDNA = (r) => r.replace(/U/g, 'T');
  const compl = (d) => d.split('').map((x) => DNA_C[x]).join('');
  const trip = (s) => (s.match(/.{1,3}/g) || []).join(' ');
  // translation from the first base until a stop (the stop itself is not an amino acid)
  function translate(rna) {
    const out = [];
    for (let i = 0; i + 3 <= rna.length; i += 3) { const a = AA[rna.slice(i, i + 3)]; if (a === 'Stop') break; out.push(a); }
    return out;
  }
  const pep = (list) => list.join('-');
  const seqBox = (lbl, txt, cls) => `<div class="pdpl-seq${cls ? ' ' + cls : ''}"><span class="l">${md(lbl)}</span><bdi dir="ltr" class="s">${txt}</bdi></div>`;

  /* ---------------- مصنع البروتين ---------------- */
  function makeCode(i) {
    const cods = ['AUG'];
    const n = 3 + Math.floor(Math.random() * 2);
    for (let k = 0; k < n; k++) cods.push(pick(SENSE));
    cods.push(pick(STOPS));
    return { id: 'code' + i, ch: 'transl', cods };
  }
  function drawCode() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) {
      const mrna = q.cods.join(''), coding = toDNA(mrna), template = compl(coding);
      const right = pep(translate(mrna));
      const shifted = pep(translate(mrna.slice(1)).slice(0, q.cods.length - 2)) || 'Met';
      const withStop = right + '-Stop';
      let swapped = translate(mrna); swapped = swapped.slice(); const k = 1 + Math.floor(Math.random() * (swapped.length - 1));
      const alt = pick(SENSE.filter((c) => AA[c] !== swapped[k])); swapped[k] = AA[alt];
      const o1 = [[trip(mrna), 1], [trip(template.replace(/T/g, 'U')), 0], [trip(coding), 0], [trip(mrna.split('').reverse().join('')), 0]];
      const o2 = [[right, 1], [withStop, 0], [shifted, 0], [pep(swapped), 0]].filter((x, j, a) => a.findIndex((y) => y[0] === x[0]) === j);
      run.state = { id: q.id, mrna, template, phase: 1, p1: -1, p2: -1, o1: shuffle(o1.map((x, j) => [x[0], x[1], j])), o2: shuffle(o2.map((x, j) => [x[0], x[1], j])) };
      run.answered = false;
    }
    const st = run.state;
    const opt = (list, ph, picked) => `<div class="pdpl-opts pdpl-mono">${list.map(([t, ok, j]) => {
      const done = ph === 1 ? st.phase > 1 || run.answered : run.answered;
      const cls = done ? (ok ? 'ok' : j === picked ? 'no' : '') : '';
      return `<button type="button" class="pdpl-opt ${cls}" data-code="${ph}:${j}" ${done ? 'disabled' : ''}><bdi dir="ltr">${esc(t)}</bdi></button>`;
    }).join('')}</div>`;
    const ok1 = st.p1 >= 0 && st.o1.find((x) => x[2] === st.p1)[1];
    view(`${backBar()}${prog()}${head(q, 'مصنع البروتين ⚙️', 'هاد قالب جين. اعمل منه mRNA، وبعدين البروتين.')}
      ${seqBox('قالب الـ DNA|Template', `3′- ${trip(st.template)} -5′`)}
      <p class="pdpl-lead" style="margin-top:12px"><b>1.</b> شو الـ mRNA (من 5′ لـ 3′)؟</p>
      ${opt(st.o1, 1, st.p1)}
      ${st.phase > 1 ? `<div class="pdpl-fb ${ok1 ? 'ok' : 'no'}" style="margin:10px 0"><h3>${ok1 ? 'صح 👏' : 'مش هيك'}</h3><p>الـ mRNA مكمّل للقالب، وفيه <b>U</b> مكان T، وبينقرا من 5′ لـ 3′.</p></div>
        <p class="pdpl-lead"><b>2.</b> شو البروتين؟ (اقرأ من AUG وما تحسب كودون الوقف)</p>${opt(st.o2, 2, st.p2)}` : ''}
      <div id="pdplFb"></div>`);
    if (run.answered) {
      const ok2 = st.o2.find((x) => x[2] === st.p2)[1];
      $('#pdplFb').innerHTML = fb(ok1 && ok2, '', `الـ mRNA: ${trip(st.mrna)}. الكودونات: ${q.cods.map((c) => c + ' = ' + AA[c]).join('، ')}. الوقف ما إله حمض أميني.`, '60, 127–129');
    }
  }
  function codeTap(ph, j) {
    const st = run.state;
    if (run.answered) return;
    if (ph === 1 && st.phase === 1) { st.p1 = j; st.phase = 2; beep(st.o1.find((x) => x[2] === j)[1] ? 'ok' : 'bad'); return drawCode(); }
    if (ph === 2 && st.phase === 2) {
      st.p2 = j;
      const ok = st.o1.find((x) => x[2] === st.p1)[1] && st.o2.find((x) => x[2] === j)[1];
      mark(ok, run.qs[run.i].id);
      drawCode();
      const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  /* ---------------- صيّاد الطفرات ---------------- */
  const MUT_O = ['صامتة|Silent', 'خاطئة المعنى|Missense', 'بلا معنى|Nonsense', 'إزاحة الإطار|Frameshift'];
  const swap1 = (c, pos, b) => c.slice(0, pos) + b + c.slice(pos + 1);
  function makeMut(i, type) {
    for (let tries = 0; tries < 200; tries++) {
      const cods = ['AUG'];
      for (let k = 0; k < 5; k++) cods.push(pick(SENSE));
      cods.push(pick(STOPS));
      const at = 1 + Math.floor(Math.random() * 4), c = cods[at];
      let mutant = null, where = 0;
      if (type === 3) {
        const pos = at * 3 + Math.floor(Math.random() * 3), mrna = cods.join('');
        mutant = Math.random() < 0.5 ? mrna.slice(0, pos) + pick(['A', 'U', 'G', 'C']) + mrna.slice(pos) : mrna.slice(0, pos) + mrna.slice(pos + 1);
        where = pos;
      } else {
        const cands = [];
        for (let p = 0; p < 3; p++) for (const b of 'AUGC') if (b !== c[p]) {
          const n = swap1(c, p, b), a0 = AA[c], a1 = AA[n];
          if ((type === 0 && a1 === a0) || (type === 1 && a1 !== a0 && a1 !== 'Stop') || (type === 2 && a1 === 'Stop')) cands.push([p, n]);
        }
        if (!cands.length) continue;
        const [p, n] = pick(cands);
        const m = cods.slice(); m[at] = n; mutant = m.join(''); where = at * 3 + p;
      }
      return { id: 'mut' + i, ch: 'mut', cods, mutant, where, type };
    }
    return null;
  }
  function mutRound() {
    const types = shuffle([0, 1, 2, 3, 0, 1, 2, 3]).slice(0, ROUND.mut);
    return types.map((t, i) => makeMut(i, t)).filter(Boolean);
  }
  const hiBase = (s, at) => s.split('').map((x, k) => (k === at ? `<mark>${x}</mark>` : x) + ((k + 1) % 3 === 0 && k < s.length - 1 ? ' ' : '')).join('');
  function drawMut() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: -1 }; run.answered = false; }
    const st = run.state, normal = q.cods.join('');
    view(`${backBar()}${prog()}${head(q, 'صيّاد الطفرات 🔍', 'شو نوع هالطفرة؟')}
      ${seqBox('الطبيعي|Normal mRNA', `5′- ${trip(normal)} -3′`)}
      ${seqBox('الطافر|Mutant mRNA', `5′- ${hiBase(q.mutant, q.where)} -3′`, 'mut')}
      ${run.answered ? `${seqBox('البروتين الطبيعي', esc(pep(translate(normal))))}${seqBox('البروتين الطافر', esc(pep(translate(q.mutant)) || '—'), 'mut')}` : ''}
      <div class="pdpl-opts" style="margin-top:12px">${MUT_O.map((t, i) => {
        const cls = run.answered ? (i === q.type ? 'ok' : i === st.pick ? 'no' : '') : '';
        return `<button type="button" class="pdpl-opt ${cls}" data-dx="${i}" ${run.answered ? 'disabled' : ''}>${md(t)}</button>`;
      }).join('')}</div>
      <div id="pdplFb"></div>`);
    if (run.answered) {
      const why = [
        'الكودون تغيّر بس لسا بيعطي **نفس الحمض**: الشيفرة degenerate.',
        'قاعدة وحدة تغيّرت فصار **حمض مكان حمض**.',
        'قاعدة وحدة تغيّرت فصار الكودون **وقف** بكير: بروتين مقطوع.',
        'قاعدة **انضافت أو انحذفت**، فكل الكودونات بعدها انزاحت.'][q.type];
      $('#pdplFb').innerHTML = fb(st.pick === q.type, '', why, '221–226');
    }
  }

  /* ---------------- محقّق الشجرة ---------------- */
  const PED_O = ['جسمي سائد|Autosomal dominant', 'جسمي متنحّي|Autosomal recessive', 'مرتبط بـ X متنحّي|X-linked recessive', 'مرتبط بـ X سائد|X-linked dominant'];
  function pedSvg(q) {
    const W = 320, GY = 74, top = 26, R = 10;
    const xs = q.gens.map((row) => row.map((_, i) => 40 + ((i + 0.5) * (W - 50)) / row.length));
    const y = (g) => top + g * GY;
    let lines = '', nodes = '';
    q.gens.forEach((row, g) => {
      row.forEach((p, i) => {
        if (p.w) lines += `<line x1="${xs[g][i]}" y1="${y(g)}" x2="${xs[g][i + 1]}" y2="${y(g)}"/>`;
        const x = xs[g][i], yy = y(g), fill = p.a ? 'aff' : '';
        nodes += p.s === 'm' ? `<rect class="${fill}" x="${x - R}" y="${yy - R}" width="${R * 2}" height="${R * 2}"/>` : `<circle class="${fill}" cx="${x}" cy="${yy}" r="${R}"/>`;
      });
      if (!g) return;
      const groups = {};
      row.forEach((p, i) => { if (p.p != null) (groups[p.p] = groups[p.p] || []).push(i); });
      Object.keys(groups).forEach((k) => {
        const kk = +k, mid = (xs[g - 1][kk] + xs[g - 1][kk + 1]) / 2, kids = groups[k].map((i) => xs[g][i]);
        const bar = y(g) - GY / 2 + 6, lo = Math.min(mid, ...kids), hi = Math.max(mid, ...kids);
        lines += `<line x1="${mid}" y1="${y(g - 1)}" x2="${mid}" y2="${bar}"/><line x1="${lo}" y1="${bar}" x2="${hi}" y2="${bar}"/>`;
        kids.forEach((x) => { lines += `<line x1="${x}" y1="${bar}" x2="${x}" y2="${y(g) - R}"/>`; });
      });
    });
    const roman = q.gens.map((_, g) => `<text x="10" y="${y(g) + 4}">${['I', 'II', 'III', 'IV'][g]}</text>`).join('');
    return `<svg class="pdpl-ped" viewBox="0 0 ${W} ${top + (q.gens.length - 1) * GY + 24}" role="img" aria-label="شجرة عائلة من ${q.gens.length} أجيال"><g class="ln">${lines}</g><g class="nd">${nodes}</g><g class="gn">${roman}</g></svg>`;
  }
  function drawPed() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: -1 }; run.answered = false; }
    const st = run.state;
    view(`${backBar()}${prog()}${head({ ch: 'human' }, 'محقّق الشجرة 🌳', 'شو نمط الوراثة؟')}
      ${pedSvg(q)}
      <p class="pdpl-lead" style="text-align:center">■ ذكر · ● أنثى · المعبّى مصاب${run.answered ? '' : ` · ${md(q.t)}`}</p>
      <div class="pdpl-opts">${PED_O.map((t, i) => {
        const cls = run.answered ? (i === q.c ? 'ok' : i === st.pick ? 'no' : '') : '';
        return `<button type="button" class="pdpl-opt ${cls}" data-dx="${i}" ${run.answered ? 'disabled' : ''}>${md(t)}</button>`;
      }).join('')}</div>
      <div id="pdplFb"></div>`);
    if (run.answered) $('#pdplFb').innerHTML = fb(st.pick === q.c, '', q.why, q.sl);
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    const t = e.target.closest('[data-pl],[data-game],[data-card],[data-bin],[data-unplace],[data-clue],[data-dx],[data-side],[data-arr],[data-code]');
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
      mark(st.pick === (run.g === 'mut' ? q.type : q.c), q.id);
      ({ clinic: drawClinic, lab: drawLab, mut: drawMut, ped: drawPed })[run.g] ? ({ clinic: drawClinic, lab: drawLab, mut: drawMut, ped: drawPed })[run.g]() : drawWhy();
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
    if (t.dataset.code) { const [ph, j] = t.dataset.code.split(':'); return codeTap(+ph, +j); }
  }
  function onKey(e) {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.dataset && (t.dataset.bin || t.dataset.unplace != null)) {
      e.preventDefault();
      onClick({ target: t });
    }
  }

  window.PD_GEN_LAB = {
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
})();
