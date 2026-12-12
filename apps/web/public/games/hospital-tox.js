/* «☠️ قسم السموم» بمستشفى البطة (2026-12-12، طلب صاحب الموقع): «الساعة بتمشي».
   بيختلف عن تحدي السموم بالآلية مش بالمعلومة: هناك «شو التسمّم وشو الترياق؟»، وهون «إيمتى؟».
   كل مريض إله شريط وقت من لحظة البلع (data: hospital-tox-data.js، window.PD_HOSP_TOX). انت صيدلي الفريق: بتكبس على
   بطاقة، وبعدين على «＋» جنب الساعة اللي بتقترحها، أو على «🚫 مش لهالمريض». لما تخلص البطاقات «▶ قدّم الوقت»:
   الساعة بتمشي خانة خانة، كل خانة بتكشف شو بيصير للمريض وإذا بطاقاتها صح، والمونيتور بيتغيّر لآخر النتيجة.
   النتيجة: كل البطاقات صح = ✅ (نجمة القسم بتنحسب)، البطاقات المهمة (key) صح وغيرها لأ = ⚠️، بطاقة مهمة غلط = ❌
   والمريض بيصير معه اللي بـ miss.
   هاد الملف بيعرّف window.PD_HOSP_TOXW(api) بس، وhospital.js بيناديه بأدواته (paint، المونيتور، النجوم، الحفظ…).
   الحفظ جوّا pd_hosp: st.tx = { best, seen, rnd, round }. */
(function () {
  'use strict';
  window.PD_HOSP_TOXW = function (A) {
    var D = window.PD_HOSP_TOX || { CARDS: {}, cases: [] };
    var CARDS = D.CARDS || {}, CASES = D.cases || [], BYID = {};
    CASES.forEach(function (c) { BYID[c.id] = c; });
    var W = { id: 'tox', ar: 'السموم', full: 'قسم السموم', ic: '☠️', c: '#84cc16', stars: 6 };
    var ROUND = 4, STEP_MS = 1000;
    var cur = null;

    var CSS = [
      '.hm-txroom{border-top-color:#84cc16;background:linear-gradient(90deg,rgba(132,204,22,.12),rgba(255,255,255,.03))}',
      '.hm-tl{display:flex;flex-direction:column;border-radius:20px;border:1px solid var(--line);background:var(--glass);overflow:hidden}',
      '.hm-tr{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-top:1px dashed var(--line);min-height:58px;transition:background .3s}',
      '.hm-tr:first-child{border-top:0}',
      '.hm-tr .tm{flex:none;width:72px;display:flex;justify-content:center;padding-top:5px}',
      '.hm-tr .tm b{font-size:13px;padding:4px 9px;border-radius:99px;background:rgba(132,204,22,.14);border:1px solid rgba(132,204,22,.45);white-space:nowrap}',
      '.hm-tr.lock{opacity:.5}.hm-tr.lock .tm b{background:transparent;border-style:dashed}',
      '.hm-tr.arr .tm b{background:#84cc16;color:#13210a;border-color:#84cc16}',
      '.hm-tr .chips{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:36px}',
      '.hm-tr .ph{font-size:12.5px;color:var(--muted)}',
      '.hm-tr .stg{display:none;flex-basis:100%;font-size:12.5px;line-height:1.6;color:var(--muted)}',
      '.hm-tr.on .stg{display:block;animation:hmFade .3s}',
      '.hm-tr.now{background:rgba(132,204,22,.13)}',
      '.hm-tr.bin .tm b{background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.45)}',
      '.hm-put{flex:none;width:44px;height:38px;border-radius:12px;border:1.5px dashed #84cc16;background:rgba(132,204,22,.1);font-size:19px;font-weight:700}',
      '.hm-tc{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 11px;border-radius:12px;border:1px solid var(--line);background:var(--glass);font-size:13.5px;font-weight:600;line-height:1.35;text-align:start}',
      'html.pd-light .hm-tc{background:#fff}',
      '.hm-tc.sel{border-color:#84cc16;box-shadow:0 0 0 2px rgba(132,204,22,.35);background:rgba(132,204,22,.14)}',
      '.hm-tc .mk{display:none}',
      '.hm-tr.on .hm-tc .mk{display:inline}',
      '.hm-tr.on .hm-tc.ok{border-color:var(--ok);background:rgba(52,211,153,.13)}.hm-tr.on .hm-tc.no{border-color:var(--bad);background:rgba(248,113,113,.12)}',
      '.hm-tray{display:flex;flex-wrap:wrap;gap:8px;padding:10px;border-radius:18px;border:1px dashed var(--line);min-height:58px;align-items:center}',
      '.hm-tray .ph{font-size:13px;color:var(--muted)}',
      '.hm-txh{margin:2px 0 0;font-size:13.5px;color:var(--muted);line-height:1.6}',
      '.hm-txrev{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:13.5px;line-height:1.65}',
      '.hm-txrev li{padding:8px 10px;border-radius:12px;border:1px solid var(--line)}.hm-txrev li.ok{border-color:rgba(52,211,153,.45)}.hm-txrev li.no{border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.06)}',
      '.hm-txrev .w{display:block;color:var(--muted);font-size:13px}',
      '.hm-txrev .y{display:block;font-size:12.5px}'
    ].join('\n');

    function S() {
      var st = A.st();
      if (!st.tx || typeof st.tx !== 'object') st.tx = {};
      var t = st.tx;
      ['best', 'seen', 'rnd'].forEach(function (k) { if (!t[k] || typeof t[k] !== 'object') t[k] = {}; });
      if (!Array.isArray(t.round)) t.round = [];
      return t;
    }
    function stars() {
      if (!CASES.length) return 0;
      var t = S(), ok = CASES.filter(function (c) { return t.best[c.id] === 1; }).length, f = ok / CASES.length;
      return !ok ? 0 : f >= 1 ? 3 : f >= 2 / 3 ? 2 : f >= 1 / 3 ? 1 : 0;
    }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    /* a round: 4 patients, first the ones never seen, then the ones never planned right, then the least seen */
    function pickRound(avoid) {
      var t = S();
      var score = function (c) { return (t.seen[c.id] ? 100 : 0) + (t.best[c.id] === 1 ? 50 : 0) + (t.seen[c.id] || 0) + (avoid.indexOf(c.id) >= 0 ? 1000 : 0) + Math.random(); };
      var ids = CASES.map(function (c) { return [score(c), c.id]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, ROUND).map(function (x) { return x[1]; });
      ids.forEach(function (id) { t.seen[id] = (t.seen[id] || 0) + 1; delete t.rnd[id]; });
      t.round = ids;
      A.save();
      return ids;
    }
    function round() {
      var t = S();
      if (!t.round.length || t.round.some(function (id) { return !BYID[id]; })) pickRound([]);
      return t.round.map(function (id) { return BYID[id]; });
    }
    function labelOf(k) { var c = CARDS[k] || ['•', k]; return c[0] + ' ' + c[1]; }
    function cardBtn(k, cls, mark) {
      return '<button type="button" class="hm-tc' + (cls ? ' ' + cls : '') + '" data-txcard="' + k + '"' + (cur && cur.phase !== 'plan' ? ' disabled' : '') + '>' +
        (mark ? '<span class="mk" aria-hidden="true">' + mark + '</span>' : '') + A.bi(labelOf(k)) + '</button>';
    }
    function slotName(c, i) { return i === -1 ? '🚫 مش لهالمريض' : c.slots[i]; }

    /* ---------------- the room on the map ---------------- */
    function room(open) {
      var t = S(), b = '';
      if (!open) b = '<span class="hm-b">🔒 بدّه ' + W.stars + ' ⭐</span>';
      else {
        var left = round().filter(function (c) { return t.rnd[c.id] == null; }).length;
        b = left ? '<span class="hm-b">🛏️ ' + left + '</span>' : '<span class="hm-b">✓ خلصت الجولة</span>';
        b += '<span class="hm-b">⏳ شريط الوقت</span>';
      }
      return '<button type="button" class="hm-room hm-txroom' + (open ? '' : ' lock') + '" data-room="tox" style="--c:' + W.c + '">' +
        '<span class="win" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="ic" aria-hidden="true">' + W.ic + '</span><b>' + W.full + '</b>' + A.starRow(stars()) +
        '<span class="hm-badges">' + b + '</span></button>';
    }

    /* ---------------- the ward ---------------- */
    function bedHtml(c) {
      var r = S().rnd[c.id], cls = '', chip, sub;
      if (r == null) { chip = '<span class="hm-chip new">🆕 جديد</span>'; sub = c.story; }
      else if (r === 'ok') { cls = ' done-ok'; chip = '<span class="hm-chip ok">✅ خطة صح</span>'; sub = c.win; }
      else { cls = ' done-no'; chip = '<span class="hm-chip no">' + (r === 'half' ? '⚠️ نص صح' : '❌ الخطة غلطت') + '</span>'; sub = 'شوف الشرح، وبيرجعلك بجولة جاية'; }
      return '<button type="button" class="hm-bed' + cls + '" data-txbed="' + c.id + '" style="--c:' + W.c + '">' +
        '<span class="frame" aria-hidden="true"><span class="head"></span><span class="mat"></span><span class="blk"></span><span class="av">' + c.av + '</span>' +
        '<svg class="ln" viewBox="0 0 58 18" aria-hidden="true"><path d="M0 10h14l3-6 4 12 4-10 3 4h30"/></svg>' +
        '<span class="leg" style="inset-inline-start:20px"></span><span class="leg" style="inset-inline-end:14px"></span></span>' +
        chip + '<b>' + A.bi(c.who) + '</b><small>' + A.bi(sub) + '</small></button>';
    }
    function drawWard() {
      cur = null;
      A.clearTimers();
      A.setView({ v: 'tox' });
      var t = S(), list = round(), done = list.every(function (c) { return t.rnd[c.id] != null; });
      var solved = CASES.filter(function (c) { return t.best[c.id] === 1; }).length;
      A.paint(A.topBar(W.ic + ' ' + W.full, A.starRow(stars()) + ' · خطط صح ' + solved + ' من ' + CASES.length, 'map') +
        '<section class="hm-card" aria-label="كيف بتلعب"><h3>⏳ الساعة بتمشي</h3><p class="hm-txh">كل مريض إله شريط وقت من لحظة البلع. انت صيدلي الفريق: حطّ كل بطاقة على الساعة اللي بتقترحها، أو بـ «🚫 مش لهالمريض». بعدين قدّم الوقت وشوف شو بيصير.</p></section>' +
        '<div class="hm-beds">' + list.map(bedHtml).join('') + '</div>' +
        (done ? '<p class="hm-note">خلصت الجولة. ' + A.starRow(stars()) + '</p><div class="hm-row c"><button type="button" class="hm-btn main" data-act="txround">🔄 جولة جديدة</button><button type="button" class="hm-btn" data-act="map">🏥 الخريطة</button></div>' : ''));
    }

    /* ---------------- a patient: plan on the timeline ---------------- */
    function openCase(id) {
      var c = BYID[id]; if (!c) return;
      cur = { c: c, place: {}, sel: null, phase: 'plan', order: shuffle(Object.keys(c.plan)), res: null };
      A.beep('pick');
      drawCase();
    }
    function judge() {
      var c = cur.c;
      var rows = Object.keys(c.plan).map(function (k) {
        var at = c.plan[k][0], p = cur.place[k];
        return { k: k, at: at, p: p, ok: at.length ? at.indexOf(p) >= 0 : p === -1, why: c.plan[k][1], key: c.key.indexOf(k) >= 0 };
      });
      var bad = rows.filter(function (r) { return !r.ok; }), keyBad = bad.filter(function (r) { return r.key; });
      return { rows: rows, kind: keyBad.length ? 'no' : bad.length ? 'half' : 'ok', keyBad: keyBad };
    }
    function rowHtml(i) {
      var c = cur.c, plan = cur.phase === 'plan', isBin = i === -1;
      var lock = !isBin && i < c.arr, here = cur.order.filter(function (k) { return cur.place[k] === i; });
      var res = cur.res, marks = {};
      if (res) res.rows.forEach(function (r) { marks[r.k] = r.ok; });
      var chips = here.map(function (k) { return cardBtn(k, res ? (marks[k] ? 'ok' : 'no') : '', res ? (marks[k] ? '✅' : '❌') : ''); }).join('');
      var stg = !isBin && c.stage[i] ? '<span class="stg">🩺 ' + A.bi(c.stage[i]) + '</span>' : '';
      var ph = !here.length ? '<span class="ph">' + (lock ? 'قبل ما يوصل' : isBin ? 'البطاقات اللي ما بتقترحها' : '') + '</span>' : '';
      var put = plan && cur.sel && !lock ? '<button type="button" class="hm-put" data-txslot="' + i + '" aria-label="حطّ البطاقة على ' + A.esc(slotName(c, i)) + '">＋</button>' : '';
      return '<div class="hm-tr' + (lock ? ' lock' : '') + (i === c.arr ? ' arr' : '') + (isBin ? ' bin' : '') + '" data-row="' + i + '">' +
        '<span class="tm"><b>' + (isBin ? '🚫' : A.esc(c.slots[i])) + '</b></span><div class="chips">' + chips + ph + stg + '</div>' + put + '</div>';
    }
    function drawCase() {
      var c = cur.c, plan = cur.phase === 'plan';
      A.setView({ v: 'txcase' });
      var tray = cur.order.filter(function (k) { return cur.place[k] == null; });
      var hint = !plan ? '' : tray.length ? (cur.sel ? 'هلأ كبسة على «＋» جنب الساعة اللي بتقترحها، أو جنب «🚫».' : 'كبسة على بطاقة، وبعدين على «＋» جنب الساعة اللي بتقترحها. والبطاقة اللي حطّيتها بترجعها بكبسة.') : 'خلصت البطاقات. راجع الخطة وقدّم الوقت.';
      var slots = c.slots.map(function (_, i) { return rowHtml(i); }).join('');
      A.paint(A.topBar(c.av + ' ' + A.bi(c.who), '☠️ ' + W.full + ' · وصل: ' + A.esc(c.slots[c.arr]) + (c.arr ? ' من البلع' : ''), 'txward') +
        '<section class="hm-card"><div class="hm-pt"><span class="av" aria-hidden="true">' + c.av + '</span><div><b>' + A.bi(c.who) + '</b><p>' + A.bi(c.story) + '</p></div></div></section>' +
        A.monitorHtml(c.who, c.vit) +
        '<h3 class="hm-q">⏳ شو بتقترح على الفريق، وإيمتى؟</h3>' +
        '<div class="hm-tl" id="txTl" aria-label="شريط الوقت">' + slots + '</div>' +
        '<div class="hm-tl" aria-label="مش لهالمريض">' + rowHtml(-1) + '</div>' +
        (plan ? '<p class="hm-txh" role="status">' + hint + '</p><div class="hm-tray" aria-label="البطاقات">' + (tray.length ? tray.map(function (k) { return cardBtn(k, cur.sel === k ? 'sel' : ''); }).join('') : '<span class="ph">✓ كل البطاقات انحطّت</span>') + '</div>' +
          '<div class="hm-row c"><button type="button" class="hm-btn main" data-txgo="1"' + (tray.length ? ' disabled' : '') + '>▶ قدّم الوقت</button>' +
          '<button type="button" class="hm-btn" data-txlesson="1">📖 اقرأ الشرح</button></div>' : '') +
        '<div id="txRes" aria-live="polite"></div>');
      A.startEcg(c.vit.hr);
      A.paintVitals(cur.vit || c.vit, c.age);
    }
    function tapCard(k) {
      if (!cur || cur.phase !== 'plan' || !cur.c.plan[k]) return;
      if (cur.place[k] != null) { delete cur.place[k]; cur.sel = k; }
      else cur.sel = cur.sel === k ? null : k;
      A.beep('pick');
      keepScroll(drawCase);
    }
    function putCard(i) {
      if (!cur || cur.phase !== 'plan' || !cur.sel) return;
      if (i !== -1 && (i < cur.c.arr || i >= cur.c.slots.length)) return;
      cur.place[cur.sel] = i; cur.sel = null;
      A.beep('blip');
      keepScroll(drawCase);
    }
    // a tap on a card shouldn't throw the player back to the top of a long screen
    function keepScroll(fn) {
      var r = A.root(), y = r ? r.scrollTop : 0;
      fn();
      if (r) r.scrollTop = y;
    }

    /* ---------------- ▶ قدّم الوقت ---------------- */
    function go() {
      if (!cur || cur.phase !== 'plan') return;
      var c = cur.c;
      if (cur.order.some(function (k) { return cur.place[k] == null; })) return;
      var res = judge(), t = S(), st = A.st(), first = t.rnd[c.id] == null;
      var before = A.totalStars();
      var gain = first ? (res.kind === 'ok' ? 15 : res.kind === 'half' ? 5 : 0) : 0;
      t.rnd[c.id] = res.kind;
      if (res.kind === 'ok') t.best[c.id] = 1; else if (t.best[c.id] == null) t.best[c.id] = 0;
      st.n = (st.n || 0) + 1;
      st.rep += gain;
      if (res.kind === 'ok') A.mission('treat');
      A.save();
      A.unlockToast(before);
      res.gain = gain;
      res.after = A.outcome({ vit: c.vit, age: c.age }, res.kind);
      cur.res = res; cur.phase = 'run';
      keepScroll(drawCase);
      var rows = [].slice.call(A.root().querySelectorAll('#txTl .hm-tr')), i = c.arr;
      var total = (c.slots.length - c.arr) * STEP_MS;
      if (A.reduced()) { rows.forEach(function (r) { r.classList.add('on'); }); return done(); }
      A.tween(c.vit, res.after, c.age, total, function () { /* the steps below finish the run */ });
      (function step() {
        if (!cur || cur.phase !== 'run') return;
        rows.forEach(function (r) { r.classList.remove('now'); });
        var r = rows[i];
        if (r) {
          r.classList.add('on', 'now');
          r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          var marks = [].slice.call(r.querySelectorAll('.hm-tc'));
          if (marks.length) A.beep(marks.some(function (m) { return m.classList.contains('no'); }) ? 'bad' : 'blip');
        }
        i++;
        if (i < c.slots.length) A.addTimer(setTimeout(step, STEP_MS));
        else A.addTimer(setTimeout(function () { rows.forEach(function (x) { x.classList.remove('now'); }); done(); }, STEP_MS));
      })();
    }
    function done() {
      if (!cur || !cur.res) return;
      var c = cur.c, res = cur.res;
      cur.phase = 'done';
      var bin = A.root().querySelector('.hm-tr.bin'); if (bin) bin.classList.add('on');
      A.paintVitals(res.after, c.age);
      A.beep(res.kind === 'ok' ? 'win' : res.kind === 'half' ? 'pick' : 'alarm');
      // the first key card that went wrong, in the order of the timeline, says what happened to the patient
      var firstBad = res.keyBad.slice().sort(function (a, b) { return (a.p == null ? 99 : a.p) - (b.p == null ? 99 : b.p); })[0];
      var head = res.kind === 'ok' ? '✅ خطة صح!' : res.kind === 'half' ? '⚠️ المريض عدّاها، بس الخطة مش كاملة' : '❌ الخطة غلطت';
      var story = res.kind === 'no' && firstBad ? c.miss[firstBad.k] : c.win;
      var list = res.rows.slice().sort(function (a, b) { return (a.ok ? 1 : 0) - (b.ok ? 1 : 0); }).map(function (r) {
        var right = r.at.length ? r.at.map(function (i) { return c.slots[i]; }).join(' أو ') : 'مش لهالمريض';
        return '<li class="' + (r.ok ? 'ok' : 'no') + '"><b>' + (r.ok ? '✅ ' : '❌ ') + A.bi(labelOf(r.k)) + '</b>' + (r.key ? ' <small>· مهمة</small>' : '') +
          '<span class="y">الصح: ' + A.bi(right) + (r.ok ? '' : ' · انت: ' + A.bi(slotName(c, r.p))) + '</span>' +
          '<span class="w">' + A.bi(r.why) + '</span></li>';
      }).join('');
      var t = S(), left = round().filter(function (x) { return t.rnd[x.id] == null; });
      var box = A.root().querySelector('#txRes');
      if (!box) return;
      box.innerHTML = '<div class="hm-res ' + res.kind + '" role="status"><h3>' + head + (res.gain ? '<span class="hm-plus">+' + res.gain + ' 🏅</span>' : '') + '</h3>' +
        '<p>' + A.bi(story) + '</p><ul class="hm-txrev">' + list + '</ul>' +
        '<p class="hm-sl">من الشرائح: ' + A.slHtml(c.sl) + '</p>' +
        '<div class="hm-row" style="margin-top:10px">' + (left.length ? '<button type="button" class="hm-btn main" data-txbed="' + left[0].id + '">🛏️ المريض الجاي</button>' : '<button type="button" class="hm-btn main" data-act="txward">☠️ القسم</button>') +
        '<button type="button" class="hm-btn" data-txlesson="1">📖 اقرأ الشرح</button></div></div>';
      box.scrollIntoView({ block: 'start', behavior: A.reduced() ? 'auto' : 'smooth' });
    }

    /* ---------------- 📖 the lesson behind the patient: the challenge's own section ---------------- */
    var lessonP = null;
    function loadLessons() {
      if (window.PD_TOX_LESSONS && window.pdNotes) return Promise.resolve();
      if (!lessonP) {
        var o = A.opts() || {}, nv = o.nbv ? '?v=' + o.nbv : '', tv = o.toxv ? '?v=' + o.toxv : '';
        lessonP = Promise.all([window.pdNotes ? 0 : A.loadJs('/challenge/notes-blocks.js' + nv), window.PD_TOX_LESSONS ? 0 : A.loadJs('/challenge/tox-data.js' + tv)])
          .catch(function (e) { lessonP = null; throw e; });
      }
      return lessonP;
    }
    function lesson() {
      var root = A.root(); if (!root || !cur) return;
      var c = cur.c;
      A.closeSheet();
      var sh = document.createElement('div');
      sh.className = 'hm-sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', 'الشرح');
      sh.innerHTML = '<div class="hm-sheet-in"><div class="hm-sheet-top"><b>📖 علم السموم</b><button type="button" class="hm-mini" data-act="sheetclose" aria-label="سكّر الشرح">✕</button></div>' +
        '<div class="hm-sheet-body"><p class="hm-note">⏳ جاري تحميل الشرح…</p></div></div>';
      root.appendChild(sh);
      var body = sh.querySelector('.hm-sheet-body');
      loadLessons().then(function () {
        if (!sh.isConnected) return;
        var room = window.PD_TOX_LESSONS && window.PD_TOX_LESSONS[c.ch], n = -1;
        if (room) room.sec.some(function (s, i) { if (s.h.indexOf(c.sec) >= 0) { n = i; return true; } return false; });
        if (n < 0) { body.innerHTML = '<p class="hm-note">ما لقيت القسم. من الشرائح: ' + A.slHtml(c.sl) + '</p>'; return; }
        window.pdNotes.mountCss();
        body.innerHTML = window.pdNotes.section(room.sec[n], { n: n + 1, open: true });
      }).catch(function () { if (sh.isConnected) body.innerHTML = '<p class="hm-note">ما قدرت أحمّل الشرح. تأكد من النت وجرّب كمان مرة.</p>'; });
      A.beep('pick');
    }

    /* ---------------- hooks for hospital.js ---------------- */
    function click(t) {
      if (t.dataset.txbed) { openCase(t.dataset.txbed); return true; }
      if (t.dataset.txcard) { tapCard(t.dataset.txcard); return true; }
      if (t.dataset.txslot != null) { putCard(+t.dataset.txslot); return true; }
      if (t.dataset.txgo) { go(); return true; }
      if (t.dataset.txlesson) { lesson(); return true; }
      var a = t.dataset.act;
      if (a === 'txward') { drawWard(); return true; }
      if (a === 'txround') { pickRound(S().round.slice()); A.beep('pick'); drawWard(); return true; }
      return false;
    }
    function up(v) {
      if (v === 'txcase') { if (cur && cur.phase === 'run') return true; drawWard(); return true; }
      if (v === 'tox') { A.drawMap(); return true; }
      return false;
    }
    if (!document.getElementById('hm-tx-css')) { var s = document.createElement('style'); s.id = 'hm-tx-css'; s.textContent = CSS; document.head.appendChild(s); }
    return { W: W, stars: stars, room: room, enter: drawWard, click: click, up: up };
  };
})();
