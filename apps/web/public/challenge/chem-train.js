/* PharmaDuck — قسم «تدريب» of the chemistry pages (الكيمياء الدوائية، العضوية 1 و2). Loaded before medchem.js, which calls
   window.pdChemTrain(ctx) once per subject and shows the tab when has() is true. Cards:
   أخطائي (spaced review 1 / 3 / 7 days) · امتحان تجريبي (20 or 40 questions, one minute each) · R أو S؟ (3D, CIP priorities)
   · أسئلة الجسر (a medicinal-chemistry fact answered with organic chemistry, chem-bridge.js) · اسأل الدكتور («بحاجة تأكيد» list).
   2026-12-01, organic pages: خريطة التفاعلات (molecule → its reactions, both ways) · شو الكاشف؟ (pick the reagent of a reaction) ·
   حوّل الجزيء (multi-step synthesis, one reagent per step) · الآليات خطوة بخطوة (curly electron arrows, svg2d ea), also linked from
   the chapter notes (mechsFor). Medicinal page: مختبر SAR (penicillins and cephalosporins: oral? acid-stable? β-lactamase?
   Gram-ve? prodrug? generation? — the part that explains the answer lights up on the 2D drawing; plus a table of all of them).
   2026-12-02, الطبية (2): the same SAR lab with its own properties (oral? COMT? CNS? selective? prodrug? agonist?) and its own
   bridge questions (chem-bridge.js entries whose ms is 'med2').
   Compound names are shown in English (m.en / node en).
   Data: window.PD_<SUBJ>_TRAIN = { rs: [molecule ids for the R/S trainer], nodes, edges, probs, mechs, mols } (medchem-train.js;
   organic-train.js and organic2-train.js are made by scripts/pack-train.py), window.PD_CHEM_BRIDGE.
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
  .pdtr-d p{font-size:14px}
  .pdtr-rx{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px}
  .pdtr-rx .pdmc-2d svg{max-height:clamp(120px,24vh,200px)}
  .pdtr-ar{display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--pd-muted);font-size:13px;text-align:center;max-width:110px}
  .pdtr-ar b{font-size:22px;line-height:1;color:inherit}
  .pdtr-list{display:grid;gap:8px}
  .pdmc-opt.pdtr-row{direction:rtl;text-align:start;display:flex;flex-direction:column;gap:2px}
  .pdtr-row small{color:var(--pd-faint);font-size:13px}
  .pdtr-step{text-align:center;color:var(--pd-muted);font-size:14px;line-height:1.6;padding:4px 0}
  .pdtr-step b{display:block;font-size:20px;line-height:1}
  .pdtr-sch .pdmc-2d svg{max-height:clamp(90px,16vh,140px)}
  .pdtr-one .pdmc-2d svg{max-height:clamp(140px,26vh,220px)}
  .pdtr-tw{overflow-x:auto}
  .pdtr-tab{width:100%;border-collapse:collapse;font-size:13px}
  .pdtr-tab th,.pdtr-tab td{padding:7px 5px;border-bottom:1px solid var(--pd-line);text-align:center;white-space:nowrap}
  .pdtr-tab th{color:var(--pd-muted);font-weight:600}
  .pdtr-tab td:first-child,.pdtr-tab th:first-child{text-align:start}
  .pdtr-nm{background:none;border:0;padding:4px 0;color:inherit;font:inherit;font-weight:600;text-decoration:underline dotted;text-underline-offset:3px;min-height:32px}`;
  let cssDone = false;

  function loadR() { try { return JSON.parse(localStorage.getItem(RKEY)) || {}; } catch (e) { return {}; } }
  function saveR(r) { try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) { /* storage blocked: the list just isn't kept */ } }

  window.pdChemTrain = (X) => {
    const { SID, esc, md, shuffle } = X;
    if (!cssDone) { cssDone = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    const TR = X.G('TRAIN', {});
    const isMed = SID.slice(0, 3) === 'med';   // 2026-12-02: two medicinal pages (med, med2); a bridge entry names its page in ms (default 'med')
    const BRIDGE = (!isMed && window.pdChemNoMed) ? [] : (window.PD_CHEM_BRIDGE || []).filter((b) => (isMed ? (b.ms || 'med') === SID : b.org && b.org.s === SID));   // no bridge to an unpublished الطبية
    const keyOf = (q) => (q.bid ? 'b' + q.bid : 'p' + (q.src || 'a') + q.n);
    const qByKey = {};
    X.PAST.forEach((q) => { qByKey[keyOf(q)] = q; });
    const BQ = BRIDGE.map((b) => {   // the options are written with the right one first: mix them once per page load
      const ord = shuffle(b.o.map((_, i) => i));
      return { ...b, o: ord.map((i) => b.o[i]), c: ord.indexOf(b.c), bid: b.id, n: b.id, ch: isMed ? b.med : b.org.ch, sl: [] };
    });
    BQ.forEach((q) => { qByKey[keyOf(q)] = q; });
    const chName = (id) => { const c = X.NOTES.find((x) => x.id === id); return c ? c.t : ((X.C.extraCh.find((x) => x[0] === id) || [])[1] || id); };

    /* R/S: [molecule, centre] pairs */
    const rsList = [];
    /* 2026-12-02: a racemic compound (m.rac) is asked twice, as the model and as its mirror image (x → −x, every R/S flips) */
    const mirror = (m) => ({ ...m, id: m.id + '~m', xyz: m.xyz.map((v, i) => (i % 3 === 0 ? -v : v)), rs: m.rs.map((c) => [c[0], c[1] === 'R' ? 'S' : 'R', ...c.slice(2)]), mirrored: 1 });
    (TR.rs || []).forEach((id) => { const m = X.byId(id); if (m && m.rs) [m].concat(m.rac ? [mirror(m)] : []).forEach((mm) => mm.rs.forEach((c) => rsList.push([mm, c]))); });
    const ASK = X.PAST.filter((q) => q.chk).concat(BQ.filter((q) => q.chk));

    /* reaction map, reagents, synthesis, mechanisms (organic pages) */
    const NODES = TR.nodes || [], EDGES = TR.edges || [], PROBS = TR.probs || [], MECHS = TR.mechs || [], TM = TR.mols || {};
    const node = (id) => NODES.find((n) => n.id === id) || { ar: id, en: '' };
    const edge = (id) => EDGES.find((e) => e.id === id);
    const mechOf = (id) => MECHS.find((m) => m.id === id);
    const en = (t) => `<bdi dir="ltr">${esc(t)}</bdi>`;   // compound names: English
    const nn = (id) => en(node(id).en);
    const fig = (mid, cap, ar) => { const m = TM[mid]; return m ? `<figure class="pdmc-2d" role="img" aria-label="${esc(cap)}">${X.svg2d(X.prep(m), null, ar)}<small>${esc(cap)}</small></figure>` : ''; };
    const nfig = (id) => fig(node(id).mol, node(id).en);
    const rx = (a, mid, b) => `<div class="pdtr-rx">${nfig(a)}<div class="pdtr-ar">${mid}<b aria-hidden="true">←</b></div>${b ? nfig(b) : '<div class="pdtr-ar"><b>؟</b></div>'}</div>`;
    const rtxt = (r) => `<bdi dir="ltr">${esc(r)}</bdi>`;
    const mechBtn = (id, label) => (mechOf(id) ? `<button type="button" class="pdmc-chip" data-trmech="${esc(id)}">${label || 'شوف الآلية خطوة بخطوة'}</button>` : '');
    function distTo(t) {   // steps from every molecule to t on the map
      const d = { [t]: 0 }, q = [t];
      while (q.length) { const x = q.shift(); EDGES.forEach((e) => { if (e.b === x && d[e.a] === undefined) { d[e.a] = d[x] + 1; q.push(e.a); } }); }
      return d;
    }
    let mapAt = '';

    /* مختبر SAR (medicinal page) */
    const SAR = TR.sar || null;
    const sarQs = [];   // [drug, molecule, property]
    if (SAR) SAR.drugs.forEach((d) => { const m = X.byId(d.id); if (m && m.g) Object.keys(d.k).forEach((k) => sarQs.push([d, m, k])); });
    const famName = (f) => ((SAR && SAR.fams.find((x) => x[0] === f)) || [f, f])[1];
    const partSet = (m, parts) => { const s = new Set(); (parts || []).forEach((p) => ((m.p && m.p[p]) || []).forEach((g) => g.forEach((a) => s.add(a)))); return s; };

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
      if (X.C.games && NM) {   // 2026-12-07, تسمية IUPAC: its eight naming games only
        X.body().innerHTML = `<p class="pdmc-lead">${NM.lead}</p><div class="pdmc-chs">${NM.cards(card)}</div>`;
        return;
      }
      X.body().innerHTML = `<p class="pdmc-lead">تمارين على نفس أسئلة المادة وجزيئاتها. الأسئلة اللي بتغلط فيها هون أو بالأسئلة السابقة بتنضاف لـ «أخطائي» وبترجعلك بعد يوم، وبعدين 3 أيام، وبعدين أسبوع.</p>
        <div class="pdmc-chs">
          ${card('rev', 'مراجعة', 'أخطائي', all.length ? 'الأسئلة اللي غلطت فيها، بمواعيد مراجعة' : 'لسا ما في أخطاء. حلّ أسئلة وبتبين هون', all.length ? [`${due} مستحق اليوم`, `${all.length} بالقائمة`] : null)}
          ${card('exam', 'امتحان', 'امتحان تجريبي', 'أسئلة عشوائية من كل الفصول، دقيقة لكل سؤال، والنتيجة بتطلع بالآخر', [X.PAST.length >= 40 ? '20 أو 40 سؤال' : '20 سؤال'])}
          ${NM ? NM.cards(card) : ''}
          ${NODES.length ? card('map', 'خريطة', 'خريطة التفاعلات', 'كل جزيء: شو بيتحول لإله وبأي كاشف، ومن وين بيجي', [`${NODES.length} جزيء`, `${EDGES.length} تفاعل`]) : ''}
          ${EDGES.length ? card('rq', 'كواشف', 'شو الكاشف؟', 'بتشوف المادة الأولية والناتج، وبتختار الكاشف', ['8 أسئلة']) : ''}
          ${PROBS.length ? card('cv', 'تحضير', 'حوّل الجزيء', 'من جزيء لجزيء بأكثر من خطوة، كاشف لكل خطوة', [`${PROBS.length} مسألة`]) : ''}
          ${MECHS.length ? card('mc', 'آليات', 'الآليات خطوة بخطوة', 'أسهم الإلكترونات بكل خطوة، مع شرح قصير', [`${MECHS.length} آليات`]) : ''}
          ${sarQs.length ? card('sar', 'SAR', 'مختبر SAR', `${SAR.fams.map((f) => en(f[1])).join(' و')}: شوف التركيب وجاوب، والجزء اللي بيفسّر الجواب بيضوى`, [`${sarQs.length} سؤال`, `${SAR.drugs.length} دواء`]) : ''}
          ${rsList.length ? card('rs', '3D', 'R أو S؟', 'لفّ الجزيء وحدد شكل المركز الكيرالي', [`${rsList.length} مركز كيرالي`]) : ''}
          ${BQ.length ? card('br', 'ربط', isMed ? 'أسئلة الجسر' : 'أسئلة الجسر مع الطبية', isMed ? 'سؤال من الطبية جوابه من العضوية' : 'وين بتستخدم هالفصل بالكيمياء الطبية', [`${BQ.length} سؤال`]) : ''}
          ${ASK.length ? card('ask', 'للدكتور', 'اسأل الدكتور', 'الأسئلة اللي جوابها بحاجة تأكيد، جاهزة للنسخ', [`${ASK.length} سؤال`]) : ''}
        </div>`;
    }

    /* ---------- a question (review and bridge runs: answer, explanation, next) ---------- */
    function qHtml(q) {
      const m = q.mol && X.byId(q.mol);
      return `<div class="pdmc-q"><p>${q.bid ? 'سؤال جسر' : `سؤال ${q.n} · ${esc(X.srcName(q))}`} · ${esc(chName(q.ch))}${q.o.length === 2 ? ' · صح أو غلط' : ''}</p><div class="pdmc-qen">${esc(q.q)}</div></div>
        ${q.pic ? `<figure class="pdmc-pic"><img src="${esc(q.pic)}" alt="الرسمة من الامتحان" loading="lazy" decoding="async"></figure>` : ''}
        ${m && m.g ? `<figure class="pdmc-2d" role="img" aria-label="التركيب">${X.svg2d(X.prep(m), null)}<small>${q.hide ? 'سمّي هالمركّب' : en(m.en)}</small></figure>` : ''}
        <div class="pdmc-opts en ${q.o.length === 2 ? 'two' : ''}">${q.o.map((o, k) => `<button type="button" class="pdmc-opt" data-tropt="${k}">${q.o.length > 2 ? String.fromCharCode(97 + k) + '. ' : ''}${esc(o)}</button>`).join('')}</div>`;
    }
    const prog = (i, n, ok, extra) => `<div class="pdmc-prog"><span>سؤال ${i + 1} من ${n}</span><div class="trk"><i style="width:${(i / n) * 100}%"></i></div><span>✓ <bdi dir="ltr">${ok}</bdi></span>${extra || ''}</div>`;
    const back = `<div class="pdmc-row"><button type="button" class="pdmc-tg" data-tract="cards">${X.C.games ? 'كل الألعاب' : 'كل التمارين'}</button></div>`;
    /* 2026-12-07: the naming games of التسمية (chem-names.js) */
    const NM = window.pdChemNames ? window.pdChemNames(X, { back, prog }) : null;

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
      const link = q.bid ? X.goBox(isMed ? [{ s: q.org.s, ch: q.org.ch, l: q.org.l }] : [{ s: q.ms || 'med', ch: q.med, l: q.medl }]) : '';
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
        <div class="row">${run.kind === 'br' || run.kind === 'rs' || run.kind === 'rq' ? `<button type="button" class="pdmc-btn main" data-tr="${run.kind}">جولة جديدة</button>` : ''}${run.kind === 'sar' ? `<button type="button" class="pdmc-btn main" data-trsar="${esc(run.f)}">جولة جديدة</button>` : ''}<button type="button" class="pdmc-btn" data-tract="cards">كل التمارين</button></div></div>`;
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
        <div class="pdmc-q"><p>${en(m.en)}</p><h2>الذرة <bdi dir="ltr">${M.sym[at]}${at + 1}</bdi> المعلّمة: R ولا S؟</h2></div>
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
        ${m.rac ? `<p><b>هالمركب racemic:</b> خليط 50:50 من الشكلين، والنموذج اللي شفته ${m.mirrored ? 'هو صورة المرآة للثاني' : 'واحد منهم'}.</p>` : ''}
        ${TR.rsn && TR.rsn[m.id.replace('~m', '')] ? `<p>${md(TR.rsn[m.id.replace('~m', '')].replace(/\{R\}/g, c[1]).replace(/\{F\}/g, c[1] === 'R' ? 'S' : 'R'))}</p>` : ''}
        <div class="row"><button type="button" class="pdmc-btn main" data-tract="rsnext">${run.i >= run.qs.length - 1 ? 'شوف النتيجة' : 'التالي'}</button></div></div>`;
    }

    /* ---------- خريطة التفاعلات ---------- */
    function drawMap() {
      if (!mapAt) {
        const chs = [...new Set(NODES.map((n) => n.ch))];
        X.body().innerHTML = `${back}<p class="pdmc-lead">اختار جزيء وبتشوف كل التفاعلات اللي بتطلع منه (بأي كاشف وشو الناتج)، والتفاعلات اللي بتعطيه. اضغط على أي ناتج وبتنتقل لإله.</p>
          ${chs.map((c) => `<section class="pdmc-sec"><h3>${esc(chName(c))}</h3><div class="pdmc-chips">${NODES.filter((n) => n.ch === c).map((n) => `<button type="button" class="pdmc-chip" data-trnode="${esc(n.id)}">${en(n.en)}</button>`).join('')}</div></section>`).join('')}`;
        return;
      }
      const n = node(mapAt), out = EDGES.filter((e) => e.a === mapAt), inn = EDGES.filter((e) => e.b === mapAt);
      const row = (e, to) => `<button type="button" class="pdmc-opt pdtr-row" data-trnode="${esc(to)}"><span>${rtxt(e.r)} ← ${nn(to)}</span><small>${esc(e.t)}</small></button>${e.m ? mechBtn(e.m) : ''}`;
      X.body().innerHTML = `<div class="pdmc-row"><button type="button" class="pdmc-tg" data-tract="cards">كل التمارين</button><button type="button" class="pdmc-tg" data-trnode="">كل الجزيئات</button></div>
        <div class="pdmc-q"><p>${esc(chName(n.ch))}</p><h2>${en(n.en)}</h2></div>
        <div class="pdtr-one">${nfig(mapAt)}</div>
        ${out.length ? `<section class="pdmc-sec"><h3>بيتحول لـ (${out.length})</h3><div class="pdtr-list">${out.map((e) => row(e, e.b)).join('')}</div></section>` : ''}
        ${inn.length ? `<section class="pdmc-sec"><h3>بنحضّره من (${inn.length})</h3><div class="pdtr-list">${inn.map((e) => row(e, e.a)).join('')}</div></section>` : ''}
        <div class="pdmc-row"><button type="button" class="pdmc-btn" data-trch="${esc(n.ch)}">افتح ملخص الفصل</button></div>`;
    }

    /* ---------- شو الكاشف؟ ---------- */
    const RQ_N = 8;
    function reagentOpts(e, pool, n) {   // the right reagent + wrong ones (never another reagent that does the same change)
      const same = new Set(EDGES.filter((x) => x.a === e.a && x.b === e.b).map((x) => x.r)), seen = new Set(same), out = [];
      for (const x of pool) if (!seen.has(x.r)) { seen.add(x.r); out.push(x); }
      return shuffle([e].concat(out.slice(0, n)));
    }
    function startRq() {
      const qs = shuffle(EDGES).slice(0, RQ_N).map((e) => ({ e, o: reagentOpts(e, shuffle(EDGES.filter((x) => x.ch === e.ch)).concat(shuffle(EDGES)), 3) }));
      run = { kind: 'rq', qs, i: 0, ok: 0, answered: false }; view = 'rq'; draw();
    }
    function drawRq() {
      if (run.i >= run.qs.length) return endRun();
      const { e, o } = run.qs[run.i];
      X.body().innerHTML = `${back}${prog(run.i, run.qs.length, run.ok)}<div class="pdmc-q"><p>${esc(chName(e.ch))}</p><h2>شو الكاشف؟</h2></div>
        ${rx(e.a, '', e.b)}
        <div class="pdmc-opts">${o.map((x, k) => `<button type="button" class="pdmc-opt" data-trrq="${k}">${rtxt(x.r)}</button>`).join('')}</div><div id="pdtrFb" aria-live="polite"></div>`;
      run.answered = false;
    }
    function answerRq(k) {
      if (run.answered) return;
      const { e, o } = run.qs[run.i], ok = o[k].r === e.r || EDGES.some((x) => x.a === e.a && x.b === e.b && x.r === o[k].r);
      run.answered = true; if (ok) run.ok++;
      X.root.querySelectorAll('[data-trrq]').forEach((b) => { const j = +b.dataset.trrq; b.disabled = true; if (o[j].r === e.r) b.classList.add('ok'); else if (j === k) b.classList.add('no'); });
      const w = o[k];
      X.root.querySelector('#pdtrFb').innerHTML = `<div class="pdmc-fb ${ok ? 'ok' : 'no'}"><h3>${ok ? 'صح! 👏' : 'مش هيك'}</h3><p>${rtxt(e.r)}: ${esc(e.t)}</p>
        ${ok ? '' : `<p>${rtxt(w.r)} بنستعمله مع ${nn(w.a)} ← ${nn(w.b)}.</p>`}
        <div class="row"><button type="button" class="pdmc-btn main" data-tract="rqnext">${run.i >= run.qs.length - 1 ? 'شوف النتيجة' : 'التالي'}</button>${e.m ? mechBtn(e.m) : ''}<button type="button" class="pdmc-btn" data-trnode="${esc(e.a)}" data-trgo="1">افتحه بالخريطة</button></div></div>`;
      const nb = X.root.querySelector('[data-tract=rqnext]'); nb && nb.focus({ preventScroll: true });
      nb && nb.scrollIntoView({ block: 'nearest', behavior: X.reduced() ? 'auto' : 'smooth' });
    }

    /* ---------- حوّل الجزيء ---------- */
    function drawCvMenu() {
      X.body().innerHTML = `${back}<p class="pdmc-lead">بتبدأ من جزيء وبدك توصل لجزيء تاني. بكل خطوة بتختار الكاشف، والجزيء بيتغير قدامك. الترتيب مهم.</p>
        <div class="pdtr-list">${PROBS.map((p) => `<button type="button" class="pdmc-opt pdtr-row" data-trcv="${esc(p.id)}"><span>${esc(p.t)}</span><small>${p.s.length} خطوات</small></button>`).join('')}</div>`;
    }
    function startCv(id) {
      const p = PROBS.find((x) => x.id === id); if (!p) return;
      run = { kind: 'cv', p, at: p.a, k: 0, miss: 0, path: [], fb: '' }; view = 'cv'; cvOpts(); draw();
    }
    function cvOpts() {
      const e = edge(run.p.s[run.k]), d = distTo(run.p.b);
      // wrong choices: reagents of this molecule that lead nowhere near the target, then reagents of the same chapter, then any
      const bad = new Set(EDGES.filter((x) => x.a === run.at && x.id !== e.id && d[x.b] !== undefined).map((x) => x.r));
      const pool = shuffle(EDGES.filter((x) => x.a === run.at)).concat(shuffle(EDGES.filter((x) => x.ch === e.ch)), shuffle(EDGES)).filter((x) => !bad.has(x.r));
      run.opts = reagentOpts(e, pool, 3); run.tried = new Set();
    }
    function drawCv() {
      const { p } = run, done = run.k >= p.s.length;
      const scheme = () => `<div class="pdtr-sch">${[nfig(p.a)].concat(run.path.map((e) => `<p class="pdtr-step"><b aria-hidden="true">↓</b>${rtxt(e.r)}<br><small>${esc(e.t)}</small></p>${nfig(e.b)}`)).join('')}</div>`;
      if (done) {
        X.body().innerHTML = `<div class="pdmc-row"><button type="button" class="pdmc-tg" data-tr="cv">كل المسائل</button></div>
          <div class="pdmc-end"><div class="big">✓</div><p>${run.miss ? `وصلت، مع ${run.miss} ${run.miss === 1 ? 'غلطة' : 'غلطات'} بالطريق` : 'وصلت بدون ولا غلطة 🏆'}</p></div>
          <div class="pdmc-q"><p>الطريق كامل</p><h2>${esc(p.t)}</h2></div>${scheme()}
          <div class="pdmc-row">${(() => { const nx = PROBS[(PROBS.indexOf(p) + 1) % PROBS.length]; return `<button type="button" class="pdmc-btn main" data-trcv="${esc(nx.id)}">المسألة التالية</button>`; })()}<button type="button" class="pdmc-btn" data-tr="cv">كل المسائل</button></div>`;
        X.root.scrollTop = 0; return;
      }
      X.body().innerHTML = `<div class="pdmc-row"><button type="button" class="pdmc-tg" data-tr="cv">كل المسائل</button></div>
        <div class="pdmc-q"><p>حوّل الجزيء · خطوة ${run.k + 1} من ${p.s.length}</p><h2>${esc(p.t)}</h2></div>
        <div class="pdtr-rx">${nfig(run.at)}<div class="pdtr-ar">${p.s.length - run.k} ${p.s.length - run.k === 1 ? 'خطوة' : 'خطوات'}<b aria-hidden="true">←</b></div>${nfig(p.b)}</div>
        ${run.fb}
        <p class="pdmc-lead">شو الكاشف اللي بتستعمله هلأ على ${nn(run.at)}؟</p>
        <div class="pdmc-opts">${run.opts.map((x, k) => `<button type="button" class="pdmc-opt${run.tried.has(k) ? ' no' : ''}" data-trcvo="${k}" ${run.tried.has(k) ? 'disabled' : ''}>${rtxt(x.r)}</button>`).join('')}</div>
        ${run.path.length ? `<details class="pdtr-d"><summary>الطريق لهلأ (${run.path.length})</summary>${scheme()}</details>` : ''}`;
    }
    function answerCv(k) {
      const e = edge(run.p.s[run.k]), x = run.opts[k];
      if (x.r === e.r) {
        run.path.push(e); run.at = e.b; run.k++;
        run.fb = `<div class="pdmc-fb ok"><p>✓ ${rtxt(e.r)}: ${esc(e.t)}</p>${e.m ? `<div class="row">${mechBtn(e.m)}</div>` : ''}</div>`;
        if (run.k < run.p.s.length) cvOpts();
      } else {
        run.miss++; run.tried.add(k);
        run.fb = `<div class="pdmc-fb no"><p>${x.a === run.at ? `${rtxt(x.r)} بيعطي ${nn(x.b)} (${esc(x.t)})، وما بيوصلك للهدف بهالطريق.` : `${rtxt(x.r)} مش لهالخطوة: بنستعمله مع ${nn(x.a)} ← ${nn(x.b)}.`} جرّب كمان.</p></div>`;
      }
      drawCv();
    }

    /* ---------- الآليات خطوة بخطوة ---------- */
    function drawMcMenu() {
      const chs = [...new Set(MECHS.map((m) => m.ch))];
      X.body().innerHTML = `${back}<p class="pdmc-lead">كل خطوة بتبين فيها الأسهم الحمرا: السهم بيبدأ من زوج الإلكترونات (زوج حر أو رابطة) وبيوصل للمكان اللي رايحة عليه الإلكترونات.</p>
        ${chs.map((c) => `<section class="pdmc-sec"><h3>${esc(chName(c))}</h3><div class="pdtr-list">${MECHS.filter((m) => m.ch === c).map((m) => `<button type="button" class="pdmc-opt pdtr-row" data-trmech="${esc(m.id)}"><span>${esc(m.t)}</span><small>${m.steps.length} خطوات</small></button>`).join('')}</div></section>`).join('')}`;
    }
    function drawMc() {
      const { m, i } = run, st = m.steps[i], last = i >= m.steps.length - 1;
      X.body().innerHTML = `<div class="pdmc-row"><button type="button" class="pdmc-tg" data-tr="mc">كل الآليات</button></div>
        <div class="pdmc-q"><p>${esc(chName(m.ch))} · خطوة ${i + 1} من ${m.steps.length}</p><h2>${esc(m.t)}</h2></div>
        <div class="pdmc-prog"><div class="trk"><i style="width:${((i + 1) / m.steps.length) * 100}%"></i></div></div>
        ${fig(st.mol, st.t, st.ar)}
        <div class="pdmc-row"><button type="button" class="pdmc-tg" data-tract="mprev" ${i ? '' : 'disabled'}>السابق</button>
          ${last ? `<button type="button" class="pdmc-btn main" data-tr="mc">آلية تانية</button><button type="button" class="pdmc-btn" data-trch="${esc(m.ch)}">افتح ملخص الفصل</button>` : '<button type="button" class="pdmc-btn main" data-tract="mnext">الخطوة التالية</button>'}</div>`;
    }
    function openMech(id) {
      const m = mechOf(id); if (!m) return;
      run = { kind: 'mc', m, i: 0 }; view = 'mc';
      if (X.toTrain) X.toTrain(); else draw();
      X.root.scrollTop = 0;
    }
    const mechsFor = (ch) => {   // buttons under a chapter summary
      const ms = MECHS.filter((m) => m.ch === ch);
      return ms.length ? `<section class="pdmc-sec"><h3>الآليات خطوة بخطوة</h3><div class="pdmc-chips">${ms.map((m) => mechBtn(m.id, m.t)).join('')}</div></section>` : '';
    };

    /* ---------- مختبر SAR ---------- */
    const SAR_N = 10;
    function drawSarMenu() {
      const nOf = (f) => sarQs.filter(([d]) => d.fam === f).length;
      X.body().innerHTML = `${back}<p class="pdmc-lead">كل سؤال عن دواء واحد: بينعطى بالفم؟ ثابت بالحمض؟ مقاوم للـ β-lactamase؟ بيشتغل على Gram-ve؟ prodrug؟ أو أي جيل؟ بعد ما تجاوب، الجزء من التركيب اللي بيفسّر الجواب بيضوى على الرسمة. الأجوبة كلها من ملخص الشرائح، واللي مش مكتوب فيه ما بينسأل.</p>
        <div class="pdmc-row">${SAR.fams.filter(([f]) => nOf(f)).map(([f, t]) => `<button type="button" class="pdmc-btn" data-trsar="${esc(f)}">${en(t)} (${nOf(f)})</button>`).join('')}<button type="button" class="pdmc-btn main" data-trsar="all">الكل (${sarQs.length})</button></div>
        <div class="pdmc-row"><button type="button" class="pdmc-tg" data-tract="sartab">الجدول كامل</button></div>`;
    }
    function startSar(f) {
      run = { kind: 'sar', qs: shuffle(sarQs.filter(([d]) => f === 'all' || d.fam === f)).slice(0, SAR_N), i: 0, ok: 0, answered: false, f };
      view = 'sar'; draw();
    }
    const sarOpts = (k) => (k === 'gen' ? [1, 2, 3, 4, 5].map((g) => [g, `الجيل ${g}`]) : [[1, 'آه'], [0, 'لا']]);
    function drawSar() {
      if (run.i >= run.qs.length) return endRun();
      const [d, m, k] = run.qs[run.i];
      X.body().innerHTML = `${back}${prog(run.i, run.qs.length, run.ok)}
        <div class="pdmc-q"><p>${en(famName(d.fam))} · ${en(m.en)}</p><h2>${esc(SAR.props[k])}</h2></div>
        <figure class="pdmc-2d" role="img" aria-label="${esc(m.en)}"><div id="pdtrSar">${X.svg2d(X.prep(m), null)}</div><small>${en(m.en)}</small></figure>
        <div class="pdmc-opts ${k === 'gen' ? '' : 'two'}">${sarOpts(k).map(([v, t]) => `<button type="button" class="pdmc-opt" data-trsv="${v}">${t}</button>`).join('')}</div>
        <div id="pdtrFb" aria-live="polite"></div>`;
      run.answered = false;
    }
    function answerSar(v) {
      if (run.answered) return;
      const [d, m, k] = run.qs[run.i], [want, why, parts] = d.k[k], ok = v === want;
      run.answered = true; if (ok) run.ok++;
      X.root.querySelectorAll('[data-trsv]').forEach((b) => { const j = +b.dataset.trsv; b.disabled = true; if (j === want) b.classList.add('ok'); else if (j === v) b.classList.add('no'); });
      const hl = partSet(m, parts);
      if (hl.size) X.root.querySelector('#pdtrSar').innerHTML = X.svg2d(X.prep(m), hl);
      const ans = k === 'gen' ? `الجيل ${want}` : want ? 'آه' : 'لا';
      X.root.querySelector('#pdtrFb').innerHTML = `<div class="pdmc-fb ${ok ? 'ok' : 'no'}"><h3>${ok ? 'صح! 👏' : 'مش هيك'} الجواب: ${ans}</h3><p>${md(why)}</p>
        ${d.t ? `<p>${md(d.t)}</p>` : ''}
        <p class="pdmc-sl">من الشرائح: <bdi dir="ltr">${esc(d.sl)}</bdi>${hl.size ? ' · الجزء المضوّي هو اللي بيفسّر الجواب' : ''}</p>
        <div class="row"><button type="button" class="pdmc-btn main" data-tract="sarnext">${run.i >= run.qs.length - 1 ? 'شوف النتيجة' : 'التالي'}</button><button type="button" class="pdmc-btn" data-go3d="${esc(m.id)}">افتحه بالـ 3D</button></div></div>`;
      const nb = X.root.querySelector('[data-tract=sarnext]'); nb && nb.focus({ preventScroll: true });
      nb && nb.scrollIntoView({ block: 'nearest', behavior: X.reduced() ? 'auto' : 'smooth' });
    }
    function drawSarTable() {
      const keys = Object.keys(SAR.props), head = { oral: 'فموي', acid: 'حمض', blr: 'β-lact.', gneg: 'G−', pro: 'pro', gen: 'جيل' };
      const cell = (d, k) => { const x = d.k[k]; return !x ? '<td>—</td>' : `<td>${k === 'gen' ? x[0] : x[0] ? '✓' : '✗'}</td>`; };
      X.body().innerHTML = `<div class="pdmc-row"><button type="button" class="pdmc-tg" data-tr="sar">مختبر SAR</button></div>
        <p class="pdmc-lead">فموي = بينعطى بالفم · حمض = ثابت بالحمض · <bdi dir="ltr">β-lact.</bdi> = مقاوم للـ β-lactamase · <bdi dir="ltr">G−</bdi> = بيشتغل على Gram-ve · pro = prodrug.<br>✓ آه · ✗ لا · — مش مكتوب بالملخص. اضغط على اسم الدواء وبتفتحه بالـ 3D.</p>
        ${SAR.fams.map(([f, t, sl]) => { const ds = SAR.drugs.filter((d) => d.fam === f && X.byId(d.id)), ks = keys.filter((k) => ds.some((d) => d.k[k])); return ds.length ? `<section class="pdmc-sec"><h3>${en(t)} <small>شرائح <bdi dir="ltr">${sl[0]}–${sl[1]}</bdi></small></h3>
          <div class="pdtr-tw"><table class="pdtr-tab"><thead><tr><th>الدواء</th>${ks.map((k) => `<th>${head[k]}</th>`).join('')}</tr></thead>
          <tbody>${ds.map((d) => `<tr><td><button type="button" class="pdtr-nm" data-go3d="${esc(d.id)}">${en(X.byId(d.id).en)}</button></td>${ks.map((k) => cell(d, k)).join('')}</tr>`).join('')}</tbody></table></div></section>` : ''; }).join('')}`;
      X.root.scrollTop = 0;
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
      if (view === 'map') return drawMap();
      if (view === 'sar') return run && run.kind === 'sar' ? (run.answered ? (run.i++, drawSar()) : drawSar()) : drawSarMenu();
      if (view === 'sartab') return drawSarTable();
      if (view === 'rq' && run && run.kind === 'rq') return run.answered ? (run.i++, drawRq()) : drawRq();
      if (view === 'cv') return run && run.kind === 'cv' ? drawCv() : drawCvMenu();
      if (view === 'mc') return run && run.kind === 'mc' ? drawMc() : drawMcMenu();
      if (NM && NM.redraw(view)) return undefined;
      view = ''; run = null; return cards();
    }
    function nextRun() { run.i++; drawRun(); X.root.scrollTop = 0; }
    function click(t, d) {
      if (NM && NM.click(t, d)) return true;
      if (d.tr) {
        const k = d.tr;
        if (NM && NM.start(k)) { view = k; run = null; X.root.scrollTop = 0; return true; }
        if (k === 'rs') return startRS(), true;
        if (k === 'br') return startRun('br', shuffle(BQ)), true;
        if (k === 'rq') return startRq(), true;
        if (k === 'map') mapAt = '';
        view = k; run = null; draw(); return true;
      }
      if (d.trexam) return startExam(+d.trexam), true;
      if (d.tropt !== undefined) { if (run && run.kind === 'exam') answerExam(+d.tropt); else if (run) answerRun(+d.tropt); return true; }
      if (d.trrs) return answerRS(d.trrs), true;
      if (d.trnode !== undefined) { mapAt = d.trnode; view = 'map'; run = null; drawMap(); X.root.scrollTop = 0; return true; }
      if (d.trrq !== undefined) return answerRq(+d.trrq), true;
      if (d.trsar) return startSar(d.trsar), X.root.scrollTop = 0, true;
      if (d.trsv !== undefined) return answerSar(+d.trsv), true;
      if (d.trcv) return startCv(d.trcv), X.root.scrollTop = 0, true;
      if (d.trcvo !== undefined) return answerCv(+d.trcvo), true;
      if (d.trmech) return openMech(d.trmech), true;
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
      else if (a === 'rqnext') { run.i++; drawRq(); X.root.scrollTop = 0; }
      else if (a === 'sarnext') { run.i++; drawSar(); X.root.scrollTop = 0; }
      else if (a === 'sartab') { view = 'sartab'; run = null; drawSarTable(); }
      else if (a === 'mprev' && run && run.kind === 'mc') { run.i--; drawMc(); }
      else if (a === 'mnext' && run && run.kind === 'mc') { run.i++; drawMc(); }
      else if (a === 'away' && run && run.V) { const c = run.qs[run.i][1]; run.V.away(c[0], c[5]); }
      else if (a === 'prio' && run && run.V) run.V.setLabels(prioLabels(run.qs[run.i][1]));
      else if (a === 'eprev') { run.i--; drawExam(); }
      else if (a === 'enext') { run.i = run.i < run.qs.length - 1 ? run.i + 1 : 0; drawExam(); }
      else if (a === 'esubmit') finishExam();
      else if (a === 'copyall') copy(allAsk());
      else if (a === 'share') { try { navigator.share({ title: 'أسئلة بحاجة تأكيد', text: allAsk() }).catch(() => { /* closed */ }); } catch (e) { copy(allAsk()); } }
      return true;
    }
    const count = () => (X.C.games && NM ? NM.count() : 2 + [rsList, BQ, ASK, NODES, EDGES, PROBS, MECHS, sarQs].filter((x) => x.length).length + (NM ? NM.count() : 0));   // أخطائي + امتحان + the cards that have data
    // one level up (2026-12-07, the phone's back button): from any exercise back to the cards
    const up = () => { if (!view && !run) return false; view = ''; run = null; cards(); X.root.scrollTop = 0; return true; };
    return { up, count, has: () => X.PAST.length > 0 || rsList.length > 0 || BQ.length > 0 || NODES.length > 0 || MECHS.length > 0 || sarQs.length > 0 || !!(NM && NM.has()), render: draw, click, mark: (q, ok) => mark(q, ok, false), mechsFor };
  };
})();
