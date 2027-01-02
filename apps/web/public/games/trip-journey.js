/* «رحلة حبّة», الرحلة الكاملة (owner, 2027-01-02): one patient and one drug through the five stages, each result feeding the next. Loaded before trip.js,
   which passes its tools in K and its shell in S. Patients, questions and sources: PD_TRIP.journey in trip-data.js; a new journey is a new entry there.
   One way of playing all along, dragging: the liver is the long stage (trip.js), the other four are short (trip-swim.js). Here: what one stage hands to the next
   (give, entry), the six decisions as two doors inside the round (tick, doors), the walk between stages (walk), the report.
   Every number that goes from stage to stage is a number of the game, never of the label.
   Save: `j` inside pd_trip = { best: { id: { s, p } }, run: { id, i: the stage to play, ans, res } }, written after every stage. */
window.PD_TRIP_JOURNEY = function (K, S) {
  'use strict';
  var cl = K.cl, mix = K.mix, round = Math.round, rnd = Math.random, ORD = S.STAGES.map(function (s) { return s[0]; }), NAME = {}, run = null, ans = {}, tm = 0;
  S.STAGES.forEach(function (s) { NAME[s[0]] = { pill: 'المعدة', gut: 'الأمعاء', blood: 'القصبات' }[s[0]] || s[1]; });
  var ASKS = [['pill', 0, 'pill'], ['gut', 0, 'gut'], ['liver', 1, 'liver1'], ['liver', 2, 'liver2'], ['blood', 0, 'blood'], ['kidney', 0, 'kidney']];   // stage, part of the round, name in the save
  var OK = '<path d="m5 12.5 4.5 4.5L19 7.5"/>', NO = '<path d="M18 6 6 18M6 6l12 12"/>';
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
    if (k === 'pill') { o.n = G.fast ? 40 : Math.max(24, 40 - 2 * G.hits); o.fast = G.fast || 0; }
    if (k === 'gut') o.b = round(100 * G.got / 40);   // 40 = the whole tablet
    if (k === 'liver') o.stock = lost ? 7 : round(mix(8, 24, G.pct / 100));
    if (k === 'blood') o.m = cl((G.got - G.bad) / G.n0, 0, 1);
    o.c = k === 'liver' ? thin(G.curve, time, one) : thin(G.curve, id, one);
    return o;
  }
  function hundred(r) { var b = r.res.gut.b; return [b, round(b * r.res.blood.m), round(b * r.res.kidney.p / 100)]; }
  function score(r) { var st = ORD.reduce(function (a, k) { return a + r.res[k].s / 3; }, 0) / 5, an = ASKS.reduce(function (a, q) { return a + (r.ans[q[2]] ? 1 : 0); }, 0) / 6, p = round(100 * (0.6 * st + 0.4 * an)); return { p: p, s: p >= 85 ? 3 : p >= 60 ? 2 : p >= 30 ? 1 : 0 }; }
  // the stage that hurt him most: stars lost, a wrong answer there, then the lower share
  function worst(r) { var b = null, m = 0.01; ORD.forEach(function (k) { var w = 3 - r.res[k].s + 0.6 * ASKS.filter(function (q) { return q[0] === k && !r.ans[q[2]]; }).length; if (w > 0.01) w += (100 - r.res[k].p) / 1000; if (w > m) { m = w; b = k; } }); return b; }

  /* ================= playing ================= */
  function play(fresh) { var r = !fresh && saved(); run = r ? JSON.parse(JSON.stringify(r)) : { id: S.D.journey[0].id, i: 0, ans: {}, res: {} }; begin(); }
  function begin() {
    clearTimeout(tm); ans = {}; var k = ORD[run.i], P = entry(run, k);
    S.start(k, P, { name: P.who + ' · ' + NAME[k], E: K.swim[k], tick: tick, draw: doors, ended: ended });
    if (!still()) S.root().querySelector('canvas').animate([{ transform: 'scale(1.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'ease-out' });
  }
  // called every frame by the shell. A decision opens two doors and the world waits; dragging the swarm into one of them (or a tap on it) is the answer
  var DY = 118, DW = 172, DH = 118;
  function tick(G, dt, inp) {
    var k = ORD[run.i], q = G.P.ph[G.ph], a = q && q.ask, g = G.gate, w = a && ASKS.find(function (z) { return z[0] === k && z[1] === G.ph; });
    if (!w || ans[w[2]] !== undefined) return;
    var pick = function (right) { ans[w[2]] = right ? 1 : 0; var f = right ? a.ok : a.bad; if (f) f(G, q); };
    if (!g) {
      if (G.ban || G.over || G.t < (a.at || 0)) return;
      if (S.auto()) return pick(S.auto() === 'good');
      G.gate = { a: a, l: rnd() < 0.5 ? 0 : 1, t: 0, f: [0, 0], to: -1 }; G.cx = 200; G.cy = Math.max(G.cy, G.top + DY + DH + 130); inp.dx = inp.dy = 0; S.sound('news');
      var o = document.createElement('div'); o.className = 'pdt-sr'; o.setAttribute('role', 'status'); o.textContent = a.s + ' يمين: ' + a.g[1 - G.gate.l] + '. شمال: ' + a.g[G.gate.l] + '.'; S.root().firstChild.appendChild(o); return;
    }
    g.t += dt; var y0 = G.top + DY, at = function (x, y) { return y < y0 + DH + 22 ? (x < 190 ? 0 : x > 210 ? 1 : -1) : -1; };   // 0 the left door, 1 the right one; a drag that went past it still counts
    if (inp.tap && g.t > 0.5 && inp.py > y0 - 10) { var h = at(inp.px, inp.py); if (h >= 0) g.to = h; }
    if (inp.kx || inp.ky || Math.abs(inp.dx) + Math.abs(inp.dy) > 4) g.to = -1;
    if (g.to >= 0) { G.cx = mix(G.cx, 104 + 192 * g.to, Math.min(1, dt * 8)); G.cy = mix(G.cy, y0 + DH / 2, Math.min(1, dt * 8)); }
    var i = at(G.cx, G.cy); g.f = g.f.map(function (v, n) { return cl(v + (n === i && g.t > 0.6 ? dt / 0.75 : -dt * 3), 0, 1); });
    i = g.f.indexOf(1); if (i < 0) return;
    var right = i === g.l; pick(right); G.gate = null; G.cx = 200; G.cy = G.H * 0.68; G.ban = { t: 0, max: 5, i: 1, p: { prop: right ? 'ok' : 'no', t: right ? 'قرار صح' : 'مش هيك', s: a.y } }; S.sound('zone', right ? 0 : -1);
    var e = S.root().querySelector('.pdt-sr'); if (e) e.textContent = G.ban.p.t + '. ' + a.why;
  }
  function wrap(c, txt, w) { var o = [], l = ''; txt.split(' ').forEach(function (q) { if (l && c.measureText(l + ' ' + q).width > w) { o.push(l); l = q; } else l = l ? l + ' ' + q : q; }); o.push(l); return o; }
  function doors(c, G, th) {
    var g = G.gate; if (!g) return; var L = K.PAL[th], k = K.back(g.t / 0.35), y = G.top + DY, lt = th === 'light';
    c.save(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = Math.min(1, g.t * 5);
    c.fillStyle = L.hud; K.rr(c, 14, G.top + 4, 372, 98, 22); c.fill(); c.strokeStyle = L.ok; c.lineWidth = 2; c.stroke();
    c.save(); c.translate(296, G.top + 13); c.scale(0.8, 0.8); K.patient(c, G.P, { tox: g.a.mood || 0, sick: 0, t: g.t }, th); c.restore();
    c.fillStyle = L.tx; c.font = '700 16px ' + K.FONT; var ls = wrap(c, g.a.s, 262); ls.forEach(function (q, i) { c.fillText(q, 156, G.top + 42 + (i - (ls.length - 1) / 2) * 24); }); c.fillStyle = L.mut; c.font = '500 12.5px ' + K.FONT; c.fillText((ORD[run.i] === 'pill' ? 'اسحب الحبة' : 'اسحب جزيئاتك') + ' لقرارك', 156, G.top + 86);
    [0, 1].forEach(function (i) {
      var x = 104 + 192 * i, f = g.f[i]; c.save(); c.translate(x, y + DH / 2); c.scale(k * (1 + 0.05 * f), k * (1 + 0.05 * f)); c.translate(-DW / 2, -DH / 2);
      c.globalAlpha = 0.88; c.fillStyle = L.hud; K.rr(c, 0, 0, DW, DH, 26); c.fill(); c.save(); c.clip(); c.globalAlpha = 0.45; c.fillStyle = L.ok; c.fillRect(0, DH * (1 - f), DW, DH); c.restore(); c.globalAlpha = 1;
      c.strokeStyle = L.ok; c.lineWidth = 3.5; c.setLineDash(f ? [] : [10, 7]); c.lineDashOffset = -g.t * 24; K.rr(c, 0, 0, DW, DH, 26); c.stroke(); c.setLineDash([]);
      c.fillStyle = L.tx; c.font = '700 17px ' + K.FONT; var l = wrap(c, g.a.g[i === g.l ? 0 : 1], DW - 22); l.forEach(function (q, n) { c.fillText(q, DW / 2, DH / 2 + (n - (l.length - 1) / 2) * 26); }); c.restore();
    });
    c.restore();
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
    if (k === 'gut') return v.pill.fast ? 'الحبة طلّعت دواها مرة وحدة، فانتبه من طلعة المستوى بأول الكبد' : 'الحبة وصلت ماسكة حالها، وبتطلّع دواها على مهلها';
    if (k === 'liver') { f = entry(r, k).f; return 'وصل الدم ' + v.gut.b + '% من الحبة، فبلّشت الكبد ' + (f < 0.95 ? 'بجزيئات أقل' : f > 1.05 ? 'بجزيئات أكتر' : 'زي العادة'); }
    if (k === 'blood') return 'ضل المستوى جوّا النافذة ' + v.liver.p + '% من الوقت، فوصل القصبات ' + v.liver.stock + ' جزيء';
    return (v.blood.lost ? 'القصبات ما توسّعت زي ما بدنا، والجزيئات' : 'توسّعت القصبات، والجزيئات') + ' نازلة هلأ عالكلية';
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
      var bd = e.querySelector('.pdt-bd'); bd.style.transformOrigin = b[0] / 2 + '% ' + b[1] / 2.84 + '%'; bd.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(4)', opacity: 0 }], { duration: 650, delay: 2350, easing: 'ease-in', fill: 'forwards' });   // into the organ, and out of the one before
      bd.animate([{ transformOrigin: a[0] / 2 + '% ' + a[1] / 2.84 + '%', transform: 'scale(4)', opacity: 0 }, { transformOrigin: a[0] / 2 + '% ' + a[1] / 2.84 + '%', transform: 'none', opacity: 1 }], { duration: 450, easing: 'ease-out' }); }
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
      + '<section class="pdt-cd"><h4>قراراتك الستة</h4><ul class="pdt-dc">' + ASKS.map(function (q) { var a = j[q[0]].ask ? j[q[0]].ask[q[1]] : j[q[0]].ph[q[1]].ask, r = run.ans[q[2]]; return '<li class="' + (r ? 'ok' : 'no') + '">' + S.ic(r ? OK : NO, 18) + '<div><b>' + (r ? '' : 'الصح: ') + S.ltr(a.r) + '</b><small>' + NAME[q[0]] + ' · ' + (r ? 'جاوبت صح' : r === 0 ? 'جاوبت غلط' : 'خلصت المرحلة قبل السؤال') + '</small><p>' + S.ltr(a.why) + '</p></div></li>'; }).join('') + '</ul></section>'
      + (w ? '<section class="pdt-cd pdt-wr">' + S.ic(S.I[w], 26) + '<div><small>أكتر مرحلة أثّرت على ' + j.who + '</small><b>' + NAME[w] + '</b></div><button data-jn="' + w + '">أعدها</button></section><p class="pdt-nt">الإعادة بتكمّل من هالمرحلة لآخر الرحلة، لأن نتيجتها بتغيّر اللي بعدها.</p>' : '')
      + '<div class="pdt-b"><button class="p" data-menu>كل الأدوية</button><button data-jn="new">رحلة من الأول</button></div>'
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
    return '<section class="pdt-jc"><header><b><bdi dir="ltr">' + j.drug + '</bdi></b><span><bdi dir="ltr">extended-release</bdi></span></header><div class="pdt-hd"><canvas data-jc></canvas><div><h3>' + S.esc(j.who) + '</h3><p>' + S.ltr(j.job + ' · ' + j.mins) + '</p>' + (b ? '<p>' + S.stars(b.s) + ' ' + b.p + '%</p>' : '') + '</div></div>'
      + '<div class="pdt-b"><button class="p" data-jn="go">' + (r ? 'كمّل من ' + NAME[ORD[r.i]] : 'ابدأ الرحلة') + '</button>' + (r ? '<button class="s" data-jn="new">من الأول</button>' : '') + '</div></section>';
  }
  function wire() {
    S.root().querySelectorAll('[data-jn]').forEach(function (b) { b.onclick = function () {
      var a = b.getAttribute('data-jn'), i = ORD.indexOf(a); if (i < 0) return play(a === 'new');
      ORD.slice(i).forEach(function (k) { delete run.res[k]; }); ASKS.forEach(function (q) { if (ORD.indexOf(q[0]) >= i) delete run.ans[q[2]]; }); run.i = i; if (i) keep(); begin();
    }; });
  }
  var css = '.pdt-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.pdt-jc{padding:0 14px 14px;border-radius:24px;background:var(--pd-bg-2);border:2px solid var(--pd-cta);display:flex;flex-direction:column;gap:12px;overflow:hidden}.pdt-jc .s{flex:0 0 auto;padding:0 16px}.pdt-jc header{display:flex;align-items:baseline;justify-content:space-between;gap:10px;direction:ltr;margin:0 -14px;padding:12px 16px;background:var(--pd-cta);color:var(--pd-cta-ink)}.pdt-jc header b{font-size:22px}.pdt-jc header span{font-size:12.5px}'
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
