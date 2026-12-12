/* PharmaDuck — علم السموم — «المركز» (الألعاب) window.PD_TOX_LAB (2026-12-11)
   نفس محرّك ألعاب العلاجيات (pharmacotherapy-lab.js)، ببيانات tox-games.js (window.PD_TOXG_*) ولعبة جديدة:
     centre «مركز السموم»   حالة بالطوارئ ووقت (45 ثانية): اقرأ التوكسيدروم ← اطلب الفحص ← اختار الترياق.
                            الحالة بتنحسب صح بس إذا التلات خطوات صح، ولما يخلص الوقت بتنحسب غلط.
     hotline «خط مركز السموم» (2026-12-12، طلب صاحب الموقع): مكالمة من أهل خايفين. بتسأل (شو، قديش، إيمتى، العمر،
                            الأعراض، وين، أدوية، شو عملتوا) والجواب بيطلع بالمحادثة، وبعدين نصيحتك للمتصل ← شو بتحكي
                            للفريق. الخطوتين صح = نقطة، وإذا ما سألت الأسئلة المهمة (must) = نص نقطة.
   والباقي من المحرّك: ban (ممنوع!)، essay (مُركّب المقالي)، clinic (شو التشخيص؟)، lab (اقرأ التحليل)، why (ليش؟).
   انشالت تلات ألعاب بطلب صاحب الموقع (2026-12-12): chain وtwin وarrow، لأن محتواها موجود بالشرح وبنك الأسئلة.
   tox.js بيناديه: LAB.mount(el, { esc, lt, sound })، وLAB.back() مع Escape.
   التقدّم: pdtoxl_best (أفضل نتيجة لكل لعبة)، pdtoxl_wrong (الجولات الغلط).
   جاي: «مركز السموم» بتنتقل لـ «مستشفى البطة» كقسم جديد (طلب صاحب الموقع 2026-12-11). */
(() => {
  const CH = window.PD_TOXG_CH || [];
  const D = {
    centre: window.PD_TOXG_CENTRE || [], hotline: window.PD_TOXG_HOTLINE || [],
    shift: window.PD_TOXG_SHIFT || [], ban: window.PD_TOXG_BAN || [],
    essay: window.PD_TOXG_ESSAY || [], clinic: window.PD_TOXG_CLINIC || [], lab: window.PD_TOXG_LAB || [],
    why: window.PD_TOXG_WHY || []
  };
  const GAMES = [
    ['centre', '🚨', 'مركز السموم', 'حالة بالطوارئ ووقت: اقرأ التوكسيدروم ← اطلب الفحص ← اختار الترياق', '#ef4444'],
    ['hotline', '📞', 'خط مركز السموم', 'أهل خايفين على التلفون: اسأل الأسئلة الصح، وقلّهم شو يعملوا هلأ', '#f97316'],
    ['ban', '⛔', 'ممنوع!', 'مريض وإجراء: مسموح ولا ممنوع؟ الفحم، الغسيل، الخالبات، الترياقات', '#e0a52b'],
    ['essay', '📝', 'مُركّب المقالي', 'ابني جواب السؤال المقالي بالترتيب الصح (سؤالي المقالي اللي إجوا بالامتحانات)', '#9b6bf2'],
    ['clinic', '🦆', 'شو التشخيص؟', 'السمّ بينكشف قرينة قرينة — خمّن بأقل قرائن', '#0ea5a5'],
    ['lab', '🔬', 'اقرأ التحليل', 'غازات الدم، الفجوة الأنيونية، مستوى الساليسيلات، الرصاص', '#d9638f'],
    ['why', '💡', 'ليش بيصير هيك؟', 'أربع إجابات معقولة، وحدة بس صح', '#38bdf8']
  ];
  const ROUND = { centre: 5, hotline: 4, ban: 10, essay: 2, clinic: 6, lab: 6, why: 8 };
  // عدّ عربي: 1 مفرد، 2 مثنّى، 3–10 جمع، 11 وأكتر مفرد
  const arN = (n, one, two, few) => (n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${one}`);
  const CENTRE_SECS = 45;   // seconds per case in «مركز السموم»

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

  const BEST = 'pdtoxl_best', WRONG = 'pdtoxl_wrong';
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
    const sc = host.closest('.pdtox'); if (!sc) return;
    const y = host.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 86;
    if (sc.scrollTop > y) sc.scrollTop = Math.max(0, y);
  }

  // a redraw removes the button that had focus; keep focus inside the challenge so Escape still works
  const keepFocus = () => { const sc = host.closest('.pdtox'); if (sc && !sc.contains(document.activeElement)) sc.focus({ preventScroll: true }); };
  function drawHub() {
    run = null;
    const b = best();
    host.innerHTML = `<div class="pdpl">
      <p class="pdpl-lead">هون الشغل الحقيقي: حالات بتوصل الطوارئ، توكسيدرومات بدها قراية، وترياقات بدها قرار بوقت ضيّق. كل جولة آخرها رقم الشريحة، فإذا غلطت بتعرف وين ترجع.</p>
      <div class="pdpl-hub">
        ${GAMES.filter(([g]) => D[g].length).map(([g, ic, t, d, c]) => `
          <button type="button" data-game="${g}" style="--c:${c}">
            <span class="ic" aria-hidden="true">${ic}</span>
            <span><b>${esc(t)}</b><small>${esc(d)}</small></span>
            <span class="sc">${b[g] != null ? `🏅 ${b[g]}%` : `${g === 'clinic' || g === 'shift' || g === 'centre' ? arN(D[g].length, 'حالة', 'حالتين', 'حالات') : g === 'hotline' ? arN(D[g].length, 'مكالمة', 'مكالمتين', 'مكالمات') : g === 'ban' ? arN(D[g].length, 'بطاقة', 'بطاقتين', 'بطاقات') : g === 'essay' ? arN(D[g].length, 'سؤال', 'سؤالين', 'أسئلة') : arN(D[g].length, 'جولة', 'جولتين', 'جولات')}`}</span>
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
    run = { g, qs, i: 0, ok: 0, answered: false, state: null, mustAll: 0, mustAsked: 0 };
    draw();
  }
  function draw() {
    if (!run) return drawHub();
    if (run.i >= run.qs.length) return drawEnd();
    ({ centre: drawCentre, hotline: drawHotline, shift: drawShift, ban: drawBan, essay: drawChain, clinic: drawClinic, lab: drawLab, why: drawWhy })[run.g]();
  }
  function drawEnd() {
    const pct = Math.round((run.ok / run.qs.length) * 100), g = run.g;
    saveBest(g, pct);
    beep(pct >= 60 ? 'win' : 'lose');
    view(`<div class="pdpl-end">
      <div class="big">${pct}%</div>
      <p class="pdpl-lead" style="margin-top:8px">${run.ok} من ${run.qs.length} ${pct >= 80 ? '— ممتاز! 👏' : pct >= 50 ? '— منيح، كمان جولة؟' : '— راجع الشرح وجرّب كمان مرّة'}</p>
      ${g === 'hotline' && run.mustAll ? `<p class="pdpl-lead">📋 الأسئلة المهمة: سألت ${run.mustAsked} من ${run.mustAll}${run.mustAsked < run.mustAll ? '. القصة الناقصة بتخلّي القرار الصح بنص نقطة.' : '. ولا سؤال مهم فاتك 👏'}</p>` : ''}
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
    view(`${backBar()}${prog()}${head(q, 'شو التشخيص؟ 🦆', 'شو تشخيصك؟')}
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
    view(`${backBar()}${prog()}${head(q, 'اقرأ التحليل 🔬', md(q.q))}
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

  /* ---------------- المناوبة: مريض، فحص، وصفة، ونتيجة ---------------- */
  const patient = (q) => `<div class="pdpl-pt"><span class="av" aria-hidden="true">🤒</span><div><b>${md(q.who)}</b><p>${md(q.story)}</p></div></div>${q.test ? `<div class="pdpl-test">🔬 ${md(q.test)}</div>` : ''}`;
  /* ---------------- مركز السموم: ثلاث خطوات ووقت ---------------- */
  /* 2026-12-11: صاحب الموقع طلبها جزء من التحدي حالياً، وبعدين بتنتقل لـ «مستشفى البطة» كقسم جديد.
     كل حالة ثلاث خطوات: التوكسيدروم ثم الفحص ثم الترياق. العدّاد بيمشي لحد ما تخلص الخطوات التلاتة،
     ولما يخلص الوقت بتنحسب الحالة غلط. الحالة بتنحسب صح بس إذا الخطوات التلاتة صح. */
  const STEPS = [['tox', '1 التوكسيدروم', '🔍'], ['test', '2 الفحص', '🔬'], ['anti', '3 الترياق', '💉']];
  let ctTimer = null;
  function ctStop() { if (ctTimer) { clearInterval(ctTimer); ctTimer = null; } }
  function ctStart() {
    ctStop();
    ctTimer = setInterval(() => {
      if (!run || run.g !== 'centre' || !run.state || run.answered) return ctStop();
      run.state.left -= 1;
      const bar = $('#pdplClock');
      if (bar) { bar.style.width = Math.max(0, (run.state.left / CENTRE_SECS) * 100) + '%'; bar.className = run.state.left <= 10 ? 'late' : ''; }
      const num = $('#pdplSecs');
      if (num) num.textContent = Math.max(0, run.state.left);
      if (run.state.left <= 0) { ctStop(); run.state.timeout = true; mark(false, run.qs[run.i].id); drawCentre(); }
    }, 1000);
  }
  function drawCentre() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) {
      run.state = { id: q.id, step: 0, picks: [-1, -1, -1], left: CENTRE_SECS, timeout: false,
        opts: STEPS.map(([k]) => shuffle(q[k].o.map((x, i) => [x, i]))) };
      run.answered = false;
      ctStart();
    }
    const st = run.state;
    const done = run.answered;
    const k = STEPS[Math.min(2, st.step)][0];
    const stage = q[k];
    const trail = STEPS.map(([key, lbl], i) => {
      const cls = st.picks[i] < 0 ? (i === st.step && !done ? 'now' : '') : (st.picks[i] === q[key].c ? 'ok' : 'no');
      return `<span class="pdpl-stp ${cls}">${STEPS[i][2]} ${esc(lbl)}</span>`;
    }).join('');
    view(`${backBar()}${prog()}
      <div class="pdpl-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · مركز السموم 🚨</p>
        <div class="pdpl-pt"><span class="av" aria-hidden="true">🤒</span><div><b>${md(q.who)}</b><p>${md(q.story)}</p></div></div></div>
      <div class="pdpl-clock"><span class="t">⏱ <b id="pdplSecs">${Math.max(0, st.left)}</b> ثانية</span>
        <span class="bar"><i id="pdplClock" class="${st.left <= 10 ? 'late' : ''}" style="width:${Math.max(0, (st.left / CENTRE_SECS) * 100)}%"></i></span></div>
      <div class="pdpl-steps">${trail}</div>
      ${done ? '' : `<h2 class="pdpl-ch2">${md(stage.q)}</h2>
      <div class="pdpl-opts">${st.opts[st.step].map(([x, i]) => `<button type="button" class="pdpl-opt" data-ct="${i}">${md(x)}</button>`).join('')}</div>`}
      <div id="pdplFb"></div>`);
    if (done) {
      ctStop();
      const allOk = !st.timeout && st.picks.every((p, i) => p === q[STEPS[i][0]].c);
      const rows = STEPS.map(([key, lbl], i) => {
        const stg = q[key], ok = st.picks[i] === stg.c;
        return `<div class="pdpl-rev ${ok ? 'ok' : 'no'}"><b>${esc(lbl)}</b>
          <p>${ok ? '✅' : '❌'} ${md(stg.o[stg.c])}</p>
          ${!ok && st.picks[i] >= 0 ? `<p class="you">اخترت: ${md(stg.o[st.picks[i]])}</p>` : ''}
          <p class="wy">${md(stg.why)}</p></div>`;
      }).join('');
      $('#pdplFb').innerHTML = `<div class="pdpl-fb ${allOk ? 'ok' : 'no'}" role="status">
        <h3>${st.timeout ? 'خلص الوقت ⏱' : allOk ? 'أنقذت المريض! 👏' : 'الحالة ضاعت'}</h3>
        ${rows}${slLine(q.sl)}${nextBtn()}</div>`;
    }
  }
  function centrePick(i) {
    const q = run.qs[run.i], st = run.state;
    if (run.answered || !st) return;
    const key = STEPS[st.step][0];
    if (!q[key].o[i]) return;
    st.picks[st.step] = i;
    beep(i === q[key].c ? 'ok' : 'bad');
    if (st.step >= 2) {
      const allOk = st.picks.every((p, n) => p === q[STEPS[n][0]].c);
      mark(allOk, q.id);
    } else st.step += 1;
    drawCentre();
    const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function drawShift() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: -1, opts: shuffle(q.o.map((x, i) => [x, i])) }; run.answered = false; }
    const st = run.state;
    view(`${backBar()}${prog()}<div class="pdpl-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · المناوبة 🩺</p>${patient(q)}<h2 style="margin-top:12px">${md(q.q)}</h2></div>
      <div class="pdpl-opts">${st.opts.map(([x, i]) => {
        const cls = run.answered ? (x[1] ? 'ok' : i === st.pick ? 'no' : '') : '';
        return `<button type="button" class="pdpl-opt ${cls}" data-sh="${i}" ${run.answered ? 'disabled' : ''}>${md(x[0])}</button>`;
      }).join('')}</div>
      <div id="pdplFb"></div>`);
    if (run.answered) {
      const p = q.o[st.pick], good = q.o.find((x) => x[1]);
      $('#pdplFb').innerHTML = `<div class="pdpl-fb ${p[1] ? 'ok' : 'no'}" role="status"><h3>${p[1] ? 'صح! 👏 المريض تحسّن' : 'مش هيك'}</h3>
        <p><b>شو صار:</b> ${md(p[2])}</p>${p[1] ? '' : `<p><b>الأنسب:</b> ${md(good[0])} — ${md(good[2])}</p>`}${slLine(q.sl)}${nextBtn()}</div>`;
    }
  }
  function shiftPick(i) {
    const q = run.qs[run.i];
    if (run.answered || !q.o[i]) return;
    run.state.pick = i;
    mark(!!q.o[i][1], q.id);
    drawShift();
    const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ---------------- ممنوع! ---------------- */
  function drawBan() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) { run.state = { id: q.id, pick: -1 }; run.answered = false; }
    const st = run.state;
    const side = (v, cls, lbl) => `<button type="button" class="pdpl-side ${cls}${run.answered ? (v === q.bad ? ' ok' : v === st.pick ? ' no' : '') : ''}" data-bn="${v}" ${run.answered ? 'disabled' : ''}>${lbl}</button>`;
    view(`${backBar()}${prog()}<div class="pdpl-q"><p>${chIcon(q.ch)} ${esc(chName(q.ch))} · ممنوع! ⛔</p><h2>${md(q.who)}</h2></div>
      <div class="pdpl-item pdpl-drug">💊 <bdi dir="ltr">${esc(q.drug)}</bdi></div>
      <div class="pdpl-sides">${side(0, 'a', '✅ مسموح')}${side(1, 'b', '⛔ ممنوع')}</div>
      <div id="pdplFb"></div>`);
    if (run.answered) $('#pdplFb').innerHTML = fb(st.pick === q.bad, q.bad ? '— ممنوع' : '— مسموح', q.why, q.sl);
  }
  function banPick(v) {
    const q = run.qs[run.i];
    if (run.answered) return;
    run.state.pick = v;
    mark(v === q.bad, q.id);
    drawBan();
    const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }


  /* ---------------- خط مركز السموم: مكالمة، أسئلة، نصيحة، وتسليم للفريق ---------------- */
  /* 2026-12-12 (طلب صاحب الموقع): زي أسئلة طوارئ «مستشفى البطة». المتصل بيحكي جملة وحدة، والباقي بيطلع إذا سألت.
     الأسئلة بصيغة محايدة لأن المصاب مرّة ابن ومرّة أم ومرّة المتصل نفسه. اللي مش مكتوب بـ q.a بيرجع جوابه العادي هون. */
  const HQ = {
    what: ['🧴', 'شو المادة؟', 'شو المادة بالزبط؟', 'مش متأكد والله.'],
    amount: ['🔢', 'قديش؟', 'قديش الكمية تقريباً؟', 'ما بعرف بالزبط.'],
    time: ['⏱', 'إيمتى؟', 'من قديش صار هالشي؟', 'من شوي.'],
    age: ['⚖️', 'العمر', 'قديش العمر؟', 'مش متأكد.'],
    now: ['🩺', 'الأعراض', 'شو الأعراض هلأ؟', 'مش عارف، شكله تعبان.'],
    where: ['🏠', 'وين صار؟', 'وين صار هالشي، وشو كان حواليكم؟', 'بالبيت.'],
    meds: ['💊', 'أدوية وأمراض', 'في أدوية بتنوخد أو أمراض؟', 'لا، ما في إشي.'],
    done: ['🧯', 'شو عملتوا؟', 'شو عملتوا لحد هلأ؟', 'لسا ولا إشي.']
  };
  const HSTEPS = [['adv', '1 نصيحتك هلأ', '🗣️'], ['team', '2 للفريق', '🚑']];
  const hAsk = (k) => `${HQ[k][0]} ${HQ[k][1]}`;
  function drawHotline() {
    const q = run.qs[run.i];
    if (!run.state || run.state.id !== q.id) {
      run.state = { id: q.id, phase: 'ring', asked: [], picks: [-1, -1], opts: HSTEPS.map(([k]) => shuffle(q[k].o.map((x, i) => [x, i]))) };
      run.answered = false;
      beep('ring');
    }
    const st = run.state, top = `${backBar()}${prog()}`;
    if (st.phase === 'ring') {
      return view(`${top}<div class="pdpl-ring"><span class="ph" aria-hidden="true">📞</span>
        <b>مكالمة على خط مركز السموم</b><small>${chIcon(q.ch)} ${esc(q.who)} على الخط</small>
        <button type="button" class="pdpl-btn main" data-hr="1">📞 ردّ</button></div>`);
    }
    const talking = st.phase === 'talk', done = run.answered;
    const last = st.asked[st.asked.length - 1];
    const log = [`<div class="pdpl-msg them">${md(q.open)}</div>`].concat(st.asked.map((k) => `
      <div class="pdpl-msg me">${esc(HQ[k][2])}</div>
      <div class="pdpl-msg them${talking && k === last ? ' new' : ''}">${md(q.a[k] || HQ[k][3])}</div>`)).join('');
    const bar = `<div class="pdpl-callbar"><span class="av" aria-hidden="true">${q.av || '📞'}</span>
      <span><b>${esc(q.who)}</b><small>${chIcon(q.ch)} ${esc(chName(q.ch))} · خط مركز السموم</small></span>
      <span class="live${done ? ' off' : ''}"><i></i>${done ? 'خلصت المكالمة' : 'على الخط'}</span></div>`;
    let body = '';
    if (talking) {
      // known: اللي المتصل حكاه بأول جملة ما بينسأل مرّة تانية (طلب صاحب الموقع 2026-12-12)
      const left = Object.keys(HQ).filter((k) => st.asked.indexOf(k) < 0 && (q.known || []).indexOf(k) < 0);
      body = `<p class="pdpl-hint">${st.asked.length ? 'كمّل اسأل، أو انصح لما تفهم القصة.' : 'اسأل لتفهم شو صار بالزبط. المتصل خايف، وما رح يحكي إشي إلا إذا سألت.'}</p>
        <div class="pdpl-asks">${left.map((k) => `<button type="button" class="pdpl-ask" data-hq="${k}">${hAsk(k)}</button>`).join('')}</div>
        <div class="pdpl-row"><button type="button" class="pdpl-btn main" data-hgo="1">🗣️ فهمت القصة، بدّي أنصح</button></div>`;
    } else {
      const s = Math.min(1, st.phase === 'team' ? 1 : 0);
      const trail = HSTEPS.map(([key, lbl, ic], i) => {
        const cls = st.picks[i] < 0 ? (i === s && !done ? 'now' : '') : (st.picks[i] === q[key].c ? 'ok' : 'no');
        return `<span class="pdpl-stp ${cls}">${ic} ${esc(lbl)}</span>`;
      }).join('');
      body = `<div class="pdpl-steps">${trail}</div>${done ? '' : `<h2 class="pdpl-ch2">${md(q[HSTEPS[s][0]].q)}</h2>
        <div class="pdpl-opts">${st.opts[s].map(([x, i]) => `<button type="button" class="pdpl-opt" data-hp="${i}">${md(x)}</button>`).join('')}</div>`}`;
    }
    view(`${top}${bar}<div class="pdpl-chat" id="pdplChat" aria-live="polite">${log}</div>${body}<div id="pdplFb"></div>`);
    const box = $('#pdplChat'); if (box) box.scrollTop = box.scrollHeight;
    if (done) {
      const missed = (q.must || []).filter((k) => st.asked.indexOf(k) < 0);
      const allOk = st.picks.every((p, i) => p === q[HSTEPS[i][0]].c);
      const rows = HSTEPS.map(([key, lbl], i) => {
        const stg = q[key], ok = st.picks[i] === stg.c;
        return `<div class="pdpl-rev ${ok ? 'ok' : 'no'}"><b>${esc(lbl)}</b>
          <p>${ok ? '✅' : '❌'} ${md(stg.o[stg.c])}</p>
          ${!ok ? `<p class="you">اخترت: ${md(stg.o[st.picks[i]])}</p>` : ''}
          <p class="wy">${md(stg.why)}</p></div>`;
      }).join('');
      const ask = `<div class="pdpl-rev ${missed.length ? 'no' : 'ok'}"><b>📋 الأسئلة المهمة</b>
        <p>${missed.length ? `❓ ما سألت: ${missed.map(hAsk).join(' · ')}` : '✅ سألت كل الأسئلة المهمة'}</p>
        ${missed.length && allOk ? '<p class="wy">قرارك صح، بس من غير هالأسئلة كان تخمين، فأخدت نص نقطة.</p>' : ''}</div>`;
      $('#pdplFb').innerHTML = `<div class="pdpl-fb ${allOk ? 'ok' : 'no'}" role="status">
        <h3>${allOk ? (missed.length ? 'نصيحة صح، بس القصة ناقصة' : 'أنقذت الموقف! 👏') : 'النصيحة ما كانت بمحلها'}</h3>
        ${rows}${ask}${slLine(q.sl)}${nextBtn()}</div>`;
    }
  }
  function hotlineAsk(k) {
    const st = run.state;
    if (!st || st.phase !== 'talk' || !HQ[k] || st.asked.indexOf(k) >= 0) return;
    st.asked.push(k);
    drawHotline();
  }
  function hotlinePick(i) {
    const q = run.qs[run.i], st = run.state;
    if (run.answered || !st || (st.phase !== 'adv' && st.phase !== 'team')) return;
    const n = st.phase === 'team' ? 1 : 0, key = HSTEPS[n][0];
    if (!q[key].o[i]) return;
    st.picks[n] = i;
    beep(i === q[key].c ? 'ok' : 'bad');
    if (n === 0) { st.phase = 'team'; return drawHotline(); }
    // نقطة إذا الخطوتين صح، ونص نقطة إذا فاتك سؤال مهم
    const missed = (q.must || []).filter((k) => st.asked.indexOf(k) < 0);
    const allOk = st.picks.every((p, m) => p === q[HSTEPS[m][0]].c);
    const pts = allOk ? (missed.length ? 0.5 : 1) : 0;
    run.answered = true; run.ok += pts;
    run.mustAll += (q.must || []).length; run.mustAsked += (q.must || []).length - missed.length;
    if (pts === 1) clearWrong(run.g, q.id); else addWrong(run.g, q.id);
    st.phase = 'done';
    drawHotline();
    const f = $('#pdplFb'); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    const t = e.target.closest('[data-pl],[data-game],[data-card],[data-bin],[data-unplace],[data-clue],[data-dx],[data-side],[data-arr],[data-sh],[data-bn],[data-ct],[data-hr],[data-hq],[data-hgo],[data-hp]');
    if (!t || !host || !host.contains(t) || t.disabled) return;
    const act = t.dataset.pl;
    if (act === 'hub') { ctStop(); drawHub(); return toTop(); }
    if (t.dataset.game) { ctStop(); startGame(t.dataset.game); return toTop(); }
    if (!run) return;
    if (act === 'next') { run.i++; run.state = null; run.answered = false; draw(); return toTop(); }
    if (t.dataset.ct != null) return centrePick(+t.dataset.ct);
    if (t.dataset.hr) { run.state.phase = 'talk'; return drawHotline(); }
    if (t.dataset.hq) return hotlineAsk(t.dataset.hq);
    if (t.dataset.hgo) { run.state.phase = 'adv'; drawHotline(); return toTop(); }
    if (t.dataset.hp != null) return hotlinePick(+t.dataset.hp);
    if (t.dataset.sh != null) return shiftPick(+t.dataset.sh);
    if (t.dataset.bn != null) return banPick(+t.dataset.bn);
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

  window.PD_TOX_LAB = {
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
