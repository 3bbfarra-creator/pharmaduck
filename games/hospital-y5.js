/* «طابق السنة الخامسة» بمستشفى البطة (2026-12-14، طلب صاحب الموقع: «قسم لكل المواد اللي وريتك اياهم بالصور»).
   أقسام حسب التخصص (رتّبناها 2026-12-14، صاحب الموقع: «رتبها اذا محتاجة»): الصيدلة السريرية، المضادات الحيوية، الباطنة،
   الأعصاب، النفسية، الأطفال، الجلدية، الأورام. كل ملف hospital-y5-<المادة>.js لمادة وحدة، وكل حالة بتروح لقسم تخصصها
   (w)، فقسم ممكن ياخد من أكتر من مادة، ومادة الحالة بتبين بالـ src. نفس معلومة المادة، بس اللعب غير التحدي: «جولة الصيدلي السريري».
   كل مريض إله ملف (القصة، المونيتور، سطور الملف: تحاليل، أدوية، تاريخ) وخطوات: انت صيدلي الفريق، بتقرا الملف
   وبتقرر خطوة خطوة: شو المشكلة، شو بتوصي إله، شو بتراقب. كل خطوة بتنكشف بعد ما تجاوب، مع ليش.
   كل الحقائق من ملفات المادة على الموقع نفسها (مش من الذاكرة)، ومكانها بـ src («اسم الملف · ص N»).
   هاد الملف بيعرّف window.PD_HOSP_Y5W(api) بس؛ الأقسام والمرضى بملفات hospital-y5-<المادة>.js اللي بتعبّي
   window.PD_HOSP_Y5 = { wards: [], cases: [] }.
     ward: { id, ar, full, ic, c, stars, sub: [أسماء المواد اللي حالاته منها] }
     case: { id, w (القسم), av, who, story, age?: 'baby'|'kid', vit, chart: [[عنوان, قيمة]], steps: [{ q, many?: 1, k?: 1,
             o: [[الخيار, صح 1/0, ليش]] }], win: شو صار لما الخطة صح، miss: شو صار لما خطوة مهمة غلطت، src }
   النتيجة: كل الخطوات صح = ✅ (بتنحسب للنجوم)، خطوة مهمة (k، أو أول خطوة إذا ما في k) غلط = ❌، غير هيك ⚠️.
   الحفظ جوّا pd_hosp: st.y5w = { best, seen, rnd, round: { [ward]: [ids] }, y5 }. سؤال «سنة خامسة؟» واحد للطابق كله
   ولقسم السموم (st.tx.y5). */
(function () {
  'use strict';
  window.PD_HOSP_Y5W = function (A) {
    var D = window.PD_HOSP_Y5 || { wards: [], cases: [] };
    var WARDS = (D.wards || []).filter(function (w) { return (D.cases || []).some(function (c) { return c.w === w.id; }); });
    var BYW = {}, BYID = {};
    WARDS.forEach(function (w) { BYW[w.id] = w; if (w.stars == null) w.stars = 8; });
    (D.cases || []).forEach(function (c) { if (BYW[c.w]) BYID[c.id] = c; });
    var ROUND = 4;
    var cur = null;

    var CSS = [
      '.hm-y5room{background:linear-gradient(90deg,color-mix(in srgb,var(--c) 14%,transparent),rgba(255,255,255,.03))}',
      '.hm-y5h{margin:14px 0 6px;font-size:14px;color:var(--muted);text-align:center}',
      '.hm-chart{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;border-radius:16px;border:1px solid var(--line);overflow:hidden}',
      '.hm-chart li{display:flex;gap:10px;padding:8px 12px;border-top:1px dashed var(--line);font-size:13.5px;line-height:1.6}',
      '.hm-chart li:first-child{border-top:0}',
      '.hm-chart li b{flex:none;min-width:84px;color:var(--muted);font-weight:600}',
      '.hm-chart li span{flex:1;min-width:0}',
      '.hm-steps{display:flex;gap:6px;justify-content:center;margin:12px 0 4px}',
      '.hm-steps i{width:28px;height:6px;border-radius:99px;background:var(--line)}',
      '.hm-steps i.on{background:var(--c)}.hm-steps i.ok{background:var(--ok)}.hm-steps i.no{background:var(--bad)}',
      '.hm-opts{display:flex;flex-direction:column;gap:8px}',
      '.hm-op{display:flex;align-items:flex-start;gap:8px;min-height:48px;padding:10px 12px;border-radius:14px;border:1px solid var(--line);background:var(--glass);font-size:14px;font-weight:600;line-height:1.55;text-align:start}',
      'html.pd-light .hm-op{background:#fff}',
      '.hm-op .mk{flex:none;width:20px;text-align:center}',
      '.hm-op.sel{border-color:var(--c);box-shadow:0 0 0 2px color-mix(in srgb,var(--c) 40%,transparent)}',
      '.hm-op.ok{border-color:var(--ok);background:rgba(52,211,153,.12)}.hm-op.no{border-color:var(--bad);background:rgba(248,113,113,.1)}',
      '.hm-op.dim{opacity:.6}',
      '.hm-op .w{display:block;margin-top:4px;font-size:13px;font-weight:500;color:var(--muted)}',
      '.hm-op[disabled]{cursor:default}',
      // the same as قسم السموم's, so this floor looks right without it
      '.hm-txh{margin:2px 0 0;font-size:13.5px;color:var(--muted);line-height:1.6}',
      '.hm-txrev{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:13.5px;line-height:1.65}',
      '.hm-txrev li{padding:8px 10px;border-radius:12px;border:1px solid var(--line)}.hm-txrev li.ok{border-color:rgba(52,211,153,.45)}.hm-txrev li.no{border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.06)}',
      '.hm-txrev .w{display:block;color:var(--muted);font-size:13px}.hm-txrev .y{display:block;font-size:12.5px}',
      '.hm-gate{text-align:center;padding:6px 4px 4px}.hm-gate .ic{font-size:44px;line-height:1}.hm-gate h3{margin:8px 0 4px;font-size:18px}.hm-gate p{margin:0 0 14px;font-size:14px;color:var(--muted);line-height:1.7}'
    ].join('\n');

    function S() {
      var st = A.st();
      if (!st.y5w || typeof st.y5w !== 'object') st.y5w = {};
      var t = st.y5w;
      ['best', 'seen', 'rnd', 'round'].forEach(function (k) { if (!t[k] || typeof t[k] !== 'object' || Array.isArray(t[k])) t[k] = {}; });
      return t;
    }
    function y5() { var t = S(); if (t.y5 != null) return t.y5; var tx = A.st().tx; return tx && tx.y5 != null ? tx.y5 : null; }
    function pool(w) { return (D.cases || []).filter(function (c) { return c.w === w && BYID[c.id]; }); }
    function wardStars(w) {
      var list = pool(w), t = S();
      if (!list.length) return 0;
      var ok = list.filter(function (c) { return t.best[c.id] === 1; }).length, f = ok / list.length;
      return !ok ? 0 : f >= 1 ? 3 : f >= 2 / 3 ? 2 : f >= 1 / 3 ? 1 : 0;
    }
    function stars() { return WARDS.reduce(function (a, w) { return a + wardStars(w.id); }, 0); }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    /* a round: 4 patients (3 in a small ward), first the ones never seen, then the ones never planned right, then the least seen */
    function pickRound(w, avoid) {
      var t = S(), list = pool(w), n = list.length >= 7 ? ROUND : Math.min(3, list.length);
      var score = function (c) { return (t.seen[c.id] ? 100 : 0) + (t.best[c.id] === 1 ? 50 : 0) + (t.seen[c.id] || 0) + (avoid.indexOf(c.id) >= 0 ? 1000 : 0) + Math.random(); };
      var ids = list.map(function (c) { return [score(c), c.id]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, n).map(function (x) { return x[1]; });
      ids.forEach(function (id) { t.seen[id] = (t.seen[id] || 0) + 1; delete t.rnd[id]; });
      t.round[w] = ids;
      A.save();
      return ids;
    }
    // «مادة «X»» or «مادتين «X» و«Y»»: a ward can take its cases from more than one subject
    function subTxt(w) {
      var l = [].concat(w.sub || []).map(function (x) { return '«' + A.bi(x) + '»'; });
      return (l.length > 1 ? 'مواد ' : 'مادة ') + l.join(' و');
    }
    function round(w) {
      var t = S(), ids = t.round[w];
      if (!Array.isArray(ids) || !ids.length || ids.some(function (id) { return !BYID[id] || BYID[id].w !== w; })) ids = pickRound(w, []);
      return ids.map(function (id) { return BYID[id]; });
    }

    /* ---------------- the room on the map ---------------- */
    function room(id, open) {
      var w = BYW[id]; if (!w) return '';
      var t = S(), b = '';
      var ask = !open && y5() == null;
      if (ask) b = '<span class="hm-b fu">❓ سنة خامسة؟</span>';
      else if (!open) b = '<span class="hm-b">🔒 بدّه ' + w.stars + ' ⭐</span>';
      else {
        var left = round(id).filter(function (c) { return t.rnd[c.id] == null; }).length;
        b = left ? '<span class="hm-b">🛏️ ' + left + '</span>' : '<span class="hm-b">✓ خلصت الجولة</span>';
      }
      return '<button type="button" class="hm-room hm-y5room' + (open || ask ? '' : ' lock') + '" data-room="' + id + '" style="--c:' + w.c + '">' +
        '<span class="win" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="ic" aria-hidden="true">' + w.ic + '</span><b>' + A.esc(w.full) + '</b>' + A.starRow(wardStars(id)) +
        '<span class="hm-badges">' + b + '</span></button>';
    }

    /* ---------------- the ward ---------------- */
    function bedHtml(c) {
      var w = BYW[c.w], r = S().rnd[c.id], cls = '', chip, sub;
      if (r == null) { chip = '<span class="hm-chip new">🆕 جديد</span>'; sub = c.story; }
      else if (r === 'ok') { cls = ' done-ok'; chip = '<span class="hm-chip ok">✅ خطة صح</span>'; sub = c.win; }
      else { cls = ' done-no'; chip = '<span class="hm-chip no">' + (r === 'half' ? '⚠️ نص صح' : '❌ الخطة غلطت') + '</span>'; sub = 'بيرجعلك بجولة جاية'; }
      return '<button type="button" class="hm-bed' + cls + '" data-y5bed="' + c.id + '" style="--c:' + w.c + '">' +
        '<span class="frame" aria-hidden="true"><span class="head"></span><span class="mat"></span><span class="blk"></span><span class="av">' + c.av + '</span>' +
        '<svg class="ln" viewBox="0 0 58 18" aria-hidden="true"><path d="M0 10h14l3-6 4 12 4-10 3 4h30"/></svg>' +
        '<span class="leg" style="inset-inline-start:20px"></span><span class="leg" style="inset-inline-end:14px"></span></span>' +
        chip + '<b>' + A.bi(c.who) + '</b><small>' + A.bi(sub) + '</small></button>';
    }
    function drawWard(id) {
      var w = BYW[id]; if (!w) return A.drawMap();
      cur = null;
      A.clearTimers();
      A.setView({ v: 'y5', w: id });
      var t = S(), list = round(id), all = pool(id), done = list.every(function (c) { return t.rnd[c.id] != null; });
      var solved = all.filter(function (c) { return t.best[c.id] === 1; }).length;
      A.paint(A.topBar(w.ic + ' ' + A.esc(w.full), A.starRow(wardStars(id)) + ' · خطط صح ' + solved + ' من ' + all.length, 'map') +
        '<section class="hm-card" aria-label="كيف بتلعب"><h3>📋 جولة الصيدلي السريري</h3><p class="hm-txh">انت صيدلي الفريق. افتح ملف المريض، اقرا القصة والتحاليل والأدوية، وقرّر خطوة خطوة: شو المشكلة، وشو بتوصي إله. كل الحالات من ملفات ' + subTxt(w) + '.</p></section>' +
        '<div class="hm-beds">' + list.map(bedHtml).join('') + '</div>' +
        (done ? '<p class="hm-note">خلصت الجولة. ' + A.starRow(wardStars(id)) + '</p><div class="hm-row c"><button type="button" class="hm-btn main" data-y5round="' + id + '">🔄 جولة جديدة</button><button type="button" class="hm-btn" data-act="map">🏥 الخريطة</button></div>' : ''));
    }

    /* ---------------- a patient: step by step ---------------- */
    function keyOf(c, i) { var any = c.steps.some(function (s) { return s.k; }); return any ? !!c.steps[i].k : i === 0; }
    function openCase(id) {
      var c = BYID[id]; if (!c) return;
      cur = { c: c, i: 0, ans: [], pick: [], phase: 'ask', order: c.steps.map(function (s) { return shuffle(s.o.map(function (_, j) { return j; })); }) };
      A.beep('pick');
      drawCase();
    }
    function stepOk(s, pick) {
      var right = s.o.map(function (o, j) { return o[1] ? j : -1; }).filter(function (j) { return j >= 0; });
      if (!s.many) return pick.length === 1 && right.indexOf(pick[0]) >= 0;
      return pick.length === right.length && right.every(function (j) { return pick.indexOf(j) >= 0; });
    }
    function chartHtml(c) {
      if (!c.chart || !c.chart.length) return '';
      return '<section class="hm-card" aria-label="الملف"><h3>📋 الملف</h3><ul class="hm-chart">' +
        c.chart.map(function (r) { return '<li><b>' + A.bi(r[0]) + '</b><span' + (r[2] ? ' style="flex:1;min-width:0"' : '') + '>' + (A.ecgHtml(r[2], r[1]) || A.bi(r[1])) + '</span></li>'; }).join('') + '</ul></section>';
    }
    function stepHtml() {
      var c = cur.c, s = c.steps[cur.i], open = cur.phase === 'ask', ok = !open && cur.ans[cur.i];
      var opts = cur.order[cur.i].map(function (j) {
        var o = s.o[j], picked = cur.pick.indexOf(j) >= 0, cls = '', mk = '';
        if (open) { if (picked) { cls = ' sel'; mk = s.many ? '✔' : ''; } else if (s.many) mk = '○'; }
        else if (o[1]) { cls = ' ok'; mk = '✅'; }
        else if (picked) { cls = ' no'; mk = '❌'; }
        else cls = ' dim';
        var why = !open && (o[1] || picked) ? '<span class="w">' + A.bi(o[2]) + '</span>' : '';
        return '<button type="button" class="hm-op' + cls + '" data-y5op="' + j + '"' + (open ? '' : ' disabled') + '>' + (mk ? '<span class="mk" aria-hidden="true">' + mk + '</span>' : '') + '<span>' + A.bi(o[0]) + why + '</span></button>';
      }).join('');
      var last = cur.i === c.steps.length - 1;
      var foot = open
        ? (s.many ? '<p class="hm-txh" role="status">اختار كل اللي بينطبق، وبعدين «✔ تأكيد».</p><div class="hm-row c"><button type="button" class="hm-btn main" data-y5ok="1"' + (cur.pick.length ? '' : ' disabled') + '>✔ تأكيد</button></div>' : '')
        : '<div class="hm-res ' + (ok ? 'ok' : 'no') + '" role="status" style="margin-top:10px"><h3>' + (ok ? '✅ صح' : '❌ مش هاي') + '</h3>' +
          '<div class="hm-row c" style="margin-top:6px"><button type="button" class="hm-btn main" data-y5next="1">' + (last ? '🧾 شوف شو صار' : '▶ الخطوة الجاية') + '</button></div></div>';
      return '<h3 class="hm-q">' + (c.steps.length > 1 ? 'الخطوة ' + (cur.i + 1) + ' من ' + c.steps.length + ': ' : '') + A.bi(s.q) + '</h3><div class="hm-opts" role="group">' + opts + '</div>' + foot;
    }
    function dots() {
      var c = cur.c;
      return '<div class="hm-steps" aria-hidden="true">' + c.steps.map(function (_, i) {
        return '<i class="' + (i < cur.ans.length ? (cur.ans[i] ? 'ok' : 'no') : i === cur.i ? 'on' : '') + '"></i>';
      }).join('') + '</div>';
    }
    function drawCase() {
      var c = cur.c, w = BYW[c.w];
      A.setView({ v: 'y5case', w: c.w });
      A.paint(A.topBar(c.av + ' ' + A.bi(c.who), w.ic + ' ' + A.esc(w.full), 'y5ward') +
        '<div style="--c:' + w.c + '"><section class="hm-card"><div class="hm-pt"><span class="av" aria-hidden="true">' + c.av + '</span><div><b>' + A.bi(c.who) + '</b><p>' + A.bi(c.story) + '</p></div></div></section>' +
        A.monitorHtml(c.who, c.vit) + chartHtml(c) + dots() +
        (cur.phase === 'end' ? '' : '<div id="y5Step">' + stepHtml() + '</div>') +
        '<div id="y5Res" aria-live="polite"></div></div>');
      A.startEcg(c.vit.hr);
      A.paintVitals(cur.vit || c.vit, c.age);
    }
    function keepScroll(fn) { var r = A.root(), y = r ? r.scrollTop : 0; fn(); if (r) r.scrollTop = y; }
    function tapOp(j) {
      if (!cur || cur.phase !== 'ask') return;
      var s = cur.c.steps[cur.i];
      if (s.many) {
        var k = cur.pick.indexOf(j);
        if (k >= 0) cur.pick.splice(k, 1); else cur.pick.push(j);
        A.beep('pick');
        return keepScroll(drawCase);
      }
      cur.pick = [j];
      answer();
    }
    function answer() {
      if (!cur || cur.phase !== 'ask' || !cur.pick.length) return;
      var ok = stepOk(cur.c.steps[cur.i], cur.pick);
      cur.ans[cur.i] = ok;
      cur.phase = 'seen';
      A.beep(ok ? 'ok' : 'bad');
      keepScroll(drawCase);
      var box = A.root() && A.root().querySelector('#y5Step .hm-res');
      if (box) box.scrollIntoView({ block: 'nearest', behavior: A.reduced() ? 'auto' : 'smooth' });
    }
    function next() {
      if (!cur || cur.phase !== 'seen') return;
      if (cur.i < cur.c.steps.length - 1) { cur.i++; cur.pick = []; cur.phase = 'ask'; drawCase(); var q = A.root() && A.root().querySelector('#y5Step'); if (q) q.scrollIntoView({ block: 'start', behavior: A.reduced() ? 'auto' : 'smooth' }); return; }
      finish();
    }
    function finish() {
      var c = cur.c, t = S(), st = A.st(), first = t.rnd[c.id] == null;
      var bad = cur.ans.map(function (ok, i) { return ok ? -1 : i; }).filter(function (i) { return i >= 0; });
      var kind = !bad.length ? 'ok' : bad.some(function (i) { return keyOf(c, i); }) ? 'no' : 'half';
      var before = A.totalStars();
      var gain = first ? (kind === 'ok' ? 15 : kind === 'half' ? 5 : 0) : 0;
      t.rnd[c.id] = kind;
      if (kind === 'ok') t.best[c.id] = 1; else if (t.best[c.id] == null) t.best[c.id] = 0;
      st.n = (st.n || 0) + 1;
      st.rep += gain;
      if (kind === 'ok') A.mission('treat');
      A.save();
      A.unlockToast(before);
      var after = A.outcome({ vit: c.vit, age: c.age }, kind);
      cur.phase = 'end'; cur.vit = c.vit;
      drawCase();
      A.tween(c.vit, after, c.age, A.reduced() ? 0 : 1600, function () { if (cur) cur.vit = after; });
      A.beep(kind === 'ok' ? 'win' : kind === 'half' ? 'pick' : 'alarm');
      var head = kind === 'ok' ? '✅ خطة صح!' : kind === 'half' ? '⚠️ المريض عدّاها، بس الخطة مش كاملة' : '❌ الخطة غلطت';
      var list = c.steps.map(function (s, i) {
        var right = s.o.filter(function (o) { return o[1]; });
        return '<li class="' + (cur.ans[i] ? 'ok' : 'no') + '"><b>' + (cur.ans[i] ? '✅ ' : '❌ ') + A.bi(s.q) + '</b>' + (keyOf(c, i) ? ' <small>· مهمة</small>' : '') +
          '<span class="y">الصح: ' + right.map(function (o) { return A.bi(o[0]); }).join(' · ') + '</span><span class="w">' + right.map(function (o) { return A.bi(o[2]); }).join(' ') + '</span></li>';
      }).join('');
      var left = round(c.w).filter(function (x) { return t.rnd[x.id] == null; });
      var box = A.root() && A.root().querySelector('#y5Res');
      if (!box) return;
      box.innerHTML = '<div class="hm-res ' + kind + '" role="status"><h3>' + head + (gain ? '<span class="hm-plus">+' + gain + ' 🏅</span>' : '') + '</h3>' +
        '<p>' + A.bi(kind === 'no' && c.miss ? c.miss : c.win) + '</p><ul class="hm-txrev">' + list + '</ul>' +
        '<p class="hm-sl">من ملف المادة: ' + A.slHtml(c.src) + '</p>' +
        '<div class="hm-row" style="margin-top:10px">' + (left.length ? '<button type="button" class="hm-btn main" data-y5bed="' + left[0].id + '">🛏️ المريض الجاي</button>' : '<button type="button" class="hm-btn main" data-act="y5ward">' + BYW[c.w].ic + ' القسم</button>') +
        '<button type="button" class="hm-btn" data-act="map">🏥 الخريطة</button></div></div>';
      box.scrollIntoView({ block: 'start', behavior: A.reduced() ? 'auto' : 'smooth' });
    }

    /* ---------------- «هل انت سنة خامسة أو أكبر؟» (one answer for the whole floor and قسم السموم) ---------------- */
    var gateFor = null;
    function gate(id, have) {
      var root = A.root(), w = BYW[id]; if (!root || !w) return;
      A.closeSheet();
      gateFor = id;
      var first = y5() == null;
      var sh = document.createElement('div');
      sh.className = 'hm-sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', w.full);
      sh.innerHTML = '<div class="hm-sheet-in"><div class="hm-sheet-top"><b>' + w.ic + ' ' + A.esc(w.full) + '</b><button type="button" class="hm-mini" data-act="sheetclose" aria-label="سكّر">✕</button></div>' +
        '<div class="hm-gate"><div class="ic" aria-hidden="true">🎓</div>' +
        (first ? '<h3>هل انت سنة خامسة أو أكبر؟</h3><p>هاد القسم من ' + subTxt(w) + ' بالسنة الخامسة. إذا لسا ما وصلتها، بيفتحلك لما يصير معك ' + w.stars + ' ⭐.</p>' +
          '<div class="hm-row c"><button type="button" class="hm-btn main" data-y5y5="1">أه</button><button type="button" class="hm-btn" data-y5y5="0">لا لسا</button></div>'
          : '<h3>🔒 بيفتح بـ ' + w.stars + ' ⭐</h3><p>معك ' + have + ' ⭐. وإذا صرت سنة خامسة، بتقدر تفتحه هلأ.</p>' +
          '<div class="hm-row c"><button type="button" class="hm-btn main" data-y5y5="1">🎓 صرت سنة خامسة</button><button type="button" class="hm-btn" data-act="sheetclose">تمام</button></div>') +
        '</div></div>';
      root.appendChild(sh);
      A.beep('pick');
    }
    function setY5(y) {
      var t = S(), st = A.st();
      t.y5 = y ? 1 : 0;
      if (st.tx && typeof st.tx === 'object') st.tx.y5 = t.y5; else st.tx = { y5: t.y5 };
      A.save();
      A.closeSheet();
      var w = BYW[gateFor];
      if (y) { A.beep('ok'); if (w) A.goRoom(w.id); else A.drawMap(); }
      else { if (w) A.toast('🔒 ' + w.full + ' بيفتح لما يصير معك ' + w.stars + ' ⭐'); A.drawMap(); }
    }

    /* ---------------- hooks for hospital.js ---------------- */
    function click(t) {
      if (t.dataset.y5bed) { openCase(t.dataset.y5bed); return true; }
      if (t.dataset.y5op != null) { tapOp(+t.dataset.y5op); return true; }
      if (t.dataset.y5ok) { answer(); return true; }
      if (t.dataset.y5next) { next(); return true; }
      if (t.dataset.y5round) { var w = t.dataset.y5round; pickRound(w, (S().round[w] || []).slice()); A.beep('pick'); drawWard(w); return true; }
      if (t.dataset.y5y5 != null) { setY5(t.dataset.y5y5 === '1'); return true; }
      if (t.dataset.act === 'y5ward') { drawWard(cur ? cur.c.w : (A.view && A.view().w)); return true; }
      return false;
    }
    function up(v) {
      if (v.v === 'y5case') { drawWard(v.w); return true; }
      if (v.v === 'y5') { A.drawMap(); return true; }
      return false;
    }
    if (!document.getElementById('hm-y5-css')) { var s = document.createElement('style'); s.id = 'hm-y5-css'; s.textContent = CSS; document.head.appendChild(s); }
    return {
      wards: WARDS, has: function (id) { return !!BYW[id]; }, stars: stars, wardStars: wardStars, room: room, enter: drawWard,
      click: click, up: up, gate: gate, y5: y5
    };
  };
})();
