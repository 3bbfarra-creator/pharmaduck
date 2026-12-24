/* PharmaDuck — «اقرأ الشريط» window.pdEcgLab (2026-12-22): ألعاب مختبر تخطيط القلب، جوّا تبويب read بـ ecg.js.
   name شو الحالة؟ · drug مين السبب؟ · ruler قيس بإيدك · twin توأم التخطيط · shift المناوبة
   real شريط حقيقي (ورا SHOW_ECG_REAL، ومن 6 حالات وطالع): الخيارات من الحالات اللي إلها شريط حقيقي بس، وبعد الجواب بيطلع المرسوم.
   name إلها مستويين: «البداية» (D.startIds) و«كل الحالات». وأسئلة مسار «ابدأ هون» بتمشي على نفس الشاشة (quiz).
   كل شريط من seed جديد مع تغيير بسيط ضمن حدود الحالة (pdEcg.vary). وصف الشريط (look) بيحكي الشكل، مش الاسم. */
(() => {
  if (window.pdEcgLab) return;
  const N = 8, SHIFT_N = 10, SHIFT_S = 150, SQ = 0.04;
  const GAMES = {
    name: ['🔎', 'شو الحالة؟', 'شريط وأربع خيارات'],
    drug: ['💊', 'مين السبب؟', 'مين من أدوية المريض عمل المشكلة'],
    ruler: ['📏', 'قيس بإيدك', 'مسطرتين لقياس PR و QRS و QT'],
    twin: ['👀', 'توأم التخطيط', 'شريطين بيتشابهوا، وين الفرق'],
    shift: ['🚨', 'المناوبة', 'عشر مرضى بالوقت: شريط وسطر عن المريض، وإنت بتقرر'],
    real: ['🫀', 'شريط حقيقي', 'شريط من مريض حقيقي وأربع خيارات']
  };
  let A = null, host = null, g = null, timer = 0, wait = 0;
  const seed = () => 1 + Math.floor(Math.random() * 1e6), shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const $ = (s) => host.querySelector(s);
  const stopT = () => { clearInterval(timer); timer = 0; };
  /* الحالة اللي غلطت فيها بتطلع أكثر */
  const weight = (id) => { const a = A.st.acc[id]; return a && a[1] ? 1 + 4 * (1 - a[0] / a[1]) : 1.5; };
  function draw(ids, n) { const pool = ids.slice(), out = []; while (out.length < n && pool.length) { let r = Math.random() * pool.reduce((s, x) => s + weight(x), 0), i = 0; while (i < pool.length - 1 && (r -= weight(pool[i])) > 0) i++; out.push(pool.splice(i, 1)[0]); } return out; }
  const from = (a) => a[Math.floor(Math.random() * a.length)];
  function tape(id, lead) {   // شريط جديد من الحالة، بهالـ lead إذا موجودة إلها
    const p = A.D.P[id], s = seed(), all = A.D.leadsOf(id), L = all.includes(lead) ? lead : id === 'stemi' ? from(all) : all[0], site = id === 'stemi' && Object.values(A.D.SITES).find((x) => x.lead === L);
    return { id, seed: s, params: A.E.vary(site ? { ...p.params, leads: site.leads } : p.params, s, p.lim), lead: L };
  }
  const show = (el, t, o) => A.strip(el, { params: t.params, seed: t.seed, lead: t.lead, tag: t.lead, aria: ((A.D.VIEWS[t.id] || {})[t.lead] || A.caseOf(t.id)).look, ...o });
  const reveal = (s, id) => s.set({ highlight: A.caseOf(id).focus || [] });

  const LEVELS = [['start', 'البداية'], ['all', 'كل الحالات']];
  const level = () => A.st.start.lvl || (A.st.start.pass ? 'all' : 'start');
  function mount(el, api) {
    set(el, api); const lv = level(), S = A.st.start, bestOf = (k) => (k === 'name' && lv === 'start' ? S.best : A.st.best[k]);
    const item = ([k, [ic, t, d]]) => `<button type="button" class="ec-item" data-game="${k}"><span class="no">${ic}</span><span><b>${t}</b><small>${d}</small>${bestOf(k) != null ? `<small>أحسن نتيجة: ${bestOf(k)}</small>` : ''}</span></button>`, all = Object.entries(GAMES).filter(([k]) => k !== 'real' || Object.keys(A.REAL).length >= 6);
    el.innerHTML = `<p class="ec-mut">كل شريط بينرسم جديد، فما في صور تحفظها. النتيجة على جهازك بس.</p>${item(all[0])}
      <div class="ec-row" role="group" aria-label="مستوى «شو الحالة؟»"><span class="ec-mut">المستوى:</span>${LEVELS.map(([k, n]) => `<button type="button" class="ec-btn" data-lvl="${k}" aria-pressed="${k === lv}">${n}</button>`).join('')}</div>
      <div class="ec-list">${all.slice(1).map(item).join('')}</div>${S.pass ? '' : '<p class="ec-mut">أسهل بعد ما تخلص البداية</p>'}`;
  }
  function set(el, api) {
    A = api; host = el; stopT(); g = null; wait++; A.clean();
    el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.game) start(d.game); else if (d.lvl) { A.st.start.lvl = d.lvl; A.save(); mount(host, A); $(`[data-lvl=${d.lvl}]`).focus({ preventScroll: true }); } else if (d.pick != null) pick(+d.pick); else if (d.next != null) next(); else if (d.again) start(d.again); else if (d.see) { stopT(); A.goCase(d.see); } else if (d.menu != null) { if (g && g.path) A.up(); else mount(host, A); } else if (d.measure != null) check(); };
  }
  /* سؤال «شو الحالة؟»: الخيارات من الـ pool بس، والقريبين كثير (close) برّا */
  function ask(id, pool, n) {
    const D = A.D, okay = (x) => x !== id && pool.includes(x) && !(D.close[id] || []).includes(x), tw = D.P[id].twins.filter(okay);
    return shuffle([id, ...tw.concat(shuffle(pool.filter((x) => okay(x) && !tw.includes(x)))).slice(0, n - 1)]);
  }
  /* بالبداية الـ lead لازم تكون مشتركة مع خيار ثاني من نفس السؤال، وإلا اسمها بيكشف الجواب */
  function names(pool, list) { const small = pool.length < A.D.cases.length; return list.map((id) => { const o = ask(id, pool, 4); return { t: tape(id, from(A.D.gameLeads(id, small ? o : pool))), o }; }); }
  /* الشريط الحقيقي ممكن يكون معه أكثر من إشي، فـ not بتشيل الخيارات اللي صح كمان. والـ lead لازم تكون مشتركة مع خيار ثاني، والحالة اللي ما بتزبط بتطلع برّا */
  function realList(R) {
    const ids = Object.keys(R), of = (r) => r.on || r.leads, has = (x, l) => R[x].some((r) => of(r).includes(l));
    return shuffle(ids).flatMap((id) => {
      const n = Math.floor(Math.random() * R[id].length), r = R[id][n], fit = shuffle(ids.filter((x) => x !== id && !(r.not || []).includes(x) && !(A.D.close[id] || []).includes(x))), L = from(of(r).filter((l) => fit.some((x) => has(x, l)))), pal = fit.find((x) => has(x, L));
      return L && fit.length > 2 ? [{ id, n, lead: L, t: { id }, o: shuffle([id, pal, ...fit.filter((x) => x !== pal).slice(0, 2)]) }] : [];
    }).slice(0, N);
  }
  function startReal() {
    const me = ++wait; A.clean(); g = null; host.innerHTML = '<div class="ec-row"><button type="button" class="ec-btn" data-menu>الألعاب</button></div><p class="ec-mut" role="status">بنزّل الشرائط…</p>';
    A.realLoad().then(() => { if (me !== wait || !host.isConnected) return; g = { k: 'real', list: realList(A.REAL), i: 0, ok: 0, done: false }; screen(); })
      .catch(() => { if (me === wait && host.isConnected) host.insertAdjacentHTML('beforeend', '<p class="ec-p">ما نزلت الشرائط. شيّك النت.</p><button type="button" class="ec-btn pri" data-game="real">جرّب كمان مرة</button>'); });
  }
  function start(k, only) {
    stopT(); if (k === 'real') return startReal();
    const D = A.D, ids = D.cases.map((c) => c.id); let list, lvl = '';
    if (k === 'name') {
      lvl = only && !D.startIds.includes(only) ? 'all' : level();   // «جرّبني» من حالة برّا الثمانية: كل الحالات لهالجولة بس
      const pool = lvl === 'start' ? D.startIds : ids; list = draw(pool, N); if (only) list = [only, ...list.filter((x) => x !== only)].slice(0, N);
      list = names(pool, list);
    }
    else if (k === 'drug') list = shuffle(D.culprits).slice(0, N).map((q) => ({ q, t: tape(q.id), o: shuffle(q.o) }));
    else if (k === 'ruler') list = shuffle(D.rulers).slice(0, 6).map(([id, key]) => ({ key, t: tape(id) }));
    else if (k === 'twin') list = shuffle(D.pairs).slice(0, 6).map((q) => { const L = from(D.leadsOf(q.a).filter((l) => D.leadsOf(q.b).includes(l))); return { q, ask: Math.random() < 0.5 ? q.a : q.b, t: shuffle([q.a, q.b]).map((x) => tape(x, L)) }; });   // نفس الـ lead للاثنين
    else { const said = {}, say = (id) => { said[id] = said[id] || shuffle(D.SHIFT[id]); return said[id].pop(); }, pool = D.cases.filter((c) => c.tri).map((c) => c.id), by = (v) => D.cases.filter((c) => c.tri === v).map((c) => c.id); list = shuffle([...draw(by('now'), 4), ...draw(by('drug'), 4), ...shuffle(['normal', 'normal'])]).slice(0, SHIFT_N).map((id) => ({ t: tape(id, from(D.gameLeads(id, pool))), who: say(id) })); }
    g = { k, lvl, list, i: 0, ok: 0, done: false, left: SHIFT_S };
    if (k === 'shift') { stopT(); timer = setInterval(() => { if (!host.isConnected || !g) return stopT(); if (document.hidden || g.done) return; g.left--; const c = $('[data-clock]'); if (c) c.textContent = clock(); if (g.left <= 0) end(); }, 1000); } else stopT();
    screen();
  }
  /* أسئلة مسار «ابدأ هون»: محطة (n: رقمها) = شريط من كل حالة من حالتيها وكله lead II، أو «اختبار البداية» (بلا n) = الثمانية */
  function pathList(n) {
    const { START, startIds } = A.D; if (n == null) return names(startIds, shuffle(startIds));
    const seen = START.slice(0, n + 1).flatMap((s) => s.cases); return shuffle(START[n].cases).map((id) => ({ t: tape(id, 'II'), o: ask(id, seen, 4) }));
  }
  function quiz(el, api, o) { set(el, api); g = { k: 'name', path: o, list: pathList(o.n), i: 0, ok: 0, miss: [], done: false }; screen(); }
  const clock = () => `${Math.floor(g.left / 60)}:${String(g.left % 60).padStart(2, '0')}`;
  const opt = (html, i) => `<button type="button" class="ec-opt" data-pick="${i}"><i aria-hidden="true"></i><span>${html}</span></button>`;
  const TRI = [['now', '🚨 طارئ فورًا'], ['drug', '💊 راجع الدواء'], ['ok', '✅ ما في إشي طارئ بالشريط']], ART = { pr: 'من بداية P لبداية QRS', qrs: 'من بداية QRS لنهايته', qt: 'من بداية QRS لنهاية T' };

  function screen() {
    const r = g.list[g.i], { tx } = A, C = A.caseOf; g.done = false; A.clean();
    const Q = { name: 'شو الحالة؟', real: 'شو الحالة؟', ruler: `قيس الـ ${(r.key || '').toUpperCase()}: ${ART[r.key]}`, shift: 'شو قرارك؟' };
    host.innerHTML = `<div class="ec-row" style="justify-content:space-between"><button type="button" class="ec-btn" data-menu>${g.path ? 'المسار' : 'الألعاب'}</button><b>${g.path ? g.path.t : GAMES[g.k][1]} · <bdi dir="ltr">${g.i + 1}/${g.list.length}</bdi></b>${g.k === 'shift' ? `<b data-clock dir="ltr" aria-label="الوقت الباقي">${clock()}</b>` : `<span>${g.ok} صح</span>`}</div>
      ${g.k === 'twin' ? `<h2 class="ec-p"><b>أي شريط هو ${tx(C(r.ask).ar)}؟</b></h2>${[0, 1].map((n) => `<div class="ec-card"><div data-s="${n}"></div><button type="button" class="ec-opt" data-pick="${n}" style="justify-content:center"><i aria-hidden="true"></i><span>هاد الشريط</span></button></div>`).join('')}`
    : `${r.who || r.q ? `<div class="ec-card"><p>${tx(r.who || r.q.who)}</p></div>` : ''}<div data-s="0"></div>${g.k === 'real' ? A.realSrc(A.REAL[r.id][r.n]) : ''}<h2 class="ec-p"><b>${tx(g.k === 'drug' ? r.q.ask || 'مين من أدويته الأقرب يكون السبب؟' : Q[g.k])}</b></h2>
        ${g.k === 'ruler' ? '<div class="ec-card"><p class="ec-mut">اسحب الخطين على الشريط. بالكيبورد: الأسهم.</p><p class="ec-p" aria-live="polite">المسافة: <b data-ms dir="ltr"></b> = <b data-sq dir="ltr"></b> مربع صغير</p><button type="button" class="ec-btn pri" data-measure>هاد قياسي</button></div>'
      : `<div class="ec-qs">${g.k === 'name' || g.k === 'real' ? r.o.map((id, i) => opt(`${tx(C(id).ar)} <small class="ec-en">${A.esc(C(id).en)}</small>`, i)).join('') : g.k === 'drug' ? r.o.map((x, i) => opt(`<bdi dir="ltr">${A.esc(x)}</bdi>`, i)).join('') : TRI.map((x, i) => opt(x[1], i)).join('')}</div>`}`}
      <div data-fb aria-live="polite"></div>`;
    g.s = (g.k === 'twin' ? r.t : [r.t]).map((t, n) => (g.k === 'real' ? A.strip($('[data-s="0"]'), { samples: A.realTape(r.id, r.n, r.lead), tag: r.lead, aria: A.REAL[r.id][r.n].look }) : show($(`[data-s="${n}"]`), t)));
    if (g.k === 'ruler') ruler(r);
    A.top();
  }
  const answers = (right, chosen) => host.querySelectorAll('[data-pick]').forEach((b) => { const i = +b.dataset.pick, c = i === right ? 'ok' : i === chosen ? 'no' : ''; b.disabled = true; if (c) { b.classList.add(c); b.querySelector('i').textContent = c === 'ok' ? '✅' : '❌'; } });
  function feedback(ok, why, id) {
    g.done = true; if (ok) g.ok++; else if (g.miss) g.miss.push(id); A.mark(id, ok);
    const last = g.i === g.list.length - 1;
    $('[data-fb]').innerHTML = `<div class="ec-why"><b class="${ok ? 'ok' : 'no'}">${ok ? 'صح.' : 'مش هاي.'}</b> ${why}</div><div class="ec-row gr" style="margin-top:10px"><button type="button" class="ec-btn pri" data-next>${last ? 'النتيجة' : 'التالي'} ←</button>${g.path ? '' : `<button type="button" class="ec-btn" data-see="${id}">افتح الحالة</button>`}</div>`;
    $('[data-next]').focus({ preventScroll: true }); $('[data-fb]').scrollIntoView({ block: 'nearest' });
  }
  function pick(i) {
    if (!g || g.done) return; const r = g.list[g.i], C = A.caseOf, { tx } = A;
    if (g.k === 'twin') {
      const right = r.t.findIndex((t) => t.id === r.ask); answers(right, i); r.t.forEach((t, n) => { reveal(g.s[n], t.id); g.s[n].box.setAttribute('title', C(t.id).ar); });
      return feedback(i === right, `${tx(r.q.why)}<br>الأول ${tx(C(r.t[0].id).ar)}، والثاني ${tx(C(r.t[1].id).ar)}.`, r.ask);
    }
    const c = C(r.t.id);
    if (g.k === 'real') {
      const right = r.o.indexOf(r.id), R = A.REAL[r.id][r.n]; answers(right, i); feedback(i === right, `${tx(c.ar)}: ${tx(R.look)}`, r.id);
      const d = document.createElement('div'); d.className = 'ec-card'; d.style.marginTop = '10px'; d.innerHTML = '<p class="ec-mut">المرسوم لنفس الحالة:</p><div></div>'; $('.ec-why').after(d);
      const t = tape(r.id, R.site ? A.D.SITES[R.site].lead : r.lead); return void show(d.lastChild, t, { highlight: c.focus || [] });
    }
    reveal(g.s[0], c.id);
    if (g.k === 'name') { const right = r.o.indexOf(c.id); answers(right, i); feedback(i === right, `${tx(c.ar)}: ${tx(c.what)}`, c.id); }
    else if (g.k === 'drug') { const right = r.o.indexOf(r.q.a); answers(right, i); feedback(i === right, tx(r.q.why), c.id); }
    else { const right = TRI.findIndex((x) => x[0] === c.tri); answers(right, i); feedback(i === right, `${tx(c.ar)}. ${tx(c.triWhy)}`, c.id); }
  }
  function next() { if (g.i < g.list.length - 1) { g.i++; screen(); } else end(); }
  function end() {
    stopT(); A.clean(); if (g.path) { const r = g; g = null; return r.path.end({ ok: r.ok, n: r.list.length, miss: r.miss }); }
    const { k, ok, list, lvl } = g, [box, key] = lvl === 'start' ? [A.st.start, 'best'] : [A.st.best, k], old = box[key]; if (old == null || ok > old) { box[key] = ok; A.save(); }
    host.innerHTML = `<section class="ec-card" style="text-align:center;align-items:center"><h2>${GAMES[k][1]}</h2><p style="font-size:34px;font-weight:800" dir="ltr">${ok}/${list.length}</p><p>${ok === list.length ? 'قراءة نظيفة، ولا غلطة.' : ok >= list.length * 0.6 ? 'منيح. اللي غلطت فيه رح يرجع يطلعلك أكثر.' : 'ارجع للحالات شوي، وبعدها جرّب كمان مرة.'}</p>${old != null && ok > old ? '<p>🏆 أحسن نتيجة إلك لهلأ.</p>' : ''}<div class="ec-row gr" style="width:100%"><button type="button" class="ec-btn pri" data-again="${k}">كمان جولة</button><button type="button" class="ec-btn" data-menu>الألعاب</button></div></section>`;
    g = null; A.top();
  }

  /* المسطرتين: بينقرأ مكانهم بالثواني من مقياس الشريط نفسه */
  function ruler(r) {
    const S = g.s[0], at = [0.9, 1.35], H = [0, 1].map((i) => {
      const h = document.createElement('div'); h.tabIndex = 0; h.setAttribute('role', 'slider'); h.setAttribute('aria-label', i ? 'المسطرة الثانية' : 'المسطرة الأولى'); h.setAttribute('aria-valuemin', 0); h.setAttribute('aria-valuemax', 10000);
      h.style.cssText = 'position:absolute;top:0;bottom:0;width:44px;margin-left:-22px;touch-action:none;cursor:ew-resize;display:flex;justify-content:center;pointer-events:none';   // كل مسطرة بتنمسك من نصها بس، عشان ما يغطوا على بعض وهم قراب
      h.innerHTML = `<i style="width:2px;height:100%;background:var(--ecg-hlt)"></i><b style="position:absolute;${i ? 'top:4px' : 'bottom:4px'};width:26px;height:26px;border-radius:50%;background:var(--ecg-hlt);border:2px solid var(--ecg-bg)"></b><u style="position:absolute;left:0;right:0;height:50%;pointer-events:auto;${i ? 'top:0' : 'bottom:0'}"></u>`;
      S.inner.append(h); return h;
    });
    const paint = () => {
      H.forEach((h, i) => { h.style.left = S.toX(at[i]) + 'px'; h.setAttribute('aria-valuenow', Math.round(at[i] * 1000)); h.setAttribute('aria-valuetext', `${Math.round(at[i] * 1000)} ms`); });
      const d = Math.abs(at[1] - at[0]); $('[data-ms]').textContent = `${Math.round(d * 1000)} ms`; $('[data-sq]').textContent = (d / SQ).toFixed(1);
    };
    const put = (i, v) => { if (g && g.done) return; at[i] = Math.max(0, Math.min(10, v)); paint(); };
    H.forEach((h, i) => {
      let off = null;
      h.onpointerdown = (e) => { e.preventDefault(); h.setPointerCapture(e.pointerId); h.focus({ preventScroll: true }); off = S.toX(at[i]) - (e.clientX - S.inner.getBoundingClientRect().left); };
      h.onpointermove = (e) => { if (off != null) put(i, S.toSec(e.clientX - S.inner.getBoundingClientRect().left + off)); };
      h.onpointerup = h.onpointercancel = () => { off = null; };
      h.onkeydown = (e) => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); put(i, at[i] + s * (e.shiftKey ? SQ : 0.005)); } };
    });
    // المقياس بيتغيّر مع عرض الشاشة
    const ro = new ResizeObserver(() => H[0].isConnected && paint()); ro.observe(S.scroller); g.at = at;
    paint();
  }
  function check() {
    if (!g || g.done) return; const r = g.list[g.i], [a, b] = g.at.slice().sort((x, y) => x - y), key = r.key, all = g.s[0].marks().beats.filter((x) => x[key]).map((x) => x[key]);
    const near = all.reduce((m, x) => (Math.abs(x[0] - a) < Math.abs(m[0] - a) ? x : m)), real = near[1] - near[0], right = Math.abs(b - a - real) <= SQ, place = Math.abs(near[0] - a) <= 0.07 && Math.abs(near[1] - b) <= 0.07;
    g.s[0].set({ highlight: [{ key, label: key.toUpperCase() }] }); $('[data-measure]').disabled = true;
    const ms = (x) => `<bdi dir="ltr">${Math.round(x * 1000)} ms</bdi>`;
    feedback(right && place, right && !place ? `الطول قريب، بس المكان مش الـ ${key.toUpperCase()}. بينقاس ${ART[key]}.` : `إنت قست ${ms(b - a)}، والقياس ${ms(real)}. بينقاس ${ART[key]}.`, r.t.id);
  }
  const back = () => { if (!g && !(host && host.isConnected && $('[data-menu]'))) return false; mount(host, A); return true; };
  window.pdEcgLab = { mount, start, back, quiz, rounds: (api, n) => { A = api; return pathList(n); }, realRounds: (api) => { A = api; return realList(api.REAL); } };   // rounds: لـ check-ecg.mjs
})();
