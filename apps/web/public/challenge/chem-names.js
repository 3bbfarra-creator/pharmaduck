/* PharmaDuck — ألعاب التسمية بتبويب «تدريب» (2026-12-07), for الكيمياء العضوية (3): التسمية.
   Loaded before chem-train.js; chem-train.js calls window.pdChemNames(X, h) once per subject and adds these cards
   when the subject's TRAIN data has names (organic3-train.js):
     رقّم السلسلة (nmn)  the 2D drawing of a molecule; tap the carbons of the parent chain in the order of the name (1, 2, 3 …).
                          Every tap is checked straight away against the numbering of the name (num) and the numberings that
                          give the same name (numAlt: symmetric chains and rings), so a wrong start is caught at once.
     شو الغلط بالاسم؟ (nme) a wrong name for the drawn molecule (nm.wrong); pick what kind of mistake it is
                          (chain / numbering / alphabet / di-tri / which group ends the name / …), then see why and the right name.
   Molecules, names and numberings come from organic3-data.js (scripts/pack-iupac.py, every name checked with OPSIN).
   Nothing is saved (no new storage key). */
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
  .pdnm-name.bad{color:#fb7185;text-decoration:line-through;text-decoration-thickness:2px}`;
  let cssDone = false;
  const ROUND = 8;

  window.pdChemNames = (X, h) => {
    const TR = X.G('TRAIN', {});
    const ERR = (TR.names && TR.names.err) || null;
    if (!ERR) return null;
    if (!cssDone) { cssDone = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    const { esc, shuffle } = X;
    const en = (t) => `<bdi dir="ltr">${esc(t)}</bdi>`;
    const NUMQ = X.MOLS.filter((m) => m.numq && m.g && m.num);
    const ERRQ = [];
    X.MOLS.forEach((m) => { if (m.g && m.nm) m.nm.wrong.forEach((w) => ERRQ.push([m, w])); });
    let run = null;   // { kind: 'nmn' | 'nme', qs, i, ok, ... }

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
        ${good ? '' : `<p>الترقيم الصح ظاهر على الرسمة.${run.badWhy ? ' ' + esc(run.badWhy) : ''}</p>`}<p>${esc(why)}</p>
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
        <div id="pdnmFb" aria-live="polite">${a >= 0 ? `<div class="pdmc-fb ${q.o[a] === q.w[1] ? 'ok' : 'no'}"><h3>${q.o[a] === q.w[1] ? 'صح! 👏' : 'مش هيك'}</h3><p>${esc(q.w[2])}</p>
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

    function endRun() {
      const n = run.qs.length, pct = run.ok / Math.max(1, n), k = run.kind;
      const msg = pct === 1 ? 'ممتاز! كلها صح 🏆' : pct >= 0.7 ? 'حلو كتير' : pct >= 0.4 ? 'مش بطّال، راجع الشرح وجرّب كمان' : 'اقرأ شرح الترقيم أول، وبعدين ارجع';
      X.body().innerHTML = `${h.back}<div class="pdmc-end"><div class="big"><bdi dir="ltr">${run.ok} / ${n}</bdi></div><p>${msg}</p>
        <div class="row"><button type="button" class="pdmc-btn main" data-tr="${k}">جولة جديدة</button><button type="button" class="pdmc-btn" data-trch="${k === 'nmn' ? 'alkanes' : 'poly'}">افتح الشرح</button></div></div>`;
      run = null;
    }

    return {
      has: () => NUMQ.length > 0 || ERRQ.length > 0,
      count: () => (NUMQ.length ? 1 : 0) + (ERRQ.length ? 1 : 0),
      cards: (card) => `${NUMQ.length ? card('nmn', 'ترقيم', 'رقّم السلسلة', 'اضغط على كربونات السلسلة الأم بترتيب الاسم: 1، 2، 3…', [`${NUMQ.length} مركّب`]) : ''}
        ${ERRQ.length ? card('nme', 'أغلاط', 'شو الغلط بالاسم؟', 'اسم غلط لمركّب مرسوم: الترقيم؟ السلسلة؟ الأبجدية؟', [`${ERRQ.length} اسم غلط`]) : ''}`,
      start: (k) => { if (k === 'nmn') { startNum(); return true; } if (k === 'nme') { startErr(); return true; } return false; },
      redraw: (view) => { if (view !== 'nmn' && view !== 'nme') return false; if (run && run.kind === view) { if (view === 'nmn') drawNum(); else drawErr(); } else if (view === 'nmn') startNum(); else startErr(); return true; },
      click: (t, d) => {
        if (d.nmat !== undefined) { tapNum(+d.nmat); return true; }
        if (d.nmerr !== undefined) { answerErr(+d.nmerr); return true; }
        const a = d.nmact; if (!a || !run) return false;
        if (a === 'undo' && run.kind === 'nmn' && !run.done) { run.taps.pop(); drawNum(); }
        else if (a === 'show' && run.kind === 'nmn' && !run.done) { run.okBefore = run.ok; run.gaveUp = true; run.taps = run.qs[run.i].num.slice(); run.done = true; run.badWhy = ''; drawNum(); }
        else if (a === 'next') {
          run.i++; run.taps = []; run.done = false; run.bad = -1; run.badWhy = ''; run.gaveUp = false; run.answered = -1;
          if (run.kind === 'nmn') drawNum(); else drawErr();
          X.root.scrollTop = 0;
        }
        return true;
      }
    };
  };
})();
