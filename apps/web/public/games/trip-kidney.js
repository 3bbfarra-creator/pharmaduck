/* «رحلة حبّة», stage 5: the kidney (owner, 2027-01-02). Loaded before trip.js, which passes its tools in K.
   Way of playing: drawing. The glomerulus lets drug molecules fall into the tubule; doors in its walls take them back to the blood and the bottom
   is the urine. The student draws short walls with the finger: cover a door and the molecules go out, slope a wall at a door and they go back.
   The curve is the molecules left in the blood × k. Patients, rules and sources: PD_TRIP.kidney in trip-data.js (q.f filtration, q.pull doors).
   The full journey (trip-journey.js) plays it with P.calm: P.T seconds, most molecules are the liver's grey metabolites, nothing can go wrong, and the
   curve is the share that left in the urine. */
window.PD_TRIP_KIDNEY = function (K) {
  'use strict';
  var W = K.W, TAU = Math.PI * 2, LONG = 66, LX = 64, RX = 336, LIFE = 4.2, LEN = 190;
  var cl = K.cl, mix = K.mix, back = K.back, rr = K.rr, shade = K.shade, rnd = Math.random, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, hyp = Math.hypot;
  var COL = { theo: ['#86FBD0', '#067A55'], lit: ['#C4B5FD', '#6D28D9'], dig: ['#86EFAC', '#15803D'], sal: ['#FDBA74', '#C2410C'] };
  var PALK = { dark: { a: '#33241A', b: '#140C08', wall: '#C98A5E', wall2: '#6E4028', bl: '#8E1F33' }, dusk: { a: '#41264F', b: '#170D26', wall: '#BF7FA0', wall2: '#65345F', bl: '#8C2350' }, light: { a: '#FFF6E8', b: '#FBE2C6', wall: '#F0BE94', wall2: '#D08C5C', bl: '#E2727A' } };
  var say = function (G, k, a) { G.ev.push([k, a]); };
  function newGame(P, H) { return { P: P, H: H, top: 176, t: 0, ts: 1, ph: -1, B: P.n0, fl: 0, mol: [], rib: [], cur: null, next: 4, fx: [], ev: [], curve: [], cs: 0, tox: P.tox0 || 0, sick: 0, shake: 0, over: null, ban: null, inW: 0, all: 0, pull: 1, ion: 0, out: 0, backN: 0, up: null, doses: [], mx: 200, my: 400, eaten: 0 }; }
  function doors(G) { var a = G.top + 130, b = G.H - 150, o = []; for (var i = 0; i < 3; i++) { o.push({ x: LX, y: mix(a, b, i / 2), s: -1 }); o.push({ x: RX, y: mix(a, b, i / 2) + 46, s: 1 }); } return o; }

  function step(G, dt, inp) {
    var P = G.P, i, j, m, d, dx, dy, raw = dt, T = P.T || LONG, np = P.ph.length;
    if (G.ban) { G.ban.t += dt; G.ts += (0.05 - G.ts) * min(1, dt * 8); if (G.ban.t > G.ban.max || (inp.tap && G.ban.t > 0.8)) G.ban = null; inp.dx = inp.dy = 0; }
    else if (G.over) G.ts += (0.12 - G.ts) * min(1, dt * 3); else G.ts += (1 - G.ts) * min(1, dt * 5);
    inp.tap = false; dt *= G.ts; G.t += dt; if (G.over) G.overT += raw;
    var ph = min(np - 1, Math.floor(G.t / (T / np))); if (ph !== G.ph && !G.over) { G.ph = ph; G.q = P.ph[ph]; G.ban = { t: 0, max: 3.4, p: G.q, i: ph }; say(G, 'news', ph); }
    var q = G.q; G.pull += (q.pull - G.pull) * min(1, dt * 0.6); G.ion += ((q.ion ? 1 : 0) - G.ion) * min(1, dt * 0.7); G.f = G.f === undefined ? q.f : G.f + (q.f - G.f) * min(1, dt * 0.5);
    /* the pen */
    if (!G.ban && !G.over) {
      if (inp.down && inp.px !== undefined) { var x = cl(inp.px, LX - 14, RX + 14), y = cl(inp.py - 26, G.top + 10, G.H - 70); if (!G.cur) { G.cur = { p: [[x, y]], l: 0, t: 0 }; G.rib.push(G.cur); if (G.rib.length > 3) G.rib.shift(); } var e = G.cur.p[G.cur.p.length - 1]; d = hyp(x - e[0], y - e[1]); if (d > 9 && G.cur.l < LEN) { if (d > LEN - G.cur.l) { x = e[0] + (x - e[0]) * (LEN - G.cur.l) / d; y = e[1] + (y - e[1]) * (LEN - G.cur.l) / d; d = LEN - G.cur.l; } G.cur.p.push([x, y]); G.cur.l += d; } } else G.cur = null;
    }
    for (i = G.rib.length; i--;) { if (G.rib[i] !== G.cur) G.rib[i].t += dt; if (G.rib[i].t > LIFE) G.rib.splice(i, 1); }
    /* dose, filtration */
    if (P.dose && !G.over && !G.extra) { G.next -= dt; if (G.next <= 0) { G.next += 9; G.B += P.dose; G.doses.push(G.t); G.up = { t: 0 }; say(G, 'open'); } } if (G.up) { G.up.t += dt; if (G.up.t > 2) G.up = null; }
    if (!G.over) { G.fl += (P.calm ? q.f : G.f * G.B) * dt; while (G.fl >= 1 && G.B >= 1) { G.fl--; G.B--; G.mol.push({ x: 200 + (rnd() - 0.5) * 120, y: G.top + 62, vx: (rnd() - 0.5) * 40, vy: 30, a: rnd() * 6, w: rnd() * 6, t: 0, g: P.calm && rnd() < 0.9 }); } }
    /* down the tubule */
    var ds = doors(G), sx = [], k;
    G.rib.forEach(function (r) { for (k = 1; k < r.p.length; k++) sx.push([r.p[k - 1], r.p[k]]); });
    for (i = G.mol.length; i--;) {
      m = G.mol[i]; m.t += dt; m.a += dt; m.vy += (105 - m.vy) * 2 * dt; m.vx += (26 * sin(G.t * 1.1 + m.w) - m.vx) * 1.6 * dt;
      for (j = 0; j < ds.length; j++) { var b = ds[j]; dx = b.x - m.x; dy = b.y - m.y; d = hyp(dx, dy); if (d < 128 && G.pull > 0.02) { var blocked = false; for (k = 0; k < sx.length; k++) if (cross([m.x, m.y], [b.x, b.y], sx[k][0], sx[k][1])) { blocked = true; break; } if (!blocked) { var fo = G.pull * 900 * (1 - d / 128) * dt; m.vx += dx / (d || 1) * fo; m.vy += dy / (d || 1) * fo; if (d < 17) { m.back = b; } } } }
      m.x += m.vx * dt; m.y += m.vy * dt;
      for (k = 0; k < sx.length; k++) { var p = sx[k][0], z = sx[k][1], ex = z[0] - p[0], ey = z[1] - p[1], l2 = ex * ex + ey * ey || 1, u = cl(((m.x - p[0]) * ex + (m.y - p[1]) * ey) / l2, 0, 1); dx = m.x - p[0] - ex * u; dy = m.y - p[1] - ey * u; d = hyp(dx, dy); if (d < 10) { if (d < 0.01) { dy = -1; d = 1; } dx /= d; dy /= d; m.x += dx * (10 - d); m.y += dy * (10 - d); var vn = m.vx * dx + m.vy * dy; if (vn < 0) { m.vx -= vn * dx; m.vy -= vn * dy; } var el = Math.sqrt(l2), side = ey * ex > 0 ? 1 : -1; if (abs(ey) > 4) { m.vx += side * abs(ex / el) * 150 * dt; } } }
      if (m.x < LX + 8) { m.x = LX + 8; m.vx = abs(m.vx) * 0.3; } if (m.x > RX - 8) { m.x = RX - 8; m.vx = -abs(m.vx) * 0.3; }
      if (m.back) { G.B++; G.backN++; G.fx.push({ k: 'in', x: m.back.x, y: m.back.y, s: m.back.s, t: 0 }); say(G, 'eat'); G.mol.splice(i, 1); } else if (m.y > G.H - 62) { G.out++; G.fx.push({ k: 'out', x: m.x, y: G.H - 58, t: 0 }); G.mol.splice(i, 1); }
    }
    for (i = G.fx.length; i--;) { G.fx[i].t += dt; if (G.fx[i].t > 0.55) G.fx.splice(i, 1); }
    if (G.over) return;
    if (P.calm) { G.pct = Math.round(100 * G.out / P.n0); G.zone = 0; G.cs -= dt; if (G.cs <= 0) { G.cs = 0.25; G.curve.push([G.t, G.pct]); } if (G.t >= T || G.out >= P.n0) { G.over = 'win'; G.overT = 0; G.stars = G.pct >= 85 ? 3 : G.pct >= 65 ? 2 : 1; say(G, 'end', 'win'); } return; }
    G.C = G.B * P.k; var hi = G.C > P.hi, lo = G.C < P.lo;
    if (!G.ban) { G.tox = hi ? G.tox + dt * (0.02 + 0.13 * (G.C - P.hi) / P.hi) : max(0, G.tox - dt * 0.07); G.sick = lo ? G.sick + dt * (0.03 + 0.2 * (P.lo - G.C) / P.lo) : max(0, G.sick - dt * 0.07); G.all += dt; if (!hi && !lo) G.inW += dt; }
    var zn = hi ? 1 : lo ? -1 : 0; if (G.zone !== undefined && zn !== G.zone) say(G, 'zone', zn); G.zone = zn;
    G.cs -= dt; if (G.cs <= 0) { G.cs = 0.25; G.curve.push([G.t, G.C]); }
    if (G.tox >= 1 && !G.extra) end(G, 'high'); else if (G.sick >= 1 && !G.extra) end(G, 'low'); else if (G.t >= T) K.last(G, dt, end);
  }
  function cross(a, b, c, d) { var s = function (p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); }; return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; }
  function end(G, how) { G.over = how; G.overT = 0; G.ban = null; G.pct = Math.round(100 * G.inW / max(1, G.all)); G.stars = how === 'late' ? 1 : how !== 'win' ? 0 : G.pct >= 80 ? 3 : G.pct >= 60 ? 2 : 1; say(G, 'end', how); }
  function bot(G, mode, inp) {   // puts finished walls: covers doors, or slopes at them
    inp.down = false; if (!G.q || G.ban || mode === 'idle' || (G.botT || 0) > G.t) return; G.botT = G.t + 1.5; var P = G.P, mid = P.lo ? (P.lo + P.hi) / 2 : P.hi * 0.5, want = mode === 'feed' ? 1 : mode === 'flee' ? -1 : P.calm ? 1 : G.C > mid * 1.08 ? 1 : G.C < mid * 0.9 ? -1 : 0, ds = doors(G); if (!want) return;
    G.bk = (G.bk || 0) + 1; var b = ds[G.bk % 6]; G.rib.push({ p: want > 0 ? [[b.x - b.s * 24, b.y - 88], [b.x - b.s * 24, b.y + 88]] : [[b.x - b.s * 165, b.y - 60], [b.x - b.s * 22, b.y + 12]], l: 176, t: 0 }); if (G.rib.length > 3) G.rib.shift();
  }

  /* ================= drawing ================= */
  function makeArt(P, S, th) {
    var L = K.PAL[th], lt = th === 'light', col = COL[P.id][lt ? 1 : 0], A = { S: S, th: th, c: L, q: PALK[th], col: col };
    var mk = function (col, sign, met) { return K.sprite(S, 34, function (c) { var g = c.createRadialGradient(0, 0, 1, 0, 0, 16); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalAlpha = lt ? 0.28 : 0.5; c.fillStyle = g; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill(); c.globalAlpha = 1; c.fillStyle = lt ? '#fff' : '#17100c'; c.strokeStyle = col; c.lineWidth = 2; c.lineJoin = 'round';
      if (P.id === 'lit') { c.fillStyle = col; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); c.fillStyle = lt ? '#fff' : '#1b1030'; c.font = '700 8px ' + K.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillText('Li⁺', 0, 0.5); return; }
      c.beginPath(); for (var i = 0; i < 6; i++) c.lineTo(cos(i * TAU / 6) * 7.5, sin(i * TAU / 6) * 7.5); c.closePath(); c.fill(); c.stroke(); if (P.id === 'dig' || P.id === 'theo') { c.beginPath(); for (i = 0; i < 5; i++) c.lineTo(9 + cos(i * TAU / 5) * 4.4, 4 + sin(i * TAU / 5) * 4.4); c.closePath(); c.fill(); c.stroke(); } if (met) { c.fillStyle = '#EF4444'; c.beginPath(); c.arc(-7, -5, 2.6, 0, TAU); c.fill(); } if (sign) { c.fillStyle = col; c.fillRect(-4, -1.2, 8, 2.4); } }); };
    if (P.calm) A.m3 = mk(lt ? '#8b7a72' : '#cdbfb8', false, true); A.m1 = mk(col, false); A.m2 = mk(lt ? '#1D4ED8' : '#7DB7FF', true);
    var tint = th === 'dark' ? '#D09A90' : th === 'dusk' ? '#C492B4' : 0;   // the owner's pictures: the tubule's cells and the glomerulus, and the same one with its blood gone
    A.cel = [K.cutOrg(S, 'cel', 44, 52, Math.PI / 2, tint), K.cutOrg(S, 'cel', 44, 52, -Math.PI / 2, tint)]; A.glo = K.cutOrg(S, 'glo', 172, 131, Math.PI / 2, th === 'light' ? 0 : '#E6C0B4'); A.glo2 = K.cutOrg(S, 'glo', 172, 131, Math.PI / 2, '#8F8A88'); return A;
  }
  function draw(c, G, A, o) {
    var L = A.c, Q = A.q, H = G.H, TP = G.top, t = G.t, g, i, P = G.P, q = G.q || {};
    c.save(); if (G.shake > 0.01 && !(o && o.still)) c.translate((rnd() - 0.5) * 8 * G.shake, (rnd() - 0.5) * 8 * G.shake);
    g = c.createLinearGradient(0, TP, 0, H); g.addColorStop(0, Q.a); g.addColorStop(1, Q.b); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
    // ultrafiltrate on its way down
    c.strokeStyle = A.th === 'light' ? 'rgba(255,255,255,.9)' : 'rgba(255,235,190,.09)'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); for (i = 0; i < 18; i++) { var sx = 84 + (i * 67) % 232, sy = TP + ((i * 173 + t * (90 + (i % 3) * 22)) % (H - TP)); c.moveTo(sx, sy); c.lineTo(sx, sy - 18); } c.stroke();
    // the blood on both sides, then the tubule's own cells
    [-1, 1].forEach(function (s) {
      var x0 = s < 0 ? -10 : W - 26; c.fillStyle = Q.bl; c.fillRect(x0, TP - 40, 36, H); for (i = 0; i < 9; i++) { var y = TP - 30 + ((i * 97 + (s < 0 ? t * 60 : H * 3 - t * 60)) % (H - TP + 60)); c.fillStyle = L.rA; c.beginPath(); c.ellipse(x0 + 18 + 4 * sin(i), y, 10, 8, sin(t + i), 0, TAU); c.fill(); c.fillStyle = L.rB; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(x0 + 18 + 4 * sin(i), y, 5, 3.6, sin(t + i), 0, TAU); c.fill(); c.globalAlpha = 1; }
      for (var yy = TP - 20, n = 0; yy < H - 40; yy += 46, n++) { var cx = s < 0 ? 42 : W - 42; if (A.cel[0]) { c.drawImage(A.cel[s < 0 ? 0 : 1], s < 0 ? 17 : W - 69, yy + 1 + 0.8 * sin(t * 2 + n), 52, 45); continue; } g = c.createLinearGradient(cx - s * 22, 0, cx + s * 20, 0); g.addColorStop(0, shade(Q.wall, 0.2)); g.addColorStop(1, Q.wall2); c.fillStyle = g; rr(c, cx - 19, yy + 2, 38, 43, 11); c.fill(); c.strokeStyle = shade(Q.wall, 0.4); c.globalAlpha = 0.6; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1; c.fillStyle = L.nB; c.beginPath(); c.arc(cx + s * 3, yy + 23, 7, 0, TAU); c.fill(); c.fillStyle = L.nA; c.beginPath(); c.arc(cx + s * 3 - 2, yy + 21, 2.6, 0, TAU); c.fill(); c.strokeStyle = shade(Q.wall, 0.45); c.lineWidth = 2; c.beginPath(); for (i = 0; i < 9; i++) { c.moveTo(cx - s * 19, yy + 5 + i * 4.6); c.lineTo(cx - s * (25 + sin(t * 3 + i + n)), yy + 5 + i * 4.6); } c.stroke(); }   // brush border
    });
    // the doors back to the blood
    doors(G).forEach(function (b, i) { var k = cl(G.pull, 0, 1.6), cv = G.rib.some(function (r) { return r.p.some(function (z, j) { return j && cross([200, b.y], [b.x, b.y], r.p[j - 1], z); }); }); c.save(); c.translate(b.x - b.s * -4, b.y); if (k > 0.05 && !cv) { for (var w = 0; w < 3; w++) { var z = (t * 0.9 + w / 3 + i * 0.13) % 1; c.globalAlpha = z * 0.5 * min(1, k); c.strokeStyle = L.high; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 18 + 46 * (1 - z), b.s < 0 ? -0.9 : Math.PI - 0.9, b.s < 0 ? 0.9 : Math.PI + 0.9); c.stroke(); } c.globalAlpha = 1; } c.fillStyle = '#2A0A12'; c.beginPath(); c.ellipse(0, 0, 11, 9 + 11 * min(1.3, k), 0, 0, TAU); c.fill(); c.strokeStyle = cv ? L.ok : L.high; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#fff'; c.globalAlpha = 0.85; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-b.s * 3, -5); c.lineTo(b.s * 3, 0); c.lineTo(-b.s * 3, 5); c.stroke(); c.restore(); });
    // the glomerulus: a knot of little vessels; sick = fewer open loops
    c.save(); c.translate(200, TP + 22); g = c.createRadialGradient(0, 0, 10, 0, 0, 84); g.addColorStop(0, A.th === 'light' ? '#fff' : 'rgba(255,230,190,.16)'); g.addColorStop(1, 'rgba(255,230,190,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.fill(); var on = P.id !== 'dig' ? 9 : Math.round(9 * cl((G.f || 0.1) / (P.ph[0].f || 0.1), 0.2, 1)); if (A.glo) { var pu = 1 + 0.012 * sin(t * 6); c.scale(pu, pu); c.drawImage(A.glo, -65, -92, 131, 172); if (on < 9) { c.globalAlpha = 1 - on / 9; c.drawImage(A.glo2, -65, -92, 131, 172); c.globalAlpha = 1; } } else for (i = 0; i < 9; i++) { var a = i * 2.4, r0 = 9 + i * 4.2, ok = i < on; c.strokeStyle = ok ? L.rB : '#7d7470'; c.lineWidth = 13; c.beginPath(); c.arc(cos(a) * r0, sin(a) * r0 * 0.7, 11, a, a + 5); c.stroke(); c.strokeStyle = ok ? L.rA : '#a39a95'; c.lineWidth = 8; c.stroke(); if (ok) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(cos(a) * r0, sin(a) * r0 * 0.7, 13, a + 0.4, a + 1.6); c.stroke(); } } c.restore();
    // urine
    var ph = G.ion, uc = K.mixc('#F5C542', '#8FE0C8', ph * 0.8); g = c.createLinearGradient(0, H - 66, 0, H); g.addColorStop(0, uc + 'cc'); g.addColorStop(1, shade(uc, -0.35)); c.fillStyle = g; c.beginPath(); c.moveTo(LX - 40, H + 10); for (var x = LX - 40; x <= RX + 40; x += 12) c.lineTo(x, H - 54 + 3.5 * sin(x / 24 + t * 2)); c.lineTo(RX + 40, H + 10); c.closePath(); c.fill(); c.font = '700 13px ' + K.FONT; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3A2A05'; c.fillText(q.ion ? 'البول صار قلوي' : 'البول', 200, H - 24);
    // the drawn walls
    G.rib.forEach(function (r) { if (r.p.length < 2) return; var al = cl((LIFE - r.t) / 0.9, 0, 1); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = al * 0.35; c.strokeStyle = L.ok; c.lineWidth = 17; path(c, r.p); c.stroke(); c.globalAlpha = al; c.lineWidth = 7.5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2; c.stroke(); c.globalAlpha = 1; });
    G.mol.forEach(function (m) { c.save(); c.translate(m.x, m.y); if (P.id !== 'lit') c.rotate(0.3 * sin(m.a + m.w)); if (G.ion < 0.98) K.put(c, m.g ? A.m3 : A.m1, 0, 0, 1.05); if (G.ion > 0.02) { c.globalAlpha = G.ion; K.put(c, A.m2, 0, 0, 1.05); } c.restore(); }); c.globalAlpha = 1;
    G.fx.forEach(function (f) { var z = f.t / 0.55; c.globalAlpha = 1 - z; if (f.k === 'in') { K.put(c, A.m3 || A.m1, f.x + f.s * 46 * z, f.y, 1); c.strokeStyle = L.high; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, 12 + 20 * z, 0, TAU); c.stroke(); } else { c.strokeStyle = '#FFF3C4'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(f.x, f.y, 6 + 18 * z, 2 + 5 * z, 0, 0, TAU); c.stroke(); } }); c.globalAlpha = 1;
    if (G.up) { var uk = back(G.up.t / 0.3); c.save(); c.globalAlpha = cl((2 - G.up.t) * 2, 0, 1); c.translate(200, TP + 96 - 12 * G.up.t); c.scale(uk, uk); c.font = '700 17px ' + K.FONT; var uw = c.measureText('+ حبة جديدة').width + 30; c.fillStyle = L.hud; rr(c, -uw / 2, -18, uw, 36, 18); c.fill(); c.strokeStyle = A.col; c.lineWidth = 2; c.stroke(); c.fillStyle = L.tx; c.textAlign = 'center'; c.fillText('+ حبة جديدة', 0, 0.5); c.restore(); }
    var dz = max(G.tox, G.sick); g = c.createRadialGradient(200, H * 0.55, H * 0.32, 200, H * 0.55, H * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, L.vig); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
    if (dz > 0.25) { c.globalAlpha = cl((dz - 0.15) * (0.6 + 0.3 * sin(t * 6)), 0, 0.8); var dc = G.tox > G.sick ? L.high : L.low; g = c.createRadialGradient(200, H * 0.55, H * 0.26, 200, H * 0.55, H * 0.64); g.addColorStop(0, dc + '00'); g.addColorStop(1, dc); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16); c.globalAlpha = 1; }
    c.restore();
    g = c.createLinearGradient(0, 0, 0, TP - 90); g.addColorStop(0, L.bg1); g.addColorStop(0.55, L.bg1 + 'e6'); g.addColorStop(1, L.bg1 + '00'); c.fillStyle = g; c.fillRect(0, 0, W, TP - 90);
    if (o && o.hint) { G.mx = 200; G.my = H * 0.66; K.bubble(c, G, A, o.hint, o.ha); } hud(c, G, A, TP - 122); K.news(c, G, A);
  }
  function path(c, p) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); }
  function chart(c, G, L, x, y, w, h, full) {
    var P = G.P, np = P.ph.length, T = P.T || LONG, ym = P.calm ? 104 : P.hi * 1.7, X = function (t) { return x + w * min(t, T) / T; }, Y = function (v) { return y + h - h * min(v, ym) / ym; }, k = G.curve, i, cc, col = function (v) { return P.calm ? L.ok : v > P.hi ? L.high : v < P.lo ? L.low : L.ok; };
    if (P.calm) { c.fillStyle = L.mut; c.font = '600 10px ' + K.FONT; c.direction = 'ltr'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('100%', x - 3, Y(100)); c.strokeStyle = L.ok; c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x, Y(100)); c.lineTo(x + w, Y(100)); c.stroke(); c.setLineDash([]); } else {
    c.fillStyle = L.band; c.fillRect(x, Y(P.hi), w, Y(P.lo) - Y(P.hi)); c.strokeStyle = L.ok; c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x, Y(P.hi)); c.lineTo(x + w, Y(P.hi)); if (P.lo) { c.moveTo(x, Y(P.lo)); c.lineTo(x + w, Y(P.lo)); } c.stroke(); c.setLineDash([]);
    c.font = '600 ' + (full ? 11 : 10) + 'px ' + K.FONT; c.direction = 'ltr'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = L.mut; c.fillText(P.hi, x - 3, Y(P.hi)); if (P.lo) c.fillText(P.lo, x - 3, Y(P.lo)); }
    if (np > 1 && (full || G.t > T / 2)) { c.strokeStyle = L.mut; c.globalAlpha = 0.6; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(X(T / 2), y); c.lineTo(X(T / 2), y + h); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    if (np > 1 && full) { c.fillStyle = L.mut; c.textAlign = 'center'; c.font = '700 12px ' + K.FONT; c.fillText('1', X(T / 4), y + h + 11); c.fillText('2', X(T * 3 / 4), y + h + 11); }
    G.doses.forEach(function (t) { c.fillStyle = COL[P.id][L === K.PAL.light ? 1 : 0]; rr(c, X(t) - 2.2, y + h - 9, 4.4, 9, 2.2); c.fill(); });
    c.lineWidth = full ? 3 : 2.6; c.lineJoin = c.lineCap = 'round'; for (i = 1; i < k.length;) { cc = col(k[i][1]); c.strokeStyle = cc; c.beginPath(); c.moveTo(X(k[i - 1][0]), Y(k[i - 1][1])); while (i < k.length && col(k[i][1]) === cc) { c.lineTo(X(k[i][0]), Y(k[i][1])); i++; } c.stroke(); }
    var C = P.calm ? G.pct || 0 : G.B * P.k; c.fillStyle = col(C); c.beginPath(); c.arc(X(min(T, G.t)), Y(C), 4, 0, TAU); c.fill();
  }
  function hud(c, G, A, y) {
    var L = A.c, x = 10, w = W - 20, h = 112, P = G.P, C = G.B * P.k, z = G.zone || 0, zc = z > 0 ? L.high : z < 0 ? L.low : L.ok;
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.fillStyle = L.hud; rr(c, x, y, w, h, 20); c.fill(); c.restore(); c.strokeStyle = z ? zc : L.hl; c.globalAlpha = z ? 0.55 + 0.4 * sin(G.t * 8) : 1; c.lineWidth = z ? 2 : 1; rr(c, x, y, w, h, 20); c.stroke(); c.globalAlpha = 1;
    c.save(); c.translate(x + w - 102, y + 8); c.scale(0.96, 0.96); K.patient(c, P, { tox: G.tox, sick: G.sick, t: G.t + (G.overT || 0) }, A.th); c.restore(); K.organ(c, P.organ, x + w - 96, y + h - 18, max(G.tox, G.sick), G.tox > G.sick ? L.high : L.low, L);
    chart(c, G, L, x + 34, y + 32, w - 34 - 118, h - 44, false); c.direction = 'ltr'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = zc; c.font = '700 17px ' + K.FONT; var v = P.calm ? (G.pct || 0) + '%' : C.toFixed(P.dp || 0); c.fillText(v, x + 12, y + 17); var vw = c.measureText(v).width; c.font = '500 10.5px ' + K.FONT; c.fillStyle = L.mut; if (P.calm) c.direction = 'rtl'; c.fillText(P.calm ? 'طلع بالبول' : P.unit, x + 16 + vw, y + 18.5);
  }
  function coach(G, tell) {
    if (!G.q) return; if (G.P.calm) return tell('draw', 'سكّر الأبواب بخطوط، لينزلوا كلهم بالبول', 4.5); tell('draw', 'ارسم بإصبعك حيطان صغيرة توجّه الجزيئات', 4.2); if (G.zone > 0 || G.C > G.P.hi * 0.85) tell('hi', 'المستوى عالي: سكّر الأبواب بخط لينزلوا بالبول', 3.6); if (G.zone < 0) tell('lo', 'المستوى قليل: ميّل الخط على باب ليرجعوا للدم', 3.6); if (G.ph === 1 && G.q.ion) tell('ion', 'صاروا مشحونين، والأبواب ما بتاخدهم', 3.4); if (G.q.prop === 'kid') tell('gfr', 'الفلتر تعبان: لا تضيّع ولا جزيء', 3.4);
  }
  return { newGame: newGame, step: step, draw: draw, makeArt: makeArt, bot: bot, chart: chart, coach: coach, line: function (G) { return (G.P.lo ? 'جوّا النافذة' : 'تحت الخط السام') + ' <b>' + G.pct + '%</b> من الوقت'; } };
};
