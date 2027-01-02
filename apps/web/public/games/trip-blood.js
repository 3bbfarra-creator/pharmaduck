/* «رحلة حبّة», stage 4: the blood and the receptor (owner, 2027-01-02). Loaded before trip.js, which passes its tools in K.
   Way of playing: a key. The student turns ONE molecule (drag sideways) and lets go: it dives at the receptor passing under it. Its three groups
   have to sit in the three sockets. Receptors are drawn from above: seven helices in a ring. Albumin grabs the molecule until it is spun loose,
   and the kidney keeps taking molecules from the stock.
   What is drawn on top is the share of receptors held by the drug: each hit adds, and the drug lets go again with time.
   Patients, rules and sources: PD_TRIP.blood in trip-data.js (q.rival, q.b2, q.alb, q.stock). The numbers of the curve are the game's own.
   The full journey (trip-journey.js) plays it in one part and P.T seconds, with P.enz (the target is an enzyme, not seven helices) and P.lb (the two names). */
window.PD_TRIP_BLOOD = function (K) {
  'use strict';
  var W = K.W, TAU = Math.PI * 2, LONG = 64, NEED = 50, TOL = 0.42, GR = [0, 1.9, 3.9];   // where the three groups stand on the molecule
  var cl = K.cl, mix = K.mix, ease = K.ease, back = K.back, rr = K.rr, shade = K.shade, rnd = Math.random, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  var COL = { theo: ['#86FBD0', '#067A55'], nal: ['#7CF5C4', '#047857'], mto: ['#FFC76B', '#B45309'], los: ['#8FD3FF', '#0369A1'] };
  var PALB = { dark: { m0: '#3B1226', m1: '#16060F', lip: '#D98A93' }, dusk: { m0: '#3C1C58', m1: '#160C24', lip: '#C58ACB' }, light: { m0: '#FFF0EB', m1: '#F9CFC8', lip: '#E39A92' } };
  var PART = ['#F87171', '#FBBF24', '#818CF8'];   // round, three-cornered and square group: each has its socket
  var nrm = function (a) { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  var say = function (G, k, a) { G.ev.push([k, a]); };

  function newGame(P, H) { return { P: P, H: H, top: 176, t: 0, ts: 1, ph: -1, a: 0.4, va: 0, x: 200, z: 0, mode: 'free', rec: [], alb: null, na: 5, occ: P.start || 0, occ2: 0, stock: 0, next: 0, spin: 0, curve: [], cs: 0, fx: [], ev: [], mol: [], tox: 0, sick: P.sick0 || 0, shake: 0, over: null, ban: null, inW: 0, all: 0, zone: undefined, eaten: 0, combo: 0, mx: 200, my: 400 }; }
  var MY = function (G) { return G.top + (G.H - G.top) * 0.56; };
  function add(G) {
    var q = G.q, k = G.k = (G.k || 0) + 1, b2 = q.b2 && rnd() < q.b2, turn = (rnd() < 0.5 ? -1 : 1) * (0.7 + rnd() * 1.9);
    G.ang = nrm((G.ang || 0) + turn); G.rec.push({ x: 200 + 84 * sin(k * 2.1), y: G.top - 70, a: G.ang, b2: b2, rival: !b2 && rnd() < (q.rival || 0), hit: 0, t: 0, w: (rnd() - 0.5) * (q.sway || 0) });
  }
  function target(G) { var y = MY(G), b = null, d = 1e9; G.rec.forEach(function (r) { if (r.hit) return; var e = abs(r.y - y + 14); if (e < d) { d = e; b = r; } }); return b; }

  function step(G, dt, inp) {
    var P = G.P, i, r, raw = dt, T = P.T || LONG, np = P.ph.length;
    if (G.ban) { G.ban.t += dt; G.ts += (0.05 - G.ts) * min(1, dt * 8); if (G.ban.t > G.ban.max || (inp.tap && G.ban.t > 0.8)) { G.ban = null; inp.down = false; G.held = false; } inp.dx = inp.dy = 0; }
    else if (G.over) G.ts += (0.12 - G.ts) * min(1, dt * 3); else G.ts += (1 - G.ts) * min(1, dt * 5);
    inp.tap = false; dt *= G.ts; G.t += dt;
    var ph = min(np - 1, Math.floor(G.t / (T / np))); if (ph !== G.ph && !G.over) { G.ph = ph; G.q = P.ph[ph]; G.stock = G.q.stock; G.ban = { t: 0, max: 3.4, p: G.q, i: ph }; say(G, 'news', ph); }
    var q = G.q; if (G.over) { G.overT += raw; }
    /* the hand: sideways turns it, letting go sends it down */
    var da = 0; if (!G.over && !G.ban) { da = inp.dx * 0.021 + (inp.kx || 0) * 3.4 * dt; if (inp.ky > 0 && !G.kd) { G.kd = true; G.go = true; } else if (!inp.ky) G.kd = false; if (inp.down && !inp.kx && !inp.ky) G.held = true; else if (G.held) { G.held = false; G.go = true; } } inp.dx = inp.dy = 0;
    G.va += (da / max(dt, 1e-3) - G.va) * min(1, dt * 18); G.a = nrm(G.a + da);
    /* receptors come down the membrane */
    G.next -= dt; if (G.next <= 0 && !G.over) { G.next += q.every || 2; add(G); }
    var sp = (q.v || 125) * dt, tg = target(G);
    for (i = G.rec.length; i--;) { r = G.rec[i]; r.y += sp; r.t += dt; if (!r.hit) r.a = nrm(r.a + r.w * dt); if (r.hit) r.hit += dt; if (r.y > G.H + 80) G.rec.splice(i, 1); }
    if (tg && G.mode !== 'dive') G.x += (tg.x - G.x) * min(1, dt * 5);
    G.mx = G.x; G.my = MY(G);
    /* albumin */
    G.na -= dt; if (q.alb && G.na <= 0 && !G.alb && !G.over) { G.alb = { x: -70, y: MY(G) - 30, t: 0, on: false }; }
    if (G.alb) { var b = G.alb; b.t += dt; if (!b.on && !b.off) { b.x += (G.x - b.x) * min(1, dt * 2.6) + 50 * dt; b.y += (MY(G) - b.y) * min(1, dt * 3); if (abs(b.x - G.x) < 26 && G.mode === 'free') { b.on = true; G.mode = 'bound'; G.spin = 0; say(G, 'plug'); } else if (b.t > 5) b.off = 1; } else if (b.on) { b.x = G.x; b.y = MY(G); G.spin += abs(da); if (G.spin > 3.6) { b.on = false; b.off = 1; G.mode = 'free'; G.go = false; say(G, 'sprout'); G.shake = 0.3; } } else { b.x += 330 * dt; b.y -= 120 * dt; if (b.x > W + 90) { G.alb = null; G.na = q.alb; } } }
    /* the dive */
    if (G.go) { G.go = false; if (G.mode === 'free' && !G.over && G.stock >= 1) { G.mode = 'dive'; G.z = 0; G.tg = tg; } else if (G.mode === 'bound') { G.shake = 0.15; say(G, 'plug'); } }
    if (G.mode === 'dive') {
      G.z += dt / 0.16; r = G.tg; if (r) G.x += (r.x - G.x) * min(1, dt * 20);
      if (G.z >= 1) {
        var ok = r && abs(r.y - MY(G)) < 48 && abs(nrm(r.a - G.a)) < TOL; G.mode = 'back';
        if (ok) {
          r.hit = 0.001; r.was = r.rival; G.a = r.a; G.stock--; G.eaten++; if (r.b2) { G.occ2 = min(100, G.occ2 + 24); G.combo = 0; G.bad = (G.bad || 0) + 1; say(G, 'zone', 1); G.shake = 0.35; } else { G.combo++; G.occ = min(100, G.occ + (q.gain || 15) + (r.rival ? 4 : 0) + min(4, G.combo)); say(G, 'open'); } r.rival = false;
          for (i = 0; i < 10; i++) G.fx.push({ x: r.x, y: r.y, a: i / 10 * TAU, t: 0, c: r.b2 ? 1 : 0 }); if (r.was) G.fx.push({ k: 'out', x: r.x, y: r.y, t: 0, l: 1 });
        } else { G.combo = 0; G.shake = 0.3; say(G, 'zone', -1); G.fx.push({ k: 'no', x: G.x, y: MY(G), t: 0, l: 0.5 }); }
      }
    } else if (G.mode === 'back') { G.z -= dt / 0.2; if (G.z <= 0) { G.z = 0; G.mode = 'free'; } }
    for (i = G.fx.length; i--;) { G.fx[i].t += dt; if (G.fx[i].t > (G.fx[i].l || 0.7)) G.fx.splice(i, 1); }
    if (G.over) return;
    /* time, the kidney and the patient */
    if (!G.ban) G.stock = max(0, G.stock - dt * (q.kid || 0.2));
    G.occ = max(0, G.occ - dt * (q.off || 4)); G.occ2 = max(0, G.occ2 - dt * 3.2);
    var lo = G.occ < NEED, hi = G.occ2 > 45; if (!G.ban) { G.sick = lo ? G.sick + dt * (0.02 + 0.07 * (NEED - G.occ) / NEED) : max(0, G.sick - dt * 0.09); G.tox = hi ? G.tox + dt * 0.13 : max(0, G.tox - dt * 0.07); G.all += dt; if (!lo && !hi) G.inW += dt; }
    var z = hi ? 1 : lo ? -1 : 0; if (G.zone !== undefined && z !== G.zone && z === 0) say(G, 'zone', 0); G.zone = z;
    G.cs -= dt; if (G.cs <= 0) { G.cs = 0.25; G.curve.push([G.t, G.occ, G.occ2]); }
    if (G.tox >= 1) end(G, 'high'); else if (G.sick >= 1) end(G, 'low'); else if (G.t >= T) end(G, 'win');
  }
  function end(G, how) { G.over = how; G.overT = 0; G.ban = null; G.pct = Math.round(100 * G.inW / max(1, G.all)); G.stars = how !== 'win' ? 0 : G.pct >= 75 ? 3 : G.pct >= 55 ? 2 : 1; say(G, 'end', how); }
  function bot(G, mode, inp) {
    inp.down = false; var r = target(G); if (!r || G.ban || G.mode === 'dive') return; if (G.mode === 'bound') { inp.dx = 30; return; }
    if (mode === 'feed') return; if (mode === 'good' && r.b2) return;
    var d = nrm(r.a + r.w * 0.16 - G.a); inp.dx = cl(d / 0.021, -26, 26); if (abs(d) < 0.25 && abs(r.y + 20 - MY(G)) < 34) G.go = true;
  }

  /* ================= drawing ================= */
  function part(c, k, x, y, r, a, fill, line) {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); if (k === 0) c.arc(0, 0, r, 0, TAU); else if (k === 1) { c.moveTo(r * 1.25, 0); c.lineTo(-r * 0.8, r * 1.1); c.lineTo(-r * 0.8, -r * 1.1); c.closePath(); } else rr(c, -r * 0.92, -r * 0.92, r * 1.84, r * 1.84, 3); c.lineJoin = 'round';
    if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = 2.4; c.stroke(); } c.restore();
  }
  function makeArt(P, S, th) {
    var L = K.PAL[th], lt = th === 'light', A = { S: S, th: th, c: L, q: PALB[th], col: COL[P.id][lt ? 1 : 0] };
    A.ring = function (col) { return K.sprite(S, 150, function (c) {   // seven helices seen from above
      c.fillStyle = lt ? 'rgba(120,40,50,.16)' : 'rgba(0,0,0,.34)'; c.beginPath(); c.arc(0, 4, 56, 0, TAU); c.fill();
      for (var i = 0; i < 7; i++) { var a = i / 7 * TAU + 0.2, x = cos(a) * 50, y = sin(a) * 50, g = c.createRadialGradient(x - 5, y - 6, 2, x, y, 20); g.addColorStop(0, shade(col, 0.5)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.45)); c.strokeStyle = shade(col, -0.25); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 50, a, a + TAU / 7); c.stroke(); c.fillStyle = g; c.beginPath(); c.arc(x, y, 17, 0, TAU); c.fill(); c.strokeStyle = shade(col, lt ? -0.5 : -0.6); c.lineWidth = 1.3; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, a, a + 3.9); c.stroke(); }
      var g2 = c.createRadialGradient(0, 0, 4, 0, 0, 36); g2.addColorStop(0, '#1a0710'); g2.addColorStop(1, 'rgba(26,7,16,.55)'); c.fillStyle = g2; c.beginPath(); c.arc(0, 0, 35, 0, TAU); c.fill();
    }); };
    A.enz = function (col) { return K.sprite(S, 150, function (c) {   // an enzyme from above: one folded lump with a cleft that leads to its pocket
      c.fillStyle = lt ? 'rgba(120,40,50,.16)' : 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(0, 6, 64, 58, 0, 0, TAU); c.fill();
      [[-26, 20, 42, 4], [28, 18, 40, 2], [0, -20, 48, 7]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); var g = c.createRadialGradient(-12, -14, 4, 0, 0, q[2]); g.addColorStop(0, shade(col, 0.5)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.4)); c.fillStyle = g; K.blob(c, q[2], 9, 0.06, q[3]); c.fill(); c.strokeStyle = shade(col, lt ? -0.4 : -0.5); c.lineWidth = 1.6; c.stroke(); c.restore(); });
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.lineCap = 'round'; [[-40, -24, 2.6], [36, -30, 4.2], [-44, 26, 1.6], [44, 24, 5.6]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 9, q[2], q[2] + 2.4); c.stroke(); });
      c.fillStyle = 'rgba(26,7,16,.75)'; c.beginPath(); c.moveTo(-15, 24); c.quadraticCurveTo(-10, 50, -20, 66); c.lineTo(20, 66); c.quadraticCurveTo(10, 50, 15, 24); c.closePath(); c.fill();
      var g2 = c.createRadialGradient(0, 0, 4, 0, 0, 36); g2.addColorStop(0, '#1a0710'); g2.addColorStop(1, 'rgba(26,7,16,.75)'); c.fillStyle = g2; c.beginPath(); c.arc(0, 0, 35, 0, TAU); c.fill();
    }); };
    A.r1 = (P.enz ? A.enz : A.ring)(P.rc || '#E0637A'); A.r2 = A.ring('#7C83E8');
    A.lip = K.newCanvas(200, 200); var x = A.lip.getContext('2d'); for (var i = 0; i < 64; i++) { var px = (i % 8) * 25 + (Math.floor(i / 8) % 2) * 12.5 + 12.5, py = Math.floor(i / 8) * 25 + 12; for (var o = -200; o <= 200; o += 200) { var g = x.createRadialGradient(px + o - 3, py - 3, 1, px + o, py, 10); g.addColorStop(0, shade(A.q.lip, 0.35)); g.addColorStop(1, A.q.lip); x.globalAlpha = lt ? 0.35 : 0.16; x.fillStyle = g; x.beginPath(); x.arc(px + o, py, 9.5, 0, TAU); x.fill(); } }   // heads of the membrane's lipids
    A.air = P.enz && [0, 1, 2].map(function (i) { return K.cutOrg(S, 'air' + i, 78, 78); }); A.kid = K.cutOrg(S, 'kid', 30, 39); return A;
  }
  function molecule(c, A, x, y, a, s, glow) {
    c.save(); c.translate(x, y); c.scale(s, s); var g = c.createRadialGradient(0, 0, 8, 0, 0, 62); g.addColorStop(0, A.col + '66'); g.addColorStop(1, A.col + '00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.fill(); c.rotate(a);
    GR.forEach(function (q) { c.strokeStyle = shade(A.col, A.th === 'light' ? 0.25 : -0.25); c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(q) * 24, sin(q) * 24); c.stroke(); });
    c.fillStyle = A.th === 'light' ? '#fff' : '#12201a'; c.strokeStyle = A.col; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); for (var i = 0; i < 6; i++) c.lineTo(cos(i * TAU / 6) * 15, sin(i * TAU / 6) * 15); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 7.5, 0, TAU); c.stroke();
    GR.forEach(function (q, k) { part(c, k, cos(q) * 25, sin(q) * 25, 8.5, q, PART[k], glow ? '#fff' : 'rgba(0,0,0,.35)'); }); c.restore();
  }
  function draw(c, G, A, o) {
    var L = A.c, H = G.H, TP = G.top, i, t = G.t, g, my = MY(G), q = G.q || {}, P = G.P;
    c.save(); if (G.shake > 0.01 && !(o && o.still)) c.translate((rnd() - 0.5) * 8 * G.shake, (rnd() - 0.5) * 8 * G.shake);
    g = c.createRadialGradient(200, my, 30, 200, my, H * 0.62); g.addColorStop(0, A.q.m0); g.addColorStop(1, A.q.m1); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
    var fo = (t * (q.v || 125)) % 200; for (var fy = -200 + fo; fy < H; fy += 200) for (i = 0; i < 2; i++) c.drawImage(A.lip, i * 200, fy, 201, 201);
    G.rec.forEach(function (r) {
      var near = !r.hit && r === G.near, s = (r.hit ? 1 + 0.16 * sin(min(1, r.hit * 5) * Math.PI) : 1) * 0.94; c.save(); c.translate(r.x, r.y); c.scale(s, s);
      if (r.hit) { g = c.createRadialGradient(0, 0, 10, 0, 0, 92); var gc = r.b2 ? L.high : L.ok; g.addColorStop(0, gc + '88'); g.addColorStop(1, gc + '00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill(); }
      K.put(c, r.b2 ? A.r2 : A.r1, 0, 0); c.rotate(r.a);
      if (!r.hit) { GR.forEach(function (w, k) { part(c, k, cos(w) * 25, sin(w) * 25, 9.5, w, 'rgba(0,0,0,.35)', PART[k]); }); if (r.rival) { c.rotate(0.5); c.fillStyle = '#8B5E3C'; c.strokeStyle = '#E7C8A4'; c.lineWidth = 2; c.globalAlpha = 0.92; K.blob(c, 15, 8, 0.16, 2); c.fill(); c.stroke(); c.globalAlpha = 1; } }
      c.restore(); if (r.hit) molecule(c, A, r.x, r.y, r.a, 0.9, true);
      if (P.b) { c.font = '700 13px ' + K.FONT; c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = A.th === 'light' ? '#fff' : L.lab; var nm = (P.lb || ['β1', 'β2'])[r.b2 ? 1 : 0]; c.strokeText(nm, r.x + 58, r.y - 46); c.fillStyle = r.b2 ? (A.th === 'light' ? '#4338CA' : '#C7CBFF') : (A.th === 'light' ? '#BE123C' : '#FFC2CC'); c.fillText(nm, r.x + 58, r.y - 46); }
    });
    // the kidney waits under the blood with what it has taken
    if (G.fx.length) G.fx.forEach(function (f) { var z = f.t / (f.l || 0.7); c.globalAlpha = 1 - z; if (f.k === 'out') { c.save(); c.translate(f.x + 150 * z, f.y - 90 * z); c.rotate(z * 6); c.fillStyle = '#8B5E3C'; c.strokeStyle = '#E7C8A4'; c.lineWidth = 2; K.blob(c, 15, 8, 0.16, 2); c.fill(); c.stroke(); c.restore(); } else if (f.k === 'no') { c.strokeStyle = L.high; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x - 12, f.y - 62); c.lineTo(f.x + 12, f.y - 38); c.moveTo(f.x + 12, f.y - 62); c.lineTo(f.x - 12, f.y - 38); c.stroke(); } else { c.fillStyle = f.c ? L.high : L.ok; c.beginPath(); c.arc(f.x + cos(f.a) * (40 + 60 * ease(z)), f.y + sin(f.a) * (40 + 60 * ease(z)), 4 * (1 - z) + 1, 0, TAU); c.fill(); } }); c.globalAlpha = 1;
    var tg = target(G), good = tg && abs(nrm(tg.a - G.a)) < TOL, over = tg && abs(tg.y - my) < 48;
    if (G.stock >= 1 && !G.over) {
      var s = mix(1.24, 0.9, ease(G.z)), sh = (1 - ease(G.z)) * 16; c.globalAlpha = 0.28; c.fillStyle = '#000'; c.beginPath(); c.ellipse(G.x + sh, my + sh * 1.3, 32, 30, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
      if (G.mode === 'free') { c.strokeStyle = good ? L.ok : L.mut; c.globalAlpha = good ? 1 : 0.5; c.lineWidth = good && over ? 6 : 3; c.setLineDash(good ? [] : [6, 7]); c.beginPath(); c.arc(G.x, my, 50, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
      molecule(c, A, G.x, my, G.a, s, good);
    }
    if (G.alb) { var b = G.alb; c.save(); c.translate(b.x, b.y + 6); c.rotate(0.08 * sin(t * 3) + (b.on ? 0.14 * sin(G.spin * 6) : 0)); c.globalAlpha = b.on ? 0.72 : 0.94; g = c.createRadialGradient(-16, -22, 6, 0, 0, 74); g.addColorStop(0, '#FDE9B8'); g.addColorStop(0.6, '#E8B65A'); g.addColorStop(1, '#9A6A1E'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 62); c.bezierCurveTo(-92, 4, -62, -66, 0, -30); c.bezierCurveTo(62, -66, 92, 4, 0, 62); c.fill(); c.strokeStyle = '#7A5214'; c.lineWidth = 2.5; c.stroke(); c.globalAlpha = 1; c.strokeStyle = 'rgba(122,82,20,.45)'; c.lineWidth = 4; for (i = 0; i < 4; i++) { c.beginPath(); c.arc(-24 + i * 16, -4 + 8 * sin(i * 2), 9, 0.4, 4); c.stroke(); } c.fillStyle = '#4A2F06'; c.font = '700 13px ' + K.FONT; c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Albumin', 0, 30); c.restore(); if (b.on) { c.strokeStyle = L.ok; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(G.x, my, 84, -TAU / 4, -TAU / 4 + TAU * cl(G.spin / 3.6, 0.01, 1)); c.stroke(); } }
    // his airway, opening as the target is held (owner's picture, three widths)
    if (A.air && A.air[0]) { var aw = G.occ / 100 * 2, a0 = min(1, Math.floor(aw)); c.save(); c.translate(54, H - 122); c.fillStyle = L.hud; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); var ab = 1 + 0.02 * sin(t * 2.4); c.scale(ab, ab); c.globalAlpha = 1 - ease(cl(aw - a0, 0, 1)); c.drawImage(A.air[a0], -39, -39, 78, 78); c.globalAlpha = ease(cl(aw - a0, 0, 1)); c.drawImage(A.air[a0 + 1], -39, -39, 78, 78); c.restore(); }
    // stock left, and the kidney that drains it
    var n = Math.ceil(G.stock), y0 = H - 46; c.fillStyle = L.hud; rr(c, 16, y0 - 20, W - 32, 48, 24); c.fill(); c.strokeStyle = L.hl; c.lineWidth = 1; c.stroke(); if (A.kid) c.drawImage(A.kid, 30, y0 - 16, 30, 39); else K.organ(c, 'kidney', 44, y0 + 4, 0, L.ok, L); for (i = 0; i < (q.stock || 0); i++) { var lw = (W - 130) / (q.stock || 1); c.globalAlpha = i < n ? 1 : 0.18; c.fillStyle = A.col; c.beginPath(); c.arc(W - 40 - i * lw, y0 + 4, min(7, lw * 0.4), 0, TAU); c.fill(); } c.globalAlpha = 1;
    var dz = max(G.tox, G.sick); g = c.createRadialGradient(200, H * 0.55, H * 0.3, 200, H * 0.55, H * 0.68); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, L.vig); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
    if (dz > 0.3) { c.globalAlpha = cl((dz - 0.2) * (0.6 + 0.3 * sin(t * 6)), 0, 0.8); var dc = G.tox > G.sick ? L.high : L.low; g = c.createRadialGradient(200, H * 0.55, H * 0.24, 200, H * 0.55, H * 0.64); g.addColorStop(0, dc + '00'); g.addColorStop(1, dc); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16); c.globalAlpha = 1; }
    c.restore();
    g = c.createLinearGradient(0, 0, 0, TP - 90); g.addColorStop(0, L.bg1); g.addColorStop(0.55, L.bg1 + 'e6'); g.addColorStop(1, L.bg1 + '00'); c.fillStyle = g; c.fillRect(0, 0, W, TP - 90);
    if (o && o.hint) { var keep = G.my; G.my = my - 6; K.bubble(c, G, A, o.hint, o.ha); G.my = keep; }
    hud(c, G, A, TP - 122); K.news(c, G, A);
  }
  function chart(c, G, L, x, y, w, h, full) {
    var np = G.P.ph.length, T = G.P.T || LONG, X = function (t) { return x + w * min(t, T) / T; }, Y = function (v) { return y + h - h * v / 104; }, i, k = G.curve;
    c.fillStyle = L.band; c.fillRect(x, Y(100), w, Y(NEED) - Y(100)); c.strokeStyle = L.ok; c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x, Y(NEED)); c.lineTo(x + w, Y(NEED)); c.stroke(); c.setLineDash([]); c.font = '600 ' + (full ? 11 : 10) + 'px ' + K.FONT; c.direction = 'ltr'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = L.mut; c.fillText(NEED + '%', x - 3, Y(NEED));
    if (np > 1 && (full || G.t > T / 2)) { c.strokeStyle = L.mut; c.globalAlpha = 0.6; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(X(T / 2), y); c.lineTo(X(T / 2), y + h); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    if (np > 1 && full) { c.fillStyle = L.mut; c.textAlign = 'center'; c.font = '700 12px ' + K.FONT; c.fillText('1', X(T / 4), y + h + 11); c.fillText('2', X(T * 3 / 4), y + h + 11); }
    c.lineWidth = full ? 3 : 2.6; c.lineJoin = c.lineCap = 'round'; if (G.P.b && k.length) { c.strokeStyle = '#818CF8'; c.setLineDash([5, 5]); c.beginPath(); k.forEach(function (q) { c.lineTo(X(q[0]), Y(q[2])); }); c.stroke(); c.setLineDash([]); }
    for (i = 1; i < k.length;) { var lo = k[i][1] < NEED; c.strokeStyle = lo ? L.low : L.ok; c.beginPath(); c.moveTo(X(k[i - 1][0]), Y(k[i - 1][1])); while (i < k.length && (k[i][1] < NEED) === lo) { c.lineTo(X(k[i][0]), Y(k[i][1])); i++; } c.stroke(); }
    c.fillStyle = G.occ < NEED ? L.low : L.ok; c.beginPath(); c.arc(X(min(T, G.t)), Y(G.occ), 4, 0, TAU); c.fill();
  }
  function hud(c, G, A, y) {
    var L = A.c, x = 10, w = W - 20, h = 112, P = G.P, v = Math.round(G.occ), z = G.zone, zc = z > 0 ? L.high : z < 0 ? L.low : L.ok;
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.fillStyle = L.hud; rr(c, x, y, w, h, 20); c.fill(); c.restore(); c.strokeStyle = z ? zc : L.hl; c.globalAlpha = z ? 0.55 + 0.4 * sin(G.t * 8) : 1; c.lineWidth = z ? 2 : 1; rr(c, x, y, w, h, 20); c.stroke(); c.globalAlpha = 1;
    c.save(); c.translate(x + w - 102, y + 8); c.scale(0.96, 0.96); K.patient(c, P, { tox: G.tox, sick: G.sick, t: G.t + (G.overT || 0) }, A.th); c.restore(); K.organ(c, P.organ, x + w - 96, y + h - 18, max(G.tox, G.sick), G.tox > G.sick ? L.high : L.low, L);
    chart(c, G, L, x + 34, y + 32, w - 34 - 118, h - 44, false);
    c.direction = 'ltr'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = zc; c.font = '700 17px ' + K.FONT; c.fillText(v + '%', x + 12, y + 17); var vw = c.measureText(v + '%').width; c.direction = 'rtl'; c.font = '500 10.5px ' + K.FONT; c.fillStyle = L.mut; c.fillText(P.b ? 'من ' + (P.lb || ['β1'])[0] + ' مسكتهم' : 'مستقبلات مسكتها', x + 17 + vw, y + 18.5);
  }
  function coach(G, tell) {
    if (!G.q) return; tell('turn', 'اسحب يمين وشمال لتلف، واترك لتنزل', 4.5); var t = target(G);
    if (G.t > 7) tell('fit', 'لمّا الدايرة تصير خضرا اترك إصبعك', 3.2); if (G.mode === 'bound') tell('alb', 'الألبومين مسكك! لف بسرعة لتفلت', 3); if (t && t.b2 && t.y > G.top + 60) tell('b2', G.P.pass || 'هاد β2 بالرئة، خليه يمرق', 3); if (t && t.rival && G.t > 9) tell('riv', G.P.rival + ' قاعد محلّك، اطرده', 3); if (G.stock < 3 && G.P.ph.length > 1) tell('kid', 'الكلية سحبتك، استنى الجرعة', 2.4);
  }
  return { newGame: newGame, step: step, draw: draw, makeArt: makeArt, bot: bot, chart: chart, coach: coach, line: function (G) { return 'المستقبلات معك <b>' + G.pct + '%</b> من الوقت'; } };
};
