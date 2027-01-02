/* «رحلة حبّة», الرحلة الكاملة (owner, 2027-01-02): one patient and one drug through the five stages, each result feeding the next. Loaded before trip.js,
   which passes its tools in K and its shell in S. Patients, questions and sources: PD_TRIP.journey in trip-data.js; a new journey is a new entry there.
   The rounds are the stages' own engines. Here: what one stage hands to the next (give, entry), the six questions (tick), the walk between stages (walk), the report.
   Every number that goes from stage to stage is a number of the game, never of the label.
   Save: `j` inside pd_trip = { best: { id: { s, p } }, run: { id, i: the stage to play, ans, res } }, written after every stage. */
window.PD_TRIP_JOURNEY = function (K, S) {
  'use strict';
  var cl = K.cl, mix = K.mix, round = Math.round, rnd = Math.random, ORD = S.STAGES.map(function (s) { return s[0]; }), NAME = {}, run = null, ans = {}, asking = false, tm = 0;
  S.STAGES.forEach(function (s) { NAME[s[0]] = s[0] === 'blood' ? 'الهدف' : s[1]; });
  var ASKS = [['pill', 1, 'pill'], ['gut', 0, 'gut'], ['liver', 1, 'liver1'], ['liver', 2, 'liver2'], ['blood', 0, 'blood'], ['kidney', 0, 'kidney']];   // stage, part of the round, name in the save
  var OK = '<path d="m5 12.5 4.5 4.5L19 7.5"/>', NO = '<path d="M18 6 6 18M6 6l12 12"/>', ASK = '<path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.7M12 17h.01"/><circle cx="12" cy="12" r="9.5"/>';
  var J = function (id) { return S.D.journey.find(function (j) { return j.id === id; }); };
  var box = function () { var s = S.save(); if (!s.j) s.j = {}; if (!s.j.best || typeof s.j.best !== 'object') s.j.best = {}; return s.j; };
  function saved() { var j = S.save().j, r = j && j.run; return r && J(r.id) && r.i > 0 && r.i < 5 && r.res && r.ans && ORD.slice(0, r.i).every(function (k) { return r.res[k] && Array.isArray(r.res[k].c); }) ? r : null; }
  function keep() { if (S.auto()) return; box().run = run; S.keep(); }

  /* ================= from one stage to the next ================= */
  // the patient of stage k as the results so far make him. The worst way in stays winnable: 24 molecules, 0.75 of the liver's numbers, 7 for the target
  function entry(r, k) {
    var j = J(r.id), q = j[k], P = Object.assign({ id: j.id, drug: j.drug, who: j.who, age: j.age, job: j.job, look: j.look, src: j.src }, k === 'liver' ? S.D.list.find(function (p) { return p.id === q.like; }) : q), v = function (s) { return r.res[s] || {}; };
    P.ph = P.ph.map(function (h, i) { return Object.assign({}, h, k === 'liver' ? Object.assign({ ask: q.ask[i] }, q.ph && q.ph[i]) : null); });
    if (k === 'gut') P.n = v('pill').n || 24;
    if (k === 'liver') { var f = mix(0.75, 1.15, cl(((v('gut').b || 0) - 30) / 55, 0, 1)); if (v('gut').lost) f = 0.75; P.n0 = Math.min(76, round(P.n0 * f) + (v('pill').fast ? 14 : 0)); P.dose = round(P.dose * f); P.f = f; }
    if (k === 'blood') P.ph[0].stock = v('liver').stock || 7;
    return P;
  }
  function thin(c, x, y) { var n = Math.min(26, c.length), o = []; for (var i = 0; i < n; i++) { var p = c[round(i * (c.length - 1) / Math.max(1, n - 1))]; o.push([+x(p).toFixed(3), +y(p).toFixed(1)]); } return o; }
  // what stage k leaves behind; lost = the round was lost and the student went on with it
  function give(r, k, G) {
    var lost = G.over === 'low' || G.over === 'high', o = { s: G.stars || 0, p: G.pct || 0, o: G.over, lost: lost ? 1 : 0 }, id = function (p) { return p[0]; }, one = function (p) { return p[1]; }, end = (G.curve[G.curve.length - 1] || [1])[0] || 1, time = function (p) { return p[0] / end; };
    if (k === 'pill') { o.n = lost ? 24 : round(40 * cl(G.R, 0.6, 1)); o.fast = G.fast || G.over === 'high' ? 1 : 0; o.c = thin(G.curve, id, function (p) { return p[1] * 100; }); }
    if (k === 'gut') { o.b = round(100 * (G.abs || 0) / 40); o.c = thin(G.curve[0], id, one); }   // 40 = the whole tablet
    if (k === 'liver') { o.stock = lost ? 7 : round(mix(8, 24, G.pct / 100)); o.c = thin(G.curve, time, one); }
    if (k === 'blood') { o.m = cl((G.eaten - (G.bad || 0)) / G.q0, 0, 1); o.c = thin(G.curve, time, one); }
    if (k === 'kidney') o.c = thin(G.curve, time, one);
    return o;
  }
  function hundred(r) { var b = r.res.gut.b; return [b, round(b * r.res.blood.m), round(b * r.res.kidney.p / 100)]; }
  function score(r) { var st = ORD.reduce(function (a, k) { return a + r.res[k].s / 3; }, 0) / 5, an = ASKS.reduce(function (a, q) { return a + (r.ans[q[2]] ? 1 : 0); }, 0) / 6, p = round(100 * (0.6 * st + 0.4 * an)); return { p: p, s: p >= 85 ? 3 : p >= 60 ? 2 : p >= 30 ? 1 : 0 }; }
  // the stage that hurt him most: stars lost, a wrong answer there, then the lower share
  function worst(r) { var b = null, m = 0.01; ORD.forEach(function (k) { var w = 3 - r.res[k].s + 0.6 * ASKS.filter(function (q) { return q[0] === k && !r.ans[q[2]]; }).length; if (w > 0.01) w += (100 - r.res[k].p) / 1000; if (w > m) { m = w; b = k; } }); return b; }

  /* ================= playing ================= */
  function play(fresh) { var r = !fresh && saved(); run = r ? JSON.parse(JSON.stringify(r)) : { id: S.D.journey[0].id, i: 0, ans: {}, res: {} }; begin(); }
  function begin() {
    clearTimeout(tm); ans = {}; asking = false; var k = ORD[run.i], P = entry(run, k);
    S.start(k, P, { name: P.who + ' · ' + NAME[k], tick: tick, ended: ended });
  }
  // called every frame by the shell; true = the round waits for an answer
  function tick(G) {
    if (asking) return true;
    if (G.P.ph[0].stock && !G.q0) G.q0 = G.P.ph[0].stock;
    var k = ORD[run.i], q = G.P.ph[G.ph], a = q && q.ask, w = a && !G.ban && ASKS.find(function (z) { return z[0] === k && z[1] === G.ph; }); if (!w || ans[w[2]] !== undefined) return false;
    var pick = function (right) { ans[w[2]] = right ? 1 : 0; var f = right ? a.ok : a.bad; if (f) f(G, q); };
    if (S.auto()) { pick(S.auto() === 'good'); return false; }
    asking = true; S.sound('news');
    var o = document.createElement('div'), n = [0, 1, 2].sort(function () { return rnd() - 0.5; }); o.className = 'pdt-ov pdt-q';
    o.innerHTML = '<div class="pdt-box" role="group" aria-label="سؤال للصيدلي"><div class="pdt-qh">' + S.ic(ASK, 22) + '<b>سؤال للصيدلي</b></div><p class="pdt-qs">' + S.ltr(a.s) + '</p><p class="pdt-qq">' + S.ltr(a.q) + '</p>'
      + n.map(function (i) { return '<button class="pdt-o" data-o="' + i + '"><span>' + S.ltr(a.o[i]) + '</span></button>'; }).join('') + '<div aria-live="polite" class="pdt-qw"></div></div>';
    S.root().firstChild.appendChild(o);
    var bs = o.querySelectorAll('[data-o]'); bs.forEach(function (b) { b.onclick = function () {
      var right = b.getAttribute('data-o') === '0'; pick(right); S.sound('zone', right ? 0 : -1);
      bs.forEach(function (z) { z.disabled = true; var r = z.getAttribute('data-o') === '0'; if (r || z === b) { z.classList.add(r ? 'ok' : 'no'); z.insertAdjacentHTML('beforeend', S.ic(r ? OK : NO, 18)); } });
      o.querySelector('.pdt-qw').innerHTML = '<p>' + S.ltr(a.why) + '</p><div class="pdt-b"><button class="p">كمّل</button></div>';
      var go = o.querySelector('.pdt-qw button'); go.onclick = function () { asking = false; o.remove(); }; go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest' });
    }; });
    return true;
  }
  function ended(G) {
    var k = ORD[run.i], on = function () { Object.assign(run.ans, ans); run.res[k] = give(run, k, G); run.i++; if (run.i > 4) finish(); else { keep(); walk(); } };
    if (S.auto() || (G.over !== 'low' && G.over !== 'high')) return on();
    var r = G.P[G.over], o = document.createElement('div'); o.className = 'pdt-ov';
    o.innerHTML = '<div class="pdt-box"><div class="pdt-hd"><canvas data-c></canvas><div><h3>' + S.ltr(r.t) + '</h3><p>' + S.ltr(r.s) + '</p></div></div><p class="pdt-lead">بتقدر تعيد المرحلة، أو تكمّل وتشوف شو بتعمل هالنتيجة باللي بعدها.</p><div class="pdt-b"><button class="p" data-a>أعد المرحلة</button><button data-n>كمّل مع النتيجة</button></div></div>';
    S.root().firstChild.appendChild(o); o.querySelector('[data-a]').onclick = begin; o.querySelector('[data-n]').onclick = on;
    S.portraits([{ el: o.querySelector('[data-c]'), p: G.P, d: 0, tox: G.over === 'high' ? 0.95 : 0, sick: G.over === 'low' ? 0.95 : 0 }]);
  }

  /* ================= between two stages: the tablet moves on his body ================= */
  var AT = { pill: [22, 34], gut: [101, 204], liver: [76, 148], blood: [130, 101], kidney: [138, 151] };   // on trip-body.webp, 200 wide
  function link(r) {
    var v = r.res, k = ORD[r.i], f;
    if (k === 'gut') return v.pill.fast ? 'الحبة طلّعت دواها بسرعة، فانتبه من طلعة المستوى بأول الكبد' : 'طلع من الحبة ' + round(v.pill.n / 0.4) + '% من دواها، فنازل عالأمعاء ' + v.pill.n + ' جزيء';
    if (k === 'liver') { f = entry(r, k).f; return 'وصل الدم ' + v.gut.b + '% من الحبة، فبلّشت الكبد ' + (f < 0.95 ? 'بجزيئات أقل' : f > 1.05 ? 'بجزيئات أكتر' : 'زي العادة'); }
    if (k === 'blood') return 'ضل المستوى جوّا النافذة ' + v.liver.p + '% من الوقت، فوصل الهدف ' + v.liver.stock + ' جزيء';
    return (v.blood.lost ? 'الهدف ما مشي زي ما بدنا، والجزيئات' : 'خلص شغل الهدف، والجزيئات') + ' نازلة هلأ عالكلية';
  }
  function still() { return document.documentElement.classList.contains('pd-lowpower') || window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function walk() {
    S.stop(); var k = ORD[run.i], a = AT[ORD[run.i - 1]], b = AT[k], st = run.res[ORD[run.i - 1]].s, e = document.createElement('button'); e.className = 'pdt-wk';
    e.innerHTML = '<span class="pdt-bd"><svg viewBox="0 0 200 284" aria-hidden="true"><image href="/games/trip-body.webp" width="200" height="283.7"/><path class="ln" d="M22 34C60 30 100 30 100 70V204L76 148 130 101 138 151"/>'
      + ORD.map(function (s, i) { var p = AT[s]; return '<g class="' + (i < run.i ? 'dn' : i === run.i ? 'on' : '') + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="15"/>' + S.ic(S.I[s], 17).replace('<svg ', '<svg x="' + (p[0] - 8.5) + '" y="' + (p[1] - 8.5) + '" ') + '</g>'; }).join('')
      + '<g class="cp" style="transform:translate(' + b[0] + 'px,' + b[1] + 'px)"><rect x="-15" y="-7.5" width="30" height="15" rx="7.5"/><path d="M0-7.5h7.5a7.5 7.5 0 0 1 0 15H0z"/></g></svg><canvas data-c></canvas></span>'
      + '<span class="pdt-wt"><small>' + S.ltr(NAME[ORD[run.i - 1]]) + ' ' + S.stars(st, 15) + '</small><b>' + NAME[k] + '</b><span>' + S.ltr(link(run)) + '</span><em>المس لتكمّل</em></span>';
    S.root().innerHTML = ''; S.root().appendChild(e); S.portraits([{ el: e.querySelector('[data-c]'), p: entry(run, k), d: 0 }]); S.sound('open');
    var go = function () { if (!e.isConnected) return; clearTimeout(tm); begin(); }; e.onclick = go; clearTimeout(tm); tm = setTimeout(go, 3000);
    if (!still()) { var t = function (x, y) { return { transform: 'translate(' + x + 'px,' + y + 'px)' }; }, way = run.i === 1 ? [t(a[0], a[1]), t(98, 36), t(100, 90), t(b[0], b[1])] : [t(a[0], a[1]), t(b[0], b[1])]; e.querySelector('.cp').animate(way, { duration: 1500, delay: 250, easing: 'ease-in-out', fill: 'backwards' });
      var bd = e.querySelector('.pdt-bd'); bd.style.transformOrigin = b[0] / 2 + '% ' + b[1] / 2.84 + '%'; bd.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(4)', opacity: 0 }], { duration: 650, delay: 2350, easing: 'ease-in', fill: 'forwards' }); }   // into the organ
  }

  /* ================= the report ================= */
  function finish() {
    var z = score(run), b = box().best[run.id];
    if (!S.auto() && (!b || z.p > b.p)) box().best[run.id] = z;
    var r = run; run = null; keep(); run = r; report(z);
  }
  function report(z) {
    S.stop(); var j = J(run.id), h = hundred(run), w = worst(run), v = run.res.blood, e = S.root();
    e.innerHTML = '<div class="pdt-pg"><div class="pdt-in"><div class="pdt-top"><button class="pdt-ib" data-menu aria-label="القائمة">' + S.ic(S.I.x) + '</button><b>تقرير الرحلة</b></div>'
      + '<div class="pdt-hd"><canvas data-c></canvas><div><h3>' + S.ltr(z.s === 3 ? j.who + ' بيتنفّس مرتاح' : z.s === 2 ? 'وصلت الحبة، وضل شوية تحسين' : 'تعبت الحبة بالطريق') + '</h3><p>' + S.ltr(j.who + ' مع ' + j.drug) + '</p>' + S.stars(z.s, 24) + ' <b class="pdt-sc">' + z.p + '%</b></div></div>'
      + '<section class="pdt-cd"><h4>من البلع للبول</h4><div class="pdt-rd"><div class="pdt-ri">' + ORD.map(function (k, i) { return '<span style="left:' + 100 * (SEC[i][0] + SEC[i][1] / 2) + '%" title="' + NAME[k] + '">' + S.ic(S.I[k], 18) + '</span>'; }).join('') + '</div><canvas class="rd" role="img" aria-label="منحنى الرحلة بالمراحل الخمسة"></canvas></div><div class="pdt-lg"><span><i></i>' + S.ltr('المستوى بالدم (mcg/mL)') + '</span><span><i></i>نسبة: اللي طلع، وصل، مسك، أو نزل بالبول</span></div></section>'
      + '<section class="pdt-cd"><h4>من كل 100 جزيء بالحبة</h4><div class="pdt-hn">' + [['وصل الدم', 'gut'], ['مسك الهدف', 'blood'], ['طلع بالبول', 'kidney']].map(function (q, i) { return '<div>' + S.ic(S.I[q[1]], 20) + '<b>' + h[i] + '</b><span>' + q[0] + '</span></div>'; }).join('') + '</div><p class="pdt-nt">أرقام اللعبة، مش أرقام النشرة. واللي طلع بالبول أغلبه نواتج الكبد.</p></section>'
      + '<section class="pdt-cd"><h4>قراراتك الستة</h4><ul class="pdt-dc">' + ASKS.map(function (q) { var a = j[q[0]].ask ? j[q[0]].ask[q[1]] : j[q[0]].ph[q[1]].ask, r = run.ans[q[2]]; return '<li class="' + (r ? 'ok' : 'no') + '">' + S.ic(r ? OK : NO, 18) + '<div><b>' + (r ? '' : 'الصح: ') + S.ltr(a.o[0]) + '</b><small>' + NAME[q[0]] + ' · ' + (r ? 'جاوبت صح' : r === 0 ? 'جاوبت غلط' : 'خلصت المرحلة قبل السؤال') + '</small><p>' + S.ltr(a.why) + '</p></div></li>'; }).join('') + '</ul></section>'
      + (w ? '<section class="pdt-cd pdt-wr">' + S.ic(S.I[w], 26) + '<div><small>أكتر مرحلة أثّرت على ' + j.who + '</small><b>' + NAME[w] + '</b></div><button data-jn="' + w + '">أعدها</button></section><p class="pdt-nt">الإعادة بتكمّل من هالمرحلة لآخر الرحلة، لأن نتيجتها بتغيّر اللي بعدها.</p>' : '')
      + '<div class="pdt-b"><button class="p" data-menu>كل المراحل</button><button data-jn="new">رحلة من الأول</button></div>'
      + '<div class="pdt-src">المصدر: <a href="' + S.esc(j.src) + '" target="_blank" rel="noopener">نشرة <bdi dir="ltr">' + j.drug + '</bdi></a></div></div></div>';
    S.wire(); road(e.querySelector('.rd'));
    S.portraits([{ el: e.querySelector('[data-c]'), p: entry(run, 'kidney'), d: 0, tox: v.o === 'high' ? 0.6 : 0, sick: v.o === 'low' ? 0.6 : 0 }]);
  }
  // the one line: shares on the sides, the blood level (another unit) in a box of its own in the middle. [start, width] of the picture
  var SEC = [[0.085, 0.14], [0.24, 0.14], [0.465, 0.235], [0.715, 0.095], [0.82, 0.095]];
  function road(el) {
    var w = el.parentNode.clientWidth, h = 150, c = el.getContext('2d'), L = K.PAL[S.theme()], P = entry(run, 'liver'), top = 10, bot = h - 12, ym = P.hi * 1.5, last = null, blue = '#8B5CF6';
    el.width = w * 2; el.height = h * 2; el.style.height = h + 'px'; c.scale(2, 2); c.font = '600 10px ' + K.FONT; c.direction = 'ltr'; c.textBaseline = 'middle'; c.lineJoin = c.lineCap = 'round';
    var Y = function (i, v) { return i === 2 ? bot - (bot - top) * Math.min(v, ym) / ym : bot - (bot - top) * Math.min(v, 100) / 100; };
    SEC.forEach(function (s, i) {
      var x = s[0] * w, q = s[1] * w; if (i === 2) { c.fillStyle = L.band; K.rr(c, x - 4, top - 6, q + 8, bot - top + 12, 10); c.globalAlpha = 0.45; c.fill(); c.globalAlpha = 1; c.fillRect(x, Y(2, P.hi), q, Y(2, P.lo) - Y(2, P.hi)); }
      else { c.strokeStyle = L.hl; c.lineWidth = 1; [0, 50, 100].forEach(function (v) { c.beginPath(); c.moveTo(x, Y(i, v)); c.lineTo(x + q, Y(i, v)); c.stroke(); }); }
    });
    c.fillStyle = L.mut; c.textAlign = 'right'; [0, 50, 100].forEach(function (v) { c.fillText(v + '%', SEC[0][0] * w - 3, Y(0, v)); c.textAlign = 'left'; c.fillText(v + '%', (SEC[4][0] + SEC[4][1]) * w + 2, Y(0, v)); c.textAlign = 'right'; }); [0, P.lo, P.hi].forEach(function (v) { c.fillText(v, SEC[2][0] * w - 7, Y(2, v)); }); c.textAlign = 'center'; c.fillText('mcg/mL', (SEC[2][0] + SEC[2][1] / 2) * w, top + 2);
    ORD.forEach(function (k, i) {
      var p = run.res[k].c.map(function (q) { return [(SEC[i][0] + SEC[i][1] * q[0]) * w, Y(i, q[1])]; }); if (!p.length) return;
      if (last) { c.strokeStyle = L.mut; c.lineWidth = 1.5; c.globalAlpha = 0.7; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(last[0], last[1]); c.lineTo(p[0][0], p[0][1]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
      c.strokeStyle = i === 2 ? L.ok : blue; c.lineWidth = 2.6; c.beginPath(); p.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.stroke(); last = p[p.length - 1];
    });
    c.fillStyle = blue; c.beginPath(); c.arc(last[0], last[1], 3.5, 0, Math.PI * 2); c.fill();
  }

  /* ================= on the menu ================= */
  function card() {
    var j = S.D.journey[0], r = saved(), b = S.save().j && S.save().j.best && S.save().j.best[j.id];
    return '<section class="pdt-jc"><div class="pdt-hd"><canvas data-jc></canvas><div><h3>' + S.ltr('الرحلة الكاملة: ' + j.who + ' مع ' + j.drug) + '</h3><p>' + S.ltr('مريض واحد من البلع للبول، ' + j.mins) + '</p>' + (b ? '<p>أحسن نتيجة: ' + S.stars(b.s) + ' ' + b.p + '%</p>' : '') + '</div></div>'
      + '<div class="pdt-b"><button class="p" data-jn="go">' + (r ? 'كمّل الرحلة من ' + NAME[ORD[r.i]] : 'ابدأ الرحلة') + '</button>' + (r ? '<button class="s" data-jn="new">من الأول</button>' : '') + '</div></section>';
  }
  function wire() {
    S.root().querySelectorAll('[data-jn]').forEach(function (b) { b.onclick = function () {
      var a = b.getAttribute('data-jn'), i = ORD.indexOf(a); if (i < 0) return play(a === 'new');
      ORD.slice(i).forEach(function (k) { delete run.res[k]; }); ASKS.forEach(function (q) { if (ORD.indexOf(q[0]) >= i) delete run.ans[q[2]]; }); run.i = i; if (i) keep(); begin();
    }; });
  }
  var css = '.pdt-or{margin-bottom:-4px}.pdt-jc{padding:14px;border-radius:24px;background:var(--pd-bg-2);border:2px solid var(--pd-cta);display:flex;flex-direction:column;gap:12px}.pdt-jc .s{flex:0 0 auto;padding:0 16px}'
    + '.pdt-q{top:calc(env(safe-area-inset-top) + 56px);padding:10px 12px}.pdt-q .pdt-box{gap:10px}.pdt-qh{display:flex;align-items:center;gap:8px;color:var(--pd-cta);font-size:14px}.pdt-qs{margin:0;font-size:17px;font-weight:700;line-height:1.7}.pdt-qq{margin:0;font-size:14px;color:var(--pd-muted)}'
    + '.pdt button.pdt-o{display:flex;align-items:center;gap:8px;min-height:52px;padding:10px 14px;text-align:start;border-radius:16px;border:1.5px solid var(--pd-line-2);background:var(--pd-bg);font-size:14.5px;line-height:1.6}.pdt-o span{flex:1}.pdt button.pdt-o.ok{border-color:#10B981;background:color-mix(in srgb,#10B981 18%,transparent)}.pdt button.pdt-o.no{border-color:#E5484D;background:color-mix(in srgb,#E5484D 14%,transparent)}.pdt-qw p{margin:0 0 10px;font-size:14px;line-height:1.75}'
    + '.pdt button.pdt-wk{position:absolute;inset:0;width:100%;border:0;background:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px}.pdt-bd{position:relative;height:min(56vh,440px);aspect-ratio:200/284;margin-top:24px}.pdt-bd>svg{width:100%;height:100%;display:block;overflow:visible}.pdt-bd canvas{position:absolute;left:34.5%;top:-9%;width:31%;border-radius:50%;border:3px solid var(--pd-line-2)}'
    + '.pdt-bd .ln{fill:none;stroke:var(--pd-cta);stroke-width:2.2;stroke-dasharray:3 5}.pdt-bd g circle{fill:var(--pd-bg);stroke:var(--pd-line-2);stroke-width:2}.pdt-bd g{color:var(--pd-muted)}.pdt-bd .dn circle{stroke:var(--pd-cta)}.pdt-bd .dn{color:var(--pd-cta)}.pdt-bd .on circle{fill:var(--pd-cta);stroke:var(--pd-cta)}.pdt-bd .on{color:var(--pd-cta-ink)}.pdt-bd .cp rect{fill:#ECFDF5;stroke:#067A55;stroke-width:1.5}.pdt-bd .cp path{fill:#10B981;stroke:#067A55;stroke-width:1.5}'
    + '.pdt-wt{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:340px;text-align:center}.pdt-wt small{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--pd-muted)}.pdt-wt b{font-size:24px}.pdt-wt>span{font-size:15px;line-height:1.75}.pdt-wt em{font-style:normal;font-size:12px;color:var(--pd-muted)}'
    + '.pdt-cd{padding:14px;border-radius:20px;background:var(--pd-bg-2);border:1px solid var(--pd-line)}.pdt-cd h4{margin:0 0 10px;font-size:16px}.pdt-sc{font-size:17px;margin-inline-start:6px;vertical-align:4px}.pdt-rd{direction:ltr}.pdt-rd canvas{display:block;width:100%}.pdt-ri{position:relative;height:24px}.pdt-ri span{position:absolute;transform:translateX(-50%);color:var(--pd-muted)}'
    + '.pdt-lg{display:flex;flex-direction:column;gap:4px;margin-top:8px;font-size:12px;color:var(--pd-muted)}.pdt-lg i{display:inline-block;width:16px;height:3px;border-radius:2px;margin-inline-end:7px;vertical-align:3px;background:#8B5CF6}.pdt-lg span:first-child i{background:var(--pd-accent)}'
    + '.pdt-hn{display:flex;gap:8px}.pdt-hn div{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:16px;background:var(--pd-bg);color:var(--pd-muted)}.pdt-hn b{font-size:24px;color:var(--pd-text)}.pdt-hn span{font-size:12.5px}.pdt-nt{margin:8px 0 0;font-size:12px;line-height:1.7;color:var(--pd-muted)}.pdt-in>.pdt-nt{margin:-6px 4px 0}'
    + '.pdt-dc{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px}.pdt-dc li{display:flex;gap:10px}.pdt-dc li>svg{margin-top:4px}.pdt-dc .ok>svg{color:#10B981}.pdt-dc .no>svg{color:#E5484D}.pdt-dc b{font-size:14.5px;line-height:1.6;display:block}.pdt-dc small{font-size:12px;color:var(--pd-muted)}.pdt-dc p{margin:3px 0 0;font-size:13.5px;line-height:1.75}'
    + '.pdt-wr{display:flex;align-items:center;gap:12px}.pdt-wr div{flex:1}.pdt-wr small{display:block;font-size:12.5px;color:var(--pd-muted)}.pdt-wr b{font-size:17px}.pdt-wr button{min-height:46px;padding:0 20px;border-radius:15px;border:0;font-weight:700;background:var(--pd-cta);color:var(--pd-cta-ink)}';
  return { css: css, card: card, faces: function () { return [{ el: S.root().querySelector('[data-jc]'), p: entry({ id: S.D.journey[0].id, res: {} }, 'kidney'), d: 0.6 }]; }, wire: wire, play: play, entry: entry, give: give, tick: tick, score: score };
};
