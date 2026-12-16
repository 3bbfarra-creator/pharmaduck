/* PharmaDuck — تصميم الدواء — «مختبر الاكتشاف» (الألعاب) window.PD_DD_LAB (2026-12-16)
   نفس محرّك ألعاب السموم (tox-lab.js)، ببيانات dd-games.js (window.PD_DDG_*) ولعبة جديدة:
     lipi «ورشة ليبينسكي»  مرشّح بأرقامه وهدف (فموي بليبينسكي، فيبر، الدماغ، أو شظية بقاعدة التلاتة).
                           بتضغط عالأرقام اللي بتخالف، وبعدين «افحص». المخالفات بتنحسب هون من حدود الشرائح (RULES).
   والباقي: ban (بيزبط ولا لأ؟)، essay (مُركّب المقالي)، clinic (شو الاستراتيجية؟)، lab (اقرأ الأرقام)، why (ليش؟).
   انشالت ألعاب الطوارئ تبعت السموم (centre، hotline، shift) لأنها ما إلها مكان بالمادة.
   dd.js بيناديه: LAB.mount(el, { esc, lt, sound })، وLAB.back() مع Escape.
   التقدّم: pdddl_best (أفضل نتيجة لكل لعبة)، pdddl_wrong (الجولات الغلط). */
(() => {
  const CH = window.PD_DDG_CH || [];
  const D = {
    lipi: window.PD_DDG_LIPI || [], ban: window.PD_DDG_BAN || [],
    essay: window.PD_DDG_ESSAY || [], clinic: window.PD_DDG_CLINIC || [], lab: window.PD_DDG_LAB || [],
    why: window.PD_DDG_WHY || []
  };
  const GAMES = [
    ['lipi', '📏', 'ورشة ليبينسكي', 'مرشّح بأرقامه: اضغط عالأرقام اللي بتخالف القاعدة، فموي ولا دماغ ولا شظية', '#22c55e'],
    ['ban', '⚖️', 'بيزبط ولا لأ؟', 'خطوة تصميم مقترحة: بتوصلك للهدف ولا غلط؟', '#e0a52b'],
    ['essay', '📝', 'مُركّب المقالي', 'ابني جواب السؤال المقالي بالترتيب الصح (سؤالي المقالي اللي إجوا بالامتحانات)', '#9b6bf2'],
    ['clinic', '🦆', 'شو الاستراتيجية؟', 'الدواء أو الطريقة بتنكشف قرينة قرينة — خمّن بأقل قرائن', '#0ea5a5'],
    ['lab', '🔢', 'اقرأ الأرقام', 'TI، Tanimoto، LE، والقمع من 20,000 لدواء واحد', '#d9638f'],
    ['why', '💡', 'ليش بيصير هيك؟', 'أربع إجابات معقولة، وحدة بس صح', '#38bdf8']
  ];
  const ROUND = { lipi: 6, ban: 10, essay: 2, clinic: 6, lab: 6, why: 8 };
  // عدّ عربي: 1 مفرد، 2 مثنّى، 3–10 جمع، 11 وأكتر مفرد
  const arN = (n, one, two, few) => (n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${one}`);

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

  const BEST = 'pdddl_best', WRONG = 'pdddl_wrong';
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
/* بطاقات «ممنوع!» */
.pdpl-sides{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.pdpl-side{min-height:52px;padding:11px;border:1.5px solid;border-radius:14px;color:inherit;font:inherit;font-weight:700;font-size:14.5px;line-height:1.4;cursor:pointer}
.pdpl-side.a{border-color:#4f8df7;background:rgba(79,141,247,.1)}
.pdpl-side.b{border-color:#e0a52b;background:rgba(224,165,43,.1)}
.pdpl-item{padding:14px;border:1px solid var(--pd-line-2);border-radius:16px;background:var(--pd-glass);text-align:center;line-height:1.7;font-size:15px;margin-bottom:10px}
html.pd-light .pdpl-item{background:#fff}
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
/* المستشفى (2026-12-08) */
.pdpl-pt{display:flex;gap:12px;align-items:flex-start;margin:6px 0 4px}
.pdpl-pt .av{font-size:30px;line-height:1}
.pdpl-pt b{display:block;font-size:15px}
.pdpl-pt p{margin:4px 0 0;font-size:14.5px;color:inherit;line-height:1.75}
.pdpl-test{margin-top:8px;padding:9px 12px;border-radius:12px;background:var(--okb);font-size:14px;line-height:1.6}
.pdpl-side.ok{border-color:var(--ok);background:var(--okb)}.pdpl-side.no{border-color:var(--bad);background:var(--badb)}
.pdpl-drug{font-size:18px;font-weight:700}
/* مركز السموم (2026-12-11): العدّاد، شريط الخطوات التلاتة، ومراجعة الحالة بالآخر */
.pdpl-clock{display:flex;align-items:center;gap:10px;margin:10px 0 6px;font-size:14px;font-weight:700}
.pdpl-clock .t{white-space:nowrap}
.pdpl-clock .bar{flex:1;height:8px;border-radius:99px;background:rgba(148,163,184,.25);overflow:hidden}
.pdpl-clock .bar i{display:block;height:100%;border-radius:99px;background:var(--ok);transition:width .9s linear}
.pdpl-clock .bar i.late{background:var(--bad)}
.pdpl-steps{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 12px}
.pdpl-stp{padding:6px 11px;border-radius:99px;border:1px solid rgba(148,163,184,.35);font-size:13px;font-weight:700;opacity:.55}
.pdpl-stp.now{opacity:1;border-color:var(--pd-green,#17b877);background:rgba(23,184,119,.1)}
.pdpl-stp.ok{opacity:1;border-color:var(--ok);background:var(--okb)}
.pdpl-stp.no{opacity:1;border-color:var(--bad);background:var(--badb)}
.pdpl-ch2{margin:8px 0 10px;font-size:17px;line-height:1.7}
.pdpl-rev{margin:10px 0;padding:10px 12px;border-radius:12px;border-inline-start:3px solid rgba(148,163,184,.5);background:rgba(148,163,184,.08)}
.pdpl-rev.ok{border-inline-start-color:var(--ok);background:var(--okb)}
.pdpl-rev.no{border-inline-start-color:var(--bad);background:var(--badb)}
.pdpl-rev b{font-size:13px;opacity:.85}
.pdpl-rev p{margin:4px 0 0;font-size:14px;line-height:1.7}
.pdpl-rev .you{opacity:.8;font-size:13.5px}
.pdpl-rev .wy{opacity:.9;font-size:13.5px}
/* خط مركز السموم (2026-12-12): التلفون بيرن، المحادثة، وأزرار الأسئلة */
.pdpl-ring{text-align:center;padding:30px 16px;border:1px solid var(--pd-line);border-radius:26px;background:var(--pd-glass)}
html.pd-light .pdpl-ring{background:#fff}
.pdpl-ring .ph{display:inline-block;font-size:48px;line-height:1;animation:pdplRing 1.1s ease-in-out infinite}
.pdpl-ring b{display:block;margin-top:10px;font-size:18px}
.pdpl-ring small{display:block;margin:4px 0 16px;color:var(--pd-muted);font-size:13.5px}
@keyframes pdplRing{0%,60%,100%{transform:rotate(0)}10%,30%{transform:rotate(-14deg)}20%,40%{transform:rotate(14deg)}}
.pdpl-callbar{display:flex;align-items:center;gap:10px;padding:10px 14px;border:1px solid var(--pd-line);border-radius:18px 18px 0 0;background:var(--pd-glass);font-size:14.5px}
html.pd-light .pdpl-callbar{background:#fff}
.pdpl-callbar .av{font-size:26px;line-height:1}
.pdpl-callbar small{display:block;color:var(--pd-faint);font-size:12.5px}
.pdpl-callbar .live{margin-inline-start:auto;display:flex;align-items:center;gap:6px;color:var(--ok);font-weight:700;font-size:12.5px;white-space:nowrap}
.pdpl-callbar .live i{width:8px;height:8px;border-radius:50%;background:var(--ok);animation:pdplBlink 1.2s infinite}
.pdpl-callbar .live.off{color:var(--pd-faint)}.pdpl-callbar .live.off i{background:var(--pd-faint);animation:none}
@keyframes pdplBlink{50%{opacity:.25}}
.pdpl-chat{display:flex;flex-direction:column;gap:8px;max-height:44vh;overflow:auto;padding:12px;border:1px solid var(--pd-line);border-top:0;border-radius:0 0 18px 18px;margin-bottom:12px;background:rgba(148,163,184,.06)}
.pdpl-msg{max-width:86%;padding:9px 13px;border-radius:16px;font-size:14.5px;line-height:1.7}
.pdpl-msg.them{align-self:flex-start;background:var(--pd-glass-2);border:1px solid var(--pd-line);border-start-start-radius:5px}
html.pd-light .pdpl-msg.them{background:#fff}
.pdpl-msg.me{align-self:flex-end;background:rgba(249,115,22,.13);border:1px solid rgba(249,115,22,.38);border-start-end-radius:5px}
.pdpl-msg.new{animation:pdplIn .3s .3s both}
.pdpl-asks{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.pdpl-ask{min-height:42px;padding:7px 14px;border:1px solid var(--pd-line-2);border-radius:99px;background:var(--pd-glass);color:inherit;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
html.pd-light .pdpl-ask{background:#fff}
.pdpl-ask:hover{border-color:#f97316}
.pdpl-hint{margin:0 0 8px;font-size:13.5px;color:var(--pd-muted)}
/* ورشة ليبينسكي: كل رقم زر بينضغط */
button.pdpl-lipi{width:100%;color:inherit;font:inherit;text-align:start;cursor:pointer;border-width:1.5px}
.pdpl-lipi .nm small{display:block;font-weight:500;font-size:12px;color:var(--pd-faint)}
.pdpl-lipi .ar{width:auto;min-width:58px;font-size:12.5px;font-weight:700;color:var(--pd-faint)}
.pdpl-lipi.on{border-color:var(--bad);background:var(--badb)}
.pdpl-lipi.ok{border-color:var(--ok);background:var(--okb)}
.pdpl-lipi.miss{border-color:var(--bad);border-style:dashed;background:var(--badb)}
.pdpl-lipi.no{border-color:var(--bad);background:var(--badb);opacity:.75}
button.pdpl-lipi:disabled{cursor:default}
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
    const sc = host.closest('.pddd'); if (!sc) return;
    const y = host.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 86;
    if (sc.scrollTop > y) sc.scrollTop = Math.max(0, y);
  }

  // a redraw removes the button that had focus; keep focus inside the challenge so Escape still works
  const keepFocus = () => { const sc = host.closest('.pddd'); if (sc && !sc.contains(document.activeElement)) sc.focus({ preventScroll: true }); };
  function drawHub() {
    run = null;
    const b = best();
    host.innerHTML = `<div class="pdpl">
      <p class="pdpl-lead">هون بتجرّب القرارات اللي بياخدها الكيميائي: مين بيمرّ من ليبينسكي، أي تعديل بيزبط، وأي prodrug بيحلّ المشكلة. كل جولة آخرها رقم الشريحة، فإذا غلطت بتعرف وين ترجع.</p>
      <div class="pdpl-hub">
        ${GAMES.filter(([g]) => D[g].length).map(([g, ic, t, d, c]) => `
          <button type="button" data-game="${g}" style="--c:${c}">
            <span class="ic" aria-hidden="true">${ic}</span>
            <span><b>${esc(t)}</b><small>${esc(d)}</small></span>
            <span class="sc">${b[g] != null ? `🏅 ${b[g]}%` : `${g === 'lipi' ? arN(D[g].length, 'مرشّح', 'مرشّحين', 'مرشّحين') : g === 'clinic' ? arN(D[g].length, 'لغز', 'لغزين', 'ألغاز') : g === 'ban' ? arN(D[g].length, 'بطاقة', 'بطاقتين', 'بطاقات') : g === 'essay' ? arN(D[g].length, 'سؤال', 'سؤالين', 'أسئلة') : arN(D[g].length, 'جولة', 'جولتين', 'جولات')}`}</span>
          </button>`).join('')}
      </div></div>`;
    keepFocus();
  }

  const prog = () => `<div class="pdpl-prog"><span>${run.i + 1} من ${run.qs.length}</span>
    <span class="bar"><i style="width:${Math.round((run.i / run.qs.length) * 100)}%"></i></span><span>✓ ${run.ok}</span></div>`;
  const backBar = () => `<div class="pdpl-row" style="margin:0 0 12px"><button type="button" class="pdpl-btn" data-pl="hub">كل الألعاب</button></div>`;
  const slLine = (sl, extra) => `<p class="pdpl-sl">${/^من المراجع/.test(String(sl)) ? esc(sl) : `من الشرائح: <bdi dir="ltr">${esc(String(sl).replace(/ · من المراجع$/, ''))}</bdi>${/ · من المراجع$/.test(String(sl)) ? ' · ومن المراجع' : ''}`}${extra ? ' · ' + md(extra) : ''}</p>`;
  const nextBtn = () => `<div class="pdpl-row"><button type="button" class="pdpl-btn main" data-pl="next">${run.i >= run.qs.length - 1 ? 'شوف النتيجة' : 'التالي'} ←</button></div>`;
  const view = (html) => { host.innerHTML = `<div class="pdpl">${html}</div>`; keepFocus(); };

  function startGame(g) {
    const n = Math.min(ROUND[g] || 6, D[g].length);
    const qs = shuffle(D[g]).slice(0, n);
    run = { g, qs, i: 0, ok: 0, answered: false, state: null };
    draw();
  }
  function draw() {
    if (!run) return drawHub();
    if (run.i >= run.qs.length) return drawEnd();
    ({ lipi: drawLipi, ban: drawBan, essay: drawChain, clinic: drawClinic, lab: drawLab, why: drawWhy })[run.g]();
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
      const seq = { ring: [[1046, 0], [1318, .1], [1046, .3], [1318, .4]], ok: [[660, 0], [880, .08]], bad: [[220, 0], [160, .1]], win: [[523, 0], [659, .1], [784, .2]], lose: [[392, 0], [330, .15]] }[type];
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

  /* ---------------- 1. مُركّب المقالي (نفس واجهة الترتيب) ---------------- */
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
    view(`${backBar()}${prog()}${head(q, run.g === 'essay' ? 'سؤال مقالي 📝' : '', md(q.t))}
      <p class="pdpl-lead">${run.g === 'essay' ? 'رتّب أجزاء الجواب زي ما بدّك تكتبها بالامتحان. في <b>جزء دخيل</b> غلط — حطّه بالسلّة.' : 'اضغط الكروت بالترتيب الصح. في <b>كرت واحد دخيل</b> — حطّه بالسلّة. وإذا غلطت بخطوة اضغط عليها لتشيلها.'}</p>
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
    view(`${backBar()}${prog()}${head(q, 'شو الاستراتيجية؟ 🦆', 'شو جوابك؟')}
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
    view(`${backBar()}${prog()}${head(q, 'اقرأ الأرقام 🔢', md(q.q))}
      <div class="pdpl-labs">${q.labs.map(([nm, vl, d]) => {
        if (d == null) return `<div class="pdpl-lab"><span class="nm">${md(nm)}</span><span class="vl"><bdi dir="ltr">${esc(vl)}</bdi></span></div>`;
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

  /* ---------------- ممنوع! ---------------- */
  function drawBan() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: -1 }; run.answered = false; }
    const st = run.state;
    const side = (v, cls, lbl) => `<button type="button" class="pdpl-side ${cls}${run.answered ? (v === q.bad ? ' ok' : v === st.pick ? ' no' : '') : ''}" data-bn="${v}" ${run.answered ? 'disabled' : ''}>${lbl}</button>`;
    view(`${backBar()}${prog()}<div class="pdpl-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · بيزبط ولا لأ؟ ⚖️</p><h2>${md(q.who)}</h2></div>
      <div class="pdpl-item pdpl-drug">🛠️ ${md(q.drug)}</div>
      <div class="pdpl-sides">${side(0, 'a', '✅ بيزبط')}${side(1, 'b', '⛔ غلط')}</div>
      <div id="pdplFb"></div>`);
    if (run.answered) $('#pdplFb').innerHTML = fb(st.pick === q.bad, q.bad ? '— غلط' : '— بيزبط', q.why, q.sl);
  }
  function banPick(v) {
    const q = run.qs[run.i];
    if (run.answered) return;
    run.state.pick = v;
    mark(v === q.bad, q.id);
    drawBan();
    const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }


  /* ---------------- ورشة ليبينسكي ---------------- */
  /* حدود الشرائح: ليبينسكي 61–62، الدماغ 62 و64، فيبر 63–64، قاعدة التلاتة 80.
     فيبر: الروابط الدوّارة ≤ 10، و(PSA ≤ 140 أو HBD + HBA ≤ 12)؛ فالـ PSA والـ H-bonds بينحسبوا مخالفة وحدة
     إذا الاثنين فوق الحد. الخلية اللي بتنضغط هي «مخالفة»، والجولة صح إذا اخترت المخالفات بالزبط. */
  const PROPS = { mw: ['MW', 'الوزن الجزيئي'], logp: ['log P', 'الـ lipophilicity'], hbd: ['HBD', 'مانحات H'], hba: ['HBA', 'مستقبلات H'], rot: ['RotB', 'روابط دوّارة'], psa: ['PSA', 'السطح القطبي (Å²)'], hb: ['HBD + HBA', 'مجموع روابط H'] };
  const RULES = {
    lip: { t: 'دواء فموي: قاعدة ليبينسكي', sl: '61–62', keys: ['mw', 'logp', 'hbd', 'hba'],
      lim: { mw: ['≤ 500', (v) => v > 500], logp: ['≤ 5', (v) => v > 5], hbd: ['≤ 5', (v) => v > 5], hba: ['≤ 10', (v) => v > 10] },
      verdict: (n) => (n <= 1 ? ['بيمرّ', `${n ? 'مخالفة وحدة' : 'ولا مخالفة'}، والمخالفة الوحدة مقبولة.`] : ['ما بيمرّ', 'مخالفتين أو أكتر = احتمال أكتر من 90% امتصاص أو توزيع ضعيف.']) },
    veber: { t: 'دواء فموي: معايير فيبر', sl: '63–64', keys: ['rot', 'psa', 'hb'],
      lim: { rot: ['≤ 10', (v) => v > 10], psa: ['≤ 140', (v, p) => v > 140 && p.hbd + p.hba > 12], hb: ['≤ 12', (v, p) => v > 12 && p.psa > 140] },
      verdict: (n) => (n ? ['ما بيمرّ', 'فيبر بدّه 10 روابط دوّارة أو أقل، وPSA ≤ 140 أو مجموع روابط H ≤ 12.'] : ['بيمرّ', 'مرونة قليلة وسطح قطبي (أو روابط H) ضمن الحد.']) },
    bbb: { t: 'لازم يعبر الـ BBB', sl: '62، 64', keys: ['hbd', 'hba', 'psa'],
      lim: { hbd: ['≤ 3', (v) => v > 3], hba: ['≤ 6', (v) => v > 6], psa: ['≤ 70', (v) => v > 70] },
      verdict: (n) => (n ? ['صعب يوصل الدماغ', 'للدماغ: 3 مانحات و6 مستقبلات بالأكتر، وPSA ≤ 70.'] : ['بيوصل الدماغ غالباً', 'كل الحدود تمام.']) },
    ro3: { t: 'شظية: قاعدة التلاتة', sl: '80', keys: ['mw', 'logp', 'hbd', 'hba', 'rot', 'psa'],
      lim: { mw: ['< 300', (v) => v >= 300], logp: ['≤ 3', (v) => v > 3], hbd: ['≤ 3', (v) => v > 3], hba: ['≤ 3', (v) => v > 3], rot: ['≤ 3', (v) => v > 3], psa: ['≤ 60', (v) => v > 60] },
      verdict: (n) => (n ? ['مش شظية مثالية', 'قاعدة التلاتة: MW أقل من 300، وCLogP وHBD وHBA والروابط الدوّارة كلها ≤ 3، وPSA ≤ 60.'] : ['شظية مثالية', 'كل حدود قاعدة التلاتة تمام.']) }
  };
  const lipiVal = (p, k) => (k === 'hb' ? p.hbd + p.hba : p[k]);
  const lipiBad = (q) => { const R = RULES[q.goal]; return R.keys.filter((k) => R.lim[k][1](lipiVal(q.p, k), q.p)); };
  function drawLipi() {
    const q = run.qs[run.i], R = RULES[q.goal];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, sel: [] }; run.answered = false; }
    const st = run.state, bad = lipiBad(q);
    view(`${backBar()}${prog()}<div class="pdpl-q"><p>📏 ورشة ليبينسكي · ${esc(R.t)}</p><h2>${md(q.who)}</h2></div>
      <p class="pdpl-lead">${run.answered ? '' : 'اضغط عالأرقام اللي <b>بتخالف</b> القاعدة، وإذا ما في ولا مخالفة اضغط «افحص» على طول.'}</p>
      <div class="pdpl-labs">${R.keys.map((k) => {
        const on = st.sel.indexOf(k) >= 0, isBad = bad.indexOf(k) >= 0;
        const cls = run.answered ? (isBad ? (on ? ' ok' : ' miss') : on ? ' no' : '') : on ? ' on' : '';
        return `<button type="button" class="pdpl-lab pdpl-lipi${cls}" data-lp="${k}" aria-pressed="${on}" ${run.answered ? 'disabled' : ''}>
          <span class="nm"><bdi dir="ltr">${esc(PROPS[k][0])}</bdi> <small>${esc(PROPS[k][1])}</small></span>
          <span class="vl"><bdi dir="ltr">${esc(String(lipiVal(q.p, k)))}</bdi></span>
          <span class="ar"><bdi dir="ltr">${esc(R.lim[k][0])}</bdi></span></button>`;
      }).join('')}</div>
      ${run.answered ? '' : '<div class="pdpl-row"><button type="button" class="pdpl-btn main" data-lpgo="1">افحص ✓</button></div>'}
      <div id="pdplFb"></div>`);
    if (run.answered) {
      const ok = st.sel.length === bad.length && bad.every((k) => st.sel.indexOf(k) >= 0);
      const [v, why] = R.verdict(bad.length);
      const list = bad.length ? `المخالفات: ${bad.map((k) => PROPS[k][0]).join('، ')}.` : 'ولا مخالفة.';
      $('#pdplFb').innerHTML = fb(ok, `— ${v}`, `${list} ${why}`, R.sl, 'المرشّح مخترع للتمرين');
    }
  }
  function lipiToggle(k) {
    if (run.answered) return;
    const s = run.state.sel, i = s.indexOf(k);
    if (i >= 0) s.splice(i, 1); else s.push(k);
    drawLipi();
    const b = host.querySelector(`[data-lp="${k}"]`); b && b.focus({ preventScroll: true });
  }
  function lipiCheck() {
    const q = run.qs[run.i], st = run.state, bad = lipiBad(q);
    if (run.answered) return;
    mark(st.sel.length === bad.length && bad.every((k) => st.sel.indexOf(k) >= 0), q.id);
    drawLipi();
    const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    const t = e.target.closest('[data-pl],[data-game],[data-card],[data-bin],[data-unplace],[data-clue],[data-dx],[data-side],[data-arr],[data-bn],[data-lp],[data-lpgo]');
    if (!t || !host || !host.contains(t) || t.disabled) return;
    const act = t.dataset.pl;
    if (act === 'hub') { drawHub(); return toTop(); }
    if (t.dataset.game) { startGame(t.dataset.game); return toTop(); }
    if (!run) return;
    if (act === 'next') { run.i++; run.state = null; run.answered = false; draw(); return toTop(); }
    if (t.dataset.bn != null) return banPick(+t.dataset.bn);
    if (t.dataset.lp) return lipiToggle(t.dataset.lp);
    if (t.dataset.lpgo) return lipiCheck();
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
      ({ clinic: drawClinic, lab: drawLab })[run.g] ? ({ clinic: drawClinic, lab: drawLab })[run.g]() : drawWhy();
      const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
  }
  function onKey(e) {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.dataset && (t.dataset.bin || t.dataset.unplace != null)) {
      e.preventDefault();
      onClick({ target: t });
    }
  }

  window.PD_DD_LAB = {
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
    back() { if (run) { drawHub(); toTop(); return true; } return false; },
    stop: () => {}
  };
})();
