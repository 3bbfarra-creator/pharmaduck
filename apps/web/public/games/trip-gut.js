/* «رحلة حبّة», stage 2: the stomach and the gut (owner, 2027-01-02: «كمل باقي المراحل»). Loaded before trip.js, which passes its tools in K.
   A round is two doses; the second one comes with a mistake. Each dose has two ways of playing:
     stomach = a sling: pull back anywhere and let go, and the capsule flies from one piece of food to the next up to the pylorus,
     gut     = a spray: hold, and the molecules shoot where the finger is; each villus takes only a few, so the spray has to keep moving.
   Patients, rules and sources: PD_TRIP.gut in trip-data.js (q.coat, q.acid, q.cola, q.ca). N molecules a capsule; PASS % of them must reach the blood.
   The full journey (trip-journey.js) plays it with one dose (ph), its own number of molecules (P.n) and its own space between the villi (q.vil). */
window.PD_TRIP_GUT = function (K) {
  'use strict';
  var W = K.W, TAU = Math.PI * 2, N = 40, PASS = 50, GR = 640, R = 13;
  var cl = K.cl, mix = K.mix, ease = K.ease, back = K.back, rr = K.rr, shade = K.shade, rnd = Math.random, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  var PALG = {
    dark: { a: '#4A1626', b: '#1B070E', wall: '#C2606B', wall2: '#7A2C3C', acid: '#C8E04A', acid2: '#5E7A12', g0: '#3A1020', g1: '#16060C', villi: '#D9757D', villi2: '#8C3345' },
    dusk: { a: '#4B2266', b: '#1A0D2A', wall: '#B5629F', wall2: '#64306F', acid: '#D6DC5A', acid2: '#6E6A1C', g0: '#3B1B55', g1: '#150C22', villi: '#CF7AB6', villi2: '#74397F' },
    light: { a: '#FFE9E2', b: '#F9C9C0', wall: '#F0A097', wall2: '#D2716F', acid: '#C6DE55', acid2: '#8FAE24', g0: '#FFF1EC', g1: '#FBD0C8', villi: '#F4A9A0', villi2: '#DB7D7B' }
  };
  var COL = { theo: ['#86FBD0', '#067A55'], ome: ['#C9A7FF', '#6D28D9'], itr: ['#8EE3FF', '#0369A1'], lev: ['#FFB4D9', '#BE185D'] }, CAPS = { theo: ['#10B981', '#ECFDF5'], ome: ['#8B5CF6', '#F5D0FE'], itr: ['#0EA5E9', '#F0F9FF'], lev: ['#EC4899', '#FDF2F8'] };

  function newGame(P, H) { return { P: P, H: H, top: 176, t: 0, ts: 1, ph: -1, part: 'stom', pt: 0, pill: { x: 90, y: 200, vx: 0, vy: 0, a: 0, air: 1 }, aim: null, food: [], N: P.n || N, n: P.n || N, coat: 0, diss: 1, acid: 1, cola: 0, abs: 0, res: [], curve: P.ph.map(function () { return []; }), cs: 0, shots: [], vil: [], ion: [], fx: [], cam: 0, vy0: 0, ev: [], tox: 0, sick: 0, shake: 0, over: null, ban: null, fade: 0, wait: 0, zone: 0, eaten: 0, mol: [], gate: 0 }; }
  var say = function (G, k, a) { G.ev.push([k, a]); };
  var gy = function (G) { return G.top + (G.H - G.top) * 0.36; }, ay = function (G, x) { return G.top + (G.H - G.top) * 0.66 + 5 * sin(G.t * 1.7 + x / 38) + 3 * sin(G.t * 2.6 - x / 21); };

  function dose(G, i) {
    var q = G.P.ph[i]; G.ph = i; G.q = q; G.part = 'stom'; G.pt = 0; G.n = G.N; G.coat = q.coat || 0; G.diss = G.P.needAcid ? 0 : 1; G.acid = q.acid === undefined ? 1 : q.acid; G.cola = 0; G.abs = 0; G.shots = []; G.ion = []; G.vil = []; G.cam = 0; G.vn = 0; G.aim = null; G.last = 0;
    G.pill = { x: 84, y: G.top + 24, vx: 30, vy: 40, a: -0.6, air: 1 };
    G.food = [0, 1, 2, 3].map(function (k) { return { x: 84 + k * 82, k: (k + i) % 4, w: 32, hp: 1, s: 0, ph: k * 1.9 }; });
    G.ban = { t: 0, max: 3.4, p: q, i: i }; say(G, 'news', i);
  }
  var foodY = function (G, f) { return ay(G, f.x) - 6 + f.s; };
  function gateOpen(G) { return G.pt > 26 || (G.pt % 4.4) < 2.6; }
  // where a launch would go: used for the dotted line and by the bot
  function path(G, vx, vy, n) { var p = G.pill, x = p.x, y = p.y, o = []; for (var i = 0; i < n; i++) { for (var k = 0; k < 4; k++) { vy += GR / 60; x += vx / 60; y += vy / 60; if (x < 30 + R) { x = 30 + R; vx *= -0.45; } } o.push([x, y]); } return o; }

  function step(G, dt, inp) {
    if (G.ph < 0) dose(G, 0);
    var p = G.pill, i, f, s, d;
    if (G.ban) { G.ban.t += dt; G.ts += (0.03 - G.ts) * min(1, dt * 8); if (G.ban.t > G.ban.max || (inp.tap && G.ban.t > 0.8)) { G.ban = null; inp.tap = false; inp.down = false; } inp.dx = inp.dy = 0; }
    else if (G.over) G.ts += (0.15 - G.ts) * min(1, dt * 3);
    else G.ts += ((G.aim ? 0.28 : 1) - G.ts) * min(1, dt * 12);   // time slows while aiming
    if (!G.ban) inp.tap = false;
    var raw = dt; dt *= G.ts; G.t += dt; if (!G.ban) G.pt += dt; G.fade = max(0, G.fade - raw * 1.6);
    if (G.over) { G.overT += raw; return; }
    for (i = G.fx.length; i--;) { f = G.fx[i]; f.t += dt; f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt; if (f.t > (f.l || 0.5)) G.fx.splice(i, 1); }
    if (G.wait > 0) { G.wait -= raw; if (G.wait <= 0) next(G); return; }
    if (G.part === 'stom') stom(G, dt, inp, p); else gut(G, dt, inp, p);
    G.sick = cl(G.sick + (G.part === 'stom' && G.n < G.N * 0.6 ? 0.3 : -0.3) * dt, 0, 0.8);
    G.cs -= dt; if (G.cs <= 0 && !G.ban && !(G.wait > 0)) { G.cs = 0.2; G.curve[G.ph].push([G.part === 'stom' ? min(1, G.pt / 28) * 0.4 : 0.4 + 0.6 * min(1, G.pt / 17), G.abs / G.N * 100]); }
  }
  function stom(G, dt, inp, p) {
    var i, f, P = G.P;
    if (G.ban) return;
    /* the sling */
    var can = p.on || p.wet || p.air > 0;
    if (inp.kx || inp.ky) { if (!G.aim && can) G.aim = { x: 0, y: 0 }; if (G.aim) { G.aim.x -= inp.kx * 160 * dt * 3; G.aim.y -= inp.ky * 160 * dt * 3; } }
    if (inp.down && (inp.dx || inp.dy) && can) { G.aim = G.aim || { x: 0, y: 0 }; G.aim.x += inp.dx; G.aim.y += inp.dy; }
    inp.dx = inp.dy = 0;
    if (G.aim) { var l = Math.hypot(G.aim.x, G.aim.y); if (l > 112) { G.aim.x *= 112 / l; G.aim.y *= 112 / l; } var k = -5.4 * (p.wet ? 0.86 : 1); G.aim.vx = G.aim.x * k; G.aim.vy = G.aim.y * k;
      if (!inp.down) { if (l > 14) { p.vx = G.aim.vx; p.vy = G.aim.vy; if (!p.on && !p.wet) p.air = 0; p.on = null; p.y -= 2; say(G, 'sprout'); } G.aim = null; } }
    /* the capsule */
    var oy = p.y; p.a += p.vx * dt * 0.012;
    if (p.on) { f = p.on; p.x += (f.x + cl(p.x - f.x, -f.w * 0.7, f.w * 0.7) - p.x); p.y = foodY(G, f) - 9 - R; p.vx = p.vy = 0; p.a *= 1 - min(1, dt * 6); p.x += f.dx || 0; f.hp -= dt / 5; f.s += (7 - f.s) * min(1, dt * 4); if (f.hp <= 0) { p.on = null; f.gone = 5; for (i = 0; i < 7; i++) G.fx.push({ k: 'bub', x: f.x + (rnd() - 0.5) * 50, y: foodY(G, f), vy: 20 + rnd() * 30, t: 0, l: 1 }); } }
    else { p.vy += GR * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    var open = gateOpen(G), g = gy(G), a = ay(G, p.x); G.gate += ((open ? 1 : 0) - G.gate) * min(1, dt * 7);
    if (G.pt > 26) { p.on = null; p.vx += (360 - p.x) * 3 * dt; p.vy += (g - p.y) * 9 * dt - GR * dt; }   // the stomach empties in the end, ready or not
    if (p.x < 30 + R) { p.x = 30 + R; p.vx = abs(p.vx) * 0.45; } if (p.y < G.top + R + 4) { p.y = G.top + R + 4; p.vy = abs(p.vy) * 0.3; }
    if (p.x > 366 - R) { if (open && abs(p.y - g) < 42) { G.part = 'gut'; G.pt = 0; G.fade = 1; G.vy0 = 0; say(G, 'open'); return; } p.x = 366 - R; p.vx = -abs(p.vx) * 0.45; }
    var was = p.wet; p.wet = !p.on && p.y + 7 > a;
    if (p.wet) { p.air = 1; if (!was) { say(G, 'plug'); for (i = 0; i < 6; i++) G.fx.push({ k: 'bub', x: p.x + (rnd() - 0.5) * 26, y: a, vx: (rnd() - 0.5) * 90, vy: -40 - rnd() * 70, t: 0, l: 0.6 }); } var dep = cl((p.y + 9 - a) / 20, 0, 1.6); p.vy -= (GR + 560) * dep * dt; p.vy *= 1 - min(1, 3.4 * dt); p.vx *= 1 - min(1, 2.4 * dt); p.y = min(p.y, G.H - 30);
      if (P.needAcid) { G.diss = min(1, G.diss + dt * 0.12 * G.acid); }
      else if (P.acidLabile) { if (G.coat > 0) G.coat = max(0, G.coat - dt * 0.05); else { G.n = max(0, G.n - dt * 7); G.shake = max(G.shake, 0.12); if (rnd() < dt * 22) { G.fx.push({ k: 'burn', x: p.x + (rnd() - 0.5) * 24, y: p.y + (rnd() - 0.5) * 16, vx: (rnd() - 0.5) * 40, vy: -60, t: 0, l: 0.7 }); say(G, 'eat'); } } } }
    else if (!p.on && p.vy > 0) for (i = 0; i < 4; i++) { f = G.food[i]; if (f.gone) continue; var ty = foodY(G, f) - 9 - R; if (abs(p.x - f.x) < f.w + 5 && oy <= ty + 4 && p.y >= ty) { p.on = f; p.air = 1; f.s = 13; say(G, 'dose'); break; } }
    G.food.forEach(function (f, i) { var x = f.x; f.x = 84 + i * 82 + 14 * sin(G.t * 0.5 + f.ph); f.dx = f.x - x; if (f.gone) { f.gone -= dt; if (f.gone <= 0) { f.gone = 0; f.hp = 1; f.s = 40; } } else if (p.on !== f) { f.s += (0 - f.s) * min(1, dt * 4); f.hp = min(1, f.hp + dt * 0.1); } });
    /* a glass of cola for the patient with no acid */
    if (G.q.cola && G.pt > 6 && G.pt < 12.5) { G.cola = min(1, G.cola + dt * 2); G.cx = 150 + 90 * sin(G.pt * 1.1); G.acid = min(1, G.acid + dt * 0.14); if (abs(p.x - G.cx) < 24) { G.diss = min(1, G.diss + dt * 0.2); p.vy += 120 * dt; } } else G.cola = max(0, G.cola - dt * 2);
    if (G.n <= 0) finish(G);
  }
  function gut(G, dt, inp, p) {
    var i, j, s, v, q = G.q, H = G.H;
    if (G.pt < 0.05) { G.ready = Math.round(G.n * G.diss); p.x = 200; p.y = G.top - 20; }
    G.cam += 84 * dt; p.x += (200 + 34 * sin(G.pt * 0.9) - p.x) * min(1, dt * 5); p.y += (G.top + (H - G.top) * 0.27 - p.y) * min(1, dt * 3); p.a = 0.5 * sin(G.pt * 1.4);
    var gap = q.vil || 52; while (G.vn * gap < G.cam + H) { var sd = G.vn % 2 ? 1 : -1; G.vil.push({ y: 260 + G.vn * gap, s: sd, l: 62 + 40 * abs(sin(G.vn * 1.7)), got: 0, g: 0 }); G.vn++; }
    var Y = function (y) { return G.top + y - G.cam; };
    for (i = G.vil.length; i--;) if (Y(G.vil[i].y) < G.top - 60) G.vil.splice(i, 1); else G.vil[i].g = max(0, G.vil[i].g - dt * 1.5);
    while (G.ion.length < (q.ca ? 15 : 3)) G.ion.push({ x: 130 + rnd() * 140, y: G.cam + (G.ion.length < 3 ? 420 : 300) + rnd() * (H - 100), r: q.ca ? 11 : 17, ca: !!q.ca, w: rnd() * 6 });
    for (i = G.ion.length; i--;) { s = G.ion[i]; s.x += 26 * cos(G.t * 1.3 + s.w) * dt; s.y += 30 * dt; if (Y(s.y) < G.top - 30) { s.y = G.cam + H - G.top + 40 + rnd() * 160; s.x = 120 + rnd() * 160; } }
    /* the spray */
    G.gun = (G.gun || 0) - dt; var tx = inp.px || 200, ty = inp.py || H; if (inp.kx || inp.ky) { tx = p.x + inp.kx * 200; ty = p.y + (inp.ky || 0.5) * 200; }
    if (inp.down && G.ready > 0 && G.gun <= 0 && G.pt > 0.6) { G.gun = 0.095; G.ready--; var an = Math.atan2(ty - p.y, tx - p.x) + (rnd() - 0.5) * 0.1; G.shots.push({ x: p.x + cos(an) * 20, y: p.y + sin(an) * 20, vx: cos(an) * 430, vy: sin(an) * 430, t: 0, a: rnd() * 6 }); p.vx = an; if (G.ready % 2) say(G, 'eat'); }
    inp.dx = inp.dy = 0;
    for (i = G.shots.length; i--;) {
      s = G.shots[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += dt * 6; var gone = s.t > 1.6 || s.x < 6 || s.x > W - 6 || s.y > H + 20 || s.y < G.top - 20;
      if (!s.off) for (j = 0; j < G.vil.length; j++) { v = G.vil[j]; var vy = Y(v.y), tip = v.s < 0 ? 22 + v.l : W - 22 - v.l; if (abs(s.y - vy) < 17 && (v.s < 0 ? s.x < tip + 6 : s.x > tip - 6)) { if (v.got < 4) { v.got++; v.g = 1; G.abs++; G.eaten++; say(G, 'zone', 0); G.fx.push({ k: 'in', x: s.x, y: s.y, vx: v.s * 150, t: 0, l: 0.45 }); gone = true; } else { s.vx *= -0.35; s.vy *= 0.5; s.off = 1; s.t = 1.1; } break; } }
      if (!gone && !s.off) for (j = 0; j < G.ion.length; j++) { var b = G.ion[j], dx = s.x - b.x, dy = s.y - Y(b.y); if (dx * dx + dy * dy < (b.r + 6) * (b.r + 6)) { if (b.ca) { G.fx.push({ k: 'clump', x: b.x, y: Y(b.y), vy: 50, t: 0, l: 1.2 }); say(G, 'plug'); b.y = G.cam + H + rnd() * 120; gone = true; } else { s.vx = dx * 14; s.vy = dy * 14; s.off = 1; s.t = 1; } break; } }
      if (gone) G.shots.splice(i, 1);
    }
    if (G.pt > 20 || (G.pt > 1 && !G.ready && !G.shots.length)) finish(G);
  }
  function finish(G) { G.res[G.ph] = Math.round(G.abs / G.N * 100); G.curve[G.ph].push([1, G.res[G.ph]]); G.wait = 0.9; say(G, G.res[G.ph] >= PASS ? 'open' : 'zone', -1); }
  function next(G) {
    if (G.res[G.ph] < PASS) return end(G, 'low');
    if (G.ph < G.P.ph.length - 1) { dose(G, G.ph + 1); G.fade = 1; } else end(G, 'win');
  }
  function end(G, how) { G.over = how; G.overT = 0; G.pct = Math.round(G.res.reduce(function (a, b) { return a + b; }, 0) / G.res.length); G.stars = how !== 'win' ? 0 : G.pct >= 85 ? 3 : G.pct >= 70 ? 2 : 1; say(G, 'end', how); }

  function bot(G, mode, inp) {
    var p = G.pill; if (G.ban || G.wait > 0) { inp.down = false; return; }
    if (G.part === 'stom') {
      inp.down = false; if (mode === 'feed') return; if (G.P.needAcid && G.diss < 0.97 && G.pt < 22) { if (!p.on) return; }
      if (!(p.on || p.wet)) return; var best = null, bs = 0, g = gy(G), wantWet = G.P.needAcid && G.diss < 0.97;
      for (var k = 0; k < 260; k++) { var vx = 60 + rnd() * 540, vy = -rnd() * 600; if (Math.hypot(vx, vy) > 600) continue; var w = path(G, vx, vy, 16), sc = 0; for (var i = 1; i < 16; i++) { if (w[i][0] > 352) { if (!wantWet && abs(w[i][1] - g) < 26 && gateOpen({ pt: G.pt + i / 15 })) sc = 9; break; } if (w[i][1] > ay(G, w[i][0]) - 16 && w[i][1] > w[i - 1][1]) { G.food.forEach(function (f) { if (!f.gone && abs(f.x - w[i][0]) < 20 && f !== p.on) sc = 1 + f.x / 400; }); if (wantWet) sc = 2 - sc; break; } } if (sc > bs) { bs = sc; best = [vx, vy]; } }
      if (best && (bs > 5 || p.wet || (p.on && p.on.hp < 0.35) || wantWet)) { p.vx = best[0]; p.vy = best[1]; p.on = null; p.y -= 2; }
    } else {
      var t = null; G.vil.forEach(function (v) { var y = G.top + v.y - G.cam; if (v.got < 4 && y > p.y - 30 && y < G.H - 60 && (!t || abs(y - p.y - 60) < abs(t.y - p.y - 60))) t = { x: v.s < 0 ? 20 + v.l : W - 20 - v.l, y: y }; }); inp.down = !!t && mode !== 'feed'; if (t) { inp.px = t.x; inp.py = t.y + (mode === 'flee' ? 30 : -6); }
    }
  }

  /* ================= drawing ================= */
  function glyph(c, id) {
    var ring = function (x, y, r, n, a) { c.beginPath(); for (var i = 0; i < n; i++) c.lineTo(x + cos(a + i * TAU / n) * r, y + sin(a + i * TAU / n) * r); c.closePath(); c.stroke(); };
    if (id === 'theo') { ring(-2.3, 0, 3.5, 6, TAU / 12); ring(3.1, 0, 2.8, 5, TAU / 10); }
    else if (id === 'ome') { ring(-4.4, 1, 2.8, 6, TAU / 12); ring(-0.4, 1, 2.3, 5, 0); ring(5, -1.4, 2.8, 6, 0); }
    else if (id === 'itr') { ring(-5.6, 2, 2.2, 5, 0); ring(-1.8, 0, 2.3, 6, 0); ring(2.2, 0, 2.3, 6, 0); ring(5.9, -2, 2.2, 5, 0); }
    else { ring(-3, 1.6, 2.9, 6, TAU / 12); ring(3.2, -1.6, 2.9, 6, TAU / 12); c.fillStyle = '#8B5CF6'; [[-6.8, 4], [-3, 6.2], [3.2, -6.2], [7, -4]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 1.4, 0, TAU); c.fill(); }); }   // thyroxine and its four iodines
  }
  function makeArt(P, S, th) {
    var L = K.PAL[th], lt = th === 'light', col = COL[P.id][lt ? 1 : 0], A = { S: S, th: th, c: L, g: PALG[th], col: col };
    A.mol = K.sprite(S, 30, function (c) { var g = c.createRadialGradient(0, 0, 1, 0, 0, 14); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalAlpha = lt ? 0.28 : 0.55; c.fillStyle = g; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.globalAlpha = 1; c.fillStyle = lt ? '#ffffffcc' : '#120a1a99'; c.beginPath(); c.arc(0, 0, 7.4, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.lineJoin = 'round'; glyph(c, P.id); });
    var tint = th === 'dark' ? '#C98A90' : th === 'dusk' ? '#C08AB4' : 0, v0 = K.cutOrg(1, 'wall', 400, 846, 0, th === 'dark' ? '#A8606C' : th === 'dusk' ? '#9A62A0' : '#FFF0EC');   // the owner's pictures: the stomach's wall and the villi
    if (v0) { A.wall = v0; A.vil = [0, 1].map(function (i) { return [K.cutOrg(S, 'vil' + i, 66, 110, Math.PI / 2, tint), K.cutOrg(S, 'vil' + i, 66, 110, -Math.PI / 2, tint)]; }); }
    return A;
  }
  function food(c, k, hp) {
    c.globalAlpha = 0.45 + 0.55 * cl(hp * 1.6, 0, 1); c.lineWidth = 1.6; c.strokeStyle = 'rgba(60,20,10,.35)';
    if (k === 0) { c.fillStyle = '#E9B872'; rr(c, -34, -10, 68, 25, 10); c.fill(); c.stroke(); c.fillStyle = '#FBE3B5'; rr(c, -30, -8, 60, 15, 7); c.fill(); c.fillStyle = '#E3B87A'; [[-18, -2], [-3, 2], [11, -3], [21, 2]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 2.2, 0, TAU); c.fill(); }); }   // bread
    else if (k === 1) { c.fillStyle = '#E5484D'; c.beginPath(); c.ellipse(0, 2, 34, 13, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FF8A80'; c.beginPath(); c.ellipse(0, -1, 28, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#FFE08A'; for (var i = 0; i < 6; i++) { c.beginPath(); c.ellipse(cos(i * 1.05) * 17, -1 + sin(i * 1.05) * 5, 3, 1.7, i, 0, TAU); c.fill(); } }   // tomato
    else if (k === 2) { c.fillStyle = '#F6C445'; rr(c, -33, -10, 66, 24, 5); c.fill(); c.stroke(); c.fillStyle = '#FFE08A'; rr(c, -33, -10, 66, 8, 4); c.fill(); c.fillStyle = '#D99A1E'; [[-16, 5, 4], [5, 7, 3], [20, 3, 4.5]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); }); }   // cheese
    else { c.fillStyle = '#4E9A3F'; c.beginPath(); c.ellipse(0, 3, 34, 12, 0.05, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#A7D98B'; c.beginPath(); c.ellipse(0, 0, 29, 8, 0.05, 0, TAU); c.fill(); c.strokeStyle = '#6FB35C'; for (i = -2; i < 3; i++) { c.beginPath(); c.ellipse(i * 10, 0, 3, 2, 0, 0, TAU); c.stroke(); } }   // cucumber
    c.globalAlpha = 1;
  }
  function pill(c, G, A) {
    var p = G.pill, id = G.P.id, k = CAPS[id];
    if (G.n < 0.5) return;
    c.save(); c.translate(p.x, p.y); c.rotate(p.a);
    if (G.q && G.q.broken) { for (var i = 0; i < G.n; i += 2) { var a = i * 2.4, r = 3.1 * Math.sqrt(i); c.fillStyle = i % 4 ? k[0] : shade(k[0], 0.35); c.beginPath(); c.arc(cos(a) * r, sin(a) * r, 3.8, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.8; c.stroke(); } }   // chewed: bare granules
    else {
      if (G.coat > 0) { c.globalAlpha = 0.3 + 0.6 * G.coat; c.strokeStyle = A.th === 'light' ? '#7C3AED' : '#E9D5FF'; c.lineWidth = 1.5 + 3 * G.coat; rr(c, -29, -17, 58, 34, 17); c.stroke(); c.globalAlpha = 1; }
      var left = G.P.needAcid ? 1 - 0.45 * G.diss : 1; K.capsule(c, 0, 0, 1.45 * left, 0, 0, k[0], k[1]);
    }
    c.restore();
    if (G.P.needAcid && G.part === 'stom') for (i = 0; i < 40 * G.diss; i += 2) { a = i * 2.4 + G.t; r = 22 + (i % 7) * 2.2 + 3 * sin(G.t * 2 + i); K.put(c, A.mol, p.x + cos(a) * r, p.y + sin(a) * r * 0.8, 0.62); }
  }
  function draw(c, G, A, o) {
    var L = A.c, Q = A.g, H = G.H, T = G.top, i, t = G.t, g, p = G.pill;
    c.save(); if (G.shake > 0.01 && !(o && o.still)) c.translate((rnd() - 0.5) * 9 * G.shake, (rnd() - 0.5) * 9 * G.shake);
    if (G.part === 'stom') {
      g = c.createRadialGradient(200, T + (H - T) * 0.4, 40, 200, T + (H - T) * 0.4, H * 0.62); g.addColorStop(0, Q.a); g.addColorStop(1, Q.b); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
      if (A.wall) { var sq = 6 + 5 * sin(t * 0.9); c.drawImage(A.wall, -sq, -10 - sq, W + sq * 2, H + 20 + sq * 2); }
      else {
      c.lineCap = 'round'; for (i = 0; i < 9; i++) { c.strokeStyle = Q.wall; c.globalAlpha = 0.10 + 0.03 * (i % 3); c.lineWidth = 13; c.beginPath(); var bx = 26 + i * 44; c.moveTo(bx, T - 40); c.bezierCurveTo(bx + 34 * sin(i + t * 0.25), T + H * 0.2, bx - 30 * cos(i * 2), T + H * 0.38, bx + 20 * sin(i * 3), H); c.stroke(); } c.globalAlpha = 1;   // the folds
      var wall = function (x, s) { g = c.createLinearGradient(x, 0, x - s * 46, 0); g.addColorStop(0, Q.wall); g.addColorStop(1, Q.wall2); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 60, T - 60); for (var y = T - 60; y <= H + 40; y += 20) c.lineTo(x + s * 5 * sin(y / 26 + t * 1.1), y); c.lineTo(x - s * 60, H + 40); c.closePath(); c.fill(); c.strokeStyle = shade(Q.wall, 0.35); c.globalAlpha = 0.6; c.lineWidth = 2.5; c.stroke(); c.globalAlpha = 1; }; wall(26, 1); wall(374, -1); }
      // the pylorus
      var y = gy(G), k = G.gate; c.save(); c.translate(377, y); c.fillStyle = A.th === 'light' ? '#7A2C3C' : '#14040A'; c.beginPath(); c.ellipse(0, 0, 10 + 16 * k, 8 + 34 * k, 0, 0, TAU); c.fill(); if (k > 0.3) { c.globalAlpha = k * (0.55 + 0.35 * sin(t * 7)); c.strokeStyle = L.ok; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 17 + 16 * k, 15 + 34 * k, 0, 1.9, 4.4); c.stroke(); c.globalAlpha = 1; } for (i = 0; i < 7; i++) { var an = 1.72 + i * 0.475; c.fillStyle = i % 2 ? Q.wall : shade(Q.wall, 0.18); c.beginPath(); c.ellipse(cos(an) * (20 + 12 * k), sin(an) * (20 + 32 * k), 12, 9, an, 0, TAU); c.fill(); if (A.wall) { c.strokeStyle = A.th === 'light' ? '#8E3B40' : '#3A0E18'; c.lineWidth = 1.6; c.stroke(); } } c.restore();
      if (k > 0.5) { c.strokeStyle = L.ok; c.lineWidth = 3.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = 0.5 + 0.5 * sin(t * 7); c.beginPath(); c.moveTo(312, y - 9); c.lineTo(322, y); c.lineTo(312, y + 9); c.moveTo(298, y - 9); c.lineTo(308, y); c.lineTo(298, y + 9); c.stroke(); c.globalAlpha = 1; }
      if (G.cola > 0.02) { c.globalAlpha = G.cola; g = c.createLinearGradient(G.cx - 20, 0, G.cx + 20, 0); g.addColorStop(0, '#5B2A12'); g.addColorStop(0.4, '#9A5A30'); g.addColorStop(1, '#3E1A0A'); c.fillStyle = g; c.beginPath(); c.moveTo(G.cx - 9, T - 60); for (y = T - 60; y < ay(G, G.cx); y += 18) c.lineTo(G.cx - 15 + 4 * sin(y / 13 + t * 12), y); for (; y > T - 60; y -= 18) c.lineTo(G.cx + 15 + 4 * sin(y / 15 + t * 13), y); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,235,215,.8)'; for (i = 0; i < 9; i++) { c.beginPath(); c.arc(G.cx + 11 * sin(i * 5), T - 40 + ((t * 330 + i * 61) % max(60, ay(G, G.cx) - T + 40)), 2.2, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      G.food.forEach(function (f) { if (f.gone) return; c.save(); c.translate(f.x, foodY(G, f)); c.rotate(0.05 * sin(t * 1.3 + f.ph)); food(c, f.k, f.hp); c.restore(); });
      if (G.aim && G.aim.vx !== undefined) { path(G, G.aim.vx, G.aim.vy, 13).forEach(function (q, i) { c.globalAlpha = 0.95 - i * 0.06; c.fillStyle = L.tx; c.beginPath(); c.arc(q[0], q[1], 4.2 - i * 0.2, 0, TAU); c.fill(); }); c.globalAlpha = 0.8; c.strokeStyle = A.col; c.lineWidth = 4; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + G.aim.x * 0.6, p.y + G.aim.y * 0.6); c.stroke(); c.fillStyle = A.col; c.beginPath(); c.arc(p.x + G.aim.x * 0.6, p.y + G.aim.y * 0.6, 7, 0, TAU); c.fill(); c.globalAlpha = 1; }
      pill(c, G, A);
      // the acid in front: pale when a drug took it away, brown where the cola went
      var ac = G.acid, top = K.mixc(G.q && G.q.cola ? (G.pt > 6 ? '#A9744A' : '#CFE3EA') : '#CFE3EA', Q.acid, G.q && G.q.cola ? 0.15 : ac), bot2 = K.mixc(G.q && G.q.cola ? (G.pt > 6 ? '#5B2A12' : '#7FA3B5') : '#7FA3B5', Q.acid2, G.q && G.q.cola ? 0.1 : ac);
      g = c.createLinearGradient(0, ay(G, 200), 0, H); g.addColorStop(0, top + '9a'); g.addColorStop(1, bot2 + 'f0'); c.fillStyle = g; c.beginPath(); c.moveTo(-10, H + 10); for (var x = -10; x <= W + 10; x += 14) c.lineTo(x, ay(G, x)); c.lineTo(W + 10, H + 10); c.closePath(); c.fill(); c.strokeStyle = shade(top, 0.45); c.lineWidth = 3; c.beginPath(); for (x = -10; x <= W + 10; x += 14) c.lineTo(x, ay(G, x)); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; for (i = 0; i < 16; i++) { var bp = (t * (0.12 + 0.05 * (i % 4)) + i * 0.17) % 1, bx2 = (i * 79) % 360 + 20 + 6 * sin(t * 2 + i); c.globalAlpha = (1 - bp) * (0.3 + 0.7 * ac); c.beginPath(); c.arc(bx2, mix(H, ay(G, bx2), bp), 1.8 + (i % 4), 0, TAU); c.fill(); } c.globalAlpha = 1;
    } else {
      g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, Q.g1); g.addColorStop(0.5, Q.g0); g.addColorStop(1, Q.g1); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
      for (i = 0; i < 12; i++) { var ry = ((i * 110 - G.cam * 0.45) % 1320 + 1320) % 1320 - 120; c.strokeStyle = Q.villi; c.globalAlpha = 0.09; c.lineWidth = 22; c.beginPath(); c.moveTo(-10, ry); c.quadraticCurveTo(200, ry + 60, W + 10, ry); c.stroke(); } c.globalAlpha = 1;   // rings of the gut far behind
      G.vil.forEach(function (v) {
        var y = T + v.y - G.cam + 2 * sin(t * 2 + v.y), x0 = v.s < 0 ? -14 : W + 14, tip = v.s < 0 ? 22 + v.l : W - 22 - v.l, full = v.got / 4, w = 17 + v.g * 2; if (y > H + 40) return;
        c.save(); c.translate(0, y);
        if (A.vil) { var vw = abs(tip - x0) + 14, vk = 1 + v.g * 0.1; if (full >= 1) c.globalAlpha = 0.6; c.drawImage(A.vil[Math.round(v.y) % 3 ? 0 : 1][v.s < 0 ? 0 : 1], v.s < 0 ? tip - vw : tip, -33 * vk, vw, 66 * vk); c.globalAlpha = 1; }
        else { g = c.createLinearGradient(x0, 0, tip, 0); g.addColorStop(0, Q.villi2); g.addColorStop(1, full >= 1 ? K.mixc(Q.villi, '#9a8a90', 0.45) : Q.villi); c.fillStyle = g; c.beginPath(); c.moveTo(x0, -w - 5); c.quadraticCurveTo(tip - v.s * -18, -w - 1, tip, -w * 0.55); c.quadraticCurveTo(tip - v.s * 11, 0, tip, w * 0.55); c.quadraticCurveTo(tip - v.s * -18, w + 1, x0, w + 5); c.closePath(); c.fill(); c.strokeStyle = shade(Q.villi, 0.4); c.lineWidth = 1.8; c.globalAlpha = 0.8; c.stroke(); c.setLineDash([1.5, 3.5]); c.lineWidth = 5; c.globalAlpha = 0.35; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;   // brush border
        c.strokeStyle = '#E5484D'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, -6); c.lineTo(tip + v.s * 12, -5); c.quadraticCurveTo(tip + v.s * 2, 0, tip + v.s * 12, 5); c.strokeStyle = '#F0555A'; c.stroke(); c.strokeStyle = '#6C8BE0'; c.beginPath(); c.moveTo(tip + v.s * 12, 5); c.lineTo(x0, 6); c.stroke(); }   // the little vessels inside
        for (var d = 0; d < 4; d++) { c.globalAlpha = d < v.got ? 1 : 0.28; c.fillStyle = d < v.got ? A.col : '#fff'; c.beginPath(); c.arc(tip + v.s * (9 + d * 11), 0, d < v.got ? 3.8 : 2.6, 0, TAU); c.fill(); } c.globalAlpha = 1;
        if (v.g > 0) { c.globalAlpha = v.g; g = c.createRadialGradient(tip, 0, 2, tip, 0, 30); g.addColorStop(0, A.col + 'aa'); g.addColorStop(1, A.col + '00'); c.fillStyle = g; c.beginPath(); c.arc(tip, 0, 30, 0, TAU); c.fill(); c.globalAlpha = 1; } c.restore();
      });
      G.ion.forEach(function (b) { var y = T + b.y - G.cam; if (y > H + 30) return; c.save(); c.translate(b.x, y); c.rotate(b.ca ? 0 : b.w + t * 0.3); if (b.ca) { g = c.createRadialGradient(-3, -4, 1, 0, 0, 12); g.addColorStop(0, '#fff'); g.addColorStop(1, '#94A3B8'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#1E293B'; c.font = '700 9px ' + K.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillText('Ca²⁺', 0, 0.5); } else { c.scale(0.55, 0.9); food(c, Math.floor(b.w) % 4, 1); } c.restore(); });
      G.shots.forEach(function (s) { c.save(); c.globalAlpha = s.off ? max(0, 1.6 - s.t) : 1; c.translate(s.x, s.y); c.rotate(s.a); K.put(c, A.mol, 0, 0, 1); c.restore(); }); c.globalAlpha = 1;
      var rd = G.ready || 0; for (i = 0; i < rd; i++) { var oa = i * 2.4 + t * 0.8, or = 16 + 3.6 * Math.sqrt(i); K.put(c, A.mol, p.x + cos(oa) * or, p.y + sin(oa) * or, 0.8); }
      if (rd || G.pt < 1) pill(c, G, A);
    }
    G.fx.forEach(function (f) { var q = f.t / (f.l || 0.5); c.globalAlpha = 1 - q; if (f.k === 'bub') { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(f.x, f.y, 3.4 * (1 - q * 0.5), 0, TAU); c.fill(); } else if (f.k === 'burn') { c.fillStyle = '#E8FF7A'; c.beginPath(); c.arc(f.x, f.y, 5 * (1 - q), 0, TAU); c.fill(); K.put(c, A.mol, f.x + 6, f.y - 5, 0.7 * (1 - q)); } else if (f.k === 'in') K.put(c, A.mol, f.x, f.y, 1 - q * 0.5); else { c.fillStyle = '#94A3B8'; for (var k = 0; k < 4; k++) { c.beginPath(); c.arc(f.x + 7 * cos(k * 1.6), f.y + 6 * sin(k * 1.6), 7, 0, TAU); c.fill(); } K.put(c, A.mol, f.x, f.y, 0.8); } }); c.globalAlpha = 1;
    if (!(o && o.low)) { g = c.createRadialGradient(200, H * 0.55, H * 0.3, 200, H * 0.55, H * 0.68); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, L.vig); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16); }
    if (G.fade > 0) { c.globalAlpha = ease(G.fade); c.fillStyle = L.bg1; c.fillRect(-8, -8, W + 16, H + 16); c.globalAlpha = 1; }
    c.restore();
    g = c.createLinearGradient(0, 0, 0, T - 90); g.addColorStop(0, L.bg1); g.addColorStop(0.55, L.bg1 + 'e6'); g.addColorStop(1, L.bg1 + '00'); c.fillStyle = g; c.fillRect(0, 0, W, T - 90);
    if (o && o.hint) { G.mx = p.x; G.my = p.y + (G.part === 'gut' ? 190 : 0); K.bubble(c, G, A, o.hint, o.ha); }
    hud(c, G, A, T - 122); K.news(c, G, A);
  }
  // two doses side by side: how much of each reached the blood
  function chart(c, G, L, x, y, w, h, full) {
    var Y = function (v) { return y + h - h * v / 105; }, i, n = G.P.ph.length, hw = (w - 10 * (n - 1)) / n;
    c.fillStyle = L.band; c.fillRect(x, Y(100), w, Y(PASS) - Y(100)); c.strokeStyle = L.ok; c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x, Y(PASS)); c.lineTo(x + w, Y(PASS)); c.stroke(); c.setLineDash([]);
    c.font = '600 ' + (full ? 11 : 10) + 'px ' + K.FONT; c.direction = 'ltr'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = L.mut; c.fillText(PASS + '%', x - 3, Y(PASS));
    c.lineWidth = full ? 3.2 : 2.8; c.lineJoin = c.lineCap = 'round';
    for (i = 0; i < n; i++) { var q = G.curve[i], x0 = x + i * (hw + 10); if (i) { c.strokeStyle = L.mut; c.globalAlpha = 0.5; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 - 5, y); c.lineTo(x0 - 5, y + h); c.stroke(); c.globalAlpha = 1; c.lineWidth = full ? 3.2 : 2.8; } if (full) { c.fillStyle = L.mut; c.textAlign = 'center'; c.font = '700 12px ' + K.FONT; c.fillText(String(i + 1), x0 + hw / 2, y + h + 11); } if (!q.length) continue; var e = q[q.length - 1]; c.strokeStyle = e[1] >= PASS ? L.ok : L.low; c.beginPath(); q.forEach(function (z) { c.lineTo(x0 + hw * z[0], Y(z[1])); }); c.stroke(); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(x0 + hw * e[0], Y(e[1]), 4, 0, TAU); c.fill(); }
  }
  function hud(c, G, A, y) {
    var L = A.c, x = 10, w = W - 20, h = 112, v = Math.round(G.abs / G.N * 100), P = G.P;
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.fillStyle = L.hud; rr(c, x, y, w, h, 20); c.fill(); c.restore(); c.strokeStyle = L.hl; c.lineWidth = 1; rr(c, x, y, w, h, 20); c.stroke();
    c.save(); c.translate(x + w - 102, y + 8); c.scale(0.96, 0.96); K.patient(c, P, { tox: 0, sick: G.sick, t: G.t + (G.overT || 0) }, A.th); c.restore();
    chart(c, G, L, x + 34, y + 32, w - 34 - 118, h - 44, false);
    c.direction = 'ltr'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = v >= PASS ? L.ok : L.tx; c.font = '700 17px ' + K.FONT; c.fillText(v + '%', x + 12, y + 17); var vw = c.measureText(v + '%').width; c.direction = 'rtl'; c.textAlign = 'left'; c.font = '500 10.5px ' + K.FONT; c.fillStyle = L.mut; c.fillText('وصل الدم', x + 17 + vw, y + 18.5);
    var lb = G.part === 'gut' ? ['ضايل', (G.ready || 0) / G.N] : P.needAcid ? ['ذاب', G.diss] : G.coat > 0 ? ['الغلاف', G.coat] : ['الدوا', G.n / G.N], cx = x + w - 130, cy = y + 17;
    c.fillStyle = L.hl; rr(c, cx - 38, cy - 6, 42, 12, 6); c.fill(); c.save(); rr(c, cx - 38, cy - 6, 42, 12, 6); c.clip(); c.fillStyle = lb[1] < 0.35 && !P.needAcid && G.part === 'stom' ? L.high : A.col; c.fillRect(cx - 38, cy - 6, 42 * lb[1], 12); c.restore(); c.strokeStyle = L.mut; c.lineWidth = 1; rr(c, cx - 38, cy - 6, 42, 12, 6); c.stroke(); c.textAlign = 'right'; c.fillStyle = L.mut; c.fillText(lb[0], cx - 44, cy + 0.5);
  }
  function coach(G, tell) {   // [once per round: key, words, seconds]
    if (!G.q) return;   // the first frame comes before the first dose
    if (G.part === 'stom') { tell('sling', 'اسحب لورا واترك، بتطير زي المقلاع', 4); if (G.pt > 5) { if (G.P.needAcid && G.diss < 0.9) tell('acid', G.acid < 0.5 && !G.q.cola ? 'ما في حمض يذوّبك' : 'انقع بالحمض لتذوب', 3); else tell('gate', 'البوابة عاليمين، انقز فيها لما تفتح', 3.2); } if (G.q.cola && G.cola > 0.5) tell('cola', 'كولا حامضة! اوقف تحتها', 3); if (G.P.acidLabile && !G.coat && G.pill.wet) tell('burn', 'بدون غلاف الحمض بياكلك، اطلع!', 2.6); }
    else { tell('spray', 'اضغط وخلّي إصبعك عالزغابات، ووزّع بينهم', 4); if (G.q.ca) tell('ca', 'الكالسيوم بيمسك الدوا، صوّب من بين حباته', 3.2); }
  }
  return { newGame: newGame, step: step, draw: draw, makeArt: makeArt, bot: bot, chart: chart, coach: coach, line: function (G) { return 'معدّل اللي وصل الدم <b>' + G.pct + '%</b>'; } };
};
