/* PharmaDuck — «مختبر تخطيط القلب» /ecg · window.pdEcgPage (2026-12-22)
   التبويبات: learn «افهم» (القلب المتحرك + 8 دروس) · cases «الحالات» · read «اقرأ الشريط» (ecg-lab.js).
   open({ tab, case, lesson, back }) — back: الصفحة فتحت حالة أو درس من مكان تاني، فأول رجوع بيرجّعه إله. close(); خطّاف window.pdEcgOnClose.
   الرسم كله من ecg-core.js والبيانات من ecg-data.js. الحفظ: pd_ecg { les, acc: { id: [صح، كل] }, best, tab, start }.
   start (مسار «ابدأ هون»، 2026-12-23): { done: خطوات المسار اللي خلصت، pass: نجح بالاختبار، lvl: مستوى «شو الحالة؟» إذا اختاره بنفسه، best: أحسن نتيجة بمستوى البداية }. */
(() => {
  if (window.pdEcgPage) return;
  const E = window.pdEcg, D = window.PD_ECG, NB = window.pdNotes;
  NB.mountCss();
  const tx = NB.tx, esc = NB.esc;
  const st = (() => { let v = null; try { v = JSON.parse(localStorage.getItem('pd_ecg')); } catch (e) { /* أول مرة */ } return { les: [], acc: {}, best: {}, tab: 'learn', ...(v && typeof v === 'object' ? v : {}) }; })();
  // حفظ قديم بدون start: اللي لعب «شو الحالة؟» قبل المسار بيضل على كل الحالات
  if (!st.start || !Array.isArray(st.start.done)) st.start = { done: [], lvl: st.best.name != null ? 'all' : '' };
  const save = () => { try { localStorage.setItem('pd_ecg', JSON.stringify(st)); } catch (e) { /* التخزين مسكّر */ } };
  const caseOf = (id) => D.cases.find((c) => c.id === id), lessonOf = (id) => D.lessons.find((l) => l.id === id);
  const params = (id) => D.P[id].params;

  const CSS = `
.pdec{position:fixed;inset:0;z-index:70;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;direction:rtl;color:var(--pd-text);color-scheme:dark;background:radial-gradient(900px 480px at 85% -10%,color-mix(in srgb,var(--pd-accent) 14%,transparent),transparent 60%),var(--pd-bg);opacity:0;transition:opacity .25s;--ec-y:#fde68a;--ec-r:#fca5a5;--ec-card:var(--pd-glass)}
html.pd-light .pdec{color-scheme:light;--ec-y:#854d0e;--ec-r:#b91c1c;--ec-card:#fff}
.pdec.show{opacity:1}.pdec:focus{outline:none}.pdec[hidden]{display:none}body.pdec-lock{overflow:hidden}
.pdec button{font:inherit;color:inherit;cursor:pointer}
.pdec :is(button,input,a):focus-visible{outline:2px solid var(--pd-accent);outline-offset:2px}
.ec-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 14px 10px;background:color-mix(in srgb,var(--pd-bg) 92%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--pd-line)}
.ec-top h1{flex:1;min-width:0;font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ec-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;min-width:44px;padding:6px 15px;border-radius:12px;border:1px solid var(--pd-line-2);background:var(--ec-card);font-size:14px;font-weight:600;line-height:1.4}
.ec-btn[aria-pressed=true]{border-color:var(--pd-accent);background:color-mix(in srgb,var(--pd-accent) 18%,transparent)}
.ec-btn.pri{background:var(--pd-cta);color:var(--pd-cta-ink);border-color:transparent;font-weight:700}
.ec-btn[disabled]{opacity:.4;pointer-events:none}
.ec-wrap{max-width:900px;margin:0 auto;padding:14px 14px 70px;display:flex;flex-direction:column;gap:14px}
.ec-wrap>*{min-width:0}
.ec-tabs{display:flex;gap:4px;padding:4px;border-radius:14px;border:1px solid var(--pd-line);background:var(--ec-card)}
.ec-tabs button{flex:1;min-width:0;min-height:44px;border-radius:11px;font-size:14px;font-weight:700;color:var(--pd-muted);background:none;border:0}
.ec-tabs button[aria-selected=true]{background:var(--pd-cta);color:var(--pd-cta-ink)}
.ec-card{padding:14px;border-radius:16px;border:1px solid var(--pd-line);background:var(--ec-card);display:flex;flex-direction:column;gap:10px;min-width:0}
.ec-card h2{font-size:18px;font-weight:700;line-height:1.5}.ec-card h3{font-size:15.5px;font-weight:700}
.ec-card p,.ec-p{font-size:15px;line-height:1.85}
.ec-mut{color:var(--pd-muted);font-size:13.5px;line-height:1.75}
.ec-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ec-row.gr>*{flex:1 1 auto}
.ec-en{direction:ltr;unicode-bidi:isolate;color:var(--pd-muted);font-size:13px}
.ec-list{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr))}
.ec-item{display:flex;align-items:center;gap:12px;min-height:64px;padding:9px 12px;border-radius:14px;border:1px solid var(--pd-line);background:var(--ec-card);text-align:start;min-width:0}
.ec-item>span{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.ec-item b{font-size:14.5px;line-height:1.5}
.ec-item small{font-size:12.5px;color:var(--pd-muted);line-height:1.5}
.ec-item svg.sp{flex:none;width:86px;height:42px;color:var(--pd-accent)}
.ec-item .no{flex:none;width:30px;height:30px;display:grid;place-items:center;border-radius:50%;font-weight:700;font-size:14px;background:color-mix(in srgb,var(--pd-accent) 18%,transparent)}
.ec-tag{display:inline-flex;align-items:center;gap:5px;align-self:flex-start;padding:2px 9px;border-radius:8px;font-size:12.5px;font-weight:700;background:color-mix(in srgb,var(--ec-r) 18%,transparent);color:var(--ec-r)}
.ec-chips{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;padding:2px;margin:-2px}.ec-chips::-webkit-scrollbar{display:none}.ec-chips .ec-btn{flex:none;font-size:13.5px;padding:6px 13px}
.ec-in{width:100%;min-height:46px;padding:0 14px;border-radius:12px;border:1px solid var(--pd-line-2);background:var(--ec-card);color:inherit;font:inherit;font-size:16px}
.ec-ms{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;direction:ltr}
.ec-m{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 2px;border-radius:12px;border:1px solid var(--pd-line);text-align:center;min-width:0}
.ec-m small{font-size:11.5px;color:var(--pd-muted)}.ec-m b{font-size:17px;line-height:1.3}.ec-m em{font-style:normal;font-size:11.5px;line-height:1.35;direction:rtl}
.ec-m.bad{border-color:var(--ec-y);color:var(--ec-y)}.ec-m.bad small{color:inherit}
.ec-sec{padding-inline-start:12px;border-inline-start:3px solid var(--pd-accent)}
.ec-sec h3{color:var(--pd-accent);margin-bottom:3px}
.ec-bar{height:8px;border-radius:9px;overflow:hidden;background:color-mix(in srgb,var(--pd-text) 14%,transparent)}.ec-bar i{display:block;height:100%;border-radius:9px;background:var(--pd-accent)}
.ec-dl{display:grid;gap:9px}.ec-dl h4{font-size:13.5px;font-weight:700;color:var(--pd-muted);margin-bottom:4px}
.ec-pills{display:flex;flex-wrap:wrap;gap:6px;list-style:none;padding:0;margin:0}.ec-pills li{unicode-bidi:isolate;padding:4px 11px;border-radius:9px;border:1px solid var(--pd-line-2);font-size:13.5px}
.ec-sl{display:flex;flex-direction:column;gap:6px}
.ec-sl input{width:100%;height:44px;accent-color:var(--pd-accent);direction:ltr;margin:0}
.ec-sl output{font-weight:700;font-size:19px;direction:ltr;unicode-bidi:isolate}
.ec-two{display:grid}.ec-two>*{grid-area:1/1;display:grid;gap:12px;align-content:start;min-width:0}.ec-two>[inert]{visibility:hidden}
.ec-note{font-size:13px;line-height:1.75;color:var(--pd-muted)}
.ec-foot{text-align:center;font-size:13.5px;color:var(--pd-muted);padding-top:6px}
.ec-heart{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media(min-width:720px){.ec-heart{grid-template-columns:300px minmax(0,1fr);align-items:center}}
.ec-heart svg{display:block;width:100%;max-width:310px;margin:0 auto}
.ech-m{fill:color-mix(in srgb,var(--pd-text) 9%,transparent);stroke:color-mix(in srgb,var(--pd-text) 38%,transparent);stroke-width:2}
.ech-v{fill:none;stroke:color-mix(in srgb,var(--pd-text) 20%,transparent);stroke-width:12;stroke-linecap:round}
.ech-w{fill:none;stroke:color-mix(in srgb,var(--pd-text) 45%,transparent);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.ech-n{fill:color-mix(in srgb,var(--pd-text) 55%,transparent)}
.ech-go{fill:var(--ech-c,#facc15);opacity:0}
.ech-l{direction:ltr;font:600 11px Inter,system-ui,sans-serif;fill:var(--pd-text)}
.ec-heart g[data-part]{cursor:pointer;outline:none}
.ec-heart g[data-part]:focus-visible .ech-w,.ec-heart g[data-part]:focus-visible .ech-n,.ec-heart g[data-part]:focus-visible .ech-m{stroke:var(--pd-accent);stroke-width:4}
.ec-heart g.on .ech-w{stroke:#facc15;stroke-width:5}.ec-heart g.on .ech-n{fill:#facc15}
html.pd-light .ec-heart g.on .ech-w{stroke:#ca8a04}html.pd-light .ec-heart g.on .ech-n{fill:#ca8a04}
.ec-beat{direction:ltr;position:relative;width:100%}
.ec-beat svg{max-width:none;border-radius:14px;border:1px solid var(--pd-line)}
.ec-beat .w{cursor:pointer;fill:transparent}.ec-beat .w.on{fill:rgba(250,204,21,.24)}
.ec-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ec-steps .ec-btn{padding:4px;font-size:13px;min-width:0}
.ec-now{min-height:84px}
.ec-12{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;direction:ltr}@media(min-width:720px){.ec-12{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ec-12>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;align-content:start}
.ec-12 button{display:block;padding:0;border:2px solid transparent;border-radius:14px;background:none;min-width:0}
.ec-12 button.hit{border-color:var(--ec-y)}.ec-12 button[aria-pressed=true]{box-shadow:0 0 0 3px var(--pd-accent)}
.ec-src{list-style:none;padding:0;margin:4px 0 0;display:grid;gap:5px}.ec-src li{text-align:right}.ec-src a{text-decoration:underline;display:inline-block;padding:3px 0}
.ec-qs{display:flex;flex-direction:column;gap:8px}
.ec-opt{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:9px 13px;border-radius:12px;border:1px solid var(--pd-line-2);background:var(--ec-card);text-align:start;font-size:14.5px;line-height:1.6}
.ec-opt i{flex:none;font-style:normal;font-weight:800}
.ec-opt.ok{border-color:#10b981;background:rgba(16,185,129,.17)}.ec-opt.no{border-color:#ef4444;background:rgba(239,68,68,.15)}
.ec-why{padding:11px 13px;border-radius:12px;background:color-mix(in srgb,var(--pd-accent) 10%,transparent);font-size:14.5px;line-height:1.85}
.ec-why b.ok{color:var(--pd-accent)}.ec-why b.no{color:var(--ec-r)}
.ec-calc{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ec-calc label{font-size:13.5px;display:flex;flex-direction:column;gap:4px}
@media(max-width:380px){.ec-tabs button{font-size:13px}.ec-m b{font-size:15.5px}.ec-m small,.ec-m em{font-size:11px}}`;
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);

  const root = document.createElement('div');
  root.className = 'pdec'; root.hidden = true; root.tabIndex = -1; root.setAttribute('data-noi18n', '');
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'مختبر تخطيط القلب');
  document.body.append(root);
  let view = { v: 'home' }, live = [], entry = false;   // live: أشياء لازم تنظّف لما تتغيّر الشاشة
  const X = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const BK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  const clean = () => { live.forEach((x) => { try { x.destroy(); } catch (e) { /* انشال */ } }); live = []; };
  const strip = (el, o) => { const s = E.mount(el, o); live.push(s); return s; };
  function paint(title, html, back) {
    clean(); NB.stopSay && NB.stopSay();
    root.innerHTML = `<header class="ec-top">${back ? `<button type="button" class="ec-btn" data-act="up" aria-label="رجوع">${BK}</button>` : ''}<h1>${title}</h1><button type="button" class="ec-btn" data-act="close" aria-label="إغلاق">${X}</button></header><div class="ec-wrap">${html}<p class="ec-foot">للتعليم بس. ما بيستعمل لتشخيص مريض.</p></div>`;
    root.scrollTop = 0; root.focus({ preventScroll: true });
  }
  const $ = (s, el) => (el || root).querySelector(s), $$ = (s, el) => [...(el || root).querySelectorAll(s)];
  const spark = (id) => { const p = D.P[id], s = E.wave(p.params, 2.4, 3, p.lead).samples; let d = ''; for (let i = 0; i < s.length; i += 5) d += `${i ? 'L' : 'M'}${((i / s.length) * 86).toFixed(1)} ${Math.max(1, Math.min(41, 25 - s[i] * 14)).toFixed(1)}`; return `<svg class="sp" viewBox="0 0 86 42" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`; };

  /* ---------- الرئيسية ---------- */
  const TABS = [['learn', 'افهم'], ['cases', 'الحالات'], ['read', 'اقرأ الشريط']];
  function home(tab) {
    if (TABS.some((t) => t[0] === tab)) st.tab = tab; save();
    view = { v: 'home' };
    paint('🫀 مختبر تخطيط القلب', `<div class="ec-tabs" role="tablist" aria-label="أقسام المختبر">${TABS.map(([k, n]) => `<button type="button" role="tab" id="ecT${k}" aria-controls="ecP" aria-selected="${k === st.tab}" tabindex="${k === st.tab ? 0 : -1}" data-tab="${k}">${n}</button>`).join('')}</div>
      <div id="ecP" role="tabpanel" aria-labelledby="ecT${st.tab}" class="ec-wrap" style="padding:0;width:100%;max-width:none;margin:0"></div>`);
    ({ learn, cases, read: () => window.pdEcgLab.mount($('#ecP'), labApi) })[st.tab]();
  }
  const mark = (id, ok) => { const a = st.acc[id] || [0, 0]; st.acc[id] = [a[0] + (ok ? 1 : 0), a[1] + 1]; save(); };
  /* شريط حقيقي (2026-12-23): window.pdEcgReal بيحطه App.jsx بس لما SHOW_ECG_REAL مفتوح، وبينزّل ecg-real.js أول ما حدا يفتح شريط حقيقي */
  const REAL = window.pdEcgReal ? D.REAL : {};
  const realLoad = () => (window.PD_ECG_REAL ? Promise.resolve() : window.pdEcgReal()), realTape = (id, n, l) => E.unpack(window.PD_ECG_REAL[id][n][l]);
  const ext = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  const realSrc = (r) => { const b = D.REAL_DB[r.db]; return `<p class="ec-note">المصدر: <bdi>${b.n}</bdi>، سجل <bdi>${r.rec}</bdi>، الترخيص <bdi>${ext(b.lic[1], b.lic[0])}</bdi>. ${b.cut}.</p>`; };
  const labApi = { REAL, realLoad, realTape, realSrc, E, D, NB, tx, esc, st, save, mark, strip, clean, caseOf, params, goCase: (id) => showCase(id, 'read'), up: () => up(), top: () => { root.scrollTop = 0; } };

  /* ---------- «ابدأ هون»: مسار المبتدئ ---------- */
  const STEPS = [...D.START.flatMap((s, n) => [...s.lessons.map((id) => ({ k: 'l:' + id, id, n, t: lessonOf(id).t })), ...s.cases.map((id) => ({ k: 'c:' + id, id, n, t: caseOf(id).ar })), { k: 'q:' + n, n, t: `سؤالين المحطة ${n + 1}` }]), { k: 'x', t: 'اختبار البداية' }];
  const PASS = 6, S0 = st.start;
  const stepNow = () => STEPS.find((s) => !S0.done.includes(s.k)), did = (k) => { if (!S0.done.includes(k)) S0.done.push(k); save(); };
  const station = (s) => `<p class="ec-mut">🚩 ابدأ هون · المحطة <bdi dir="ltr">${s.n + 1}/${D.START.length}</bdi>: ${tx(D.START[s.n].t)}</p>`;
  const nextBtn = (s) => { const nx = STEPS[STEPS.indexOf(s) + 1]; return `<button type="button" class="ec-btn pri" data-step-done="${s.k}"><span>الخطوة الجاية: ${tx(nx.t)} ←</span></button>`; };
  function startCard() {
    if (S0.done.includes('x')) return '<section class="ec-card" aria-label="ابدأ هون" style="padding:8px 14px"><div class="ec-row" style="justify-content:space-between"><b>🎓 خلصت البداية</b><button type="button" class="ec-btn" data-path="again">إعادة</button></div></section>';
    const n = D.startIds.filter((id) => S0.done.includes('c:' + id)).length, all = D.startIds.length;
    return `<section class="ec-card" aria-label="ابدأ هون"><h2>🚩 ابدأ هون</h2><p>أهم ${all} حالات بالترتيب، خطوة خطوة، وبالآخر اختبار قصير.</p>
      <div class="ec-row" style="flex-wrap:nowrap"><div class="ec-bar" style="flex:1" role="progressbar" aria-label="الحالات اللي خلصتها" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${n}"><i style="width:${(n / all) * 100}%"></i></div><small>${n} من ${all} حالات</small></div>
      <button type="button" class="ec-btn pri" data-path="go"><span>${S0.done.length ? `كمّل: ${tx(stepNow().t)}` : 'يلا نبدأ'}</span></button></section>`;
  }
  function goStep(s) {
    if (s.k[0] === 'l') return showLesson(s.id, s);
    if (s.k[0] === 'c') return showCase(s.id, 'learn', s);
    view = { v: 'path' };
    paint(tx(s.t), '<div id="ecP" class="ec-wrap" style="padding:0;width:100%;max-width:none;margin:0"></div>', true);
    window.pdEcgLab.quiz($('#ecP'), labApi, { n: s.n, t: tx(s.t), end: (r) => {
      const ok = s.k !== 'x' || r.ok >= PASS;
      if (ok) did(s.k);
      if (ok && s.k === 'x') { S0.pass = 1; S0.lvl = ''; save(); }   // من هون الافتراضي «كل الحالات»
      result(s, r);
    } });
  }
  let last = null;   // آخر نتيجة: الرجوع من حالة غلط بيرجّع إلها
  function result(s, r) {
    last = [s, r]; view = { v: 'path' }; const x = s.k === 'x', ok = r.ok >= PASS;
    paint(tx(s.t), `<section class="ec-card" style="text-align:center;align-items:center"><h2>${tx(s.t)}</h2><p style="font-size:34px;font-weight:800" dir="ltr">${r.ok}/${r.n}</p><p>${!x ? (r.miss.length ? 'شوف الغلط مرة ثانية قبل ما تكمّل.' : 'تمام، كمّل.') : ok ? 'نجحت، وخلصت البداية. هلأ «شو الحالة؟» مفتوحة على كل الحالات.' : `النجاح ${PASS} من ${r.n}. راجع اللي غلطت فيه، وعيد وقت ما بدك.`}</p></section>
      ${r.miss.length ? `<section class="ec-card"><h2>${r.miss.length > 1 ? 'الحالات اللي غلطت فيها' : 'الحالة اللي غلطت فيها'}</h2><div class="ec-list">${r.miss.map((id) => `<button type="button" class="ec-item" data-miss="${id}">${spark(id)}<span><b>${tx(caseOf(id).ar)}</b><small>افتح الحالة</small></span></button>`).join('')}</div></section>` : ''}
      <div class="ec-row gr">${!x ? nextBtn(s) : ok ? '<button type="button" class="ec-btn pri" data-tab="read">يلا عالألعاب</button>' : '<button type="button" class="ec-btn pri" data-path="go">عيد الاختبار</button>'}</div>`, true);
  }

  /* ---------- «افهم» ---------- */
  const part = (id, label, inner) => `<g data-part="${id}" role="button" tabindex="0" aria-label="${label}">${inner}</g>`;
  const RA = 'M84 48C56 54 46 86 60 112C70 128 108 130 138 120L140 66C126 48 104 42 84 48Z', LA = 'M154 66C168 44 214 42 232 62C246 82 236 110 212 118L154 120Z';
  const RV = 'M62 126C54 166 92 208 172 230L146 128C118 138 86 138 62 126Z', LV = 'M150 128L190 232C196 240 206 240 214 232C250 200 262 158 236 118C208 128 178 130 150 128Z';
  const heartSvg = (site) => `<svg viewBox="0 0 300 252" role="${site ? 'img' : 'group'}" aria-label="${site ? 'مكان الإصابة على القلب' : 'رسمة القلب، اضغط على أي جزء'}">
    <defs><clipPath id="ecA"><path d="${RA}"/><path d="${LA}"/></clipPath><clipPath id="ecVt"><path d="${RV}"/><path d="${LV}"/></clipPath></defs>
    <path class="ech-v" d="M92 14V44M150 58C146 26 190 10 206 34M66 246V128" opacity=".7"/>
    ${part('atria', 'الأذينين', `<path class="ech-m" d="${RA}"/><path class="ech-m" d="${LA}"/><g clip-path="url(#ecA)"><circle class="ech-go" data-f="a" cx="88" cy="56" r="0" style="--ech-c:#34d399"/></g>`)}
    ${part('vent', 'البطينين', `<path class="ech-m" d="${RV}"/><path class="ech-m" d="${LV}"/><g clip-path="url(#ecVt)"><circle class="ech-go" data-f="v" cx="176" cy="196" r="0"/>${site || ''}</g>`)}
    ${site ? '' : `${part('sa', 'SA node', '<circle cx="88" cy="56" r="20" fill="transparent"/><circle class="ech-n" cx="88" cy="56" r="7"/>')}
    ${part('av', 'AV node', '<circle cx="138" cy="116" r="17" fill="transparent"/><circle class="ech-n" cx="138" cy="116" r="6.5"/>')}
    ${part('his', 'Bundle of His', '<path d="M140 118L152 142" stroke="transparent" stroke-width="20"/><path class="ech-w" d="M141 122L151 142"/>')}
    ${part('bundle', 'الفروع اليمين والشمال', '<path class="ech-w" d="M151 142C150 172 156 204 170 218M151 142C166 166 178 196 194 218"/>')}
    ${part('purk', 'Purkinje fibers', '<path class="ech-w" d="M170 218C144 212 112 194 92 168M150 208L132 184M194 218C216 208 234 184 238 156M214 206L208 180" stroke-dasharray="2 6"/>')}
    <g class="ech-l" pointer-events="none"><text x="10" y="44">SA node</text><path d="M56 42L80 53" stroke="currentColor" stroke-width="1" opacity=".5"/><text x="248" y="96">LA</text><text x="28" y="92">RA</text><text x="256" y="186">LV</text><text x="30" y="178">RV</text><text x="248" y="124">AV node</text><path d="M246 121L146 117" stroke="currentColor" stroke-width="1" opacity=".5"/></g>`}
  </svg>`;

  function learn() {
    const P = $('#ecP');
    P.innerHTML = `${startCard()}<section class="ec-card" aria-label="القلب والنبضة"><h2>الكهربا وين هلأ؟</h2><p class="ec-mut">اضغط على موجة أو على جزء من القلب، والثاني بيضوي معه.</p>
      <div class="ec-heart"><div>${heartSvg()}</div><div><div class="ec-beat"></div></div></div>
      <div class="ec-row gr"><button type="button" class="ec-btn pri" data-h="play"></button><button type="button" class="ec-btn" data-h="next">⏭ خطوة</button><button type="button" class="ec-btn" data-h="speed"></button></div>
      <div class="ec-steps">${D.beat.map((b) => `<button type="button" class="ec-btn" data-step="${b.id}" aria-pressed="false" dir="ltr">${b.chip}</button>`).join('')}</div>
      <div class="ec-why ec-now" aria-live="polite"></div></section>
      <h2 class="ec-p" style="font-weight:700;font-size:17px">الدروس</h2>
      <div class="ec-list">${D.lessons.map((l, i) => `<button type="button" class="ec-item" data-lesson="${l.id}"><span class="no">${st.les.includes(l.id) ? '✔' : i + 1}</span><span><b>${tx(l.t)}</b><small>${tx(l.d)}</small></span></button>`).join('')}</div>`;
    heart(P);
  }

  function heart(P) {
    const p = { ...E.NORMAL, hr: 60, u: 0.05 }, { samples: s, marks } = E.wave(p, 1.25, 1), b = marks.beats[0], on = b.qrs[0] * 1000, W = 500, H = 190, span = 800;
    // كل خطوة بتاخد وقتها من العلامات، مش من رقم مكتوب باليد
    const pr = [b.p[1] * 1000 - on, 0], T = { p: [b.p[0] * 1000 - on, pr[0]], sa: [b.p[0] * 1000 - on - 30, b.p[0] * 1000 - on], av: [pr[0], pr[0] * 0.35], his: [pr[0] * 0.35, 0], qrs: [0, b.qrs[1] * 1000 - on], st: b.st.map((x) => x * 1000 - on), t: b.t.map((x) => x * 1000 - on), u: b.u.map((x) => x * 1000 - on) };
    const t0 = T.sa[0] - 50, X1 = (ms) => ((ms - t0) / span) * W, Y1 = (v) => 128 - v * 88, mm = (40 / span) * W;
    let d = ''; for (let ms = t0; ms <= t0 + span; ms += 3) { const i = Math.round(((ms + on) / 1000) * E.FS); d += `${d ? 'L' : 'M'}${X1(ms).toFixed(1)} ${Y1(s[i] || 0).toFixed(1)}`; }
    const box = $('.ec-beat', P);
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="نبضة وحدة، اضغط على أي موجة"><defs><pattern id="ecG" width="${mm * 5}" height="${mm * 5}" patternUnits="userSpaceOnUse"><path d="M0 0H${mm * 5}M0 0V${mm * 5}" stroke="currentColor" stroke-opacity=".2"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#ecG)"/>
      ${D.beat.map((x) => `<rect class="w" data-step="${x.id}" x="${X1(T[x.id][0]).toFixed(1)}" y="0" width="${(X1(T[x.id][1]) - X1(T[x.id][0])).toFixed(1)}" height="${H}"/>`).join('')}
      <path d="${d}" fill="none" stroke="var(--pd-accent)" stroke-width="3" stroke-linejoin="round" pointer-events="none"/><circle r="7" fill="#facc15" stroke="#1a1206" stroke-width="2" pointer-events="none"/>
      <g font-weight="700" font-size="17" fill="currentColor" text-anchor="middle" pointer-events="none">${[['P', 'p'], ['QRS', 'qrs'], ['ST', 'st'], ['T', 't'], ['U', 'u']].map(([n, k]) => `<text x="${((X1(T[k][0]) + X1(T[k][1])) / 2).toFixed(0)}" y="${H - 12}">${n}</text>`).join('')}</g></svg>`;
    const dot = $('circle', box), fa = $('[data-f=a]', P), fv = $('[data-f=v]', P), now = $('.ec-now', P);
    let ms = t0, playing = !E.reduced(), speed = 1, raf = 0, last = 0, cur = '', dead = false, seen = true;
    const S = [[0.5, 'أبطأ'], [1, 'بطيء'], [2, 'أسرع']];
    const labels = () => { $('[data-h=play]', P).textContent = playing ? '⏸ وقّف' : '▶ شغّل'; $('[data-h=speed]', P).textContent = 'السرعة: ' + S.find((x) => x[0] === speed)[1]; };
    function show() {
      const at = D.beat.find((x) => ms >= T[x.id][0] && ms < T[x.id][1]);
      const i = Math.round(((ms + on) / 1000) * E.FS); dot.setAttribute('cx', X1(ms)); dot.setAttribute('cy', Y1(s[i] || 0));
      const k = (a, z) => Math.max(0, Math.min(1, (ms - a) / (z - a)));
      fa.setAttribute('r', 175 * k(...T.p)); fa.style.opacity = ms < T.p[0] ? 0 : 0.6 * (1 - k(T.qrs[0], T.qrs[1]));
      fv.setAttribute('r', 25 + 130 * k(...T.qrs)); fv.style.opacity = ms < 0 ? 0 : 0.6 * (1 - k(...T.t));
      const id = at ? at.id : '';
      if (id !== cur) {
        cur = id;
        $$('[data-step]', P).forEach((x) => { const y = x.dataset.step === id; x.classList.toggle('on', y); if (x.tagName === 'BUTTON') x.setAttribute('aria-pressed', y); });
        $$('[data-part]', P).forEach((x) => x.classList.toggle('on', !!at && at.parts.includes(x.dataset.part)));
        if (at) now.innerHTML = `<b>${tx(at.t)}</b><br>${tx(at.b)}`; 
      }
    }
    function tick(n) { raf = 0; if (dead || !playing || !seen || document.hidden) return; ms += Math.min(60, n - (last || n)) * 0.09 * speed; last = n; if (ms > t0 + span - 5) ms = t0; show(); raf = requestAnimationFrame(tick); }
    const kick = () => { last = 0; if (playing && !raf && !dead && seen && !document.hidden) raf = requestAnimationFrame(tick); };
    const go = (id) => { playing = false; const [a, z] = T[id]; ms = a + (z - a) * (id === 'qrs' ? 0.44 : 0.55); labels(); show(); };
    const pick = (e) => {
      const x = e.target.closest('[data-step],[data-part],[data-h]'); if (!x) return;
      if (e.type === 'keydown') { if ((e.key !== 'Enter' && e.key !== ' ') || x.tagName === 'BUTTON') return; e.preventDefault(); }
      if (x.dataset.step) go(x.dataset.step);
      else if (x.dataset.part) { const L = D.beat.filter((b2) => b2.parts.includes(x.dataset.part)); go(L[(L.findIndex((b2) => b2.id === cur) + 1) % L.length].id); }
      else if (x.dataset.h === 'play') { playing = !playing; labels(); kick(); }
      else if (x.dataset.h === 'speed') { speed = S[(S.findIndex((y) => y[0] === speed) + 1) % 3][0]; labels(); }
      else go(D.beat[(D.beat.findIndex((b2) => b2.id === cur) + 1) % D.beat.length].id);
    };
    P.onclick = pick; P.onkeydown = pick;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; kick(); }) : null; if (io) io.observe(box);
    document.addEventListener('visibilitychange', kick);
    live.push({ destroy() { dead = true; cancelAnimationFrame(raf); if (io) io.disconnect(); document.removeEventListener('visibilitychange', kick); P.onclick = P.onkeydown = null; } });
    now.innerHTML = 'النبضة بتبلّش من الـ SA node.'; labels(); show(); if (!playing) go('p'); kick();
  }

  function question(q, i) { return `<div class="ec-qs" data-q="${i}"><b class="ec-p">${tx(q.q)}</b>${q.o.map((o, k) => `<button type="button" class="ec-opt" data-o="${k}"><i aria-hidden="true"></i><span>${tx(o)}</span></button>`).join('')}<div aria-live="polite"></div></div>`; }
  function answer(box, q, k) {
    if (box.dataset.done) return; box.dataset.done = 1;
    $$('.ec-opt', box).forEach((b, j) => { const c = j === q.a ? 'ok' : j === k ? 'no' : ''; if (c) { b.classList.add(c); $('i', b).textContent = c === 'ok' ? '✅' : '❌'; } });
    box.lastElementChild.innerHTML = `<p class="ec-why"><b class="${k === q.a ? 'ok' : 'no'}">${k === q.a ? 'صح.' : 'مش هاي.'}</b> ${tx(q.e)}</p>`;
  }
  function showLesson(id, step) {   // step: الدرس مفتوح من مسار «ابدأ هون»
    const l = lessonOf(id), i = D.lessons.indexOf(l), nx = D.lessons[i + 1];
    view = { v: 'lesson', id };
    if (!st.les.includes(id)) { st.les.push(id); save(); }
    paint(step ? tx(l.t) : `${i + 1}. ${tx(l.t)}`, `${step ? station(step) : ''}${l.strip ? '<div data-strip></div>' : ''}${l.sec.map((s) => NB.section(s, { open: true })).join('')}${l.calc ? calcHtml() : ''}
      <section class="ec-card"><h2>سؤالين عالسريع</h2>${l.qs.map(question).join('')}</section>
      <div class="ec-row gr">${step ? nextBtn(step) : nx ? `<button type="button" class="ec-btn pri" data-lesson="${nx.id}">الدرس الجاي: ${tx(nx.t)}</button>` : '<button type="button" class="ec-btn pri" data-tab="cases">يلا عالحالات</button>'}</div>
      <div class="ec-note">المراجع:${srcHtml(l.src)}</div>`, true);
    if (l.strip) strip($('[data-strip]'), { params: params(l.strip.id), lead: 'II', highlight: l.strip.hl, aria: l.strip.aria, tag: 'II' });
    if (l.calc) calc();
  }
  const calcHtml = () => `<section class="ec-card" id="ecCalc"><h2>🧮 حاسبة QTc</h2><div class="ec-calc"><label>QT بالـ ms<input class="ec-in" inputmode="numeric" dir="ltr" data-c="qt" value="400"></label><label>النبض بالدقيقة<input class="ec-in" inputmode="numeric" dir="ltr" data-c="hr" value="90"></label></div><div class="ec-why" aria-live="polite"></div></section>`;
  function calc() {
    const box = $('#ecCalc'), f = () => {
      const [qt, hr] = ['qt', 'hr'].map((k) => +$(`[data-c=${k}]`, box).value.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632)), out = $('.ec-why', box);
      if (!(qt >= 150 && qt <= 900 && hr >= 25 && hr <= 250)) { out.textContent = 'اكتب QT بين 150 و 900، ونبض بين 25 و 250.'; return; }
      const b = Math.round(E.bazett(qt, hr)), r = Math.round(E.fridericia(qt, hr));
      out.innerHTML = `Bazett: <b dir="ltr">${b} ms</b><br>Fridericia: <b dir="ltr">${r} ms</b><br>${hr > 100 ? 'النبض سريع: Bazett بيبالغ هون، فاعتمد Fridericia.' : hr < 60 ? 'النبض بطيء: Bazett بيقلّل هون، فاعتمد Fridericia.' : b > 500 ? 'فوق 500: الخطر أعلى بوضوح.' : b >= 460 ? 'طويلة للرجال وللنساء.' : b >= 450 ? 'طويلة للرجال، وعلى الحد للنساء.' : 'مش طويلة.'}`;
    };
    box.addEventListener('input', f); f();
  }
  const dirOf = (s) => (/[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr');   // أي حرف عربي = rtl. dir="auto" بياخد أول حرف، و Flecainide بتخربطه
  const srcHtml = (k) => `<ul class="ec-src">${k.map((x) => { const [t, u] = D.SRC[x]; return `<li dir="${dirOf(t)}">${u ? `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>` : esc(t)}</li>`; }).join('')}</ul>`;

  /* ---------- «الحالات» ---------- */
  let find = '', grp = '';
  const norm = (s) => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/⁺/g, '+').replace(/[²]/g, '2');
  function cases() {
    const P = $('#ecP');
    P.innerHTML = `<input class="ec-in" type="search" placeholder="دوّر: حالة أو دواء" aria-label="دوّر على حالة أو دواء" value="${esc(find)}"><div class="ec-chips" role="group" aria-label="المجموعات">${[['', 'الكل'], ['start', 'ابدأ هون'], ...D.groups].map(([k, n]) => `<button type="button" class="ec-btn" data-g="${k}" aria-pressed="${k === grp}">${n}</button>`).join('')}</div><div class="ec-list" aria-live="polite"></div>`;
    const list = () => {
      const q = norm(find.trim()), L = (grp === 'start' ? D.startIds.map(caseOf) : D.cases).filter((c) => (!grp || grp === 'start' || c.group === grp) && (!q || norm([c.id, c.en, c.ar, ...c.rx.causes].join(' ')).includes(q)));
      $('.ec-list', P).innerHTML = L.map((c) => { const a = st.acc[c.id]; return `<button type="button" class="ec-item" data-case="${c.id}">${spark(c.id)}<span><b>${tx(c.ar)}</b><small dir="ltr" style="text-align:right">${esc(c.en)}</small>${c.urgent ? '<span class="ec-tag">🚨 طارئة</span>' : ''}${a ? `<small>جاوبتها صح ${a[0]} من ${a[1]}</small>` : ''}</span></button>`; }).join('') || '<p class="ec-mut">ما في حالة بهالاسم. جرّب اسم الدواء بالإنجليزي.</p>';
    };
    $('.ec-in', P).oninput = (e) => { find = e.target.value; list(); };
    $('.ec-chips', P).onclick = (e) => { const b = e.target.closest('[data-g]'); if (!b) return; grp = b.dataset.g; $$('[data-g]', P).forEach((x) => x.setAttribute('aria-pressed', x === b)); list(); };
    list();
  }

  /* القياسات الخمسة: اللي برّا الطبيعي بلون ومعه كلمة */
  function measures(p) {
    const m = E.measure(p, 1), fast = m.hr > 100, slow = m.hr != null && m.hr < 60, vary = p.rhythm === 'af';
    const cell = (n, v, u, note, bad) => `<div class="ec-m${bad ? ' bad' : ''}"><small>${n}</small><b>${v == null ? '—' : v}</b><em>${note || u}</em></div>`;
    const q = fast || slow ? m.qtcF : m.qtc;
    return cell('HR', m.hr, 'طبيعي', m.hr == null ? 'ما بينقاس' : fast ? '↑ سريع' : slow ? '↓ بطيء' : '', m.hr == null || fast || slow)
      + cell('PR', m.prs ? m.prs.join('–') : m.pr, 'طبيعي', m.prs ? '↑ بيطول' : m.pr == null ? (p.rhythm === 'avblock' ? 'ما في علاقة' : 'ما في P') : m.pr > 200 ? '↑ طويل' : m.pr < 120 ? '↓ قصير' : '', m.pr == null || m.pr > 200 || m.pr < 120)
      + cell('QRS', m.qrs, 'طبيعي', m.qrs == null ? 'ما في QRS' : m.qrs >= 120 ? '↑ عريض' : '', m.qrs == null || m.qrs >= 120)
      + cell('QT', m.qt, 'ms', m.qt == null ? (vary ? 'بيتغيّر' : 'ما بينقاس') : '', false)
      + cell(fast || slow ? 'QTcF' : 'QTc', q, 'طبيعي', q == null ? 'ما بينقاس' : q > 500 ? '↑↑ خطر' : q >= 460 ? '↑ طويل' : q >= 450 ? 'عالحد' : q < 350 ? '↓ قصير' : '', q != null && (q >= 450 || q < 350));
  }
  function showCase(id, back, step) {
    const c = caseOf(id), base = D.P[id], i = D.cases.indexOf(c), n = D.cases.length, pv = D.cases[(i + n - 1) % n], nx = D.cases[(i + 1) % n];
    view = { v: 'case', id, back: back || view.back || 'cases' };
    const sl = c.slider && D.SLIDERS[c.slider], Rs = REAL[id] || [];
    paint(tx(c.ar), `${step ? station(step) : ''}<div class="ec-row"><span class="ec-en">${esc(c.en)}</span>${c.urgent ? '<span class="ec-tag">🚨 حالة طارئة</span>' : ''}</div>
      ${c.sites ? `<div class="ec-row gr" role="group" aria-label="مكان الاحتشاء">${Object.entries(c.sites).map(([k, s], j) => `<button type="button" class="ec-btn" data-site="${k}" aria-pressed="${!j}">${tx(s.ar)}</button>`).join('')}</div>` : ''}
      ${c.forms ? `<div class="ec-row gr" role="group" aria-label="شكل الحالة">${c.forms.map((x, j) => `<button type="button" class="ec-btn" data-form="${j}" aria-pressed="${x.p === id}">${tx(x.ar)}</button>`).join('')}</div>` : ''}
      ${Rs.length ? `<div class="ec-row gr" role="group" aria-label="نوع الشريط"><button type="button" class="ec-btn" data-real="0" aria-pressed="true">مرسوم</button>${Rs.map((_, n) => `<button type="button" class="ec-btn" data-real="${n + 1}" aria-pressed="false">حقيقي${Rs.length > 1 ? ` ${n + 1}` : ''}</button>`).join('')}</div>` : ''}
      <div data-strip></div>
      <div class="ec-two"><div data-mode="0"><div class="ec-row gr"><button type="button" class="ec-btn" data-t="ghost" aria-pressed="false">↔ قارن بالطبيعي</button><button type="button" class="ec-btn" data-t="live" aria-pressed="false">▶ شغّله</button>${c.leads12 ? '<button type="button" class="ec-btn" data-t="l12" aria-pressed="false"><bdi dir="ltr">12 lead</bdi></button>' : ''}</div></div>
      ${Rs.map((R, n) => `<div data-mode="${n + 1}" inert><p class="ec-mut">شريط حقيقي من مريض. فيه تشويش، وهيك بيكون بالمستشفى.</p>${R.on ? '<div class="ec-row gr"><button type="button" class="ec-btn" data-t="l12" aria-pressed="false"><bdi dir="ltr">12 lead</bdi></button></div>' : R.leads.length > 1 ? `<div class="ec-row gr" role="group" aria-label="الـ lead">${R.leads.map((l, j) => `<button type="button" class="ec-btn" data-rl="${l}" aria-pressed="${!j}">${l}</button>`).join('')}</div>` : ''}</div>`).join('')}</div>
      <p class="ec-mut" role="status" data-say hidden></p>
      ${c.leads12 ? '<div data-l12 hidden></div>' : ''}
      <div class="ec-two"><div data-mode="0">${sl ? `<div class="ec-card ec-sl"><div class="ec-row" style="justify-content:space-between"><label for="ecSl"><b>حرّك مستوى <bdi dir="ltr">${sl.label}</bdi></b></label><output for="ecSl"></output></div><input id="ecSl" type="range" min="${sl.min}" max="${sl.max}" step="${sl.step}" value="${c.at}"><p class="ec-note">للتوضيح بس. التخطيط ممكن يكون شبه طبيعي حتى لو المستوى خطير، والتحليل هو الحكم.</p></div>` : ''}
      <div class="ec-ms" role="group" aria-label="القياسات"></div></div>
      ${Rs.map((R, n) => `<div data-mode="${n + 1}" inert><section class="ec-card"><h3>وين تطلّع؟</h3><p>${tx(R.look)}</p>${R.note ? `<p>${tx(R.note)}</p>` : ''}</section>${realSrc(R)}</div>`).join('')}</div>
      <section class="ec-card"><div class="ec-sec"><h3>شو تغيّر؟</h3><p data-what>${tx(c.what)}</p></div><div class="ec-sec"><h3>ليش؟</h3><p data-why>${tx(c.why)}</p></div></section>
      <section class="ec-card"><h2>💊 عين الصيدلي</h2><div class="ec-dl">${c.rx.causes.length ? `<div><h4>${tx(c.rx.ct || 'أدوية بتسببها')}</h4><ul class="ec-pills">${c.rx.causes.map((x) => `<li dir="${dirOf(x)}">${tx(x)}</li>`).join('')}</ul></div>` : ''}<div><h4>شو نراقب</h4><p>${tx(c.rx.monitor)}</p></div><div><h4>${tx(c.rx.ft || 'أول علاج')}</h4><p>${tx(c.rx.first)}</p></div></div></section>
      <div class="ec-row"><span class="ec-mut">بتشبهها:</span>${base.twins.slice(0, 3).map((t) => `<button type="button" class="ec-btn" data-case="${t}">${tx(caseOf(t).ar)}</button>`).join('')}</div>
      ${step ? `<div class="ec-row gr">${nextBtn(step)}</div>` : `<div class="ec-row gr"><button type="button" class="ec-btn pri" data-try="${id}">🎯 جرّبني بهاي الحالة</button></div>
      <div class="ec-row gr"><button type="button" class="ec-btn" data-case="${pv.id}">→ السابق</button><button type="button" class="ec-btn" data-case="${nx.id}">التالي ←</button></div>`}
      <div class="ec-note">المراجع:${srcHtml(c.src)}${[...new Set(Rs.map((r) => r.db))].map((db) => `<ul class="ec-src">${D.REAL_DB[db].cite.map(([t, u]) => `<li dir="ltr">${ext(u, esc(t))}</li>`).join('')}</ul>`).join('')}</div>`, true);
    let p = base.params, lead = base.lead || 'II', ghost = false, alive = false, site = c.sites ? Object.keys(c.sites)[0] : '', form = c, big = null, cells = [], drop12 = () => {}, real = 0, R = null, rl = '';   // real: 0 مرسوم، وإلا رقم الشريط الحقيقي
    if (site) { p = { ...p, leads: D.SITES[site].leads }; lead = D.SITES[site].lead; }
    const hl = () => form.focus || c.focus || [], aria = () => `${c.en}. ${form.look || c.look}`, rows = hl().filter((h) => h.label).length;   // rows ثابت: الشريط ما بينطّ لما الأسماء تختفي
    // نفس الطول للمرسوم والحقيقي، عشان الصفحة ما تنطّ
    const room = {}; if (Rs.length) { const all = [base.params, ...(c.forms || []).map((x) => params(x.p))].map((q) => [q, base.lead || 'II']).concat(c.sites ? Object.keys(c.sites).map((k) => [{ ...base.params, leads: D.SITES[k].leads }, D.SITES[k].lead]) : []).map(([q, l]) => E.wave(q, 10, 1, l).samples); Object.assign(room, E.range(all, Rs.flatMap((x) => x.leads.map((l) => x.r[l])))); }
    const S = strip($('[data-strip]'), { params: p, lead, highlight: hl(), rows, view: base.view, aria: aria(), tag: lead, ...room });
    const re = (o) => { if (real) return S.set({ samples: realTape(id, real - 1, rl), tag: rl, ghost: false, live: false, highlight: [], aria: `شريط حقيقي. ${R.look}` }); S.set({ samples: null, params: p, lead, tag: lead, ghost, live: alive, highlight: hl(), aria: aria(), ...o }); $('.ec-ms').innerHTML = measures(p); };
    const drawnSite = () => site;
    const twelve = () => {
      drop12(); const box = $('[data-l12]'), site = real ? R.site : drawnSite(), on = real ? R.on : site ? D.SITES[site].on : c.hit || [];
      let hi = 0.6, lo = -0.4; E.LEADS.forEach((l) => E.wave(p, 2, 1, l).samples.forEach((v) => { hi = Math.max(hi, v); lo = Math.min(lo, v); })); Rs.flatMap((x) => Object.values(x.r)).forEach(([a, b]) => { lo = Math.min(lo, a); hi = Math.max(hi, b); });
      const one = (l, s) => (real ? { samples: realTape(id, real - 1, l).slice(0, s * E.FS) } : { params: p, lead: l });
      const cell = (l) => `<button type="button" data-l="${l}" class="${on.includes(l) ? 'hit' : ''}" aria-pressed="${l === (real ? rl : lead)}" aria-label="كبّر ${l}${on.includes(l) ? '، مصابة' : ''}"></button>`;
      box.innerHTML = `<div class="ec-card"><p class="ec-mut">اضغط على أي lead، بتكبر فوق.${on.length ? ' الإطار الرفيع على الـ leads المتغيّرة، والعريض على اللي اخترتها.' : ''}</p><div class="ec-12"><div>${['I', 'aVR', 'II', 'aVL', 'III', 'aVF'].map(cell).join('')}</div><div>${['V1', 'V4', 'V2', 'V5', 'V3', 'V6'].map(cell).join('')}</div></div><div data-long></div>${site ? `<div class="ec-row" style="flex-wrap:nowrap"><div class="ec-heart" style="flex:0 0 130px">${heartSvg(D.SITE_ART[site])}</div><p>${tx(c.sites[site].txt)}</p></div>` : c.t12 ? `<p>${tx(c.t12)}</p>` : ''}</div>`;
      cells = $$('[data-l]', box).map((b) => E.mount(b, { ...one(b.dataset.l, 2.5), tag: b.dataset.l, seconds: 2.5, mm: Math.max(2, (b.clientWidth - 6) / 62.5), hi, lo, plain: true, fit: true }));
      big = E.mount($('[data-long]', box), { ...one('II', 10), tag: 'II', aria: 'lead II طويلة' }); cells.push(big);
      drop12 = () => { cells.forEach((x) => x.destroy()); cells = []; };
    };
    live.push({ destroy: () => drop12() });
    const mode = (n) => {
      real = n; R = Rs[n - 1] || null; if (R) { rl = R.leads[0]; $$('[data-rl]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.rl === rl)); }
      if (R && R.site) { site = R.site; lead = D.SITES[site].lead; p = { ...base.params, leads: D.SITES[site].leads }; $$('[data-site]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.site === site)); }
      $$('[data-real]').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.real === n)); $$('[data-mode]').forEach((x) => { x.inert = +x.dataset.mode !== n; });
      if (n && alive) { alive = false; const x = $('[data-t=live]'); x.setAttribute('aria-pressed', false); x.textContent = '▶ شغّله'; }
      re(); if ($('[data-l12]') && !$('[data-l12]').hidden) twelve();
    };
    const setForm = (j) => { form = c.forms[j]; $$('[data-form]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.form === String(j))); p = params(form.p); $('[data-what]').innerHTML = tx(form.what || c.what); $('[data-why]').innerHTML = tx(form.why || c.why); re(); };
    re();
    const W = $('.ec-wrap');
    W.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      const press = (sel) => $$(sel, W).forEach((x) => x.setAttribute('aria-pressed', x === b));
      if (d.real != null) {
        const n = +d.real; if (n === real) return; if (!n) return mode(0);
        const say = $('[data-say]'); say.hidden = true;
        realLoad().then(() => { if (!b.isConnected) return; if (c.forms && form !== c && form !== c.forms[0]) setForm(0); mode(n); }).catch(() => { if (b.isConnected) { say.textContent = 'ما نزل الشريط الحقيقي. شيّك النت وجرّب كمان مرة.'; say.hidden = false; } });
        return;
      }
      if (real && (d.site || d.form)) mode(0);   // المكان والشكل للمرسوم بس
      if (d.rl) { rl = d.rl; press('[data-rl]'); re(); }
      else if (d.t === 'ghost') { ghost = !ghost; if (ghost && alive) { alive = false; $('[data-t=live]').setAttribute('aria-pressed', false); $('[data-t=live]').textContent = '▶ شغّله'; } b.setAttribute('aria-pressed', ghost); re(); }
      else if (d.t === 'live') { alive = !alive; if (alive) { ghost = false; $('[data-t=ghost]').setAttribute('aria-pressed', false); } b.setAttribute('aria-pressed', alive); b.textContent = alive ? '⏸ وقّفه' : '▶ شغّله'; re(); if (alive) S.play(); }
      else if (d.t === 'l12') { const box = $('[data-l12]'); box.hidden = !box.hidden; $$('[data-t=l12]').forEach((x) => x.setAttribute('aria-pressed', !box.hidden)); if (box.hidden) drop12(); else twelve(); }
      else if (d.l) { if (real) rl = d.l; else lead = d.l; press('[data-l]'); re(); $('[data-strip]').scrollIntoView({ block: 'center', behavior: E.reduced() ? 'auto' : 'smooth' }); }
      else if (d.site) { site = d.site; press('[data-site]'); lead = D.SITES[site].lead; p = { ...base.params, leads: D.SITES[site].leads }; re(); if (!$('[data-l12]').hidden) twelve(); }
      else if (d.form) setForm(+d.form);
    };
    if (sl) {
      const inp = $('#ecSl'), out = $('.ec-sl output'); let w = 0;
      const say = () => { const v = +inp.value; out.textContent = `${v.toFixed(1)} ${sl.unit}${v < sl.normal[0] ? ' ↓' : v > sl.normal[1] ? ' ↑' : ' ✔'}`; inp.setAttribute('aria-valuetext', out.textContent); };
      say();
      inp.oninput = () => { say(); if (w) return; w = requestAnimationFrame(() => { w = 0; if (!inp.isConnected) return; const v = +inp.value; p = E.between(sl.keys, v); const ab = v < sl.normal[0] || v > sl.normal[1]; re({ highlight: ab ? hl().filter((h) => h.key !== 'u' || p.u > 0.08) : [] }); if (cells.length) cells.forEach((x) => x.set({ params: p })); }); };
    }
  }

  /* ---------- النقر والرجوع ---------- */
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.act === 'close') return close();
    if (d.act === 'up') { if (!up()) close(); return; }
    if (d.tab) return home(d.tab);
    if (d.path) { entry = false; if (d.path === 'go') return goStep(stepNow()); S0.done = []; save(); return home('learn'); }
    if (d.stepDone) { entry = false; did(d.stepDone); return goStep(stepNow()); }
    if (d.miss) return showCase(d.miss, 'result');
    if (d.lesson) { entry = false; return showLesson(d.lesson); }
    if (d.case) { entry = false; return showCase(d.case); }
    if (d.try) { entry = false; home('read'); window.pdEcgLab.start('name', d.try); return; }
    if (d.o != null && view.v === 'lesson') { const q = b.closest('[data-q]'); answer(q, lessonOf(view.id).qs[+q.dataset.q], +d.o); }
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); if (!up()) close(); return; }
    const t = e.target.closest('[role=tab]');
    if (t && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const i = TABS.findIndex((x) => x[0] === t.dataset.tab), k = TABS[(i + (e.key === 'ArrowLeft' ? 1 : 2)) % 3][0]; home(k); $('#ecT' + k).focus(); }
  });
  function up() {
    if (view.v !== 'home') { if (entry) return false; if (view.back === 'result') result(...last); else home(view.v === 'case' ? view.back : 'learn'); return true; }
    return st.tab === 'read' && window.pdEcgLab.back();
  }
  let isOpen = false, closeT = 0, lastFocus = null;
  function route(o) {
    entry = !!o.back;
    if (o.case && caseOf(o.case)) return showCase(o.case, 'cases');
    if (o.lesson && lessonOf(o.lesson)) return showLesson(o.lesson);
    entry = false; home(o.tab || st.tab);
  }
  function open(o) {
    if (!isOpen) {
      isOpen = true; clearTimeout(closeT); lastFocus = document.activeElement;
      root.hidden = false; document.body.classList.add('pdec-lock'); window.pdPause = true;
      requestAnimationFrame(() => root.classList.add('show'));
      if (location.hash !== '#ecg') history.pushState(null, '', '#ecg');
    }
    route(o || {});
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; clean(); NB.stopSay && NB.stopSay(); root.classList.remove('show');
    closeT = setTimeout(() => { root.hidden = true; root.innerHTML = ''; }, 260);
    document.body.classList.remove('pdec-lock'); window.pdPause = false;
    if (location.hash === '#ecg') history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    try { if (window.pdEcgOnClose) window.pdEcgOnClose(); } catch (e) { /* خطّاف الصفحة */ }
  }
  addEventListener('popstate', () => { if (location.hash === '#ecg' || !isOpen) return; if (up()) history.pushState(null, '', '#ecg'); else close(); });
  window.pdEcgPage = { open, close, isOpen: () => isOpen };
})();
