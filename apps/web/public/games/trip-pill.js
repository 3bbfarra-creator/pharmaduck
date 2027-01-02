/* «رحلة حبّة», stage 1: making the tablet (owner, 2027-01-02). Loaded before trip.js, which passes its tools in K.
   Way of playing: a workshop. Hold a jar to pour its powder on the drug in the die, hold to press, rub to coat, then watch the tablet give up its drug
   against the shape this patient needs. d = share of disintegrant (the rest is gel), F = force, cov = coat. Patients and sources: PD_TRIP.pill in trip-data.js. */
window.PD_TRIP_PILL = function (K) {
  'use strict';
  var W = K.W, TAU = Math.PI * 2, TT = 11, DW = 104, DH = 168;
  var cl = K.cl, mix = K.mix, back = K.back, rr = K.rr, shade = K.shade, rnd = Math.random, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, hyp = Math.hypot;
  var COL = { theo: '#10B981', ond: '#F59E0B', met: '#3B82F6', pan: '#EC4899' }, GEL = '#2DD4BF', DIS = '#F8FAFC', COAT = '#D9A441';
  var STEP = { fill: 'الخلطة', press: 'الكبس', coat: 'الغلاف', test: 'التجربة' }, ORD = ['fill', 'press', 'coat', 'test'];
  var say = function (G, k, a) { G.ev.push([k, a]); };
  var dieY = function (G) { return G.top + (G.H - G.top) * 0.42; }, jars = function (G) { var y = G.H - 118; return [{ k: 'g', x: 96, y: y }, { k: 'd', x: W - 96, y: y }]; };
  function newGame(P, H) { return { P: P, H: H, top: 176, t: 0, ts: 1, ph: -1, part: 'fill', pt: 0, lay: [['x', 0.5]], F: 0, cells: [], cov: 0, R: 0, x: 0, mol: [], dust: [], ev: [], curve: [], tox: 0, sick: 0, shake: 0, over: null, ban: null, hiT: 0, loT: 0, inT: 0, mx: 200, my: 400, all: 0, q: P.ph[0], lost: 0 }; }
  function amt(G, k) { return G.lay.reduce(function (s, l) { return s + (l[0] === k ? l[1] : 0); }, 0); }
  function band(P, x) { var b = P.band, i = 1; while (i < b.length - 1 && b[i][0] < x) i++; var a = b[i - 1], z = b[i], u = cl((x - a[0]) / (z[0] - a[0]), 0, 1); return [mix(a[1], z[1], u), mix(a[2], z[2], u)]; }
  function go(G, part) { G.part = part; G.pt = 0; G.hold = 0; G.wait = true; say(G, 'open'); if (part === 'test') { var d = amt(G, 'd') / 0.5; G.d = d; G.broke = G.F < 0.25; G.k = 14 * Math.pow(d, 1.3) * 1.3 * max(0.15, 1.25 - G.F) + 1.6 * (1.4 - G.F) + (G.broke ? 12 : 0); G.capR = G.broke ? 0.6 : 1; G.ph = 1; G.ban = { t: 0, max: 3, p: G.P.ph[1], i: 1 }; say(G, 'news', 1); } }
  function step(G, dt, inp) {
    var P = G.P, i, j, m, raw = dt;
    if (G.ph < 0) { G.ph = 0; G.ban = { t: 0, max: 3.6, p: P.ph[0], i: 0 }; say(G, 'news', 0); for (i = 0; i < 60; i++) { var a = i * 2.4, r = Math.sqrt((i + 0.5) / 60); G.cells.push({ x: cos(a) * r, y: sin(a) * r, v: 0 }); } }
    if (G.ban) { G.ban.t += dt; if (G.ban.t > G.ban.max || (inp.tap && G.ban.t > 0.8)) { G.ban = null; G.wait = true; } inp.tap = false; if (!inp.down) G.wait = false; G.t += dt * 0.3; return; }
    if (!inp.down) G.wait = false; var dn = inp.down && !G.wait && !G.over && inp.px !== undefined, tap = inp.tap; inp.tap = false;
    G.t += dt; G.pt += dt; if (G.over) { G.overT += raw; }
    for (i = G.dust.length; i--;) { m = G.dust[i]; m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vy += 620 * dt; if (m.t > m.l) G.dust.splice(i, 1); }
    G.pour = null;
    if (G.part === 'fill') {
      var tot = G.lay.reduce(function (s, l) { return s + l[1]; }, 0);
      if (dn) jars(G).forEach(function (b) { if (abs(inp.px - b.x) < 72 && abs(inp.py - b.y) < 90) G.pour = b.k; });
      if (G.pour && tot < 1) { var L = G.lay[G.lay.length - 1]; if (L[0] !== G.pour) G.lay.push(L = [G.pour, 0]); L[1] = min(L[1] + dt * 0.17, L[1] + 1 - tot); var s = G.pour === 'g' ? -1 : 1, dy = dieY(G) - DH / 2; if (rnd() < dt * 90) G.dust.push({ k: G.pour, x: 200 + s * (34 + rnd() * 8), y: dy - 66, vx: -s * (34 + rnd() * 26), vy: 40, t: 0, l: 0.42 + 0.2 * (1 - tot) }); G.tk = (G.tk || 0) - dt; if (G.tk <= 0) { G.tk = 0.16; say(G, 'eat'); } }
      if (tot >= 0.999) { G.full = (G.full || 0) + dt; if (G.full > 0.5) go(G, 'press'); }
    } else if (G.part === 'press') {
      if (dn) { G.hold = 1; G.F = min(1, G.F + dt * 0.36); G.shake = G.F * 0.25; } else if (G.hold) { G.shake = 0.5; say(G, 'dose'); for (i = 0; i < 14; i++) G.dust.push({ k: i % 2 ? 'g' : 'd', x: 200 + (rnd() - 0.5) * 100, y: dieY(G) + 20, vx: (rnd() - 0.5) * 240, vy: -160 * rnd(), t: 0, l: 0.5 }); go(G, 'coat'); }
    } else if (G.part === 'coat') {
      G.sp = null; if (dn && inp.py < G.H - 120) { G.sp = [inp.px, inp.py - 20]; G.cells.forEach(function (c) { var d = hyp(200 + c.x * 92 - G.sp[0], dieY(G) + c.y * 66 - G.sp[1]); if (d < 34) c.v = min(1, c.v + dt * 5); }); G.cov = G.cells.reduce(function (s, c) { return s + c.v; }, 0) / G.cells.length; G.tk = (G.tk || 0) - dt; if (G.tk <= 0) { G.tk = 0.2; say(G, 'eat'); } }
      if (G.pt > 0.5 && (tap || dn) && inp.py > G.H - 104) go(G, 'test');
    } else if (!G.over) {
      var x = G.x = min(1, G.x + dt / TT), acid = P.env !== 'tongue' && x < 0.5, k = G.k * (acid ? max(0, 1 - G.cov * 1.08) : 1), dR = k * max(0, G.capR - G.R) * dt / TT; G.R += dR; G.env = (G.env || 0) + ((acid ? 0 : 1) - (G.env || 0)) * min(1, dt * 3);
      G.em = (G.em || 0) + dR * 75; while (G.em > 1) { G.em--; var an = rnd() * TAU; G.mol.push({ x: 200 + cos(an) * 60, y: dieY(G) + 60 + sin(an) * 36, vx: cos(an) * (30 + rnd() * 110), vy: sin(an) * (30 + rnd() * 110), w: rnd() * 6, b: acid && P.labile, t: 0 }); if (G.mol.length % 3 === 0) say(G, 'eat'); }
      var b = band(P, x), hi = G.R > b[1], lo = G.R < b[0]; G.all += dt; if (hi) { G.hiT += dt; G.tox = min(0.95, G.tox + dt * 0.3); } else if (lo) { G.loT += dt; G.sick = min(0.95, G.sick + dt * 0.3); } else { G.inT += dt; G.tox = max(0, G.tox - dt * 0.2); G.sick = max(0, G.sick - dt * 0.2); }
      var zn = hi ? 1 : lo ? -1 : 0; if (G.zone !== undefined && zn !== G.zone) say(G, 'zone', zn); G.zone = zn; G.cs = (G.cs || 0) - dt; if (G.cs <= 0) { G.cs = 0.12; G.curve.push([x, G.R]); }
      if (x >= 1) { G.curve.push([1, G.R]); G.pct = Math.round(100 * G.inT / G.all); G.over = G.pct >= 65 ? 'win' : G.hiT > G.loT ? 'high' : 'low'; G.overT = 0; if (G.over === 'high') G.tox = 1; if (G.over === 'low') G.sick = 1; G.stars = G.over !== 'win' ? 0 : G.pct >= 90 ? 3 : G.pct >= 78 ? 2 : 1; say(G, 'end', G.over); }
    }
    for (i = G.mol.length; i--;) { m = G.mol[i]; m.t += dt; m.vx *= 1 - dt; m.vy += (18 * sin(G.t + m.w) - 6 - m.vy) * dt; m.x = cl(m.x + m.vx * dt, 40, W - 40); m.y = cl(m.y + m.vy * dt, G.top + 50, G.H - 50); if (m.b && m.t > 0.9) G.mol.splice(i, 1); }
  }
  function bot(G, mode, inp) {
    inp.down = false; if (G.ban || G.wait || mode === 'idle') return; var P = G.P, w = mode === 'flee' ? { d: 1, F: 0.3, c: 0 } : mode === 'feed' ? { d: 0, F: 0.95, c: 0 } : P.best, j = jars(G), to = function (x, y) { inp.down = true; inp.px = x; inp.py = y; };
    if (G.part === 'fill') { if (!(G.full > 0)) { var b = j[amt(G, 'd') < w.d * 0.5 - 0.01 ? 1 : 0]; to(b.x, b.y); } } else if (G.part === 'press') { if (G.F < w.F) to(200, 500); } else if (G.part === 'coat') { if (w.c && G.cov < 0.95) { var c = G.cells.filter(function (c) { return c.v < 1; })[0]; if (c) to(200 + c.x * 92, dieY(G) + c.y * 66 + 20); } else if (G.pt > 0.7) { to(200, G.H - 60); inp.tap = true; } }
  }

  /* ================= drawing ================= */
  var PALW = { dark: { a: '#14302E', b: '#091513', bench: '#2B4A46', st: '#A8BDB9', liq: '#8FD6C7' }, dusk: { a: '#35265E', b: '#150F2B', bench: '#4A3A7C', st: '#B9B2DA', liq: '#A99BF0' }, light: { a: '#F2FBFA', b: '#D5ECE9', bench: '#A9CFCA', st: '#7F9B97', liq: '#7CC7BA' } };
  function makeArt(P, S, th) { var A = { S: S, th: th, c: K.PAL[th], q: PALW[th], col: COL[P.id] }; A.m = K.sprite(S, 26, function (c) { var g = c.createRadialGradient(-2, -2, 0, 0, 0, 7); g.addColorStop(0, shade(A.col, 0.6)); g.addColorStop(1, A.col); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill(); c.strokeStyle = shade(A.col, -0.35); c.lineWidth = 1; c.stroke(); }); return A; }
  function txt(c, s, x, y, sz, col, wt) { c.font = (wt || 700) + ' ' + sz + 'px ' + K.FONT; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }
  var pcol = function (A, k) { return k === 'x' ? A.col : k === 'g' ? GEL : A.th === 'light' ? '#FFFFFF' : DIS; };
  function grains(c, x, y, w, h, col, n) { c.fillStyle = shade(col, -0.22); for (var i = 0; i < n; i++) { var u = abs(sin(i * 127.1 + 3) * 43758.5) % 1, v = abs(sin(i * 269.5 + 7) * 24634.6) % 1; c.beginPath(); c.arc(x + 3 + u * (w - 6), y + 2 + v * max(0, h - 4), 1.1 + (i % 3) * 0.5, 0, TAU); c.fill(); } }
  function die(c, G, A, sq) {
    var x = 200 - DW / 2, y = dieY(G) - DH / 2, by = y + DH, i, h; c.save(); c.fillStyle = A.q.st; rr(c, x - 30, y - 6, 30, DH + 26, 8); c.fill(); rr(c, x + DW, y - 6, 30, DH + 26, 8); c.fill(); c.fillStyle = shade(A.q.st, -0.3); rr(c, x - 30, by, DW + 60, 24, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, x - 26, y, 5, DH + 8, 3); c.fill(); rr(c, x + DW + 5, y, 5, DH + 8, 3); c.fill();
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, y - 6, DW, DH + 6); var cy = by; G.lay.forEach(function (l, n) { h = l[1] * (DH - 14) * sq; cy -= h; var col = pcol(A, l[0]); c.fillStyle = col; c.beginPath(); c.moveTo(x, cy + h); for (i = 0; i <= 8; i++) c.lineTo(x + DW * i / 8, cy + (n === G.lay.length - 1 ? 3 * sin(i * 1.3 + n) : 1.5 * sin(i * 2 + n)) * sq); c.lineTo(x + DW, cy + h); c.closePath(); c.fill(); grains(c, x, cy, DW, h, col, Math.round(h * 0.7)); }); c.restore(); return cy;
  }
  function tablet(c, G, A, x, y, k, o) {   // o.melt 0..1
    var w = 92 * k, h = (66 - 10 * G.F) * k, i, d = amt(G, 'd') / 0.5, base = K.mixc(A.col, K.mixc(GEL, '#FFFFFF', d), 0.55), ml = o.melt || 0; c.save(); c.translate(x, y);
    if (o.test && d < 0.5 && !G.broke) { var hw = 1 + 0.35 * min(1, G.x * 3); c.globalAlpha = 0.34; c.fillStyle = GEL; c.beginPath(); c.ellipse(0, 0, w * hw, h * hw, 0, 0, TAU); c.fill(); c.globalAlpha = 0.5; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1; }
    var body = function () { var g = c.createRadialGradient(-w * 0.35, -h * 0.45, 4, 0, 0, w); g.addColorStop(0, shade(base, 0.55)); g.addColorStop(0.6, base); g.addColorStop(1, shade(base, -0.3)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, TAU); c.fill(); c.save(); c.clip(); for (i = 0; i < 46; i++) { var a = i * 2.4, r = Math.sqrt((i + 0.5) / 46); c.fillStyle = i % 2 ? shade(A.col, -0.1) : i / 46 < d ? '#FFFFFF' : GEL; c.globalAlpha = 0.6; c.beginPath(); c.arc(cos(a) * r * w, sin(a) * r * h, 3.2 * k, 0, TAU); c.fill(); } c.globalAlpha = 1; G.cells.forEach(function (q) { var v = q.v * (o.test ? 1 - (G.env || 0) : 1); if (v > 0.02) { c.globalAlpha = v * 0.9; c.fillStyle = COAT; c.beginPath(); c.arc(q.x * w, q.y * h, 17 * k, 0, TAU); c.fill(); } }); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-w * 0.3, -h * 0.5, w * 0.4, h * 0.2, -0.3, 0, TAU); c.fill(); c.restore(); };
    if (o.test && (G.broke || (d >= 0.5 && ml > 0.06))) { var n = 7; for (var j = 0; j < n; j++) { c.save(); var a1 = j * TAU / n, sp = (G.broke ? 14 : 0) + 46 * ml; c.translate(cos(a1 + 0.45) * sp, sin(a1 + 0.45) * sp * 0.7); var z = max(0, 1 - ml * 0.95); c.scale(z, z); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, w * 1.2, a1, a1 + TAU / n); c.closePath(); c.clip(); body(); c.restore(); } } else { var s1 = 1 - 0.55 * ml; c.scale(s1, s1); body(); c.strokeStyle = shade(base, -0.45); c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, TAU); c.stroke(); if (!o.test) { c.strokeStyle = shade(base, -0.35); c.lineWidth = 2; c.beginPath(); c.moveTo(-w * 0.5, 0); c.lineTo(w * 0.5, 0); c.stroke(); } } c.restore();
  }
  function draw(c, G, A, o) {
    var L = A.c, Q = A.q, H = G.H, TP = G.top, t = G.t, P = G.P, dy = dieY(G), g, i;
    c.save(); if (G.shake > 0.01 && !(o && o.still)) c.translate((rnd() - 0.5) * 8 * G.shake, (rnd() - 0.5) * 8 * G.shake); G.shake = max(0, G.shake - 0.02);
    g = c.createLinearGradient(0, TP - 60, 0, H); g.addColorStop(0, Q.a); g.addColorStop(1, Q.b); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
    if (G.part !== 'test') {
      c.globalAlpha = 0.25; c.strokeStyle = Q.bench; c.lineWidth = 3; for (i = 0; i < 3; i++) { var gx = [46, 352, 330][i], gy = [TP + 70, TP + 120, H - 250][i], gr = [34, 46, 28][i]; c.beginPath(); for (var n = 0; n <= 40; n++) { var ga = n * TAU / 40 + t * (i % 2 ? -0.3 : 0.3), rad = gr + (n % 4 < 2 ? 0 : 7); c.lineTo(gx + cos(ga) * rad, gy + sin(ga) * rad); } c.stroke(); c.beginPath(); c.arc(gx, gy, gr * 0.35, 0, TAU); c.stroke(); } c.globalAlpha = 1;   // the workshop's gears
      c.fillStyle = Q.bench; c.fillRect(-8, H - 64, W + 16, 80); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-8, H - 64, W + 16, 4);
    }
    if (G.part === 'fill') {
      die(c, G, A, 1); txt(c, 'الدوا', 200, dy + DH * 0.24, 15, '#fff'); jars(G).forEach(function (b) { var on = G.pour === b.k, col = pcol(A, b.k); c.save(); if (on) { c.translate(200 + (b.k === 'g' ? -80 : 80), dy - DH / 2 - 84); c.rotate((b.k === 'g' ? 1 : -1) * (1.9 + 0.06 * sin(t * 30))); } else c.translate(b.x, b.y + 2 * sin(t * 2 + b.x)); c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, -38, -44, 76, 92, 16); c.fill(); c.fillStyle = col; rr(c, -33, -18, 66, 61, 12); c.fill(); grains(c, -33, -16, 66, 56, col, 40); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; rr(c, -38, -44, 76, 92, 16); c.stroke(); c.fillStyle = Q.st; rr(c, -30, -54, 60, 13, 5); c.fill(); c.restore(); txt(c, b.k === 'g' ? 'gel polymer' : 'disintegrant', b.x, H - 42, 14, A.th === 'light' ? '#12302C' : '#fff'); txt(c, b.k === 'g' ? 'بيبطّئ' : 'بيفتّت', b.x, H - 22, 12, A.th === 'light' ? '#12302C' : '#fff', 500); });
    } else if (G.part === 'press') {
      var cy = die(c, G, A, 1 - 0.55 * G.F); c.fillStyle = shade(Q.st, -0.15); rr(c, 200 - DW / 2 + 3, cy - 26, DW - 6, 26, 5); c.fill(); g = c.createLinearGradient(170, 0, 230, 0); g.addColorStop(0, shade(Q.st, -0.3)); g.addColorStop(0.4, shade(Q.st, 0.5)); g.addColorStop(1, shade(Q.st, -0.35)); c.fillStyle = g; c.fillRect(178, TP - 20, 44, cy - 26 - TP + 20);
      var mx = 60, mw = 280, my = H - 168; c.fillStyle = L.hud; rr(c, mx - 12, my - 36, mw + 24, 84, 18); c.fill(); [[0, 0.25, L.low, 'هشّة'], [0.25, 0.75, L.ok, 'متماسكة'], [0.75, 1, L.high, 'قاسية']].forEach(function (z) { c.fillStyle = z[2]; c.globalAlpha = 0.85; rr(c, mx + mw * z[0] + 2, my, mw * (z[1] - z[0]) - 4, 14, 7); c.fill(); c.globalAlpha = 1; txt(c, z[3], mx + mw * (z[0] + z[1]) / 2, my + 31, 12, L.tx); }); c.fillStyle = L.tx; c.beginPath(); c.moveTo(mx + mw * G.F, my - 3); c.lineTo(mx + mw * G.F - 9, my - 19); c.lineTo(mx + mw * G.F + 9, my - 19); c.closePath(); c.fill();
    } else if (G.part === 'coat') {
      tablet(c, G, A, 200, dy, 1, {}); if (G.sp) { for (i = 0; i < 22; i++) { var sa = rnd() * TAU, sr = Math.sqrt(rnd()) * 32; c.globalAlpha = 0.6; c.fillStyle = COAT; c.beginPath(); c.arc(G.sp[0] + cos(sa) * sr, G.sp[1] + sin(sa) * sr, 1.8, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      txt(c, 'enteric coat', 200, dy + 104, 15, A.th === 'light' ? '#12302C' : '#fff'); c.fillStyle = Q.bench; rr(c, 110, dy + 120, 180, 10, 5); c.fill(); c.fillStyle = COAT; rr(c, 110, dy + 120, max(10, 180 * G.cov), 10, 5); c.fill();
      var pz = 1 + 0.02 * sin(t * 4); c.save(); c.translate(200, H - 56); c.scale(pz, pz); c.fillStyle = '#C8962E'; rr(c, -110, -27, 220, 54, 18); c.fill(); txt(c, G.cov > 0.03 ? 'جاهزة، جرّبها' : 'بدون غلاف، جرّبها', 0, 0, 17, '#1B1206'); c.restore();
    } else {
      var e = G.env || 0, ton = P.env === 'tongue'; if (ton) { g = c.createLinearGradient(0, TP, 0, H); g.addColorStop(0, '#5E1526'); g.addColorStop(1, '#2A0810'); c.fillStyle = g; c.fillRect(-8, TP - 60, W + 16, H); g = c.createRadialGradient(200, dy + 120, 20, 200, dy + 150, 280); g.addColorStop(0, '#FF9DAB'); g.addColorStop(1, '#C94F66'); c.fillStyle = g; rr(c, 24, dy - 90, 352, H, 170); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; for (i = 0; i < 70; i++) { c.beginPath(); c.arc(50 + (i * 73) % 300, dy - 40 + ((i * 127) % (H - dy + 20)), 3.4, 0, TAU); c.fill(); } for (i = 0; i < 6; i++) { c.fillStyle = '#FFF7EE'; rr(c, 42 + i * 53, TP - 30, 49, 62, 14); c.fill(); } }
      else { g = c.createLinearGradient(0, TP, 0, H); g.addColorStop(0, K.mixc('#B9E25A', Q.liq, e)); g.addColorStop(1, K.mixc('#4F7A1E', K.mixc(Q.liq, '#0B1512', A.th === 'light' ? 0.3 : 0.6), e)); c.fillStyle = g; c.fillRect(-8, TP - 20, W + 16, H); c.fillStyle = 'rgba(255,255,255,.28)'; for (i = 0; i < 26; i++) { var by = H - ((i * 61 + t * (40 + i % 4 * 14)) % (H - TP)); c.beginPath(); c.arc((i * 89) % W, by, 2 + i % 4, 0, TAU); c.fill(); } c.strokeStyle = K.mixc('#D98A7A', '#E8A6A0', e); c.lineWidth = 30; [0, 1].forEach(function (s) { c.beginPath(); for (var y = TP - 40; y < H + 40; y += 16) c.lineTo(s ? W + 2 - 9 * sin(y / 26 + t) * (0.5 + e) : -2 + 9 * sin(y / 26 + t) * (0.5 + e), y); c.stroke(); }); }
      tablet(c, G, A, 200, dy + 60, 0.8, { test: 1, melt: G.R }); G.mol.forEach(function (m) { if (m.b) c.globalAlpha = max(0, 1 - m.t / 0.9); K.put(c, A.m, m.x, m.y, 1); if (m.b) { c.strokeStyle = L.high; c.lineWidth = 2; c.beginPath(); c.arc(m.x, m.y, 6 + 10 * m.t, 0, TAU); c.stroke(); } c.globalAlpha = 1; });
      var nm = ton ? 'عاللسان' : G.x < 0.5 ? 'المعدة، حامضة' : 'الأمعاء'; c.fillStyle = L.hud; rr(c, 120, H - 62, 160, 36, 18); c.fill(); txt(c, nm, 200, H - 44, 15, L.tx);
    }
    G.dust.forEach(function (m) { c.globalAlpha = 1 - 0.5 * m.t / m.l; c.fillStyle = pcol(A, m.k); c.beginPath(); c.arc(m.x, m.y, 2.6, 0, TAU); c.fill(); }); c.globalAlpha = 1; c.restore();
    g = c.createLinearGradient(0, 0, 0, TP - 90); g.addColorStop(0, L.bg1); g.addColorStop(0.55, L.bg1 + 'e6'); g.addColorStop(1, L.bg1 + '00'); c.fillStyle = g; c.fillRect(0, 0, W, TP - 90);
    if (o && o.hint) { G.mx = 200; G.my = G.part === 'coat' ? dy - 30 : dy - 20; K.bubble(c, G, A, o.hint, o.ha); } hud(c, G, A, TP - 122); K.news(c, G, A);
  }
  function chart(c, G, L, x, y, w, h, full) {
    var P = G.P, X = function (t) { return x + w * t; }, Y = function (v) { return y + h - h * min(1.06, v) / 1.06; }, k = G.curve, i, b = P.band, cc, col = function (q) { var z = band(P, q[0]); return q[1] > z[1] ? L.high : q[1] < z[0] ? L.low : L.ok; };
    c.fillStyle = L.band; c.beginPath(); b.forEach(function (q) { c.lineTo(X(q[0]), Y(q[2])); }); for (i = b.length; i--;) c.lineTo(X(b[i][0]), Y(b[i][1])); c.closePath(); c.fill(); c.strokeStyle = L.ok; c.lineWidth = 1; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]);
    c.font = '600 10px ' + K.FONT; c.direction = 'ltr'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = L.mut; c.fillText('100%', x - 3, Y(1)); c.fillText('0', x - 3, Y(0));
    if (P.env !== 'tongue') { c.strokeStyle = L.mut; c.globalAlpha = 0.6; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(X(0.5), y); c.lineTo(X(0.5), y + h); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; if (full) { c.textAlign = 'center'; c.direction = 'rtl'; c.fillText('المعدة', X(0.25), y + h + 11); c.fillText('الأمعاء', X(0.75), y + h + 11); } }
    c.lineWidth = full ? 3 : 2.6; c.lineJoin = c.lineCap = 'round'; for (i = 1; i < k.length;) { cc = col(k[i]); c.strokeStyle = cc; c.beginPath(); c.moveTo(X(k[i - 1][0]), Y(k[i - 1][1])); while (i < k.length && col(k[i]) === cc) { c.lineTo(X(k[i][0]), Y(k[i][1])); i++; } c.stroke(); }
    if (G.part === 'test') { c.fillStyle = col([G.x, G.R]); c.beginPath(); c.arc(X(G.x), Y(G.R), 4, 0, TAU); c.fill(); }
  }
  function hud(c, G, A, y) {
    var L = A.c, x = 10, w = W - 20, h = 112, P = G.P, z = G.zone || 0, zc = z > 0 ? L.high : z < 0 ? L.low : L.ok;
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.fillStyle = L.hud; rr(c, x, y, w, h, 20); c.fill(); c.restore(); c.strokeStyle = L.hl; c.lineWidth = 1; rr(c, x, y, w, h, 20); c.stroke();
    c.save(); c.translate(x + w - 102, y + 8); c.scale(0.96, 0.96); K.patient(c, P, { tox: G.tox, sick: G.sick, t: G.t + (G.overT || 0) }, A.th); c.restore();
    chart(c, G, L, x + 40, y + 34, w - 40 - 118, h - 46, false); c.textBaseline = 'middle'; c.textAlign = 'left'; c.direction = 'ltr'; c.font = '700 14px ' + K.FONT; if (G.part === 'test') { c.fillStyle = zc; c.fillText(Math.round(G.R * 100) + '%', x + 12, y + 17); } var n = ORD.indexOf(G.part); for (var i = 0; i < 4; i++) { c.fillStyle = i < n ? L.ok : i === n ? '#C8962E' : L.hl; rr(c, x + w - 126 - i * 26 - 20, y + 14, 20, 6, 3); c.fill(); } c.font = '700 13px ' + K.FONT; c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = L.tx; c.fillText(STEP[G.part], x + w - 236, y + 17);
  }
  function coach(G, tell) { if (G.part === 'fill') tell('fill', 'اضغط مطوّل على علبة لتصبّها فوق الدوا', 4.2); else if (G.part === 'press') tell('press', 'اضغط مطوّل، واترك لما توصل القوة اللي بدك إياها', 4); else if (G.part === 'coat') tell('coat', 'الـ enteric coat بيحمي من حمض المعدة. بدها؟ امسح عليها بإصبعك', 4.4); else if (G.zone) tell(G.zone > 0 ? 'fast' : 'slow', G.zone > 0 ? 'طلع الدوا أسرع من المطلوب' : 'طلع الدوا أبطأ من المطلوب', 3); }
  return { newGame: newGame, step: step, draw: draw, makeArt: makeArt, bot: bot, chart: chart, coach: coach, line: function (G) { return 'طلع الدوا زي المطلوب <b>' + G.pct + '%</b> من الوقت'; } };
};
