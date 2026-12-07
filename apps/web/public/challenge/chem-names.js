/* PharmaDuck — ألعاب «تسمية IUPAC» (2026-12-07): الثمان ألعاب تبع ملف «IUPAC MASTER»، على مركّبات organic3-data.js.
   chem-train.js calls window.pdChemNames(X, h) once per subject; for تسمية IUPAC (C.games) the «الألعاب» tab shows these cards only:
     A سمّي المركّب (nmq)       the drawing, four names (the «سمّي المركّب» questions of organic3-past.js)
     B اختار التركيب (nmb)       the name, four drawings (the others: isomers first, then the same family)
     C شو الغلط بالاسم؟ (nme)    a wrong name (nm.wrong): what kind of mistake is it?
     D المجموعة الرئيسية (nmg)   which group takes the end of the name (pg, from the priority table of scripts/iupac_steps.py)?
     E رقّم السلسلة (nmn)        tap the carbons of the parent chain in the order of the name (num / numAlt)
     F سباق الدقيقة (nmt)        60 seconds of A, one after the other; the best score is kept
     G تحدي اليوم (nmd)          5 questions that change every day (the same for everyone that day); today's score is kept
     H امتحان تجريبي (nmx)       10 questions (past exams, review, naming), then the score by family of compounds
   Storage: one key, pdorg3_games = { sprint: best of F, daily: [day, score of G] }. */
(() => {
  if (window.pdChemNames) return;
  const CSS = `.pdnm-fig{position:relative;margin:0 auto;max-width:100%}
  .pdnm-fig svg{position:absolute;inset:0;width:100%;height:100%;direction:ltr}
  .pdnm-fig .bd line{stroke:#cfe3d9;stroke-width:.07;stroke-linecap:round}
  .pdnm-fig .bd polygon{fill:#cfe3d9}
  .pdnm-fig text{font:600 .5px system-ui,sans-serif}
  .pdnm-fig .sb,.pdnm-fig .sp{font-size:.34px}
  .pdnm-fig .nm text{font:700 .4px system-ui,sans-serif;fill:#facc15}
  .pdnm-fig .hb{stroke:rgba(250,204,21,.5);stroke-width:.42;stroke-linecap:round}
  .pdnm-fig .ha{fill:rgba(250,204,21,.35)}
  html.pd-light .pdnm-fig .bd line{stroke:#1f3b2f} html.pd-light .pdnm-fig .bd polygon{fill:#1f3b2f} html.pd-light .pdnm-fig .nm text{fill:#b45309}
  .pdnm-at{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2px dashed transparent;background:transparent;padding:0;cursor:pointer;touch-action:manipulation}
  .pdnm-at:hover,.pdnm-at:focus-visible{border-color:var(--pd-accent);outline:none}
  .pdnm-at[disabled]{cursor:default;border-color:transparent}
  .pdnm-at.no{border:2px solid #fb7185;background:rgba(251,113,133,.18)}
  .pdnm-box{border-radius:16px;border:1px solid var(--pd-line);background:rgba(255,255,255,.025);padding:8px 10px}
  html.pd-light .pdnm-box{background:#fff}
  .pdnm-name{font-size:18px;font-weight:700;direction:ltr;text-align:center;padding:6px 0;word-break:break-word}
  .pdnm-name.bad{color:#fb7185;text-decoration:line-through;text-decoration-thickness:2px}
  .pdnm-nw{white-space:nowrap}
  .pdnm-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .pdnm-pick{display:flex;flex-direction:column;gap:4px;align-items:stretch;padding:4px;border-radius:18px;border:2px solid var(--pd-line-2);background:transparent;color:inherit;cursor:pointer}
  .pdnm-pick .pdnm-box{border:0;padding:4px}
  .pdnm-pick .pdnm-fig{max-height:150px}
  .pdnm-pick small{font-size:12px;color:var(--pd-muted);direction:ltr;text-align:center;word-break:break-word}
  .pdnm-pick:hover:not([disabled]){border-color:var(--pd-accent)}
  .pdnm-pick.ok{border-color:#34d399;background:rgba(52,211,153,.1)}
  .pdnm-pick.no{border-color:#fb7185;background:rgba(251,113,133,.1)}`;
  let cssDone = false;
  const ROUND = 8;

  window.pdChemNames = (X, h) => {
    const TR = X.G('TRAIN', {});
    const ERR = (TR.names && TR.names.err) || null;
    if (!ERR) return null;
    if (!cssDone) { cssDone = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    const { esc, shuffle } = X;
    const en = (t) => `<bdi dir="ltr">${esc(t)}</bdi>`;
    // a name inside an Arabic explanation: its own direction, and it does not break at its hyphens (2-methyl at a line end)
    const tx = (t) => X.md(t).replace(/⁨([^⁩]*)⁩/g, '<bdi dir="ltr" class="pdnm-nw">$1</bdi>');
    const NUMQ = X.MOLS.filter((m) => m.numq && m.g && m.num);
    const ERRQ = [];
    X.MOLS.forEach((m) => { if (m.g && m.nm) m.nm.wrong.forEach((w) => ERRQ.push([m, w])); });
    const TRG = TR.groups || [], FAMS = X.C.extraCh || [];
    const NAMEQ = X.PAST.filter((q) => q.src === 'n' && X.byId(q.mol));
    const DRAW = X.MOLS.filter((m) => m.g);
    const GKEY = 'pdorg3_games';
    const loadG = () => { try { return JSON.parse(localStorage.getItem(GKEY)) || {}; } catch (e) { return {}; } };
    const saveG = (o) => { try { localStorage.setItem(GKEY, JSON.stringify(Object.assign(loadG(), o))); } catch (e) { /* storage blocked */ } };
    const DAY = () => Math.floor((Date.now() + 2 * 36e5) / 864e5);   // the day in Palestine (UTC+2)
    const famName = (ch) => (FAMS.find((f) => f[0] === ch) || [])[1] || '';
    let run = null;   // { kind, qs, i, ok, ... }

    /* the drawing with a tap target on every heavy atom: the box keeps the svg's own proportions, so the buttons sit on the atoms */
    function fig(m, lab, hl, taps) {
      const M = X.prep(m);
      const svg = X.svg2d(M, hl || null, null, lab ? { lab } : null);
      const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1];
      if (!vb) return '';
      const [vx, vy, vw, vh] = vb.split(' ').map(Number);
      const nh = m.g.xy.length / 2;
      const btns = taps ? Array.from({ length: nh }, (_, i) => {
        const x = ((m.g.xy[i * 2] - vx) / vw) * 100, y = ((-m.g.xy[i * 2 + 1] - vy) / vh) * 100;
        return `<button type="button" class="pdnm-at${taps.bad === i ? ' no' : ''}" data-nmat="${i}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" aria-label="ذرة ${M.sym[i]} رقم ${i + 1}"${taps.off || (lab && lab[i]) ? ' disabled' : ''}></button>`;
      }).join('') : '';
      const maxH = 300;   // a tall molecule gets narrower, so the whole drawing fits on a phone screen
      return `<div class="pdnm-box"><div class="pdnm-fig" style="aspect-ratio:${vw.toFixed(2)}/${vh.toFixed(2)};width:min(100%,${(maxH * vw / vh).toFixed(0)}px)">${svg}${btns}</div></div>`;
    }

    /* ---------- رقّم السلسلة ---------- */
    const orders = (m) => [m.num].concat(m.numAlt || []);
    function startNum() {
      run = { kind: 'nmn', qs: shuffle(NUMQ).slice(0, ROUND), i: 0, ok: 0, taps: [], done: false, bad: -1, wrongs: 0 };
      drawNum();
    }
    function drawNum() {
      if (run.i >= run.qs.length) return endRun();
      const m = run.qs[run.i], n = m.num.length;
      const lab = {}; run.taps.forEach((a, k) => { lab[a] = String(k + 1); });
      const hl = run.done ? new Set(run.taps) : null;
      X.body().innerHTML = `${h.back}${h.prog(run.i, run.qs.length, run.ok)}
        <div class="pdmc-q"><p>رقّم السلسلة الأم</p><div class="pdnm-name">${esc(m.en)}</div><p>اضغط على كربونات السلسلة الأم بالترتيب: 1، 2، 3… لحد ${n}. ${run.taps.length ? `<b>ضغطت ${run.taps.length} من ${n}</b>` : ''}</p></div>
        ${fig(m, lab, hl, { off: run.done, bad: run.bad })}
        <div id="pdnmFb" aria-live="polite">${run.done ? feedbackNum(m) : `<div class="pdmc-row"><button type="button" class="pdmc-tg" data-nmact="undo" ${run.taps.length ? '' : 'disabled'}>تراجع خطوة</button><button type="button" class="pdmc-tg" data-nmact="show">ورجيني الحل</button></div>`}</div>`;
    }
    function feedbackNum(m) {
      const good = run.ok > run.okBefore;
      const why = m.nm ? m.nm.why : '';
      return `<div class="pdmc-fb ${good ? 'ok' : 'no'}"><h3>${good ? 'صح! 👏' : run.gaveUp ? 'هيك الترقيم' : 'مش هيك'}</h3>
        ${good ? '' : `<p>الترقيم الصح ظاهر على الرسمة.${run.badWhy ? ' ' + esc(run.badWhy) : ''}</p>`}<p>${tx(why)}</p>
        <div class="row"><button type="button" class="pdmc-btn main" data-nmact="next">${run.i < run.qs.length - 1 ? 'التالي' : 'شوف النتيجة'}</button><button type="button" class="pdmc-btn" data-go3d="${esc(m.id)}">شوفه بالـ 3D</button></div></div>`;
    }
    function tapNum(a) {
      if (!run || run.kind !== 'nmn' || run.done) return;
      const m = run.qs[run.i], k = run.taps.length;
      const fits = orders(m).filter((o) => run.taps.every((t, j) => o[j] === t));
      const ok = fits.filter((o) => o[k] === a);
      run.bad = -1;
      if (!ok.length) {
        // wrong atom: say what kind of wrong, then show the right numbering
        const inChain = m.num.includes(a);
        run.badWhy = !inChain ? 'هالذرة مش من السلسلة الأم.' : k === 0 ? 'البداية من الطرف التاني بتعطي أرقام أصغر.' : 'السلسلة لازم تكمل ذرة جنب ذرة.';
        run.okBefore = run.ok; run.done = true; run.taps = fits[0] ? fits[0].slice() : m.num.slice(); run.bad = a;
        return drawNum();
      }
      run.taps.push(a);
      if (run.taps.length === m.num.length) { run.okBefore = run.ok; run.ok++; run.done = true; }
      drawNum();
    }

    /* ---------- شو الغلط بالاسم؟ ---------- */
    const KINDS = Object.keys(ERR);
    function startErr() {
      // one wrong name per molecule per round, so a round shows eight different molecules
      const seen = new Set(), qs = [];
      shuffle(ERRQ).forEach((x) => { if (!seen.has(x[0].id) && qs.length < ROUND) { seen.add(x[0].id); qs.push(x); } });
      run = { kind: 'nme', qs: qs.map(([m, w]) => ({ m, w, o: shuffle([w[1]].concat(shuffle(KINDS.filter((k) => k !== w[1])).slice(0, 3))) })), i: 0, ok: 0, answered: -1 };
      drawErr();
    }
    function drawErr() {
      if (run.i >= run.qs.length) return endRun();
      const q = run.qs[run.i], m = q.m, a = run.answered;
      X.body().innerHTML = `${h.back}${h.prog(run.i, run.qs.length, run.ok)}
        <div class="pdmc-q"><p>واحد كتب هالاسم للمركّب:</p><div class="pdnm-name bad">${esc(q.w[0])}</div><p>شو الغلط فيه؟</p></div>
        ${fig(m, null, null, null)}
        <div class="pdmc-opts">${q.o.map((k) => `<button type="button" class="pdmc-opt${a >= 0 ? (k === q.w[1] ? ' ok' : q.o[a] === k ? ' no' : '') : ''}" data-nmerr="${q.o.indexOf(k)}" ${a >= 0 ? 'disabled' : ''}>${esc(ERR[k])}</button>`).join('')}</div>
        <div id="pdnmFb" aria-live="polite">${a >= 0 ? `<div class="pdmc-fb ${q.o[a] === q.w[1] ? 'ok' : 'no'}"><h3>${q.o[a] === q.w[1] ? 'صح! 👏' : 'مش هيك'}</h3><p>${tx(q.w[2])}</p>
          <p>الاسم الصح: ${en(m.en)}${m.nm.alt.length ? ` · وبيصح كمان: ${m.nm.alt.slice(0, 2).map(en).join('، ')}` : ''}</p>
          <div class="row"><button type="button" class="pdmc-btn main" data-nmact="next">${run.i < run.qs.length - 1 ? 'التالي' : 'شوف النتيجة'}</button><button type="button" class="pdmc-btn" data-go3d="${esc(m.id)}">شوفه بالـ 3D</button></div></div>` : ''}</div>`;
    }
    function answerErr(k) {
      if (!run || run.kind !== 'nme' || run.answered >= 0) return;
      const q = run.qs[run.i];
      run.answered = k;
      if (q.o[k] === q.w[1]) run.ok++;
      drawErr();
      const nb = X.root.querySelector('[data-nmact=next]'); nb && nb.scrollIntoView({ block: 'nearest', behavior: X.reduced() ? 'auto' : 'smooth' });
    }

    /* ---------- A, F, G, H: a question with four answers ---------- */
    const fromPast = (q) => ({ pre: q.src === 'n' ? 'شو اسم هالمركّب؟' : '', q: q.src === 'n' ? '' : q.q, mol: q.mol, pic: q.pic, o: q.o, c: Array.isArray(q.c) ? q.c[0] : q.c, why: q.why, ch: q.ch, en: true });
    function seeded(seed) { let x = seed % 2147483647; if (x <= 0) x += 2147483646; return () => (x = (x * 16807) % 2147483647) / 2147483647; }
    function pickDaily() {
      const r = seeded(DAY() * 7919), pool = X.PAST.filter((q) => !q.pic).slice().sort((a, b) => (a.src + a.n).localeCompare(b.src + b.n));
      const out = [];
      while (out.length < 5 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
      return out.map(fromPast);
    }
    function pickExam() {
      const by = (s) => shuffle(X.PAST.filter((q) => q.src === s));
      return shuffle(by('x').slice(0, 3).concat(by('q').slice(0, 3), by('n').slice(0, 4))).map(fromPast);
    }
    /* D: which group takes the end of the name */
    function groupQ(m) {
      const lab = (g) => (g ? `${esc(g[1])} · ${en(g[3])}` : 'ما في: كلها بادئات');   // html: the suffix keeps its hyphen in front
      const right = m.pg ? TRG.find((g) => g[0] === m.pg) : null;
      const near = TRG.filter((g) => g !== right && (m.gs || []).includes(g[0]));
      const others = shuffle(TRG.filter((g) => g !== right && !near.includes(g)));
      let o = [right].concat(near, right ? [null] : [], others).filter((g, k, arr) => arr.indexOf(g) === k).slice(0, 4);
      if (!o.includes(right)) o[3] = right;
      o = shuffle(o);
      const st = m.st && m.st[1] ? m.st[1][0] : (m.nm ? m.nm.why : '');
      return { pre: 'مين بياخد آخر الاسم؟', q: '', mol: m.id, hide: 1, o: o.map(lab), html: 1, c: o.indexOf(right), why: st, ch: m.fam, en: false };
    }
    function startQ(kind) {
      let qs;
      if (kind === 'nmq') qs = shuffle(NAMEQ).slice(0, ROUND).map(fromPast);
      else if (kind === 'nmt') qs = shuffle(NAMEQ).map(fromPast);
      else if (kind === 'nmd') qs = pickDaily();
      else if (kind === 'nmx') qs = pickExam();
      else {   // nmg: two in three with a group, one in three without
        const w = shuffle(DRAW.filter((m) => m.pg)), wo = shuffle(DRAW.filter((m) => !m.pg && m.st));
        qs = shuffle(w.slice(0, 6).concat(wo.slice(0, 2))).map(groupQ);
      }
      run = { kind, qs, i: 0, ok: 0, answered: -1, streak: 0, per: {} };
      if (kind === 'nmt') { run.end = Date.now() + 60000; tick(); }
      drawQ();
    }
    function tick() {
      clearInterval(run && run.tm);
      const r = run;
      r.tm = setInterval(() => {
        if (run !== r || !X.isOpen()) { clearInterval(r.tm); return; }
        const left = Math.max(0, Math.ceil((r.end - Date.now()) / 1000)), el = X.root.querySelector('#pdnmT');
        if (!el) { clearInterval(r.tm); return; }
        el.textContent = left;
        if (left <= 0) { clearInterval(r.tm); endRun(); }
      }, 250);
    }
    function drawQ() {
      if (run.i >= run.qs.length) return endRun();
      const q = run.qs[run.i], a = run.answered, m = q.mol && X.byId(q.mol), timed = run.kind === 'nmt';
      const top = timed ? `<div class="pdmc-prog"><span>⏱ <b id="pdnmT"><bdi dir="ltr">${Math.max(0, Math.ceil((run.end - Date.now()) / 1000))}</bdi></b> ثانية</span><span>✓ <bdi dir="ltr">${run.ok}</bdi></span><span>🔥 <bdi dir="ltr">${run.streak}</bdi></span></div>`
        : h.prog(run.i, run.qs.length, run.ok);
      X.body().innerHTML = `${h.back}${top}
        <div class="pdmc-q">${q.pre ? `<p>${esc(q.pre)}</p>` : ''}${q.q ? `<div class="pdmc-qen">${esc(q.q)}</div>` : ''}</div>
        ${q.pic ? `<figure class="pdmc-pic"><img src="${esc(q.pic)}" alt="الرسمة من الامتحان" loading="lazy" decoding="async"></figure>` : ''}
        ${m && m.g ? fig(m, null, null, null) : ''}
        <div class="pdmc-opts${q.en ? ' en' : ''}${q.o.length === 2 ? ' two' : ''}">${q.o.map((o, k) => `<button type="button" class="pdmc-opt${a >= 0 ? (k === q.c ? ' ok' : k === a ? ' no' : '') : ''}" data-nmq="${k}" ${a >= 0 ? 'disabled' : ''}>${q.html ? o : esc(o)}</button>`).join('')}</div>
        <div id="pdnmFb" aria-live="polite">${a >= 0 && !timed ? `<div class="pdmc-fb ${a === q.c ? 'ok' : 'no'}"><h3>${a === q.c ? 'صح! 👏' : 'مش هيك'}</h3>${q.why ? `<p>${tx(q.why)}</p>` : ''}
          <div class="row"><button type="button" class="pdmc-btn main" data-nmact="next">${run.i < run.qs.length - 1 ? 'التالي' : 'شوف النتيجة'}</button>${m ? `<button type="button" class="pdmc-btn" data-go3d="${esc(m.id)}">افتحه بالورشة</button>` : ''}</div></div>` : ''}</div>`;
    }
    function answerQ(k) {
      if (!run || run.answered >= 0 || !run.qs[run.i]) return;
      const q = run.qs[run.i], ok = k === q.c;
      run.answered = k;
      if (ok) { run.ok++; run.streak++; } else run.streak = 0;
      const f = run.per[q.ch] || (run.per[q.ch] = [0, 0]); f[1]++; if (ok) f[0]++;
      drawQ();
      if (run.kind === 'nmt') { const r = run; setTimeout(() => { if (run === r && Date.now() < r.end) { r.i++; r.answered = -1; drawQ(); } }, ok ? 450 : 900); return; }
      const nb = X.root.querySelector('[data-nmact=next]'); nb && nb.scrollIntoView({ block: 'nearest', behavior: X.reduced() ? 'auto' : 'smooth' });
    }

    /* ---------- B: the name, four drawings ---------- */
    function startBuild() {
      // stereoisomers are left out: their drawings differ only by a wedge, so «which drawing» would be a trap, not a naming question
      const flat = DRAW.filter((x) => x.fam !== 'stereo');
      const qs = shuffle(flat.filter((m) => m.st || m.numq)).slice(0, ROUND).map((m) => {
        const heavy = (x) => x.g.xy.length / 2;
        const other = shuffle(flat.filter((x) => x.id !== m.id)).sort((x, y) => ((x.f === m.f ? 0 : x.fam === m.fam ? 1 : 2) - (y.f === m.f ? 0 : y.fam === m.fam ? 1 : 2)) || (Math.abs(heavy(x) - heavy(m)) - Math.abs(heavy(y) - heavy(m))));
        const o = shuffle([m].concat(other.slice(0, 3)));
        return { m, o, c: o.indexOf(m) };
      });
      run = { kind: 'nmb', qs, i: 0, ok: 0, answered: -1 };
      drawBuild();
    }
    function drawBuild() {
      if (run.i >= run.qs.length) return endRun();
      const q = run.qs[run.i], a = run.answered;
      X.body().innerHTML = `${h.back}${h.prog(run.i, run.qs.length, run.ok)}
        <div class="pdmc-q"><p>أي رسمة هي هالمركّب؟</p><div class="pdnm-name">${esc(q.m.en)}</div></div>
        <div class="pdnm-grid">${q.o.map((x, k) => `<button type="button" class="pdnm-pick${a >= 0 ? (k === q.c ? ' ok' : k === a ? ' no' : '') : ''}" data-nmb="${k}" ${a >= 0 ? 'disabled' : ''} aria-label="الرسمة ${k + 1}">${fig(x, a >= 0 && k === q.c && x.num ? Object.fromEntries(x.num.map((at, j) => [at, String(j + 1)])) : null, null, null)}${a >= 0 && k !== q.c ? `<small>${en(x.en)}</small>` : ''}</button>`).join('')}</div>
        <div id="pdnmFb" aria-live="polite">${a >= 0 ? `<div class="pdmc-fb ${a === q.c ? 'ok' : 'no'}"><h3>${a === q.c ? 'صح! 👏' : 'مش هيك'}</h3><p>${tx(q.m.nm ? q.m.nm.why : '')}</p>
          <div class="row"><button type="button" class="pdmc-btn main" data-nmact="next">${run.i < run.qs.length - 1 ? 'التالي' : 'شوف النتيجة'}</button><button type="button" class="pdmc-btn" data-go3d="${esc(q.m.id)}">افتحه بالورشة</button></div></div>` : ''}</div>`;
    }
    function answerBuild(k) {
      if (!run || run.kind !== 'nmb' || run.answered >= 0) return;
      run.answered = k; if (k === run.qs[run.i].c) run.ok++;
      drawBuild();
      const nb = X.root.querySelector('[data-nmact=next]'); nb && nb.scrollIntoView({ block: 'nearest', behavior: X.reduced() ? 'auto' : 'smooth' });
    }

    function endRun() {
      clearInterval(run.tm);
      const k = run.kind, n = k === 'nmt' ? run.i + (run.answered >= 0 ? 1 : 0) : run.qs.length, pct = run.ok / Math.max(1, n);
      let extra = '';
      if (k === 'nmt') { const best = loadG().sprint || 0; if (run.ok > best) saveG({ sprint: run.ok }); extra = `<p>${run.ok > best ? 'أعلى نتيجة إلك لهلأ 🏆' : `أعلى نتيجة إلك: <bdi dir="ltr">${best}</bdi>`}</p>`; }
      if (k === 'nmd') { saveG({ daily: [DAY(), run.ok] }); extra = '<p>بكرا في 5 أسئلة جداد.</p>'; }
      if (k === 'nmx') {
        const per = Object.keys(run.per).sort((a, b) => run.per[a][0] / run.per[a][1] - run.per[b][0] / run.per[b][1]);
        extra = `<section class="pdmc-sec" style="width:100%;text-align:start"><h3>نتيجتك بكل نوع</h3><ul>${per.map((c) => `<li>${esc(famName(c) || 'أسئلة عامة')}: <bdi dir="ltr">${run.per[c][0]} / ${run.per[c][1]}</bdi>${run.per[c][0] < run.per[c][1] && c ? ` <button type="button" class="pdmc-tg" data-go3d="${esc((X.MOLS.find((m) => m.fam === c) || {}).id || '')}">تدرّب بالورشة</button>` : ''}</li>`).join('')}</ul></section>`;
      }
      const msg = pct === 1 ? 'ممتاز! كلها صح 🏆' : pct >= 0.7 ? 'حلو كتير' : pct >= 0.4 ? 'مش بطّال، راجع القواعد وجرّب كمان' : 'اقرأ القواعد أول، وبعدين ارجع';
      X.body().innerHTML = `${h.back}<div class="pdmc-end"><div class="big"><bdi dir="ltr">${run.ok} / ${n}</bdi></div><p>${k === 'nmt' ? `${run.ok} اسم صح بدقيقة` : msg}</p>${extra}
        <div class="row">${k === 'nmd' ? '' : `<button type="button" class="pdmc-btn main" data-tr="${k}">جولة جديدة</button>`}<button type="button" class="pdmc-btn" data-trch="rules">افتح القواعد</button></div></div>`;
      run = null;
    }

    const GAMES = [
      ['nmq', 'A', 'سمّي المركّب', 'شوف الرسمة واختار الاسم الصح', () => [`${NAMEQ.length} مركّب`], () => NAMEQ.length >= 4],
      ['nmb', 'B', 'اختار التركيب', 'معك الاسم، لاقي رسمته من أربعة', () => ['8 أسئلة'], () => DRAW.length >= 4],
      ['nme', 'C', 'شو الغلط بالاسم؟', 'اسم غلط لمركّب مرسوم: الترقيم؟ السلسلة؟ الأبجدية؟', () => [`${ERRQ.length} اسم غلط`], () => ERRQ.length > 0],
      ['nmg', 'D', 'المجموعة الرئيسية', 'مين بياخد آخر الاسم؟', () => ['8 أسئلة'], () => TRG.length > 0 && DRAW.some((m) => m.pg)],
      ['nmn', 'E', 'رقّم السلسلة', 'اضغط على كربونات السلسلة الأم بالترتيب: 1، 2، 3…', () => [`${NUMQ.length} مركّب`], () => NUMQ.length > 0],
      ['nmt', 'F', 'سباق الدقيقة', '60 ثانية: أكبر عدد أسماء صح', () => { const b = loadG().sprint; return [b ? `أعلى نتيجة: ${b}` : 'دقيقة وحدة']; }, () => NAMEQ.length >= 4],
      ['nmd', 'G', 'تحدي اليوم', '5 أسئلة بتتغير كل يوم', () => { const d = loadG().daily; return [d && d[0] === DAY() ? `خلصته اليوم: ${d[1]} / 5` : 'جديد اليوم']; }, () => X.PAST.length >= 5],
      ['nmx', 'H', 'امتحان تجريبي', '10 أسئلة، ونتيجتك بكل نوع مركّبات', () => ['10 أسئلة'], () => X.PAST.length >= 10]
    ].filter((g) => g[5]());
    const has = (k) => GAMES.some((g) => g[0] === k);
    const start = (k) => {
      if (!has(k)) return false;
      if (k === 'nmn') startNum(); else if (k === 'nme') startErr(); else if (k === 'nmb') startBuild(); else startQ(k);
      return true;
    };
    const redrawRun = () => { if (run.kind === 'nmn') drawNum(); else if (run.kind === 'nme') drawErr(); else if (run.kind === 'nmb') drawBuild(); else drawQ(); };
    return {
      lead: 'ثمان ألعاب على مركّبات الورشة، وكل اسم فيها انفحص إنه بيطابق الرسمة.',
      has: () => GAMES.length > 0,
      count: () => GAMES.length,
      cards: (card) => GAMES.map(([k, l, b, t, meta]) => card(k, l, b, t, meta())).join(''),
      start,
      redraw: (view) => { if (!has(view)) return false; if (run && run.kind === view) { if (run.kind === 'nmt' && Date.now() >= run.end) endRun(); else redrawRun(); } else start(view); return true; },
      click: (t, d) => {
        if (d.nmat !== undefined) { tapNum(+d.nmat); return true; }
        if (d.nmerr !== undefined) { answerErr(+d.nmerr); return true; }
        if (d.nmq !== undefined) { answerQ(+d.nmq); return true; }
        if (d.nmb !== undefined) { answerBuild(+d.nmb); return true; }
        const a = d.nmact; if (!a || !run) return false;
        if (a === 'undo' && run.kind === 'nmn' && !run.done) { run.taps.pop(); drawNum(); }
        else if (a === 'show' && run.kind === 'nmn' && !run.done) { run.okBefore = run.ok; run.gaveUp = true; run.taps = run.qs[run.i].num.slice(); run.done = true; run.badWhy = ''; drawNum(); }
        else if (a === 'next') {
          run.i++; run.taps = []; run.done = false; run.bad = -1; run.badWhy = ''; run.gaveUp = false; run.answered = -1;
          redrawRun();
          X.root.scrollTop = 0;
        }
        return true;
      }
    };
  };
})();
