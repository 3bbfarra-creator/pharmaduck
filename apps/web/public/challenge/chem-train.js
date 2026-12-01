/* PharmaDuck — قسم «تدريب» of the chemistry pages (الكيمياء الدوائية، العضوية 1 و2). Loaded before medchem.js, which calls
   window.pdChemTrain(ctx) once per subject and shows the tab when has() is true. Cards:
   أخطائي (spaced review 1 / 3 / 7 days) · امتحان تجريبي (20 or 40 questions, one minute each) · R أو S؟ (3D, CIP priorities)
   · أسئلة الجسر (a medicinal-chemistry fact answered with organic chemistry, chem-bridge.js) · اسأل الدكتور («بحاجة تأكيد» list).
   Data: window.PD_<SUBJ>_TRAIN = { rs: [molecule ids for the R/S trainer] } (medchem-train.js…), window.PD_CHEM_BRIDGE.
   Storage: one new key, pdchem_review = { "<subject>|<question key>": [box 1-3, due day] }. */
(() => {
  if (window.pdChemTrain) return;
  const RKEY = 'pdchem_review';
  const DAY = 864e5, today = () => Math.floor(Date.now() / DAY);
  const GAP = [0, 3, 7];   // box 1 → right → box 2 in 3 days → right → box 3 in 7 days → right → learnt (removed)
  const EL_AR = { H: 'هيدروجين', C: 'كربون', N: 'نيتروجين', O: 'أكسجين', F: 'فلورين', P: 'فوسفور', S: 'كبريت', Cl: 'كلور', Br: 'بروم', I: 'يود' };
  const CSS = `.pdmc-opt[aria-pressed=true]{border-color:var(--pd-accent);background:var(--pd-glass-2);font-weight:600}
  .pdtr-d{padding:10px 0;border-top:1px solid var(--pd-line);display:flex;flex-direction:column;gap:6px;line-height:1.7}
  .pdtr-d summary{cursor:pointer;font-weight:600;min-height:32px}
  .pdtr-d p{font-size:14px}`;
  let cssDone = false;

  function loadR() { try { return JSON.parse(localStorage.getItem(RKEY)) || {}; } catch (e) { return {}; } }
  function saveR(r) { try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) { /* storage blocked: the list just isn't kept */ } }

  window.pdChemTrain = (X) => {
    const { SID, esc, md, shuffle } = X;
    if (!cssDone) { cssDone = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    const TR = X.G('TRAIN', {});
    const BRIDGE = (window.PD_CHEM_BRIDGE || []).filter((b) => (SID === 'med' ? b.med : b.org && b.org.s === SID));
    const keyOf = (q) => (q.bid ? 'b' + q.bid : 'p' + (q.src || 'a') + q.n);
    const qByKey = {};
    X.PAST.forEach((q) => { qByKey[keyOf(q)] = q; });
    const BQ = BRIDGE.map((b) => {   // the options are written with the right one first: mix them once per page load
      const ord = shuffle(b.o.map((_, i) => i));
      return { ...b, o: ord.map((i) => b.o[i]), c: ord.indexOf(b.c), bid: b.id, n: b.id, ch: SID === 'med' ? b.med : b.org.ch, sl: [] };
    });
    BQ.forEach((q) => { qByKey[keyOf(q)] = q; });
    const chName = (id) => { const c = X.NOTES.find((x) => x.id === id); return c ? c.t : ((X.C.extraCh.find((x) => x[0] === id) || [])[1] || id); };

    /* R/S: [molecule, centre] pairs */
    const rsList = [];
    (TR.rs || []).forEach((id) => { const m = X.byId(id); if (m && m.rs) m.rs.forEach((c) => rsList.push([m, c])); });
    const ASK = X.PAST.filter((q) => q.chk).concat(BQ.filter((q) => q.chk));

    let view = '', run = null, tick = 0;   // view: '' (cards) | rev | exam | rs | br | ask

    /* ---------- spaced review ---------- */
    const mine = () => { const r = loadR(), out = []; for (const k of Object.keys(r)) { const [s, qk] = k.split('|'); if (s === SID && qByKey[qk]) out.push([qk, r[k]]); } return out; };
    function mark(q, ok, review) {
      const r = loadR(), k = SID + '|' + keyOf(q);
      if (!ok) r[k] = [1, today() + 1];
      else if (review && r[k]) { const b = r[k][0]; if (b >= 3) delete r[k]; else r[k] = [b + 1, today() + GAP[b]]; } else return;
      saveR(r);
    }

    /* ---------- cards ---------- */
    function cards() {
      const all = mine(), due = all.filter(([, v]) => v[1] <= today()).length;
      const card = (k, small, b, txt, meta) => `<button type="button" class="pdmc-ch" data-tr="${k}"><small>${small}</small><b>${b}</b><small>${txt}</small>${meta ? `<span class="meta">${meta.map((x) => `<span>${x}</span>`).join('')}</span>` : ''}</button>`;
      X.body().innerHTML = `<p class="pdmc-lead">تمارين على نفس أسئلة المادة وجزيئاتها. الأسئلة اللي بتغلط فيها هون أو بالأسئلة السابقة بتنضاف لـ «أخطائي» وبترجعلك بعد يوم، وبعدين 3 أيام، وبعدين أسبوع.</p>
        <div class="pdmc-chs">
          ${card('rev', 'مراجعة', 'أخطائي', all.length ? 'الأسئلة اللي غلطت فيها، بمواعيد مراجعة' : 'لسا ما في أخطاء. حلّ أسئلة وبتبين هون', all.length ? [`${due} مستحق اليوم`, `${all.length} بالقائمة`] : null)}
          ${card('exam', 'امتحان', 'امتحان تجريبي', 'أسئلة عشوائية من كل الفصول، دقيقة لكل سؤال، والنتيجة بتطلع بالآخر', [X.PAST.length >= 40 ? '20 أو 40 سؤال' : '20 سؤال'])}
          ${rsList.length ? card('rs', '3D', 'R أو S؟', 'لفّ الجزيء وحدد شكل المركز الكيرالي', [`${rsList.length} مركز كيرالي`]) : ''}
          ${BQ.length ? card('br', 'ربط', SID === 'med' ? 'أسئلة الجسر' : 'أسئلة الجسر مع الطبية', SID === 'med' ? 'سؤال من الطبية جوابه من العضوية' : 'وين بتستخدم هالفصل بالكيمياء الطبية', [`${BQ.length} سؤال`]) : ''}
          ${ASK.length ? card('ask', 'للدكتور', 'اسأل الدكتور', 'الأسئلة اللي جوابها بحاجة تأكيد، جاهزة للنسخ', [`${ASK.length} سؤال`]) : ''}
        </div>`;
    }

    /* ---------- a question (review and bridge runs: answer, explanation, next) ---------- */
    function qHtml(q) {
      const m = q.mol && X.byId(q.mol);
      return `<div class="pdmc-q"><p>${q.bid ? 'سؤال جسر' : `سؤال ${q.n} · ${esc(X.srcName(q))}`} · ${esc(chName(q.ch))}${q.o.length === 2 ? ' · صح أو غلط' : ''}</p><div class="pdmc-qen">${esc(q.q)}</div></div>
        ${q.pic ? `<figure class="pdmc-pic"><img src="${esc(q.pic)}" alt="الرسمة من الامتحان" loading="lazy" decoding="async"></figure>` : ''}
        ${m && m.g ? `<figure class="pdmc-2d" role="img" aria-label="التركيب">${X.svg2d(X.prep(m), null)}<small>${esc(m.ar)}</small></figure>` : ''}
        <div class="pdmc-opts en ${q.o.length === 2 ? 'two' : ''}">${q.o.map((o, k) => `<button type="button" class="pdmc-opt" data-tropt="${k}">${q.o.length > 2 ? String.fromCharCode(97 + k) + '. ' : ''}${esc(o)}</button>`).join('')}</div>`;
    }
    const prog = (i, n, ok, extra) => `<div class="pdmc-prog"><span>سؤال ${i + 1} من ${n}</span><div class="trk"><i style="width:${(i / n) * 100}%"></i></div><span>✓ <bdi dir="ltr">${ok}</bdi></span>${extra || ''}</div>`;
    const back = '<div class="pdmc-row"><button type="button" class="pdmc-tg" data-tract="cards">كل التمارين</button></div>';

    function startRun(kind, qs) { run = { kind, qs, i: 0, ok: 0, wrong: [], answered: false }; view = kind; draw(); }
    function drawRun() {
      if (run.i >= run.qs.length) return endRun();
      const q = run.qs[run.i];
      X.body().innerHTML = `${back}${prog(run.i, run.qs.length, run.ok)}${qHtml(q)}<div id="pdtrFb" aria-live="polite"></div>`;
      run.answered = false;
    }
    function answerRun(k) {
      if (run.answered) return;
      const q = run.qs[run.i], good = X.okSet(q), ok = good.includes(k);
      run.answered = true;
      X.root.querySelectorAll('[data-tropt]').forEach((b) => { const j = +b.dataset.tropt; b.disabled = true; if (good.includes(j)) b.classList.add('ok'); else if (j === k) b.classList.add('no'); });
      if (ok) run.ok++; else run.wrong.push(q);
      mark(q, ok, run.kind === 'rev');
      const link = q.bid ? X.goBox(SID === 'med' ? [{ s: q.org.s, ch: q.org.ch, l: q.org.l }] : [{ s: 'med', ch: q.med, l: q.medl }]) : '';
      const fb = X.root.querySelector('#pdtrFb');
      fb.innerHTML = `<div class="pdmc-fb ${ok ? 'ok' : 'no'}"><h3>${ok ? 'صح! 👏' : 'مش هيك'}</h3><p>${md(q.why)}</p>
        ${q.chk ? `<div class="pdmc-chk"><b>بحاجة تأكيد:</b> ${esc(q.chk)}</div>` : ''}
        ${q.sl && q.sl.length ? `<p class="pdmc-sl">من الشرائح: ${q.sl.map((x) => `<bdi dir="ltr">${x}</bdi>`).join('، ')}</p>` : ''}
        ${run.kind === 'rev' ? `<p class="pdmc-sl">${ok ? (loadR()[SID + '|' + keyOf(q)] ? 'بيرجعلك بعد ' + GAP[loadR()[SID + '|' + keyOf(q)][0] - 1] + ' أيام' : 'خلصت منه، طلع من القائمة') : 'بيرجعلك بكرا'}</p>` : ''}
        <div class="row"><button type="button" class="pdmc-btn main" data-tract="rnext">${run.i >= run.qs.length - 1 ? 'شوف النتيجة' : 'السؤال التالي'}</button>${q.bid ? '' : `<button type="button" class="pdmc-btn" data-trch="${esc(q.ch)}">افتح ملخص الفصل</button>`}</div></div>${link}`;
      const nb = X.root.querySelector('[data-tract=rnext]'); nb && nb.focus({ preventScroll: true });
      nb && nb.scrollIntoView({ block: 'nearest', behavior: X.reduced() ? 'auto' : 'smooth' });
    }
    function endRun() {
      const n = run.qs.length;
      X.body().innerHTML = `<div class="pdmc-end"><div class="big"><bdi dir="ltr">${run.ok} / ${n}</bdi></div>
        <p>${run.ok === n ? 'كلها صح 🏆' : run.kind === 'rev' ? 'الغلط رجع لأول القائمة، بيرجعلك بكرا' : 'الأسئلة اللي غلطت فيها انضافت لـ «أخطائي»'}</p>
        <div class="row">${run.kind === 'br' || run.kind === 'rs' ? `<button type="button" class="pdmc-btn main" data-tr="${run.kind}">جولة جديدة</button>` : ''}<button type="button" class="pdmc-btn" data-tract="cards">كل التمارين</button></div></div>`;
      run = null;
    }

    /* ---------- أخطائي ---------- */
    function drawRev() {
      const all = mine(), due = all.filter(([, v]) => v[1] <= today());
      if (!all.length) { X.body().innerHTML = `${back}<p class="pdmc-lead">القائمة فاضية. أي سؤال بتغلط فيه (بالأسئلة السابقة أو الامتحان التجريبي أو أسئلة الجسر) بينضاف هون.</p>`; return; }
      const box = [0, 0, 0, 0]; all.forEach(([, v]) => { box[v[0]]++; });
      X.body().innerHTML = `${back}<p class="pdmc-lead">${all.length} سؤال بالقائمة: ${box[1]} بالمرحلة الأولى (كل يوم)، ${box[2]} بالتانية (كل 3 أيام)، ${box[3]} بالتالتة (كل أسبوع). الجواب الصح بينقل السؤال للمرحلة اللي بعدها، والغلط بيرجعه للأولى.</p>
        <div class="pdmc-row">${due.length ? `<button type="button" class="pdmc-btn main" data-tract="revdue">راجع المستحق اليوم (${due.length})</button>` : '<p class="pdmc-lead">ما في شي مستحق اليوم 👌</p>'}
          <button type="button" class="pdmc-btn" data-tract="revall">راجعهم كلهم هلأ (${all.length})</button></div>`;
    }

    /* ---------- امتحان تجريبي ---------- */
    function startExam(n) {
      const qs = shuffle(X.PAST).slice(0, n);
      run = { kind: 'exam', qs, i: 0, ans: new Array(qs.length).fill(-1), end: Date.now() + qs.length * 60000 };
      view = 'exam'; draw();
    }
    const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    function drawExamMenu() {
      X.body().innerHTML = `${back}<p class="pdmc-lead">${X.PAST.length} سؤال سابق، بناخد منهم عشوائي. الوقت دقيقة لكل سؤال، وما بتشوف الجواب الصح لحد ما تسلّم. بالآخر بتشوف نتيجتك بكل فصل، والغلطات بتنضاف لـ «أخطائي».</p>
        <div class="pdmc-row"><button type="button" class="pdmc-btn main" data-trexam="20">20 سؤال (20 دقيقة)</button>${X.PAST.length >= 40 ? '<button type="button" class="pdmc-btn" data-trexam="40">40 سؤال (40 دقيقة)</button>' : ''}</div>`;
    }
    function drawExam() {
      if (Date.now() >= run.end) return finishExam();
      const q = run.qs[run.i], done = run.ans.filter((a) => a >= 0).length;
      X.body().innerHTML = `${prog(run.i, run.qs.length, done, `<span>⏱ <bdi dir="ltr" id="pdtrClock">${mmss(run.end - Date.now())}</bdi></span>`)}${qHtml(q)}
        <div class="pdmc-row"><button type="button" class="pdmc-tg" data-tract="eprev" ${run.i ? '' : 'disabled'}>السابق</button><button type="button" class="pdmc-tg" data-tract="enext">${run.i < run.qs.length - 1 ? 'التالي' : 'أول سؤال'}</button><button type="button" class="pdmc-btn main" data-tract="esubmit">سلّم (${done} من ${run.qs.length})</button></div>`;
      if (run.ans[run.i] >= 0) X.root.querySelector(`[data-tropt="${run.ans[run.i]}"]`).setAttribute('aria-pressed', 'true');
      clearInterval(tick);
      tick = setInterval(() => {
        const el = X.root.querySelector('#pdtrClock');
        if (!el || !run || run.kind !== 'exam' || !X.isOpen()) { clearInterval(tick); return; }
        const left = run.end - Date.now();
        el.textContent = mmss(left);
        if (left <= 0) { clearInterval(tick); finishExam(); }
      }, 1000);
    }
    function answerExam(k) {
      run.ans[run.i] = k;
      const nxt = run.ans.findIndex((a, j) => a < 0 && j > run.i), first = run.ans.findIndex((a) => a < 0);
      if (nxt >= 0) run.i = nxt; else if (first >= 0) run.i = first; else run.i = Math.min(run.i + 1, run.qs.length - 1);
      drawExam(); X.root.scrollTop = 0;
    }
    function finishExam() {
      clearInterval(tick);
      const qs = run.qs, ans = run.ans, per = {};
      let ok = 0;
      const wrong = [];
      qs.forEach((q, i) => {
        const good = X.okSet(q).includes(ans[i]);
        per[q.ch] = per[q.ch] || [0, 0]; per[q.ch][1]++;
        if (good) { ok++; per[q.ch][0]++; } else wrong.push([q, ans[i]]);
        mark(q, good, false);
      });
      const letter = (q, a) => (a < 0 ? 'ما جاوبت' : q.o.length > 2 ? String.fromCharCode(97 + a) + '. ' + q.o[a] : q.o[a]);
      X.body().innerHTML = `<div class="pdmc-end"><div class="big"><bdi dir="ltr">${ok} / ${qs.length}</bdi></div><p>${Date.now() >= run.end ? 'خلص الوقت. ' : ''}${ok / qs.length >= 0.7 ? 'حلو كتير 👏' : 'راجع الفصول اللي نتيجتها قليلة'}</p></div>
        <section class="pdmc-sec"><h3>نتيجتك بكل فصل</h3><ul>${Object.keys(per).sort((a, b) => per[a][0] / per[a][1] - per[b][0] / per[b][1]).map((c) => `<li>${esc(chName(c))}: <bdi dir="ltr">${per[c][0]} / ${per[c][1]}</bdi></li>`).join('')}</ul></section>
        ${wrong.length ? `<section class="pdmc-sec"><h3>الغلطات (${wrong.length}) — انضافت لـ «أخطائي»</h3>${wrong.map(([q, a]) => `<details class="pdtr-d"><summary>سؤال ${q.n} · ${esc(X.srcName(q))}</summary><div class="pdmc-qen">${esc(q.q)}</div>
          <p>جوابك: <bdi dir="ltr">${esc(letter(q, a))}</bdi></p><p>الصح: <bdi dir="ltr">${X.okSet(q).map((c) => esc(letter(q, c))).join(' / ')}</bdi></p><p>${md(q.why)}</p></details>`).join('')}</section>` : ''}
        <div class="pdmc-row"><button type="button" class="pdmc-btn main" data-tr="exam">امتحان جديد</button><button type="button" class="pdmc-btn" data-tract="cards">كل التمارين</button></div>`;
      run = null; X.root.scrollTop = 0;
    }

    /* ---------- R أو S؟ ---------- */
    const RS_N = 8;
    function startRS() { run = { kind: 'rs', qs: shuffle(rsList).slice(0, RS_N), i: 0, ok: 0, answered: false }; view = 'rs'; draw(); }
    function drawRS() {
      X.killViewers();
      if (run.i >= run.qs.length) return endRun();
      const [m, c] = run.qs[run.i], M = X.prep(m), at = c[0];
      X.body().innerHTML = `${back}${prog(run.i, run.qs.length, run.ok)}
        <div class="pdmc-q"><p><bdi dir="ltr">${esc(m.en)}</bdi> · ${esc(m.ar)}</p><h2>الذرة <bdi dir="ltr">${M.sym[at]}${at + 1}</bdi> المعلّمة: R ولا S؟</h2></div>
        <div class="pdmc-stage" id="pdtrStage"><span class="pdmc-tag">لفّ الجزيء بإصبعك</span></div>
        <div class="pdmc-row"><button type="button" class="pdmc-tg" data-tract="away">خلّي الأولوية 4 لورا</button><button type="button" class="pdmc-tg" data-tract="prio">ورجيني الأولويات</button></div>
        <div class="pdmc-opts two"><button type="button" class="pdmc-opt" data-trrs="R">R</button><button type="button" class="pdmc-opt" data-trrs="S">S</button></div>
        <div id="pdtrFb" aria-live="polite"></div>`;
      const V = X.createViewer(X.root.querySelector('#pdtrStage'), { noH: true, label: 'الجزيء بالـ 3D، المركز الكيرالي معلّم' });
      V.setMol(m);
      V.keepH = new Set(M.nbr[at].filter((j) => M.isH[j]));
      V.setSel(at);
      run.V = V; run.answered = false;
    }
    const prioLabels = (c) => ({ [c[2]]: '1', [c[3]]: '2', [c[4]]: '3', [c[5]]: '4' });
    function answerRS(k) {
      if (run.answered) return;
      const [m, c] = run.qs[run.i], M = X.prep(m), ok = k === c[1];
      run.answered = true; if (ok) run.ok++;
      X.root.querySelectorAll('[data-trrs]').forEach((b) => { b.disabled = true; if (b.dataset.trrs === c[1]) b.classList.add('ok'); else if (b.dataset.trrs === k) b.classList.add('no'); });
      run.V.setLabels(prioLabels(c)); run.V.away(c[0], c[5]);
      const atomTxt = (i) => `${EL_AR[M.sym[i]] || M.sym[i]} (<bdi dir="ltr">${M.sym[i]}${i + 1}</bdi>)`;
      const ties = c.slice(2, 5).some((a, i) => M.sym[a] === M.sym[c[2 + i + 1]]);
      X.root.querySelector('#pdtrFb').innerHTML = `<div class="pdmc-fb ${ok ? 'ok' : 'no'}"><h3>${ok ? 'صح! 👏' : 'مش هيك'} الجواب <bdi dir="ltr">${c[1]}</bdi></h3>
        <p>الأولويات (الرقم الذري الأكبر أول): ${c.slice(2).map((a, i) => `<b>${i + 1}</b> ${atomTxt(a)}`).join('، ')}.${ties ? ' لما تتساوى ذرتين، بنقارن الذرات اللي بعدها (الرابطة الثنائية بتنحسب ذرتين).' : ''}</p>
        <p>لفّينا الجزيء عشان الأولوية 4 تكون لورا. من 1 لـ 2 لـ 3 ${c[1] === 'R' ? 'مع عقارب الساعة = <b>R</b>' : 'عكس عقارب الساعة = <b>S</b>'}.</p>
        <div class="row"><button type="button" class="pdmc-btn main" data-tract="rsnext">${run.i >= run.qs.length - 1 ? 'شوف النتيجة' : 'التالي'}</button></div></div>`;
    }

    /* ---------- اسأل الدكتور ---------- */
    const askTxt = (q) => {
      const opts = q.o.map((o, k) => (q.o.length > 2 ? String.fromCharCode(97 + k) + '. ' : '') + o).join('\n');
      const ans = X.okSet(q).map((c) => (q.o.length > 2 ? String.fromCharCode(97 + c) + '. ' : '') + q.o[c]).join(' / ');
      return `${q.bid ? 'سؤال جسر' : `سؤال ${q.n} (${X.srcName(q)})`}\n${q.q}\n${opts}\nجوابنا: ${ans}\nليش بحاجة تأكيد: ${q.chk}`;
    };
    function drawAsk() {
      X.body().innerHTML = `${back}<p class="pdmc-lead">${ASK.length} سؤال جوابها مش أكيد من الشرائح. انسخهم وابعتهم للدكتور، ولما يرد خبّرنا نصلّحها.</p>
        <div class="pdmc-row"><button type="button" class="pdmc-btn main" data-tract="copyall">انسخ الكل</button>${navigator.share ? '<button type="button" class="pdmc-btn" data-tract="share">شارك</button>' : ''}<span id="pdtrCopied" class="pdmc-sl" aria-live="polite"></span></div>
        ${ASK.map((q, i) => `<section class="pdmc-sec"><h3>${q.bid ? 'سؤال جسر' : `سؤال ${q.n} · ${esc(X.srcName(q))}`} · ${esc(chName(q.ch))}</h3><div class="pdmc-qen">${esc(q.q)}</div>
          <div class="pdmc-chk"><b>بحاجة تأكيد:</b> ${esc(q.chk)}</div><div class="pdmc-row"><button type="button" class="pdmc-tg" data-trcopy="${i}">انسخ هالسؤال</button></div></section>`).join('')}`;
    }
    function copy(txt) {
      const done = (ok) => { const s = X.root.querySelector('#pdtrCopied'); if (s) s.textContent = ok ? 'انتسخ ✓' : 'ما زبط النسخ، علّم النص وانسخه بإيدك'; };
      const fallback = () => {
        const ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        X.root.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove(); done(ok);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(() => done(true), fallback); else fallback();
    }
    const allAsk = () => `أسئلة ${X.C.title} — بحاجة تأكيد (PharmaDuck)\n\n` + ASK.map(askTxt).join('\n\n');

    /* ---------- dispatch ---------- */
    function draw() {
      if (view !== 'exam') clearInterval(tick);
      if (view === 'rev') return run && run.kind === 'rev' ? (run.answered ? nextRun() : drawRun()) : drawRev();
      if (view === 'exam') return run && run.kind === 'exam' ? drawExam() : drawExamMenu();
      if (view === 'rs' && run && run.kind === 'rs') return run.answered ? (run.i++, drawRS()) : drawRS();
      if (view === 'br' && run && run.kind === 'br') return run.answered ? nextRun() : drawRun();
      if (view === 'ask') return drawAsk();
      view = ''; run = null; return cards();
    }
    function nextRun() { run.i++; drawRun(); X.root.scrollTop = 0; }
    function click(t, d) {
      if (d.tr) {
        const k = d.tr;
        if (k === 'rs') return startRS(), true;
        if (k === 'br') return startRun('br', shuffle(BQ)), true;
        view = k; run = null; draw(); return true;
      }
      if (d.trexam) return startExam(+d.trexam), true;
      if (d.tropt !== undefined) { if (run && run.kind === 'exam') answerExam(+d.tropt); else if (run) answerRun(+d.tropt); return true; }
      if (d.trrs) return answerRS(d.trrs), true;
      if (d.trch) { X.toNotes(d.trch); return true; }
      if (d.trcopy !== undefined) return copy(askTxt(ASK[+d.trcopy])), true;
      const a = d.tract;
      if (!a) return false;
      if (a === 'cards') { if (run && run.kind === 'exam') clearInterval(tick); view = ''; run = null; cards(); }
      else if (a === 'revdue' || a === 'revall') {
        const list = mine().filter(([, v]) => a === 'revall' || v[1] <= today()).map(([k]) => qByKey[k]);
        startRun('rev', shuffle(list));
      } else if (a === 'rnext') nextRun();
      else if (a === 'rsnext') { run.i++; drawRS(); X.root.scrollTop = 0; }
      else if (a === 'away' && run && run.V) { const c = run.qs[run.i][1]; run.V.away(c[0], c[5]); }
      else if (a === 'prio' && run && run.V) run.V.setLabels(prioLabels(run.qs[run.i][1]));
      else if (a === 'eprev') { run.i--; drawExam(); }
      else if (a === 'enext') { run.i = run.i < run.qs.length - 1 ? run.i + 1 : 0; drawExam(); }
      else if (a === 'esubmit') finishExam();
      else if (a === 'copyall') copy(allAsk());
      else if (a === 'share') { try { navigator.share({ title: 'أسئلة بحاجة تأكيد', text: allAsk() }).catch(() => { /* closed */ }); } catch (e) { copy(allAsk()); } }
      return true;
    }
    return { has: () => X.PAST.length > 0 || rsList.length > 0 || BQ.length > 0, render: draw, click, mark: (q, ok) => mark(q, ok, false) };
  };
})();
