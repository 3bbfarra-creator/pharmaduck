/* «رحلة حبّة» (owner, 2027-01-02): the student IS the dose. A swarm of drug molecules follows the finger through the liver's
   sinusoids; the CYP that fits the drug snaps molecules up, and the concentration curve on top is simply how many are left.
   Goal: keep the curve inside the therapeutic window. Above it you go looking for hungry enzymes, below it you keep away.
   Induction = new enzymes really sprout from the cells; inhibition = plugs really sit in their mouths.
   This file holds stage 3 (the liver) and the shell of all five (menu, loop, end card); the others are trip-pill, -gut, -blood and -kidney.js.
   Facts and sources: /games/trip-data.js.
   «الرحلة الكاملة» (one patient through the five) is trip-journey.js: it starts rounds here with start(P, job).
   API: window.pdMini.trip = { open({ onClose, test }), close() }. Save: localStorage pd_trip. Works offline (sw.js).
   Test site only: /pill-journey?p=<patient id>&bot=good|flee|feed plays by itself (bot() below); ?p=journey is the full journey. */
(function () {
  'use strict';
  var D = window.PD_TRIP || { list: [] }, KEY = 'pd_trip';
  var W = 400, T = 78, TAU = Math.PI * 2, GA = 2.39996, VMAX = 190;
  var ISO = { '1A2': '#F59E4B', '2C9': '#A78BFA', '2C19': '#F472B6', '2D6': '#60A5FA', '3A4': '#2DD4BF' };
  var rnd = Math.random, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, sqrt = Math.sqrt;
  var cl = function (v, a, b) { return v < a ? a : v > b ? b : v; }, mix = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  var back = function (t) { t = cl(t, 0, 1); var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };   // overshoots a little
  var newCanvas = function (w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  /* ================= the round (no drawing here) ================= */
  function newGame(P, H) {
    var G = { P: P, H: H, t: 0, ts: 1, ph: -1, E: P.ph[0].e, E0: P.ph[0].e, inh: 0, dose: P.dose, cam: 0, v: 92, genY: -60, seg: 0, sx: rnd() * 9, sy: rnd() * 9,
      cells: [], enz: [], rbc: [], mol: [], met: [], fx: [], cx: 200, cy: H * 0.68, tight: 0, tox: 0, sick: 0, inWin: 0, out: 0, curve: [], cs: 0,
      next: 4.5, feed: 0, feedT: 0, caps: null, over: null, ban: null, shake: 0, eaten: 0, doses: [], slot: 0, ev: [], rise: 0, calm: 0 };
    for (var i = 0; i < P.n0; i++) G.mol.push(newMol(G, G.cx + (rnd() - 0.5) * 60, G.cy + (rnd() - 0.5) * 60));
    for (i = 0; i < 6; i++) G.rbc.push({ x: 90 + rnd() * 220, y: rnd() * H, a: rnd() * 6, va: (rnd() - 0.5) * 0.7, vy: -14 - rnd() * 26, vx: 0, r: 17 + rnd() * 4, sq: 0 });
    gen(G);
    return G;
  }
  function newMol(G, x, y) { return { x: x, y: y, vx: 0, vy: 0, k: 0.75 + rnd() * 0.55, a: rnd() * 6, va: (rnd() - 0.5) * 2.4, w: rnd() * 6, born: 0 }; }
  function wallL(G, y) { return 34 + 13 * sin(y / 168 + G.sx) + 6 * sin(y / 61 + G.sy); }
  function wallR(G, y) { return W - 34 - 13 * sin(y / 183 + G.sy) - 6 * sin(y / 57 + G.sx); }
  function addCell(G, x, y, r, edge, sl) { G.cells.push({ x: x, y: y, r: r, sl: sl || 0, v: Math.floor(rnd() * 5), a: rnd() * 6, e: edge || 0, p: 0, ph: rnd() * 6 }); }
  // one place an enzyme can grow from: (x, y) on a cell's surface, looking along (dx, dy). lvl: it is there only while expression is above it
  function addEnz(G, x, y, dx, dy, iso) {
    var mine = iso === G.P.iso, n = G.slot++;
    G.enz.push({ x: x, y: y, dx: dx, dy: dy, iso: iso, mine: mine, lvl: mine ? (n * 0.618034) % 1 : 0, b: (n * 0.381966 + 0.13) % 1, g: 0, st: 'idle', t: rnd(), hx: 0, hy: 0, open: 0.3, plug: 0, blink: rnd() * 4, seen: 0, tx: 0, ty: 0 });
  }
  function otherIso(G) { var k = Object.keys(ISO).filter(function (i) { return i !== G.P.iso && !(G.P.iso === '2C9' && i === '2C19'); }); return k[Math.floor(rnd() * k.length)]; }
  function plate(G, cx, y0, n, wide) {   // an island of liver cells in the middle of the blood
    for (var i = 0; i < n; i++) {
      var y = y0 + i * 42, end = i === 0 || i === n - 1, x = cx + 7 * sin(i * 1.3 + y0);
      if (wide && !end) { addCell(G, x - 21, y, 24, 2); addCell(G, x + 21, y + 14, 24, 2); } else addCell(G, x, y, end ? 20 : 25, 2);
    }
  }
  function gen(G) {
    while (G.genY < G.cam + G.H + 520) {
      var y0 = G.genY, k = G.seg++, len, i, y, kind;
      var bag = ['split', 'split', 'zig', 'split', 'open', 'three'];
      kind = k === 0 ? 'start' : k === 1 ? 'split' : bag[(k * 5 + Math.floor(rnd() * 3)) % bag.length];
      len = kind === 'start' ? G.H * 0.75 + 130 : kind === 'split' ? 440 : kind === 'zig' ? 460 : kind === 'three' ? 420 : 300;
      var iso = G.P.iso, side = rnd() < 0.5 ? -1 : 1;
      if (kind === 'split') {
        var cx = 200 + (rnd() - 0.5) * 46, n = 7 + Math.floor(rnd() * 2), wide = rnd() < 0.45, hw = wide ? 44 : 25; len = n * 42 + 130;
        plate(G, cx, y0 + 70, n, wide);
        for (i = 0; i < n + 1; i++) {   // the busy side: both banks; the quiet side: one or two
          y = y0 + 62 + i * 42;
          var wallX = side < 0 ? wallL(G, y) : wallR(G, y);
          if (i % 2) addEnz(G, wallX, y, -side, 0, iso); else if (i > 0 && i < n) addEnz(G, cx + side * hw, y, side, 0, iso);
          if (i === 3) { var ox = side < 0 ? wallR(G, y) : wallL(G, y); addEnz(G, ox, y, side, 0, rnd() < 0.5 ? iso : otherIso(G)); }
          if (i === 5) addEnz(G, cx - side * hw, y, -side, 0, otherIso(G));
        }
      } else if (kind === 'three') {
        plate(G, 142, y0 + 70, 6, false); plate(G, 262, y0 + 92, 6, false); len = 440;
        for (i = 0; i < 6; i++) {
          y = y0 + 84 + i * 42;
          if (i % 2) addEnz(G, 142 + 25, y, 1, 0, iso); else addEnz(G, 262 - 25, y, -1, 0, iso);
          if (i === 2) addEnz(G, wallL(G, y), y, 1, 0, otherIso(G));
          if (i === 4) addEnz(G, wallR(G, y), y, -1, 0, iso);
        }
      } else if (kind === 'zig') {
        for (i = 0; i < 3; i++) {
          y = y0 + 90 + i * 130; var s = (i % 2 ? 1 : -1) * side, bx = s < 0 ? wallL(G, y) : wallR(G, y);
          for (var j = 0; j < 3; j++) addCell(G, bx - s * (16 + j * 40), y + j * 7, 25 - j * 2, 2, -s);
          var tip = bx - s * (16 + 2 * 40 + 21);
          addEnz(G, tip, y + 14, -s, 0, iso); addEnz(G, bx - s * 66, y - 20, 0, 1, iso); addEnz(G, bx - s * 36, y + 27, 0, -1, i === 1 ? otherIso(G) : iso);
        }
      } else if (kind === 'open') {
        for (i = 0; i < 4; i++) { y = y0 + 40 + i * 72; if (i % 2) addEnz(G, wallL(G, y), y, 1, 0, i === 3 ? otherIso(G) : iso); else addEnz(G, wallR(G, y), y, -1, 0, iso); }
      }
      for (y = y0; y < y0 + len; y += 40) {   // the two banks, two cells deep
        var l = wallL(G, y), r = wallR(G, y);
        addCell(G, l - 25, y, 26, 1); addCell(G, l - 72, y + 20, 27, 0); addCell(G, r + 25, y + 8, 26, 1); addCell(G, r + 72, y + 28, 27, 0);
      }
      G.genY += len;
    }
  }
  var SY = function (G, y) { return G.H - (y - G.cam); };   // the vessel runs up the screen
  function conc(G) { return G.mol.length * G.P.k; }
  function say(G, k, a) { G.ev.push([k, a]); }

  function step(G, dt, inp) {
    var P = G.P, i, j, m, e, c, d, dx, dy;
    if (G.ban) {   // the world slows down while the news is read
      G.ban.t += dt; G.ts += (0.05 - G.ts) * min(1, dt * 7);
      if (G.ban.t > G.ban.max || (inp.tap && G.ban.t > 0.8)) G.ban = null;
    } else if (G.over) G.ts += (0.12 - G.ts) * min(1, dt * 3);
    else G.ts += (1 - G.ts) * min(1, dt * 4);
    inp.tap = false;
    dt *= G.ts;
    G.t += dt;
    var ph = min(2, Math.floor(G.t / (T / 3)));
    if (ph !== G.ph && !G.over) {
      G.ph = ph; var q = P.ph[ph];
      if (q.dose) G.dose = q.dose;
      G.ban = { t: 0, max: ph ? 3.6 : 2.8, p: q, i: ph }; say(G, 'news', ph);
    }
    var Q = P.ph[G.ph], e0 = G.E;
    G.E += cl(Q.e - G.E, -(Q.er || 0.1) * dt, (Q.er || 0.1) * dt); G.rise = mix(G.rise, G.E > e0 + 1e-5 ? 1 : 0, min(1, dt * 3));
    G.inh += cl(Q.inh - G.inh, -0.25 * dt, 0.25 * dt);
    G.v = 92 + 20 * min(1, G.t / T);
    G.cam += G.v * dt; gen(G);

    /* where the finger wants the swarm */
    if (!G.over) {
      if (inp.dx || inp.dy) { G.cx += inp.dx; G.cy += inp.dy; inp.dx = inp.dy = 0; }
      if (inp.kx || inp.ky) { G.cx += inp.kx * 250 * dt; G.cy += inp.ky * 250 * dt; }
    }
    G.cx = cl(G.cx, 62, W - 62); G.cy = cl(G.cy, G.top + 70, G.H - 70);
    G.tight += ((inp.down ? 1 : 0) - G.tight) * min(1, dt * 5);

    /* a new dose: a capsule comes up with the portal blood, opens, and its molecules join */
    G.next -= dt;
    if (G.next <= 0 && !G.over && !G.extra) { G.next += 9; G.caps = { t: 0, x: cl(G.cx, 90, W - 90) }; say(G, 'dose'); }
    if (G.caps) {
      G.caps.t += dt;
      if (G.caps.t > 0.75 && !G.caps.open) { G.caps.open = 1; G.feed = G.dose; G.doses.push(G.t); G.up = { t: 0, x: G.caps.x, n: G.dose }; say(G, 'open'); }
      if (G.caps.t > 3) G.caps = null;
    }
    if (G.up) { G.up.t += dt; if (G.up.t > 2.1) G.up = null; }
    if (G.feed > 0) {
      G.feedT -= dt;
      while (G.feedT <= 0 && G.feed > 0) { G.feedT += 0.055; G.feed--; if (G.mol.length < VMAX) { m = newMol(G, (G.caps ? G.caps.x : G.cx) + (rnd() - 0.5) * 20, G.H - 92); m.vy = -120; m.vx = (rnd() - 0.5) * 160; m.born = 1; G.mol.push(m); } }
    }

    /* cells, red cells */
    for (i = G.cells.length; i--;) { c = G.cells[i]; if (c.y < G.cam - 70) { G.cells.splice(i, 1); continue; } c.p += (0 - c.p) * min(1, dt * 5); }
    var near = G.cells.filter(function (c) { return c.y < G.cam + G.H + 40; });
    for (i = 0; i < G.rbc.length; i++) {
      var b = G.rbc[i]; b.a += b.va * dt; b.x += (b.vx + 9 * sin(G.t * 0.7 + i * 2)) * dt; b.y += b.vy * dt; b.vx *= 1 - min(1, dt * 2); b.sq *= 1 - min(1, dt * 4);
      if (b.y < -40) { b.y = G.H + 30 + rnd() * 90; b.x = 90 + rnd() * 220; }
      if (b.y > G.H + 130) b.y = G.H + 40;
      for (j = 0; j < near.length; j++) { c = near[j]; dx = b.x - c.x; dy = b.y - SY(G, c.y); d = dx * dx + dy * dy; var rr = b.r + c.r - 2; if (d < rr * rr) { d = sqrt(d) || 1; b.x += dx / d * (rr - d); b.y += dy / d * (rr - d); b.sq = min(1, b.sq + dt * 6); c.p = min(1, c.p + dt * 3); } }
      b.x = cl(b.x, 40, W - 40);
    }

    /* molecules: each has its own seat in the swarm (sunflower spacing), a spring to it, and a life of its own */
    var sp = mix(9.4, 6.5, G.tight), n = G.mol.length, kk = 30 + 16 * G.tight;
    for (i = 0; i < n; i++) {
      m = G.mol[i]; var ro = sp * sqrt(i + 0.4), an = i * GA + G.t * 0.25;
      var tx = G.cx + cos(an) * ro + 4 * sin(G.t * 1.7 + m.w), ty = G.cy + sin(an) * ro * 1.12 + 4 * cos(G.t * 1.4 + m.w * 2);
      dx = tx - m.x; dy = ty - m.y; d = sqrt(dx * dx + dy * dy); var lim = d > 130 ? 130 / d : 1;
      m.vx += (dx * lim * kk * m.k - m.vx * 8.5) * dt; m.vy += (dy * lim * kk * m.k - m.vy * 8.5) * dt;
      m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.va * dt; if (m.born > 0) m.born = max(0, m.born - dt * 1.6);
      for (j = 0; j < near.length; j++) {
        c = near[j]; var cyy = SY(G, c.y); dy = m.y - cyy; if (dy > 34 || dy < -34) continue; dx = m.x - c.x; if (dx > 34 || dx < -34) continue;
        rr = c.r + 5; d = dx * dx + dy * dy; if (d < rr * rr) { d = sqrt(d) || 1; var ux = dx / d, uy = dy / d, o = rr - d; m.x += ux * o; m.y += uy * o; var vn = m.vx * ux + m.vy * uy; if (vn < 0) { m.vx -= vn * ux; m.vy -= vn * uy; } if (c.e === 2 && uy > 0.25) m.vx += (c.sl || (dx < 0 ? -1 : 1)) * 1500 * dt; c.p = min(1, c.p + dt * 2.4); }
      }
      for (j = 0; j < G.rbc.length; j++) { b = G.rbc[j]; dx = m.x - b.x; dy = m.y - b.y; rr = b.r + 3; d = dx * dx + dy * dy; if (d < rr * rr) { d = sqrt(d) || 1; m.x += dx / d * (rr - d); m.y += dy / d * (rr - d); b.vx -= dx / d * 7 * dt * 10; b.y -= dy / d * 5 * dt; } }
      // they keep a little room between them, so a narrow place makes the swarm long instead of flat
      for (j = i + 1; j < n; j++) { var m2 = G.mol[j]; dy = m2.y - m.y; if (dy > 9 || dy < -9) continue; dx = m2.x - m.x; if (dx > 9 || dx < -9) continue; d = dx * dx + dy * dy; if (d < 81) { d = sqrt(d) || 0.5; o = (9 - d) * 0.22 / d; dx *= o; dy *= o; m.x -= dx; m.y -= dy; m2.x += dx; m2.y += dy; } }
      var yw = G.cam + G.H - m.y; m.x = cl(m.x, wallL(G, yw) - 2, wallR(G, yw) + 2); m.y = cl(m.y, 20, G.H - 12);
    }

    /* enzymes */
    for (i = G.enz.length; i--;) {
      e = G.enz[i]; if (e.y < G.cam - 60) { G.enz.splice(i, 1); continue; }
      var sy = SY(G, e.y); if (sy < -70) continue;
      var on = e.mine ? e.lvl < G.E : true;
      if (on && e.g < 1) { if (e.g === 0 && sy > 0 && e.mine && G.rise > 0.2) say(G, 'sprout'); e.g = sy < 0 && G.rise < 0.2 ? 1 : min(1, e.g + dt * 1.7); }
      if (!on && e.g > 0 && e.st !== 'chew') e.g = max(0, e.g - dt * 0.9);
      e.t += dt; e.blink -= dt; if (e.blink < -0.12) e.blink = 1.5 + rnd() * 3;
      var stuck = e.mine && e.b < G.inh && e.st !== 'chew' && e.st !== 'bite';
      if (stuck && e.plug === 0 && sy > 0) say(G, 'plug');
      e.plug = cl(e.plug + (stuck ? dt * 1.8 : -dt * 1.4), 0, 1);
      var bx0 = e.x + e.dx * 15, by0 = sy + e.dy * 15;
      if (e.st === 'bite') {
        m = e.m; var gone = G.mol.indexOf(m) < 0;
        if (gone) { e.st = 'idle'; e.t = 0; } else {
          e.tx = m.x - bx0; e.ty = m.y - by0; e.open = 0.75;
          if (e.t > 0.13) { G.mol.splice(G.mol.indexOf(m), 1); G.eaten++; e.st = 'chew'; e.t = 0; e.m = null; say(G, 'eat', e.iso); G.fx.push({ k: 'pop', x: m.x, y: m.y, t: 0 }); }
        }
      } else if (e.st === 'chew') {
        e.tx = e.ty = 0; e.open = 0.1 + 0.1 * abs(sin(e.t * 13));
        if (e.t > P.chew) { e.st = 'idle'; e.t = 0; G.met.push({ x: bx0 + e.hx, y: by0 + e.hy, vx: e.dx * 46 + (rnd() - 0.5) * 30, vy: -50 - rnd() * 30, t: 0, a: rnd() * 6 }); }
      } else {
        e.tx = 3 * sin(e.t * 1.6 + e.x); e.ty = 3 * cos(e.t * 1.3); e.seen *= 1 - min(1, dt * 4);
        if (!e.mine) e.open = 0.05;
        else if (e.plug > 0) e.open = 0.42;
        else {
          e.open += (0.3 + 0.06 * sin(e.t * 3) - e.open) * min(1, dt * 8);
          if (e.g > 0.85 && !G.over && !G.ban && sy > G.top && e.t > 0.1) {
            var best = null, bd = 64 * 64, sd = 110 * 110;
            for (j = 0; j < G.mol.length; j++) { m = G.mol[j]; if (m.t || m.born > 0.6) continue; dx = m.x - bx0; dy = m.y - by0; if (dx * e.dx + dy * e.dy < -6) continue; d = dx * dx + dy * dy; if (d < sd) { sd = d; e.seen = 1; e.lx = dx; e.ly = dy; } if (d < bd) { bd = d; best = m; } }
            if (best) {
              for (j = 0; j < G.rbc.length; j++) { b = G.rbc[j]; var tt = cl(((b.x - bx0) * (best.x - bx0) + (b.y - by0) * (best.y - by0)) / (bd || 1), 0, 1); dx = bx0 + (best.x - bx0) * tt - b.x; dy = by0 + (best.y - by0) * tt - b.y; if (dx * dx + dy * dy < b.r * b.r * 0.6) { best = null; break; } }   // a red cell in the way hides you
              if (best) { best.t = 1; e.m = best; e.st = 'bite'; e.t = 0; }
            }
            if (e.seen > 0.5) { e.tx = cl(e.lx, -12, 12); e.ty = cl(e.ly, -12, 12); e.open = 0.5; }
          }
        }
      }
      var q2 = min(1, dt * (e.st === 'bite' ? 26 : 9)); e.hx += (e.tx - e.hx) * q2; e.hy += (e.ty - e.hy) * q2;
    }
    for (i = G.met.length; i--;) { m = G.met[i]; m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt + G.v * dt * 0.35; m.a += dt * 2; if (m.t > 1.7) G.met.splice(i, 1); }
    for (i = G.fx.length; i--;) { m = G.fx[i]; m.t += dt; if (m.t > 0.5) G.fx.splice(i, 1); }

    /* the blood level and the patient */
    var C = conc(G), hi = C > P.hi, lo = C < P.lo; G.C = C;
    if (!G.over) {
      if (hi) { G.tox += dt * (0.03 + 0.24 * (C - P.hi) / P.hi); G.out += dt; } else G.tox = max(0, G.tox - dt * 0.06);
      if (lo) { G.sick += dt * (0.03 + 0.24 * (P.lo - C) / P.lo); G.out += dt; } else G.sick = max(0, G.sick - dt * 0.06);
      if (!hi && !lo) { G.inWin += dt; G.calm += dt; } else G.calm = 0;
      G.cs -= dt; if (G.cs <= 0) { G.cs += 0.25; G.curve.push([G.t, C]); }
      var was = G.zone; G.zone = hi ? 1 : lo ? -1 : 0; if (was !== undefined && was !== G.zone) say(G, 'zone', G.zone);
      if (G.tox >= 1 && !G.extra) end(G, 'high'); else if (G.sick >= 1 && !G.extra) end(G, 'low'); else if (G.t >= T) last(G, dt, end);
    } else G.overT += dt / max(0.1, G.ts);
  }
  // the time is up with the level outside the window: 8 more seconds without a dose to bring it back (the kidney uses it too).
  // Back in time = a win; not back = `late` (1 high, -1 low), one star at most
  function last(G, dt, end) {
    if (!G.zone) return end(G, 'win');
    if (!G.extra) { G.extra = 8; say(G, 'news'); } else if ((G.extra -= dt) <= 0) { G.extra = 0; G.late = G.zone; end(G, 'late'); }
  }
  function end(G, how) { G.over = how; G.overT = 0; G.ban = null; G.curve.push([G.t, G.C]); G.pct = Math.round(100 * G.inWin / (G.inWin + G.out)); G.stars = how === 'late' ? 1 : how !== 'win' ? 0 : G.pct >= 80 ? 3 : G.pct >= 60 ? 2 : 1; say(G, 'end', how); }

  /* plays by itself: «good» steers to the window, «flee» runs from every enzyme, «feed» runs into them (test site, and the balance check) */
  function bot(G, mode, inp) {
    var C = G.C || conc(G), P = G.P, mid = (P.lo + P.hi) / 2, want = mode === 'flee' ? -1 : mode === 'feed' ? 1 : C > mid + (P.hi - mid) * 0.35 ? 1 : C < mid - (mid - P.lo) * 0.2 ? -1 : 0;
    var bx = G.cx, by = G.cy, bs = -1e9;
    for (var x = 50; x <= W - 50; x += 15) for (var y = G.H * 0.4; y <= G.H - 130; y += 45) {
      var s = -abs(x - G.cx) * 0.012 - abs(y - G.cy) * 0.008;
      G.enz.forEach(function (e) { if (!e.mine || e.g < 0.5 || e.plug > 0) return; var ey = SY(G, e.y) + 46, d = Math.hypot(e.x + e.dx * 34 - x, ey - y); if (d < 120) s += want * (e.st === 'chew' ? 0.4 : 1) * (120 - d) / 50; });
      G.cells.forEach(function (c) { if (c.e !== 2) return; var d = Math.hypot(c.x - x, SY(G, c.y) + 30 - y); if (d < 60) s -= (60 - d) / 22; });
      if (s > bs) { bs = s; bx = x; by = y; }
    }
    inp.down = true; inp.kx = cl((bx - G.cx) / 18, -1, 1); inp.ky = cl((by - G.cy) / 18, -1, 1);
  }

  /* ================= drawing ================= */
  var PAL = {
    dark: { bg0: '#35101F', bg1: '#12060D', far: '#57203180', cA: '#B65A66', cB: '#6E2739', rim: '#F0B2B2', nA: '#8D5490', nB: '#43193F', gr: 'rgba(255,220,200,.30)', lin: 'rgba(255,196,190,.55)', rA: '#FF6B66', rB: '#A11E2F', hud: 'rgba(9,21,15,.92)', hl: 'rgba(255,255,255,.14)', tx: '#F2FBF6', mut: 'rgba(232,245,238,.66)', band: 'rgba(52,211,153,.24)', ok: '#34D399', low: '#60A5FA', high: '#FB7185', gold: '#FDE68A', lab: '#14060C', vig: 'rgba(8,2,6,.55)', glow: 0.5 },
    dusk: { bg0: '#3A1A52', bg1: '#150C22', far: '#5b2c6e80', cA: '#A85C93', cB: '#572760', rim: '#F7B7CF', nA: '#7E6BC0', nB: '#2B1745', gr: 'rgba(255,215,190,.28)', lin: 'rgba(247,183,207,.5)', rA: '#FF7E78', rB: '#A5284F', hud: 'rgba(28,16,46,.93)', hl: 'rgba(255,255,255,.15)', tx: '#F6EFFF', mut: 'rgba(240,230,255,.68)', band: 'rgba(245,196,81,.22)', ok: '#F0C04E', low: '#7FB2FF', high: '#FF7B9C', gold: '#FFD98A', lab: '#1A0B26', vig: 'rgba(10,4,20,.5)', glow: 0.5 },
    light: { bg0: '#FFF3EE', bg1: '#FAD3CB', far: '#f4b3aa66', cA: '#F7B5AB', cB: '#DD7F7B', rim: '#FFF4F0', nA: '#B96A9B', nB: '#86386A', gr: 'rgba(140,40,50,.20)', lin: 'rgba(178,70,74,.55)', rA: '#FF7C76', rB: '#CF3A46', hud: 'rgba(255,255,255,.95)', hl: 'rgba(11,42,28,.14)', tx: '#0B2A1C', mut: '#4B6B5C', band: 'rgba(5,150,105,.17)', ok: '#059669', low: '#2563EB', high: '#E11D48', gold: '#B45309', lab: '#4A1420', vig: 'rgba(160,60,60,.16)', glow: 0.28 }
  };
  var MOLC = { theo: ['#86FBD0', '#067A55'], tac: ['#FFE07A', '#B25E00'], phe: ['#9BE8FF', '#0668A8'] };
  var theme = function () { var c = document.documentElement.classList; return c.contains('pd-light') ? 'light' : c.contains('pd-dusk') ? 'dusk' : 'dark'; };
  var FONT = '"Readex Pro", system-ui, sans-serif';

  function shade(hex, k) { var n = parseInt(hex.slice(1, 7), 16), f = function (v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); }; return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; }
  function blob(c, r, pts, am, seed) {   // a soft closed shape
    var p = []; for (var i = 0; i < pts; i++) { var a = i / pts * TAU, q = r * (1 + am * sin(seed * 7.3 + i * 2.1)); p.push([cos(a) * q, sin(a) * q]); }
    c.beginPath(); for (i = 0; i < pts; i++) { var u = p[i], v = p[(i + 1) % pts]; if (!i) c.moveTo((u[0] + p[pts - 1][0]) / 2, (u[1] + p[pts - 1][1]) / 2); c.quadraticCurveTo(u[0], u[1], (u[0] + v[0]) / 2, (u[1] + v[1]) / 2); } c.closePath();
  }
  function sprite(S, w, draw) { var c = newCanvas(w * S, w * S), x = c.getContext('2d'); x.scale(S, S); x.translate(w / 2, w / 2); draw(x); return { c: c, w: w }; }
  function put(c, s, x, y, k) { var w = s.w * (k || 1); c.drawImage(s.c, x - w / 2, y - w / 2, w, w); }

  function molGlyph(c, id) {   // a hint of each drug's real skeleton
    var poly = function (x, y, r, n, a) { c.beginPath(); for (var i = 0; i < n; i++) c.lineTo(x + cos(a + i * TAU / n) * r, y + sin(a + i * TAU / n) * r); c.closePath(); c.stroke(); };
    if (id === 'theo') { poly(-2.3, 0, 3.5, 6, TAU / 12); poly(3.1, 0, 2.8, 5, TAU / 10); }                                  // a purine: 6-ring and 5-ring fused
    else if (id === 'tac') { c.beginPath(); for (var i = 0; i < 12; i++) { var a = i / 12 * TAU, r = i % 2 ? 6.2 : 4.9; c.lineTo(cos(a) * r, sin(a) * r * 0.86); } c.closePath(); c.stroke(); poly(-4.2, -4.4, 1.9, 6, 0); }   // one big ring
    else { poly(0, 2.4, 2.9, 5, TAU / 4); poly(-4, -3, 2.9, 6, 0); poly(4, -3, 2.9, 6, 0); }                                // two phenyls on a hydantoin
  }
  // the owner's pictures (2027-01-02); until one loads the code's own drawing stands. liver, enz, sami: 3 x 2 squares; organs: cut by ORG
  var PIC = {}; ['liver', 'enz', 'sami', 'organs', 'body'].forEach(function (n) { var i = PIC[n] = new Image(); i.onload = function () { if (cv && G) size(); }; i.src = '/games/trip-' + n + '.webp'; });
  var SHEET = PIC.liver, ORG = { wall: [0, 0, 254, 537], vil0: [258, 0, 245, 310], vil1: [507, 0, 248, 288], glo: [0, 541, 333, 254], air0: [337, 541, 223, 223], air1: [564, 541, 223, 223], air2: [0, 799, 223, 223], kid: [227, 799, 162, 209], cel: [393, 799, 144, 197] };
  // one organ at w x h, turned by a and tinted for the theme; null = not loaded
  function cutOrg(S, n, w, h, a, tint) {
    var im = PIC.organs, r = ORG[n], d = Math.abs(sin(a || 0)) > 0.5; if (!im.naturalWidth) return null;
    var c = newCanvas((d ? h : w) * S, (d ? w : h) * S), x = c.getContext('2d'), put1 = function () { x.save(); x.translate(c.width / 2, c.height / 2); x.rotate(a || 0); x.scale(S, S); x.drawImage(im, r[0], r[1], r[2], r[3], -w / 2, -h / 2, w, h); x.restore(); };
    x.imageSmoothingQuality = 'high'; put1(); if (tint) { x.globalCompositeOperation = 'multiply'; x.fillStyle = tint; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; put1(); } return c;
  }
  // the enzyme in six states (open, half, chewing, asleep, blocked, just made), its orange turned into the colour of its CYP
  var ENZ = {};
  function enzSheet(iso) {
    if (ENZ[iso] || iso === '1A2') return ENZ[iso] || PIC.enz;
    var im = PIC.enz, c = newCanvas(im.naturalWidth, im.naturalHeight), x = c.getContext('2d'), v = parseInt(ISO[iso].slice(1), 16), t = [v >> 16 & 255, v >> 8 & 255, v & 255], m = max(t[0], t[1], t[2]); x.drawImage(im, 0, 0);
    var D = x.getImageData(0, 0, c.width, c.height), p = D.data; for (var i = 0; i < p.length; i += 4) { var r = p[i], g = p[i + 1], b = p[i + 2]; if (!p[i + 3] || r < g || g <= b) continue; var k = cl(((g - b) / (r - b) - 0.17) * 7, 0, 1), w = cl((b / r - 0.2) / 0.8, 0, 1); for (var j = 0; j < 3; j++) p[i + j] = mix(p[i + j], r * mix(t[j] / m, 1, w), k); }
    x.putImageData(D, 0, 0); return (ENZ[iso] = c);
  }
  function cutArt(A, S, lt) {
    var TINT = A.th === 'dark' ? '#E8A6AA' : A.th === 'dusk' ? '#E8A6BC' : 0;   // the cells are pale: darker where the blood is dark
    var tile = function (c, i, x, y, w) { c.drawImage(SHEET, (i % 3) * 256, Math.floor(i / 3) * 256, 256, 256, x, y, w, w); };
    var cut = function (i, w, tint) {
      var q = sprite(S, w, function (c) { tile(c, i, -w / 2, -w / 2, w); if (tint) { c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(-w / 2, -w / 2, w, w); c.globalCompositeOperation = 'destination-in'; tile(c, i, -w / 2, -w / 2, w); } });
      return sprite(S, w + 8, function (c) { c.shadowColor = 'rgba(0,0,0,' + (lt ? 0.2 : 0.5) + ')'; c.shadowBlur = 5 * S; c.shadowOffsetY = 2 * S; c.drawImage(q.c, -w / 2, -w / 2, w, w); });
    };
    A.cell = [0, 1, 2, 3, 0].map(function (i) { return cut(i, 66, TINT); }); A.rbc = cut(4, 45); A.rbc2 = cut(5, 46); A.pic = 1;
    // cells far behind: drawn tiny and stretched, which is a blur on every browser
    var n = newCanvas(50, 105), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.globalAlpha = lt ? 0.5 : 0.42;
    for (var k = 0; k < 16; k++) { var px = k % 2 ? 44 + 2 * sin(k * 2) : 6 + 2 * sin(k * 3), py = (k >> 1) * 13.125 + (k % 2) * 6.5; for (var oy = -105; oy <= 105; oy += 105) x.drawImage(A.cell[(k * 7) % 4].c, px - 11, py + oy - 11, 22, 22); }
    A.far = n;
  }
  function makeArt(P, S, th) {
    var A = { S: S, th: th, c: PAL[th] }, L = PAL[th], lt = th === 'light', col = MOLC[P.id][lt ? 1 : 0];
    A.col = col;
    A.mol = sprite(S, 30, function (c) {
      var g = c.createRadialGradient(0, 0, 1, 0, 0, 14); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalAlpha = L.glow; c.fillStyle = g; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.globalAlpha = 1;
      c.lineJoin = 'round'; c.fillStyle = lt ? '#ffffffcc' : '#0d1f1899'; c.beginPath(); c.arc(0, 0, 6.6, 0, TAU); c.fill();
      c.strokeStyle = col; c.lineWidth = 1.7; molGlyph(c, P.id);
    });
    A.met = sprite(S, 24, function (c) { c.globalAlpha = 0.75; c.strokeStyle = lt ? '#8b7a72' : '#cdbfb8'; c.lineWidth = 1.5; c.lineJoin = 'round'; molGlyph(c, P.id); c.fillStyle = '#EF4444'; c.beginPath(); c.arc(7.6, -3, 2.3, 0, TAU); c.fill(); });   // the oxygen it came out with
    A.cell = []; for (var i = 0; i < 5; i++) A.cell.push(sprite(S, 66, (function (i) { return function (c) {
      c.save(); c.shadowColor = 'rgba(0,0,0,' + (lt ? 0.18 : 0.5) + ')'; c.shadowBlur = 5 * S; c.shadowOffsetY = 2 * S; blob(c, 27, 9, 0.055, i + 1); var g = c.createRadialGradient(-8, -10, 3, 0, 0, 30); g.addColorStop(0, shade(L.cA, 0.12)); g.addColorStop(0.55, L.cA); g.addColorStop(1, L.cB); c.fillStyle = g; c.fill(); c.restore();
      c.save(); blob(c, 27, 9, 0.055, i + 1); c.clip();
      c.strokeStyle = L.gr; c.lineWidth = 1.1; for (var k = 0; k < 4; k++) { c.beginPath(); c.arc(4 * sin(i + k), 3 * cos(i * 2), 13.5 + k * 3.3, i + k * 1.5, i + k * 1.5 + 1.7); c.stroke(); }   // smooth ER, where the CYPs live
      c.fillStyle = L.gr; for (k = 0; k < 13; k++) { var a = k * GA + i, r = 8 + (k * 5.3 + i * 3) % 15; c.beginPath(); c.ellipse(cos(a) * r, sin(a) * r, 1.9, 1.1, a, 0, TAU); c.fill(); }
      c.restore();
      blob(c, 26, 9, 0.055, i + 1); c.strokeStyle = L.rim; c.globalAlpha = lt ? 0.9 : 0.42; c.lineWidth = 1.6; c.stroke(); c.globalAlpha = 1;
      var nuc = i === 3 ? [[-7, 2], [8, -3]] : [[sin(i * 3) * 4, cos(i * 2) * 4]];   // some liver cells have two nuclei
      nuc.forEach(function (q) { var g2 = c.createRadialGradient(q[0] - 2, q[1] - 3, 1, q[0], q[1], 9); g2.addColorStop(0, L.nA); g2.addColorStop(1, L.nB); c.fillStyle = g2; c.beginPath(); c.arc(q[0], q[1], nuc.length > 1 ? 6.4 : 8.6, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(q[0] - 2, q[1] - 2.4, 2, 0, TAU); c.fill(); });
    }; })(i)));
    A.wake = sprite(S, 66, function (c) { var g = c.createRadialGradient(0, 0, 2, 0, 0, 22); g.addColorStop(0, 'rgba(253,224,71,.95)'); g.addColorStop(0.45, 'rgba(250,204,21,.45)'); g.addColorStop(1, 'rgba(250,204,21,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill(); });   // a nucleus switched on by an inducer
    A.rbc = sprite(S, 60, function (c) {
      c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 5 * S; c.shadowOffsetY = 2 * S; var g = c.createRadialGradient(-6, -7, 2, 0, 0, 22); g.addColorStop(0, shade(L.rA, 0.25)); g.addColorStop(0.5, L.rA); g.addColorStop(1, L.rB); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill(); c.restore();
      g = c.createRadialGradient(2, 3, 1, 0, 0, 12); g.addColorStop(0, L.rB); g.addColorStop(1, L.rA + '00'); c.globalAlpha = 0.75; c.fillStyle = g; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); c.globalAlpha = 0.5; c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 17, 3.5, 4.6); c.stroke();
    });
    A.far = (function () {   // one tall tile of blurred tissue far behind, scrolled slower
      var w = 200, h = 420, c = newCanvas(w, h), x = c.getContext('2d'); for (var k = 0; k < 15; k++) { var px = (k * 73) % w, py = (k * 131) % h, r = 26 + (k * 17) % 26; for (var oy = -h; oy <= h; oy += h) { var g = x.createRadialGradient(px, py + oy, r * 0.3, px, py + oy, r); g.addColorStop(0, L.far); g.addColorStop(1, L.far.slice(0, 7) + '00'); x.fillStyle = g; x.fillRect(px - r, py + oy - r, r * 2, r * 2); } } return c;
    })();
    if (SHEET.naturalWidth) cutArt(A, S, lt);
    A.plug = sprite(S, 26, function (c) { c.rotate(0.4); c.fillStyle = '#E11D74'; c.strokeStyle = '#FFD3E6'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-7, -4.5); c.lineTo(4, -6.5); c.lineTo(8, 0); c.lineTo(4, 6.5); c.lineTo(-7, 4.5); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FFD3E6'; c.beginPath(); c.arc(0, 0, 1.9, 0, TAU); c.fill(); });
    A.ind = sprite(S, 24, function (c) { c.fillStyle = '#FACC15'; c.strokeStyle = lt ? '#854D0E' : '#FFF7CC'; c.lineWidth = 1.3; c.beginPath(); for (var k = 0; k < 10; k++) { var a = k / 10 * TAU, r = k % 2 ? 3.2 : 7; c.lineTo(cos(a) * r, sin(a) * r); } c.closePath(); c.fill(); c.stroke(); });
    A.lobe = {}; Object.keys(ISO).forEach(function (k) { A.lobe[k] = sprite(S, 62, function (c) { lobe(c, ISO[k], lt); }); });
    if (PIC.enz.naturalWidth) { A.face = {}; Object.keys(ISO).forEach(function (k) { var im = enzSheet(k); A.face[k] = [0, 1, 2, 3, 4, 5].map(function (i) { return sprite(S, 70, function (c) { c.imageSmoothingQuality = 'high'; c.drawImage(im, (i % 3) * 208, Math.floor(i / 3) * 208, 208, 208, -35, -35, 70, 70); }); }); }); }
    return A;
  }
  // half of an enzyme: a shell hinged at (0,0), opening along +x; the other half is its mirror
  function lobe(c, col, lt) {
    var g = c.createLinearGradient(0, -20, 0, 2); g.addColorStop(0, shade(col, 0.28)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.45));
    c.beginPath(); c.moveTo(-9, 1); c.bezierCurveTo(-13, -15, 2, -22, 15, -17); c.bezierCurveTo(24, -13, 28, -7, 27, -2);
    c.quadraticCurveTo(24.5, 2.4, 21, -1.5); c.quadraticCurveTo(17.5, 2.6, 13.5, -1.5); c.quadraticCurveTo(10, 2.6, 6, -1.5); c.quadraticCurveTo(1, 2, -9, 1); c.closePath();
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 6; c.fillStyle = g; c.fill(); c.restore();
    c.strokeStyle = shade(col, lt ? -0.5 : -0.62); c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, -12); c.quadraticCurveTo(3, -19, 13, -15); c.stroke();
    c.fillStyle = shade(col, -0.25); [[19, -9, 1.5], [14, -6.4, 1.1], [0, -8, 1.3]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); });
  }
  function drawEnz(c, G, A, e) {
    if (e.g <= 0.01) return;
    var sy = SY(G, e.y), L = A.c, k = 0.86 * (e.g < 1 ? back(e.g) : 1), px = e.x + e.dx * 15 * k + e.hx, py = sy + e.dy * 15 * k + e.hy;
    if (sy < -60 || sy > G.H + 60) return;
    // the membrane anchor
    c.strokeStyle = shade(ISO[e.iso], -0.35); c.lineWidth = 5 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(e.x - e.dx * 9, sy - e.dy * 9); c.quadraticCurveTo(e.x + e.dx * 3 + e.dy * 7, sy + e.dy * 3 - e.dx * 7, px - e.dx * 7, py - e.dy * 7); c.stroke();
    c.strokeStyle = shade(ISO[e.iso], 0.15); c.lineWidth = 2 * k; c.stroke();
    var a = Math.atan2(e.hy + e.dy * 30, e.hx + e.dx * 30), flip = cos(a) < -0.01 ? -1 : 1, open = e.open, squash = e.st === 'chew' ? 1 + 0.07 * sin(e.t * 26) : 1;
    c.save(); c.translate(px, py); c.rotate(a); c.scale(k * squash, k * flip / squash); if (!e.mine) c.globalAlpha = 0.62;
    if (A.face) { put(c, A.face[e.iso][!e.mine ? 3 : e.plug > 0.5 ? 4 : e.st === 'chew' ? 2 : e.g < 1 || G.rise > 0.5 ? 5 : open > 0.4 ? 0 : 1], 6, 0); if (e.plug > 0 && e.plug <= 0.5) put(c, A.plug, mix(70, 24, ease(e.plug)), mix(-30, 0, ease(e.plug)), 1); }
    else {
    // the pocket, with the heme at its back
    c.fillStyle = 'rgba(20,4,10,.82)'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(cos(open) * 23, -sin(open) * 23); c.quadraticCurveTo(15, 0, cos(open) * 23, sin(open) * 23); c.closePath(); c.fill();
    c.fillStyle = '#F97316'; c.beginPath(); c.ellipse(2.5, 0, 2.6, 2 + 7 * open, 0, 0, TAU); c.fill(); c.fillStyle = '#FFF1C2'; c.beginPath(); c.arc(2.7, 0, 1.3, 0, TAU); c.fill();
    c.save(); c.scale(1, -1); c.rotate(-open); put(c, A.lobe[e.iso], 0, 0); c.restore();
    if (e.plug > 0) { c.globalAlpha = min(1, e.plug * 2); put(c, A.plug, mix(70, 15, ease(e.plug)), mix(-30, 0, ease(e.plug)), 1); c.globalAlpha = e.mine ? 1 : 0.62; }
    c.save(); c.rotate(-open); put(c, A.lobe[e.iso], 0, 0);
    // eyes on the upper half
    var shut = !e.mine || e.blink < 0 || e.st === 'chew', lk = e.seen > 0.5 ? 1.5 : 0.5;
    [[4, -12.5, 4.3], [13, -10.6, 3.7]].forEach(function (q) {
      if (e.plug > 0.5) { c.strokeStyle = '#1c0a10'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(q[0] - 2.4, q[1] - 2.4); c.lineTo(q[0] + 2.4, q[1] + 2.4); c.moveTo(q[0] + 2.4, q[1] - 2.4); c.lineTo(q[0] - 2.4, q[1] + 2.4); c.stroke(); return; }
      if (shut) { c.strokeStyle = '#1c0a10'; c.lineWidth = 1.7; c.beginPath(); c.arc(q[0], q[1] - 0.5, q[2] * 0.75, 0.25, 2.9); c.stroke(); return; }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); c.fillStyle = '#1c0a10'; c.beginPath(); c.arc(q[0] + lk, q[1] + 0.8, q[2] * 0.52, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0] + lk - 0.8, q[1] - 0.3, 0.8, 0, TAU); c.fill();
    });
    c.restore(); }
    c.restore();
    // its name, always upright
    c.globalAlpha = (e.mine ? 1 : 0.6) * e.g; c.font = '700 9.5px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
    var ny = py + (e.dy > 0.5 ? 27 : e.dy < -0.5 ? -31 : 24); c.lineWidth = 3; c.strokeStyle = L.lab; if (A.th === 'light') { c.strokeStyle = '#ffffffdd'; } c.strokeText(e.iso, px, ny); c.fillStyle = A.th === 'light' ? shade(ISO[e.iso], -0.5) : shade(ISO[e.iso], 0.35); c.fillText(e.iso, px, ny); c.globalAlpha = 1;
  }

  /* ---------- the patient ---------- */
  var SKIN = { sami: '#D9A07A', salma: '#EDBE9C', khaled: '#D8AE74' };
  function mixc(a, b, t) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), f = function (s) { return Math.round(mix(x >> s & 255, y >> s & 255, t)); }; return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); }
  // أبو سامي from the owner's picture: calm, glad, short of breath, blue lips, sick to his stomach, racing heart
  function face(c, tox, sick, t) {
    var i = sick > tox ? (sick > 0.62 ? 3 : sick > 0.25 ? 2 : 0) : tox > 0.62 ? 5 : tox > 0.25 ? 4 : t % 7 > 5 ? 1 : 0, br = sin(t * (2 + sick * 5)) * (0.5 + sick * 1.3), hb = max(0, sin(t * (tox > 0.25 ? 9 + 6 * tox : 6)));
    c.imageSmoothingQuality = 'high'; c.drawImage(PIC.sami, (i % 3) * 256, Math.floor(i / 3) * 256, 256, 256, -2, -3 - br, 104, 104 + br);
    if (i !== 1 && i !== 5 && t % 3.4 < 0.13) { c.fillStyle = ['#D9A683', 0, '#CFA080', '#B9A3A4', '#B4B48D'][i]; [42.1, 58.9].forEach(function (x) { c.beginPath(); c.ellipse(x, 41.3 - br * 0.7, 4.6, 3, 0, 0, TAU); c.fill(); c.strokeStyle = '#5A3A2C'; c.lineWidth = 1.1; c.beginPath(); c.arc(x, 39.8 - br * 0.7, 4, 0.5, 2.64); c.stroke(); }); }
    c.translate(68, 89 - br); c.scale(1 + hb * 0.35, 1 + hb * 0.35); c.fillStyle = '#FF5A6E'; c.globalAlpha = 0.35 + 0.65 * cl(tox * 1.6, 0, 1); c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -2, -5, -8, 0, -3.5); c.bezierCurveTo(5, -8, 9, -2, 0, 5); c.fill();
  }
  // a 100×100 portrait; s: { tox, sick, t, over }
  function patient(c, P, s, th) {
    var tox = s.tox, sick = s.sick, t = s.t, L = P.look, m = max(tox, sick), lt = th === 'light';
    var shk = P.id === 'tac' ? tox * 2.6 : P.id === 'phe' ? (sick > 0.55 ? (sick - 0.4) * 7 : 0) : tox > 0.75 ? 2 : 0;
    c.save(); c.beginPath(); rr(c, 0, 0, 100, 100, 16); c.clip();
    var g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, th === 'dusk' ? '#5A3A78' : lt ? '#D8F1E6' : '#1E4A3B'); g.addColorStop(1, th === 'dusk' ? '#2C1A45' : lt ? '#A9DCC6' : '#0E2A20'); c.fillStyle = g; c.fillRect(0, 0, 100, 100);
    if (m > 0.25) { c.globalAlpha = (m - 0.25) * (0.45 + 0.25 * sin(t * (5 + 6 * m))); c.fillStyle = tox > sick ? '#E11D48' : '#2563EB'; c.fillRect(0, 0, 100, 100); c.globalAlpha = 1; }
    c.fillStyle = lt ? '#fff' : '#DDE9E4'; rr(c, 9, 20, 82, 74, 20); c.fill(); c.fillStyle = 'rgba(20,60,60,.10)'; rr(c, 15, 27, 70, 60, 16); c.fill();   // pillow
    c.translate(shk * sin(t * 47), shk * 0.6 * cos(t * 53));
    if (P.who === 'أبو سامي' && PIC.sami.naturalWidth) { face(c, tox, sick, t); c.restore(); return; }
    var heave = P.id === 'theo' ? 1.6 + sick * 3.6 : 1.3, br = sin(t * (2 + (P.id === 'theo' ? sick * 5 : m * 1.5))) * heave, sway = P.id === 'phe' ? tox * 5 * sin(t * 1.9) : 0;
    var skin = mixc(mixc(SKIN[L], '#9DB4CF', cl(sick * 0.5, 0, 0.45)), P.id === 'theo' ? '#B9C47A' : '#EE8F7C', cl(tox * 0.6, 0, 0.55)), dk = shade(skin, -0.22);
    // gown
    var pc = P.col || {}, gown = pc.gown || { sami: '#4F93B8', salma: '#5FA58D', khaled: '#7C83C4' }[L], hij = pc.hijab || '#9C4668';
    c.fillStyle = gown; c.beginPath(); c.moveTo(6, 104); c.bezierCurveTo(8, 78 - br * 0.5, 28, 73 - br, 50, 73 - br); c.bezierCurveTo(72, 73 - br, 92, 78 - br * 0.5, 94, 104); c.closePath(); c.fill();
    c.strokeStyle = shade(gown, 0.35); c.lineWidth = 2; c.beginPath(); c.moveTo(38, 75 - br); c.lineTo(50, 88 - br); c.lineTo(62, 75 - br); c.stroke();
    c.save(); c.translate(50, 74); c.rotate(sway * 0.035); c.translate(-50, -74);
    if (L === 'salma') { c.fillStyle = hij; c.beginPath(); c.moveTo(24, 47); c.bezierCurveTo(22, 15, 78, 15, 76, 47); c.bezierCurveTo(78, 62, 74, 72, 80, 84); c.bezierCurveTo(62, 92, 38, 92, 20, 84); c.bezierCurveTo(26, 72, 22, 62, 24, 47); c.fill(); }
    else { c.fillStyle = dk; rr(c, 42, 60, 16, 18, 6); c.fill(); c.fillStyle = skin; c.beginPath(); c.ellipse(27.5, 48, 4, 6, 0, 0, TAU); c.ellipse(72.5, 48, 4, 6, 0, 0, TAU); c.fill(); }
    // head
    c.fillStyle = skin; c.beginPath(); c.moveTo(29, 42); c.bezierCurveTo(29, 18, 71, 18, 71, 42); c.bezierCurveTo(72, 60, 62, 72, 50, 72); c.bezierCurveTo(38, 72, 28, 60, 29, 42); c.fill();
    if (L === 'sami') {
      c.fillStyle = pc.hair || '#B9BEC3'; c.beginPath(); c.moveTo(27, 45); c.bezierCurveTo(24, 20, 36, 13, 50, 14); c.bezierCurveTo(65, 13, 76, 20, 73, 45); c.bezierCurveTo(70, 37, 68, 31, 62, 28); c.bezierCurveTo(54, 31, 44, 30, 37, 28); c.bezierCurveTo(32, 32, 30, 38, 27, 45); c.fill();
      c.beginPath(); c.moveTo(38, 59.5); c.quadraticCurveTo(44, 53.5, 50, 57); c.quadraticCurveTo(56, 53.5, 62, 59.5); c.quadraticCurveTo(55, 60.5, 50, 59.5); c.quadraticCurveTo(45, 60.5, 38, 59.5); c.fill();
      c.strokeStyle = dk; c.lineWidth = 1; c.beginPath(); c.moveTo(42, 33); c.lineTo(58, 33); c.moveTo(44, 36); c.lineTo(56, 36); c.stroke();
    } else if (L === 'salma') {
      c.fillStyle = hij; c.beginPath(); c.moveTo(26, 50); c.bezierCurveTo(24, 16, 76, 16, 74, 50); c.bezierCurveTo(73, 33, 64, 27, 50, 27); c.bezierCurveTo(36, 27, 27, 33, 26, 50); c.fill();
      c.beginPath(); c.moveTo(28, 52); c.bezierCurveTo(32, 74, 68, 74, 72, 52); c.bezierCurveTo(78, 74, 64, 84, 50, 84); c.bezierCurveTo(36, 84, 22, 74, 28, 52); c.fill();
      c.strokeStyle = shade(hij, 0.3); c.lineWidth = 1.5; c.beginPath(); c.moveTo(34, 78); c.quadraticCurveTo(52, 80, 69, 68); c.moveTo(33, 24); c.quadraticCurveTo(50, 16, 67, 24); c.stroke();
    } else {
      c.fillStyle = '#2E2320'; c.beginPath(); c.moveTo(28, 42); c.bezierCurveTo(24, 16, 40, 12, 52, 13); c.bezierCurveTo(70, 12, 76, 26, 72, 42); c.bezierCurveTo(70, 33, 66, 30, 60, 30); c.bezierCurveTo(50, 33, 42, 27, 36, 30); c.bezierCurveTo(31, 32, 30, 36, 28, 42); c.fill();
      c.globalAlpha = 0.5; c.beginPath(); c.moveTo(30, 52); c.bezierCurveTo(32, 68, 42, 73, 50, 73); c.bezierCurveTo(58, 73, 68, 68, 70, 52); c.bezierCurveTo(66, 60, 60, 57, 50, 57); c.bezierCurveTo(40, 57, 34, 60, 30, 52); c.fill(); c.globalAlpha = 1;
    }
    // eyes
    var nys = P.id === 'phe' ? cl(tox * 1.5, 0, 1) * 2.2 * ((t * 3.1 % 1) < 0.7 ? 1 - (t * 3.1 % 1) * 2.8 : -1 + ((t * 3.1 % 1) - 0.7) * 6.6) : sin(t * 0.7) * 0.8;   // a slow drift and a quick jerk back: nystagmus
    var lid = P.id === 'phe' ? cl(tox * 0.6, 0, 0.55) : P.id === 'tac' ? sick * 0.45 : 0, bl = (t % 3.4) < 0.12 || (P.id === 'phe' && sick > 0.6 && (t * 6 % 1) < 0.45), wide = P.id === 'theo' ? 1 + tox * 0.3 : 1;
    [-8.5, 8.5].forEach(function (x) {
      var ex = 50 + x, ey = 45;
      if (bl) { c.strokeStyle = shade(skin, -0.5); c.lineWidth = 1.8; c.beginPath(); c.moveTo(ex - 4, ey); c.quadraticCurveTo(ex, ey + 2, ex + 4, ey); c.stroke(); }
      else {
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 4.6, 3.9 * wide, 0, 0, TAU); c.fill(); if (tox > 0.45) { c.globalAlpha = (tox - 0.45) * 0.9; c.fillStyle = '#F87171'; c.fill(); c.globalAlpha = 1; }
        c.fillStyle = '#2B1A14'; c.beginPath(); c.arc(ex + nys, ey + 0.3, 2.3, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + nys - 0.8, ey - 0.7, 0.8, 0, TAU); c.fill();
        if (lid > 0.02) { c.fillStyle = dk; c.beginPath(); c.ellipse(ex, ey - 4.2 + lid * 3, 5.4, 4.2 * lid + 1, 0, 0, TAU); c.fill(); }
      }
      c.strokeStyle = L === 'sami' ? '#9AA0A6' : '#3A2720'; c.lineWidth = 2; c.lineCap = 'round'; var wor = m * 3; c.beginPath(); c.moveTo(ex - 5, ey - 8 + (x < 0 ? wor : -wor * 0.6)); c.lineTo(ex + 5, ey - 8 + (x < 0 ? -wor * 0.6 : wor)); c.stroke();
    });
    c.strokeStyle = dk; c.lineWidth = 1.8; c.beginPath(); c.moveTo(50, 47); c.quadraticCurveTo(53, 53, 49, 53.5); c.stroke();
    // mouth
    var my = 62.5, lips = P.id === 'theo' && sick > 0.3 ? mixc('#A84A4A', '#4257A8', cl(sick * 1.2, 0, 1)) : '#8E3B3B';
    if (m < 0.3) { c.strokeStyle = lips; c.lineWidth = 2.2; c.beginPath(); c.moveTo(43, my); c.quadraticCurveTo(50, my + 5 - m * 14, 57, my); c.stroke(); }
    else if (P.id === 'theo' && sick > tox) { c.fillStyle = '#4A1420'; c.strokeStyle = lips; c.lineWidth = 2; c.beginPath(); c.ellipse(50, my + 1.5, 4.5, 2.5 + 3.2 * m + br * 0.5, 0, 0, TAU); c.fill(); c.stroke(); }
    else { c.strokeStyle = lips; c.lineWidth = 2.2; c.beginPath(); c.moveTo(42.5, my + 2); c.bezierCurveTo(46, my - 3 * m, 48, my + 4 * m, 51, my + 0.5); c.bezierCurveTo(54, my - 3 * m, 55, my + 3 * m, 57.5, my + 2); c.stroke(); }
    if (m < 0.2) { c.globalAlpha = 0.28; c.fillStyle = '#E86A5E'; c.beginPath(); c.ellipse(36.5, 54, 4, 2.6, 0, 0, TAU); c.ellipse(63.5, 54, 4, 2.6, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    if (tox > 0.3 || (P.id === 'theo' && sick > 0.5)) { c.fillStyle = '#9AD8FF'; for (var i = 0; i < 3; i++) { var q = (t * 0.6 + i * 0.37) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.arc([33, 68, 60][i], 30 + q * 26, 1.9, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    c.restore();
    if (P.id === 'theo') { var hb = tox > 0.25 ? max(0, sin(t * (9 + 6 * tox) + sin(t * 5) * 2.4 * tox)) : max(0, sin(t * 6)) * 0.4; c.save(); c.translate(64, 88 - br); c.scale(1 + hb * 0.35, 1 + hb * 0.35); c.fillStyle = '#FF5A6E'; c.globalAlpha = 0.35 + 0.65 * cl(tox * 1.6, 0, 1); c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -2, -5, -8, 0, -3.5); c.bezierCurveTo(5, -8, 9, -2, 0, 5); c.fill(); c.restore(); }
    c.restore();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function organ(c, k, x, y, v, col, L) {   // the organ at stake, filling up with what threatens it
    c.save(); c.translate(x, y); c.fillStyle = L.hud; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.strokeStyle = L.hl; c.lineWidth = 1.5; c.stroke();
    if (v > 0.01) { c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 14, -TAU / 4, -TAU / 4 + TAU * v); c.stroke(); }
    c.fillStyle = v > 0.01 ? col : L.ok;
    if (k === 'lung') { [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(s * 1.4, -3); c.bezierCurveTo(s * 5, -8, s * 9, 0, s * 8, 6); c.bezierCurveTo(s * 5, 8, s * 2, 6, s * 1.6, 2); c.closePath(); c.fill(); }); c.fillRect(-0.8, -8, 1.6, 7); }
    else if (k === 'kidney') { c.beginPath(); c.moveTo(2, -8); c.bezierCurveTo(-8, -9, -8, 9, 2, 8); c.bezierCurveTo(7, 7, 5, 2, 1, 0); c.bezierCurveTo(5, -2, 7, -7, 2, -8); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 1.8; c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(7, 1, 6, 8); c.stroke(); }
    else { c.beginPath(); c.arc(-3.4, -2, 5, 0, TAU); c.arc(3.4, -2, 5, 0, TAU); c.arc(-4, 3, 3.8, 0, TAU); c.arc(4, 3, 3.8, 0, TAU); c.fill(); c.strokeStyle = L.hud; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 7); c.moveTo(-6, -1); c.quadraticCurveTo(-3, 1, -3, -3); c.moveTo(6, -1); c.quadraticCurveTo(3, 1, 3, -3); c.stroke(); }
    c.restore();
  }
  function prop(c, k, x, y, s, t) {   // the little drawing on a news card
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
    if (k === 'cig' || k === 'nocig') {
      c.rotate(-0.35); c.fillStyle = '#F4F4F2'; rr(c, -16, -3.4, 24, 6.8, 2); c.fill(); c.fillStyle = '#E0A458'; rr(c, 8, -3.4, 11, 6.8, 2); c.fill(); c.fillStyle = k === 'cig' ? '#FF6B35' : '#6B7280'; rr(c, -20, -3.4, 5, 6.8, 2); c.fill();
      if (k === 'cig') { c.strokeStyle = 'rgba(200,210,215,.8)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-18, -7); c.bezierCurveTo(-24 + 3 * sin(t * 2), -14, -12 + 3 * cos(t * 2), -18, -18, -26); c.stroke(); }
      else { c.rotate(0.35); c.strokeStyle = '#EF4444'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.moveTo(-14, 15); c.lineTo(14, -15); c.stroke(); }
    } else if (k === 'herb') {
      c.strokeStyle = '#4D9A4A'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 24); c.quadraticCurveTo(3, 8, 0, -4); c.stroke(); c.fillStyle = '#5DB257'; [[-7, 12, -0.6], [8, 8, 0.6], [-6, 20, -0.5]].forEach(function (q) { c.beginPath(); c.ellipse(q[0], q[1], 7, 3, q[2], 0, TAU); c.fill(); });
      c.translate(0, -8); c.rotate(sin(t * 1.5) * 0.1); c.fillStyle = '#FACC15'; for (var i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5); c.beginPath(); c.ellipse(0, -9, 4.6, 8, 0, 0, TAU); c.fill(); c.restore(); } c.strokeStyle = '#B45309'; c.lineWidth = 1.2; for (i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(i * 0.7) * 6, sin(i * 0.7) * 6); c.stroke(); }
    } else if (k === 'chew') {
      capsule(c, -4, -6, 1, -0.5, 0.55, '#8B5CF6', '#F5D0FE'); for (i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#8B5CF6' : '#C4B5FD'; c.beginPath(); c.arc(-14 + (i * 13) % 32, 12 + (i * 7) % 12, 3, 0, TAU); c.fill(); }
    } else if (k === 'noacid') {
      c.fillStyle = '#F6A5A0'; c.beginPath(); c.moveTo(-6, -22); c.bezierCurveTo(-2, -8, 20, -16, 18, 4); c.bezierCurveTo(16, 24, -16, 24, -18, 8); c.bezierCurveTo(-10, 12, -4, 4, -10, -20); c.closePath(); c.fill(); c.strokeStyle = '#B4504E'; c.lineWidth = 2; c.stroke(); c.strokeStyle = '#EF4444'; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, 20); c.lineTo(20, -20); c.stroke();
    } else if (k === 'alb') {
      c.fillStyle = '#E8B65A'; c.strokeStyle = '#7A5214'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-34, 0, -22, -26, 0, -11); c.bezierCurveTo(22, -26, 34, 0, 0, 20); c.fill(); c.stroke();
    } else if (k === 'kid') {
      c.fillStyle = '#B4505A'; c.beginPath(); c.moveTo(6, -22); c.bezierCurveTo(-24, -24, -24, 24, 6, 22); c.bezierCurveTo(20, 18, 14, 6, 2, 0); c.bezierCurveTo(14, -6, 20, -18, 6, -22); c.fill(); c.strokeStyle = '#6B7280'; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -10); c.lineTo(-4, -2); c.lineTo(-12, 4); c.lineTo(-3, 13); c.stroke();
    } else if (k === 'bic') {
      c.fillStyle = '#DCEBFF'; c.strokeStyle = '#6C8BE0'; c.lineWidth = 2.4; rr(c, -14, -22, 28, 36, 8); c.fill(); c.stroke(); c.fillStyle = '#7DB7FF'; rr(c, -11, -4, 22, 15, 5); c.fill(); c.beginPath(); c.moveTo(0, 14); c.lineTo(0, 25); c.stroke(); c.fillStyle = '#1E3A8A'; c.font = '700 8px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillText('HCO₃⁻', 0, -12);
    } else if (k === 'ca') {
      [[-9, 4], [9, 8], [2, -12]].forEach(function (q) { c.fillStyle = '#F8FAFC'; c.beginPath(); c.ellipse(q[0], q[1], 13, 10, -0.3, 0, TAU); c.fill(); c.strokeStyle = '#94A3B8'; c.lineWidth = 2; c.stroke(); }); c.fillStyle = '#334155'; c.font = '700 11px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillText('Ca', 2, -12);
    } else { capsule(c, 0, 0, 1.25, -0.6 + 0.08 * sin(t * 2), 0, k === 'dose' ? '#F59E0B' : '#E11D74', '#FFF7F2'); if (k === 'dose') { c.strokeStyle = '#34D399'; c.lineWidth = 4; c.beginPath(); c.moveTo(19, 2); c.lineTo(19, -16); c.moveTo(13, -10); c.lineTo(19, -17); c.lineTo(25, -10); c.stroke(); } }
    c.restore();
  }
  function capsule(c, x, y, s, a, open, c1, c2) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    [-1, 1].forEach(function (d) { c.save(); c.translate(d * open * 26, -open * 10); c.rotate(d * open * 0.9); c.fillStyle = d < 0 ? c1 : c2; c.beginPath(); c.moveTo(0, -8.5); c.lineTo(d * 9, -8.5); c.arc(d * 9, 0, 8.5, -TAU / 4, TAU / 4, d < 0); c.lineTo(0, 8.5); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2; c.beginPath(); c.moveTo(d * 2, -5); c.lineTo(d * 10, -5); c.stroke(); c.restore(); });
    c.restore();
  }

  /* ---------- the curve ---------- */
  // x, y, w, h: the plot; full: the whole round with its three parts (end of round), else what was played so far
  function chart(c, G, L, x, y, w, h, full) {
    var P = G.P, ym = P.hi * 1.75, X = function (t) { return x + w * min(t, T) / T; }, Y = function (v) { return y + h - h * min(v, ym) / ym; }, i;
    c.fillStyle = L.band; c.fillRect(x, Y(P.hi), w, Y(P.lo) - Y(P.hi));
    c.strokeStyle = L.ok; c.globalAlpha = 0.75; c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x, Y(P.hi)); c.lineTo(x + w, Y(P.hi)); c.moveTo(x, Y(P.lo)); c.lineTo(x + w, Y(P.lo)); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    c.font = '600 ' + (full ? 11 : 10) + 'px ' + FONT; c.direction = 'ltr'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = L.mut; c.fillText(P.hi, x - 4, Y(P.hi)); c.fillText(P.lo, x - 4, Y(P.lo));
    for (i = full ? 0 : 1; i < 3; i++) {
      var t0 = i * T / 3; if (!full && G.t < t0) break;
      if (i) { c.strokeStyle = L.mut; c.globalAlpha = 0.6; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(X(t0), y); c.lineTo(X(t0), y + h); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
      if (full) { c.fillStyle = L.mut; c.textAlign = 'center'; c.font = '700 12px ' + FONT; c.fillText(String(i + 1), X(t0 + T / 6), y + h + 11); }
    }
    (G.doses || []).forEach(function (t) { c.fillStyle = MOLC[P.id][L === PAL.light ? 1 : 0]; rr(c, X(t) - 2.2, y + h - 9, 4.4, 9, 2.2); c.fill(); });   // every dose taken
    c.lineWidth = full ? 3 : 2.6; c.lineJoin = 'round'; c.lineCap = 'round';
    var col = function (v) { return v > P.hi ? L.high : v < P.lo ? L.low : L.ok; }, k = G.curve;
    for (i = 1; i < k.length;) { var cc = col(k[i][1]); c.strokeStyle = cc; c.beginPath(); c.moveTo(X(k[i - 1][0]), Y(k[i - 1][1])); while (i < k.length && col(k[i][1]) === cc) { c.lineTo(X(k[i][0]), Y(k[i][1])); i++; } c.stroke(); }
    var C = G.C || conc(G), px = X(min(G.t, T)), py = Y(C);
    c.fillStyle = col(C); c.globalAlpha = 0.25; c.beginPath(); c.arc(px, py, 7 + 2 * sin(G.t * 6), 0, TAU); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(px, py, 3.8, 0, TAU); c.fill(); c.strokeStyle = L.tx; c.lineWidth = 1.2; c.stroke();
  }
  function fit(c, txt, weight, size, w) { c.font = weight + ' ' + size + 'px ' + FONT; while (size > 9 && c.measureText(txt).width > w) { size -= 0.5; c.font = weight + ' ' + size + 'px ' + FONT; } }

  function hud(c, G, A, top) {
    var L = A.c, P = G.P, x = 10, w = W - 20, h = 112, y = top, C = G.C || conc(G), z = C > P.hi ? 1 : C < P.lo ? -1 : 0, zc = z > 0 ? L.high : z < 0 ? L.low : L.ok;
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.fillStyle = L.hud; rr(c, x, y, w, h, 20); c.fill(); c.restore(); c.strokeStyle = z ? zc : L.hl; c.globalAlpha = z ? 0.55 + 0.4 * sin(G.t * 8) : 1; c.lineWidth = z ? 2 : 1; rr(c, x, y, w, h, 20); c.stroke(); c.globalAlpha = 1;
    c.save(); c.translate(x + w - 102, y + 8); c.scale(0.96, 0.96); patient(c, P, { tox: G.tox, sick: G.sick, t: G.t + (G.overT || 0) }, A.th); c.restore();
    organ(c, P.organ, x + w - 96, y + h - 18, max(G.tox, G.sick), G.tox > G.sick ? L.high : L.low, L);
    chart(c, G, L, x + 30, y + 30, w - 30 - 118, h - 42, false);
    c.direction = 'ltr'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = zc; c.font = '700 17px ' + FONT; var v = C.toFixed(C < 10 ? 1 : 0); c.fillText(v, x + 12, y + 17); var vw = c.measureText(v).width; c.font = '500 10.5px ' + FONT; c.fillStyle = L.mut; c.fillText(P.unit, x + 16 + vw, y + 18.5);
    // the next dose fills up like a capsule
    var q = G.extra ? G.extra / 8 : cl(1 - G.next / 9, 0, 1), cx = x + w - 130, cy = y + 17; c.fillStyle = L.hl; rr(c, cx - 30, cy - 6, 34, 12, 6); c.fill(); c.save(); rr(c, cx - 30, cy - 6, 34, 12, 6); c.clip(); c.fillStyle = A.col; c.fillRect(cx - 30, cy - 6, 34 * q, 12); c.restore(); c.strokeStyle = L.mut; c.lineWidth = 1; rr(c, cx - 30, cy - 6, 34, 12, 6); c.stroke();
    c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = L.mut; c.font = '500 10.5px ' + FONT; c.fillText(G.extra ? 'وقت إضافي' : 'الجرعة الجاي', cx - 36, cy + 0.5);
  }
  function news(c, G, A) {
    var b = G.ban; if (!b) return;
    var L = A.c, k = min(back(b.t / 0.35), 1.2) * (b.max - b.t < 0.25 ? max(0, (b.max - b.t) / 0.25) : 1), y = G.top + 138, w = 348, h = 128;
    c.save(); c.globalAlpha = 0.35 * min(1, b.t * 4); c.fillStyle = A.th === 'light' ? '#fff' : '#000'; c.fillRect(0, G.top + 118, W, G.H); c.globalAlpha = 1;
    c.translate(W / 2, y + h / 2); c.scale(k, k); c.translate(-w / 2, -h / 2); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 24; c.fillStyle = L.hud; rr(c, 0, 0, w, h, 24); c.fill(); c.shadowBlur = 0; c.strokeStyle = L.ok; c.lineWidth = 2; c.stroke();
    c.save(); c.translate(w - 112, 14); patient(c, G.P, { tox: G.tox, sick: G.sick, t: b.t }, A.th); c.restore();
    prop(c, b.p.prop, 40, 50, 1.05, b.t);
    c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = L.tx;
    var words = b.p.t.split('، '), tw = 152; if (words.length > 1) { fit(c, words[0] + '،', '700', 15, tw); c.fillText(words[0] + '،', w - 122, 36); fit(c, words[1], '700', 15, tw); c.fillText(words[1], w - 122, 58); } else { fit(c, b.p.t, '700', 18, tw); c.fillText(b.p.t, w - 122, 48); }
    c.fillStyle = L.mut; var ws = b.p.s.split(' '), ln = '', yy = 82; c.font = '500 13px ' + FONT; ws.forEach(function (q) { if (c.measureText(ln + ' ' + q).width > 196 && ln) { c.fillText(ln, w - 122, yy); ln = q; yy += 20; } else ln = ln ? ln + ' ' + q : q; }); c.fillText(ln, w - 122, yy);
    c.restore();
  }

  function draw(c, G, A, o) {
    var L = A.c, H = G.H, i, e, m, t = G.t, z = G.zone || 0, lowq = o && o.low;
    c.save();
    if (G.shake > 0.01 && !(o && o.still)) c.translate((rnd() - 0.5) * 9 * G.shake, (rnd() - 0.5) * 9 * G.shake);
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, L.bg1); g.addColorStop(0.55, L.bg0); g.addColorStop(1, L.bg1); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
    var fh = 840, fo = (G.cam * 0.3) % fh; for (var fy = -fh + fo; fy < H; fy += fh) c.drawImage(A.far, 0, fy, W, fh);
    if (A.pic) { g = c.createLinearGradient(0, 0, W, 0); var lc = A.th === 'light' ? 'rgba(255,255,255,' : 'rgba(255,125,115,'; g.addColorStop(0.15, lc + '0)'); g.addColorStop(0.5, lc + '.17)'); g.addColorStop(0.85, lc + '0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    // plasma streaks: the flow you ride
    c.strokeStyle = A.th === 'light' ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.07)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (i = 0; i < 16; i++) { var sx = 60 + (i * 97) % 290 + 8 * sin(t + i), sy = (i * 211 + G.cam * (0.75 + (i % 4) * 0.12)) % (H + 80) - 40; c.moveTo(sx, sy); c.lineTo(sx, sy - 22 - (i % 3) * 10); } c.stroke();

    var vis = G.cells.filter(function (q) { return q.y > G.cam - 40 && q.y < G.cam + H + 40; });
    // the lining with its little windows, then the cells
    c.strokeStyle = L.lin; c.lineWidth = 2; c.setLineDash([7, 5]); c.beginPath(); vis.forEach(function (q) { if (!q.e) return; var y = SY(G, q.y), r = q.r + 5.5; if (q.e === 2) { [0, Math.PI].forEach(function (a) { a -= 0.72; c.moveTo(q.x + cos(a) * r, y + sin(a) * r); c.arc(q.x, y, r, a, a + 1.44); }); } else { var a = (q.x < 200 ? 0 : Math.PI) - 0.72; c.moveTo(q.x + cos(a) * r, y + sin(a) * r); c.arc(q.x, y, r, a, a + 1.44); } }); c.stroke(); c.setLineDash([]);
    vis.forEach(function (q) { var y = SY(G, q.y), k = q.r / 27 * (1 + 0.02 * sin(t * 1.4 + q.ph)); c.save(); c.translate(q.x, y); c.scale(k * (1 + q.p * 0.09), k * (1 - q.p * 0.07)); c.rotate(A.pic ? 0.4 * sin(q.a) : q.a); put(c, A.cell[q.v], 0, 0); if (G.rise > 0.05) { c.globalAlpha = G.rise * (0.55 + 0.45 * sin(t * 5 + q.ph)); put(c, A.wake, sin(q.v * 3) * 4, cos(q.v * 2) * 4); c.globalAlpha = 1; } c.restore(); });

    // what the second drug sends around
    if (G.rise > 0.05) for (i = 0; i < 9; i++) { c.globalAlpha = G.rise; put(c, A.ind, (i * 131 + 40 * sin(t + i)) % 340 + 30, H - ((t * 130 + i * 97) % (H + 60)), 0.9 + 0.2 * sin(t * 5 + i)); }
    if (G.inh > 0.03) for (i = 0; i < 7; i++) { c.globalAlpha = min(1, G.inh * 2.2); put(c, A.plug, 60 + (i * 83 + 30 * sin(t * 0.8 + i)) % 280, H - ((t * 62 + i * 149) % (H + 60)), 0.72); }
    c.globalAlpha = 1;

    G.met.forEach(function (q) { c.globalAlpha = cl(1.5 - q.t, 0, 1) * 0.9; c.save(); c.translate(q.x, q.y); c.rotate(q.a); put(c, A.met, 0, 0, 0.85); c.restore(); }); c.globalAlpha = 1;
    G.enz.forEach(function (q) { drawEnz(c, G, A, q); });
    G.rbc.forEach(function (b) { c.save(); c.translate(b.x, b.y); c.rotate(A.pic ? 0.5 * sin(b.a) : b.a); c.scale(1 + b.sq * 0.14, 1 - b.sq * 0.16); put(c, A.pic && b.r > 19 ? A.rbc2 : A.rbc, 0, 0, b.r / 21); c.restore(); });

    // the swarm, with a halo that says where the level is
    var n = G.mol.length, R = 30 + 6 * sqrt(n), zc = z > 0 ? L.high : z < 0 ? L.low : L.ok;
    if (n) { var mx = 0, my = 0; for (i = 0; i < n; i++) { mx += G.mol[i].x; my += G.mol[i].y; } mx /= n; my /= n; G.mx = mx; G.my = my; g = c.createRadialGradient(mx, my, 4, mx, my, R * 1.25); g.addColorStop(0, zc + (A.th === 'light' ? '40' : '55')); g.addColorStop(1, zc + '00'); c.fillStyle = g; c.beginPath(); c.arc(mx, my, R * 1.25, 0, TAU); c.fill(); }
    for (i = 0; i < n; i++) { m = G.mol[i]; var ca = cos(m.a), sa = sin(m.a), s = (1 + m.born * 0.8) * (m.t ? 0.9 : 1) * 15; c.save(); c.transform(ca, sa, -sa, ca, m.x, m.y); c.drawImage(A.mol.c, -s, -s, s * 2, s * 2); c.restore(); }
    G.fx.forEach(function (f) { var q = f.t / 0.5; c.globalAlpha = 1 - q; c.strokeStyle = A.col; c.lineWidth = 2.4 * (1 - q); c.beginPath(); c.arc(f.x, f.y, 5 + 17 * ease(q), 0, TAU); c.stroke(); for (var k = 0; k < 5; k++) { var a = k * 1.257 + f.x; c.beginPath(); c.moveTo(f.x + cos(a) * (6 + 12 * q), f.y + sin(a) * (6 + 12 * q)); c.lineTo(f.x + cos(a) * (9 + 17 * q), f.y + sin(a) * (9 + 17 * q)); c.stroke(); } }); c.globalAlpha = 1;
    if (G.caps) { var q = G.caps, y0 = mix(H + 40, H - 92, ease(q.t / 0.7)); c.globalAlpha = cl((1.9 - q.t) * 1.6, 0, 1); capsule(c, q.x, y0, 1.7 + (q.open ? 0 : 0.1 * sin(q.t * 40)), q.t < 0.75 ? sin(q.t * 18) * 0.16 : 0, q.open ? ease((q.t - 0.75) / 0.5) : 0, A.col, '#FFF8F2'); c.globalAlpha = 1; }

    if (G.up) { var u = G.up, uk = back(u.t / 0.3); c.save(); c.globalAlpha = cl((2.1 - u.t) * 2, 0, 1); c.translate(cl(u.x, 96, W - 96), H - 150 - 46 * ease(u.t / 1.6)); c.scale(uk, uk); c.font = '700 17px ' + FONT; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; var uw = c.measureText('+ حبة جديدة').width + 30; c.fillStyle = L.hud; rr(c, -uw / 2, -18, uw, 36, 18); c.fill(); c.strokeStyle = A.col; c.lineWidth = 2; c.stroke(); c.fillStyle = L.tx; c.fillText('+ حبة جديدة', 0, 0.5); c.restore(); }

    // edges of the picture: calm, or the colour of the danger
    var dz = max(G.tox, G.sick); if (!lowq || dz > 0.15) { g = c.createRadialGradient(200, H * 0.55, H * 0.28, 200, H * 0.55, H * 0.66); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, L.vig); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16); }
    if (dz > 0.08) { c.globalAlpha = cl(dz * (0.5 + 0.3 * sin(t * (5 + dz * 5))), 0, 0.8); g = c.createRadialGradient(200, H * 0.55, H * 0.22, 200, H * 0.55, H * 0.62); var dc = G.tox > G.sick ? L.high : L.low; g.addColorStop(0, dc + '00'); g.addColorStop(1, dc); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16); c.globalAlpha = 1; }
    c.restore();
    g = c.createLinearGradient(0, 0, 0, G.top - 90); g.addColorStop(0, L.bg1); g.addColorStop(0.55, L.bg1 + 'e6'); g.addColorStop(1, L.bg1 + '00'); c.fillStyle = g; c.fillRect(0, 0, W, G.top - 90);
    if (o && o.hint) bubble(c, G, A, o.hint, o.ha);
    hud(c, G, A, G.top - 122);
    news(c, G, A);
  }
  function bubble(c, G, A, txt, al) {   // a short word beside the swarm
    var L = A.c; c.save(); c.globalAlpha = al; c.font = '600 14.5px ' + FONT; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; var w = min(W - 28, c.measureText(txt).width + 30), x = cl(G.mx || G.cx, w / 2 + 12, W - w / 2 - 12), y = max(G.top + 32, (G.my || G.cy) - 92);
    fit(c, txt, '600', 14.5, W - 50); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 12; c.fillStyle = L.hud; rr(c, x - w / 2, y - 18, w, 36, 18); c.fill(); c.shadowBlur = 0; c.strokeStyle = L.hl; c.lineWidth = 1; c.stroke(); c.fillStyle = L.tx; c.fillText(txt, x, y + 0.5); c.restore();
  }
  /*@UI*/
  /* ================= sound (made here, no files) ================= */
  var ac = null, mst = null;
  function audio() { if (!save.snd) return null; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); mst = ac.createGain(); mst.gain.value = 0.55; mst.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
  function tone(f, t0, dur, type, vol, f2) { var a = audio(); if (!a) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(mst); o.start(t); o.stop(t + dur + 0.03); }
  function whoosh(dur, vol, f) { var a = audio(); if (!a) return; var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * sin(i / n * Math.PI); var s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f || 700; q.Q.value = 0.8; g.gain.value = vol; s.connect(q); q.connect(g); g.connect(mst); s.start(); }
  var NOTE = [523, 587, 659, 784, 880], lastEat = 0;
  function sound(k, a) {
    if (k === 'eat') { var now = Date.now(); if (now - lastEat < 70) return; lastEat = now; var f = NOTE[Math.floor(rnd() * 5)]; tone(f * 0.5, 0, 0.09, 'triangle', 0.16, f * 0.3); tone(f * 2, 0.02, 0.05, 'sine', 0.035); }
    else if (k === 'open') { whoosh(0.5, 0.35, 900); [0, 1, 2, 3].forEach(function (i) { tone(NOTE[i], i * 0.05, 0.16, 'sine', 0.06); }); }
    else if (k === 'news') { tone(392, 0, 0.2, 'sine', 0.12); tone(587, 0.12, 0.32, 'sine', 0.12); }
    else if (k === 'sprout') tone(220, 0, 0.16, 'sine', 0.09, 520);
    else if (k === 'plug') { tone(300, 0, 0.1, 'square', 0.035, 120); }
    else if (k === 'zone') { if (a === 0) { tone(659, 0, 0.12, 'sine', 0.08); tone(880, 0.08, 0.2, 'sine', 0.08); } else tone(a > 0 ? 330 : 262, 0, 0.28, 'triangle', 0.12, a > 0 ? 392 : 196); }
    else if (k === 'beat') { tone(70, 0, 0.14, 'sine', a, 42); tone(62, 0.17, 0.13, 'sine', a * 0.75, 38); }
    else if (k === 'end') { if (a === 'win') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.12, 0.4, 'sine', 0.13); }); else { tone(330, 0, 0.5, 'triangle', 0.14, 165); tone(247, 0.25, 0.8, 'triangle', 0.12, 110); } }
  }

  /* ================= screens ================= */
  var save = { snd: 1, best: {}, n: 0, hd: 0 }, root = null, opts = {}, G = null, A = null, raf = 0, paused = false, inp = null, cv = null, cx2 = null, view = {}, auto = '', demo = [], job = null;
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') save = { snd: s.snd === 0 ? 0 : 1, best: s.best && typeof s.best === 'object' ? s.best : {}, n: s.n || 0, hd: s.hd ? 1 : 0, j: s.j && typeof s.j === 'object' ? s.j : null }; } catch (e) { /* first time */ } }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (q) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]; }); };
  var ltr = function (s) { return esc(s).replace(/[A-Za-z0-9][A-Za-z0-9 .'%\/-]*[A-Za-z0-9%]|[A-Za-z0-9]/g, '<bdi dir="ltr">$&</bdi>'); };
  var ic = function (d, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = { x: '<path d="M18 6 6 18M6 6l12 12"/>', pause: '<path d="M9 5v14M15 5v14"/>', on: '<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>', off: '<path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>', play: '<path d="m7 4 13 8-13 8z" fill="currentColor"/>',
    star: '<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor"/>', pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7ZM8.5 8.5l7 7"/>', gut: '<path d="M10 3v5a5 5 0 0 1-4 5 4 4 0 0 0 1 8h4a8 8 0 0 0 8-8V9a4 4 0 0 0-6-3.5"/>', liver: '<path d="M3 9c0-3 3-5 8-5h7c3 0 4 2 3 5-1 4-5 5-8 6-3 1-4 5-7 5-2 0-3-5-3-11ZM13 4v6"/>', blood: '<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.500 10 12 3 12 3Z"/>', kidney: '<path d="M14 3C5 2 5 22 14 21c5-1 4-6 1-9 3-3 4-8-1-9Z"/>' };
  // the whole trip. A stage is open when it has an engine in STG: { newGame, step, draw, makeArt, bot, chart, line, coach }
  var KIT = { cutOrg: cutOrg, W: W, last: last, cl: cl, mix: mix, ease: ease, back: back, rr: rr, shade: shade, mixc: mixc, sprite: sprite, put: put, capsule: capsule, patient: patient, news: news, bubble: bubble, organ: organ, blob: blob, newCanvas: function (w, h) { return newCanvas(w, h); }, PAL: PAL, FONT: FONT };
  var STG = { liver: { list: D.list, lead: 'إنت الدوا. سوق جزيئاتك بالكبد، وخلّي مستواك بدم المريض جوّا الشريط الآمن.', tip: 'فوق الشريط: قرّب من الإنزيمات عشان تاكل منك. تحته: اهرب منها. كريات الدم الحمرا بتخبّيك، وإذا رفعت إصبعك بتتفرّق الجزيئات وبتصير أسهل للأكل.',
    E: { newGame: newGame, step: step, draw: draw, makeArt: makeArt, bot: bot, chart: chart, line: function (G) { return 'جوّا النافذة <b>' + G.pct + '%</b> من الوقت'; } } } };
  if (window.PD_TRIP_GUT && D.gut) STG.gut = { list: D.gut, lead: 'إنت الكبسولة. طير من فوق الحمض لبوابة المعدة، وبعدها رش جزيئاتك عالزغابات لتوصل الدم.', tip: 'بالمعدة اسحب لورا واترك لتطير. الأكل بيغرق إذا طوّلت عليه. بالأمعاء اضغط وحرّك إصبعك عالزغابات: كل وحدة بتاخد 4 جزيئات بس.', E: window.PD_TRIP_GUT(KIT) };
  if (window.PD_TRIP_BLOOD && D.blood) STG.blood = { list: D.blood, lead: 'إنت جزيء واحد. لف شكلك لتركب بالمستقبل، قبل ما يمسكك الألبومين أو تسحبك الكلية.', tip: 'اسحب يمين وشمال لتلف الجزيء. لما أشكاله التلاتة تيجي فوق محلّاتها بتصير الدايرة خضرا: اترك إصبعك لينزل. إذا مسكك الألبومين لف بسرعة.', E: window.PD_TRIP_BLOOD(KIT) };
  if (window.PD_TRIP_KIDNEY && D.kidney) STG.kidney = { list: D.kidney, lead: 'الدوا وصل الكلية. ارسم بإصبعك حيطان: يا بتطلّعه بالبول، يا بترجّعه للدم.', tip: 'الأبواب عالجوانب بترجّع الدوا للدم. المستوى عالي؟ سكّرها بخط. قليل؟ ميّل الخط على باب. كل خط بيختفي بعد 4 ثواني.', E: window.PD_TRIP_KIDNEY(KIT) };
  if (window.PD_TRIP_PILL && D.pill) STG.pill = { list: D.pill, lead: 'قبل الرحلة لازم تنعمل الحبة: اخلط، اكبس، غلّف، وشوف كيف بتطلّع الدوا.', tip: 'الشكل المظلّل فوق هو المطلوب: متى وقدّيش يطلع الدوا. gel بيبطّئ، disintegrant بيسرّع، والغلاف بيستنى الأمعاء.', E: window.PD_TRIP_PILL(KIT) };
  var cur = STG.pill ? 'pill' : 'liver', E = STG[cur].E;
  var STAGES = [['pill', 'التجهيز'], ['gut', 'المعدة والأمعاء'], ['liver', 'الكبد'], ['blood', 'الدم والمستقبل'], ['kidney', 'الكلية']];
  var css = 'body.pdt-on .pd-dk-fab{display:none}.pdt{position:fixed;inset:0;z-index:120;overflow:hidden;font-family:"Readex Pro",system-ui,sans-serif;direction:rtl;color:var(--pd-text);background:var(--pd-bg);--ok:var(--pd-accent)}'
    + '.pdt *{box-sizing:border-box}.pdt button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.pdt svg{flex:none}'
    + '.pdt-pg{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 12px) 16px calc(env(safe-area-inset-bottom) + 20px)}'
    + '.pdt-in{max-width:520px;margin:0 auto;display:flex;flex-direction:column;gap:14px}'
    + '.pdt-top{display:flex;align-items:center;gap:10px}.pdt-top b{flex:1;font-size:22px}'
    + '.pdt-ib{width:44px;height:44px;border-radius:50%;border:1px solid var(--pd-line-2);background:var(--pd-bg-2);display:grid;place-items:center;flex:none;padding:0}'
    + '.pdt-lead{font-size:15px;line-height:1.8;color:var(--pd-muted);margin:0}'
    + '.pdt-map{display:flex;align-items:flex-start;padding:14px 8px;border-radius:20px;background:var(--pd-bg-2);border:1px solid var(--pd-line)}'
    + '.pdt-st{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;position:relative;font-size:11.5px;text-align:center;color:var(--pd-muted)}.pdt-st i{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;border:1.5px dashed var(--pd-line-2);background:var(--pd-bg);position:relative;z-index:1}'
    + '.pdt-st+.pdt-st:before{content:"";position:absolute;top:20px;inset-inline-start:-50%;width:100%;border-top:2px dashed var(--pd-line-2)}.pdt-st.on{color:var(--pd-text);font-weight:700}button.pdt-st{font-size:11.5px;border:0;background:none;padding:0;min-height:64px}.pdt-st.op i{border:2px solid var(--pd-cta);color:var(--pd-cta)}.pdt-st.on i{border:0;background:var(--pd-cta);color:var(--pd-cta-ink);box-shadow:0 0 0 5px color-mix(in srgb,var(--pd-cta) 22%,transparent)}'
    + '.pdt-c{display:flex;align-items:center;gap:12px;width:100%;text-align:start;padding:12px;border-radius:22px;background:var(--pd-bg-2);border:1px solid var(--pd-line-2);transition:transform .15s}.pdt-c:active{transform:scale(.98)}'
    + '.pdt-c canvas{width:88px;height:88px;border-radius:18px;flex:none}.pdt-c .t{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.pdt-c .t b{font-size:17px}.pdt-c .t span{font-size:13px;color:var(--pd-muted);line-height:1.6}.pdt-c .t em{font-style:normal;font-weight:700;font-size:14px;color:var(--ok)}'
    + '.pdt-go{width:46px;height:46px;border-radius:50%;background:var(--pd-cta);color:var(--pd-cta-ink);display:grid;place-items:center;flex:none}'
    + '.pdt-ss{display:inline-flex;gap:2px;color:var(--pd-line-2)}.pdt-ss .y{color:#F5B82E}'
    + '.pdt-stage{position:absolute;inset:0;margin:0 auto;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}.pdt-stage canvas{display:block;width:100%;height:100%}'
    + '.pdt-bar{position:absolute;top:env(safe-area-inset-top);left:0;right:0;height:56px;padding:0 10px;display:flex;align-items:center;gap:8px}.pdt-bar div{flex:1;min-width:0;text-align:center;line-height:1.35;font-size:12px;color:var(--pd-muted)}.pdt-bar div b{display:block;font-size:16px;color:var(--pd-text)}'
    + '.pdt-ov{position:absolute;inset:0;overflow:auto;display:flex;padding:16px;background:color-mix(in srgb,var(--pd-bg) 72%,transparent);animation:pdtF .3s ease both}@keyframes pdtF{from{opacity:0}}'
    + '.pdt-box{margin:auto;width:100%;max-width:440px;padding:18px;border-radius:26px;background:var(--pd-bg-2);border:1px solid var(--pd-line-2);box-shadow:0 24px 60px -20px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:12px;animation:pdtU .4s cubic-bezier(.2,.9,.3,1.2) both}@keyframes pdtU{from{transform:translateY(26px) scale(.97);opacity:0}}'
    + '.pdt-hd{display:flex;gap:12px;align-items:center}.pdt-hd canvas{width:92px;height:92px;border-radius:18px;flex:none}.pdt-hd h3{margin:0 0 4px;font-size:19px;line-height:1.5}.pdt-hd p{margin:0;font-size:13.5px;line-height:1.7;color:var(--pd-muted)}'
    + '.pdt-row{display:flex;align-items:center;justify-content:space-between;font-size:14px}.pdt-row b{font-size:17px}.pdt-box .cur{width:100%;display:block;direction:ltr}'
    + '.pdt-why{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:9px}.pdt-why li{display:flex;gap:9px;font-size:13.5px;line-height:1.75}.pdt-why i{width:22px;height:22px;margin-top:2px;border-radius:50%;flex:none;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:12px;background:var(--pd-cta);color:var(--pd-cta-ink)}'
    + '.pdt-real{padding:11px 13px;border-radius:16px;font-size:13.5px;line-height:1.75;background:color-mix(in srgb,var(--pd-accent) 12%,transparent)}'
    + '.pdt-src{font-size:12px;color:var(--pd-muted)}.pdt-src a{color:inherit;text-decoration:underline;display:inline-block;padding:6px 4px}'
    + '.pdt-b{display:flex;gap:10px}.pdt-b button{flex:1;min-height:50px;border-radius:16px;font-weight:700;font-size:15px;border:1px solid var(--pd-line-2);background:transparent}.pdt-b button.p{border:0;background:var(--pd-cta);color:var(--pd-cta-ink)}';
  // the full journey borrows the shell: start(P, job) plays a round of its own patient, and job.tick / job.ended take the place of the end card
  var JN = window.PD_TRIP_JOURNEY && D.journey ? window.PD_TRIP_JOURNEY(KIT, { D: D, STG: STG, STAGES: STAGES, I: I, save: function () { return save; }, keep: keep, root: function () { return root; }, auto: function () { return auto; },
    start: function (stage, P, j) { cur = stage; E = STG[stage].E; start(P, j); }, menu: function () { menu(); }, stop: function () { stop(); G = null; job = null; }, wire: function () { wire(); }, portraits: function (l) { portraits(l); }, theme: theme, sound: function (k, a) { sound(k, a); }, ic: ic, ltr: ltr, esc: esc, stars: function (n, s) { return stars(n, s); } }) : null;
  css += JN ? JN.css : '';
  var stars = function (n, s) { var h = ''; for (var i = 0; i < 3; i++) h += '<span class="' + (i < n ? 'y' : '') + '">' + ic(I.star, s || 17) + '</span>'; return '<span class="pdt-ss" role="img" aria-label="' + n + ' من 3 نجوم">' + h + '</span>'; };
  var sndBtn = function () { return '<button class="pdt-ib" data-snd aria-label="الصوت">' + ic(save.snd ? I.on : I.off) + '</button>'; };

  function stop() { cancelAnimationFrame(raf); raf = 0; demo = []; }
  function wire() {
    root.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { close(); if (opts.onClose) opts.onClose(); }; });
    root.querySelectorAll('[data-menu]').forEach(function (b) { b.onclick = menu; });
    root.querySelectorAll('[data-snd]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); save.snd = save.snd ? 0 : 1; keep(); b.innerHTML = ic(save.snd ? I.on : I.off); if (save.snd) sound('zone', 0); }; });
    root.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { audio(); play(b.getAttribute('data-p')); }; });
    root.querySelectorAll('[data-st]').forEach(function (b) { b.onclick = function () { cur = b.getAttribute('data-st'); E = STG[cur].E; menu(); }; });
    if (JN) JN.wire();
  }
  // the portraits on the menu and the end card are alive
  function portraits(list) {
    demo = list.filter(function (q) { return q.el; }); demo.forEach(function (q) { q.el.width = q.el.height = 200; });
    var t0 = performance.now(), th = theme();
    (function go(now) { if (!demo.length || !root) return; raf = requestAnimationFrame(go); demo.forEach(function (q) { var c = q.el.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 100, 100); patient(c, q.p, { tox: q.tox || 0, sick: q.sick || 0, t: (now - t0) / 1000 + q.d }, th); }); })(t0);
  }
  function menu() {
    stop(); G = null; job = null;
    root.innerHTML = '<div class="pdt-pg"><div class="pdt-in"><div class="pdt-top"><button class="pdt-ib" data-x aria-label="رجوع">' + ic(I.x) + '</button><b>رحلة حبّة</b>' + sndBtn() + '</div>'
      + (JN ? JN.card() + '<p class="pdt-lead pdt-or">أو تدرّب على مرحلة لحالها:</p>' : '')
      + '<div class="pdt-map">' + STAGES.map(function (s) { return STG[s[0]] ? '<button class="pdt-st' + (s[0] === cur ? ' on' : ' op') + '" data-st="' + s[0] + '"' + (s[0] === cur ? ' aria-current="true"' : '') + '><i>' + ic(I[s[0]]) + '</i>' + s[1] + '</button>' : '<div class="pdt-st"><i>' + ic(I[s[0]]) + '</i>' + s[1] + '<small>قريباً</small></div>'; }).join('') + '</div><p class="pdt-lead">' + STG[cur].lead + '</p>'
      + STG[cur].list.map(function (p) { var b = save.best[p.id]; return '<button class="pdt-c" data-p="' + p.id + '"><canvas data-c="' + p.id + '"></canvas><span class="t"><b>' + esc(p.who) + '، ' + p.age + '</b><span>' + ltr(p.job) + '</span><em><bdi dir="ltr">' + p.drug + '</bdi></em>' + (b ? '<span>' + stars(b.s) + ' ' + b.p + '%</span>' : '') + '</span><span class="pdt-go">' + ic(I.play) + '</span></button>'; }).join('')
      + '</div></div>';
    wire(); portraits(STG[cur].list.map(function (p, i) { return { el: root.querySelector('[data-c="' + p.id + '"]'), p: p, d: i * 1.7 }; }).concat(JN ? JN.faces() : []));
  }

  function size() {
    if (!cv || !G) return;
    var box = root.getBoundingClientRect(), w = min(box.width, box.height * 0.72, 620), h = box.height, s = w / W;
    cv.parentNode.style.width = w + 'px'; view.s = s; view.q = view.q || min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * view.q); cv.height = Math.round(h * view.q);
    var nh = h / s, safe = parseFloat(getComputedStyle(root.querySelector('.pdt-bar')).top) || 0; G.cy += nh - G.H; G.mol.forEach(function (m) { m.y += nh - G.H; }); G.H = nh; G.top = (56 + safe) / s + 120;
    A = E.makeArt(G.P, s * view.q, theme());
  }
  function play(id) {
    Object.keys(STG).forEach(function (k) { if (STG[k].list.some(function (p) { return p.id === id; })) { cur = k; E = STG[k].E; } }); var P = STG[cur].list.find(function (p) { return p.id === id; }) || STG[cur].list[0];
    start(P);
  }
  function start(P, j) {
    stop(); job = j || null;
    root.innerHTML = '<div class="pdt-stage"><canvas aria-label="اسحب بإصبعك لتسوق الدوا"></canvas><div class="pdt-bar"><button class="pdt-ib" data-menu aria-label="رجوع">' + ic(I.x) + '</button><div><b><bdi dir="ltr">' + P.drug + '</bdi></b>' + esc(job ? job.name : P.who) + '</div>' + sndBtn() + '<button class="pdt-ib" data-pause aria-label="وقّف">' + ic(I.pause) + '</button></div></div>';
    wire(); root.querySelector('[data-pause]').onclick = function () { pause(true); };
    cv = root.querySelector('canvas'); cx2 = cv.getContext('2d'); G = E.newGame(P, 820); inp = { dx: 0, dy: 0, kx: 0, ky: 0, down: false, tap: false }; size(); G.cy = G.H * 0.68; paused = false;
    var px = 0, py = 0, pid = null, moved = 0;
    function at(e) { var b = cv.getBoundingClientRect(); inp.px = (e.clientX - b.left) / view.s; inp.py = (e.clientY - b.top) / view.s; }
    cv.onpointerdown = function (e) { audio(); pid = e.pointerId; px = e.clientX; py = e.clientY; at(e); inp.down = true; inp.tap = true; try { cv.setPointerCapture(pid); } catch (x) { /* fine */ } };
    cv.onpointermove = function (e) { if (e.pointerId !== pid) return; at(e); var dx = (e.clientX - px) / view.s * 1.25, dy = (e.clientY - py) / view.s * 1.25; px = e.clientX; py = e.clientY; inp.dx += dx; inp.dy += dy; moved += abs(dx) + abs(dy); };
    cv.onpointerup = cv.onpointercancel = function (e) { if (e.pointerId === pid) { pid = null; inp.down = false; } };
    var last = performance.now(), slow = 0, beat = 0, hint = { k: '', t: 0, n: {}, a: 0 }, f = 0, first = save.n < 2, still = document.documentElement.classList.contains('pd-lowpower');
    function tell(k, txt, secs) { if (hint.n[k] || hint.t > 0) return; hint.n[k] = 1; hint.txt = txt; hint.t = secs || 3.2; }
    (function loop(now) {
      if (!root || !G || G.P !== P) return; raf = requestAnimationFrame(loop);
      var ms = now - last; last = now; if (paused) return;
      if (ms > 24 && ms < 200) slow++; else if (slow) slow -= 0.5; if (slow > 50 && view.q > 1) { view.q = max(1, view.q - 0.35); slow = 0; still = true; size(); }   // a slower phone gets a lighter picture
      if (A.th !== theme()) size();
      if (job && !G.over && job.tick(G)) return;   // a question is on the screen
      var dt = min(0.05, ms / 1000); if (auto && !(f++ % 8)) E.bot(G, auto, inp);
      for (var left = dt; left > 1e-4; left -= 1 / 60) E.step(G, min(left, 1 / 60), inp);
      G.shake *= 1 - min(1, dt * 5); var dz = max(G.tox, G.sick);
      G.ev.forEach(function (q) { sound(q[0], q[1]); if (q[0] === 'zone' && q[1]) G.shake = 0.35; if (q[0] === 'end' && q[1] !== 'win') G.shake = 1; if ((q[0] === 'end' || (q[0] === 'zone' && q[1])) && navigator.vibrate) try { navigator.vibrate(q[0] === 'end' ? 120 : 35); } catch (x) { /* not allowed */ } }); G.ev.length = 0;
      beat -= dt * G.ts; if (beat <= 0 && !G.over) { beat = 1.05 - dz * 0.6; sound('beat', 0.07 + dz * 0.25); }
      if (G.part !== hint.part) { hint.part = G.part; hint.t = 0; }   // the part before's word goes with it
      if (G.extra && !hint.n.late) { hint.t = 0; tell('late', 'رجّع المستوى للشريط', 8); }
      // the coach: a few short words, only while they are new
      if (!G.ban && !G.over && E.coach) { if (job ? !(save.j && save.j.best) : !save.best[P.id]) E.coach(G, tell); }
      else if (!G.ban && !G.over) {
        if (first && G.t > 0.2 && moved < 50 && !auto) tell('drag', 'اسحب بإصبعك وين ما كان، والجزيئات بتلحقك', 4);
        if (!save.hd && G.up) { if (!hint.n.dose) { hint.t = 0; tell('dose', 'المريض بياخد حبة كل 9 ثواني، فالمستوى بيطلع', 4.5); save.hd = 1; keep(); } }
        if (first && G.eaten > 0) tell('eat', 'هاد ' + P.iso + '، الإنزيم اللي بياكل من دواك', 3.2);
        if (G.zone > 0) tell('hi', 'عالي! خلّي الإنزيمات تاكل منك', 3); if (G.zone < 0) tell('lo', 'قليل! ابعد عن الإنزيمات', 3);
        if (G.ph === 2 && P.ph[2].inh && G.zone > 0 && G.inh > 0.3) tell('plug', 'دوّر على إنزيم فمه فاضي', 3);
      }
      if (hint.t > 0) hint.t -= dt; hint.a += ((hint.t > 0 ? 1 : 0) - hint.a) * min(1, dt * 8);
      cx2.setTransform(view.s * view.q, 0, 0, view.s * view.q, 0, 0); E.draw(cx2, G, A, { low: still, still: still, hint: hint.a > 0.02 ? hint.txt : '', ha: hint.a });
      if (G.over && G.overT > 1.3) { cancelAnimationFrame(raf); ended(); }
    })(last);
  }
  function pause(v) {
    if (!G || G.over || v === paused) return; paused = v; var o = root.querySelector('.pdt-ov:not(.pdt-q)'); if (o) o.remove();
    if (v) { o = document.createElement('div'); o.className = 'pdt-ov'; o.innerHTML = '<div class="pdt-box"><div class="pdt-hd"><div><h3>وقفة قصيرة</h3><p>' + STG[cur].tip + '</p></div></div><div class="pdt-b"><button class="p" data-r>كمّل</button><button data-menu>' + (job ? 'القائمة' : 'المرضى') + '</button></div></div>'; root.firstChild.appendChild(o); wire(); o.querySelector('[data-r]').onclick = function () { pause(false); }; }
  }
  function ended() {
    if (job) return job.ended(G);
    var P = G.P, how = G.over, r = how === 'late' ? { t: 'خلصت الجولة والمستوى لسا ' + (G.late > 0 ? 'عالي' : 'قليل'), s: 'ضل ' + (G.late > 0 ? 'فوق' : 'تحت') + ' الشريط حتى بعد الوقت الإضافي.' } : P[how], old = save.best[P.id], li = STG[cur].list, nx = li[li.indexOf(P) + 1], st = STAGES[STAGES.findIndex(function (s) { return s[0] === cur; }) + 1];
    if (!auto) { save.n++; if (G.stars && (!old || G.stars > old.s || (G.stars === old.s && G.pct > old.p))) save.best[P.id] = { s: G.stars, p: G.pct }; keep(); }
    var o = document.createElement('div'); o.className = 'pdt-ov';
    o.innerHTML = '<div class="pdt-box"><div class="pdt-hd"><canvas data-c></canvas><div><h3>' + esc(r.t) + '</h3><p>' + ltr(r.s) + '</p></div></div>'
      + '<div class="pdt-row"><span>' + E.line(G) + '</span>' + stars(G.stars, 24) + '</div><canvas class="cur"></canvas>'
      + '<ol class="pdt-why">' + P.ph.slice(0, G.ph + 1).map(function (q, k) { return '<li><i>' + (k + 1) + '</i><span>' + ltr(q.why) + '</span></li>'; }).join('') + '</ol>'
      + '<div class="pdt-real">' + ltr(P.real) + '</div>'
      + '<div class="pdt-b"><button class="p" ' + (how !== 'win' ? 'data-p="' + P.id + '">جرّب كمان مرة' : nx ? 'data-p="' + nx.id + '">المريض الجاي' : st ? 'data-st="' + st[0] + '">المرحلة الجاي: ' + st[1] : 'data-menu>كل المراحل') + '</button><button ' + (how === 'win' ? 'data-p="' + P.id + '">أعد الجولة' : 'data-menu>المرضى') + '</button></div>'
      + '<div class="pdt-src">المصادر: <a href="' + esc(P.src) + '" target="_blank" rel="noopener">نشرة <bdi dir="ltr">' + P.drug + '</bdi></a>' + (P.src2 ? ' · <a href="' + esc(P.src2[0]) + '" target="_blank" rel="noopener">' + ltr(P.src2[1]) + '</a>' : '') + (cur !== 'liver' ? '' : ' · <a href="' + esc(D.fda) + '" target="_blank" rel="noopener">جدول <bdi dir="ltr">FDA</bdi> للـ <bdi dir="ltr">CYP</bdi></a>') + '</div></div>';
    root.firstChild.appendChild(o); wire();
    var c = o.querySelector('.cur'), w = o.querySelector('.pdt-box').clientWidth - 36, x = c.getContext('2d'); c.width = w * 2; c.height = 300; c.style.height = '150px'; x.scale(2, 2); E.chart(x, G, PAL[theme()], 30, 8, w - 40, 118, true);
    portraits([{ el: o.querySelector('[data-c]'), p: P, d: 0, tox: how === 'high' ? 0.95 : G.late > 0 ? 0.5 : 0, sick: how === 'low' ? 0.95 : G.late < 0 ? 0.5 : 0 }]);
  }

  var KEYS = { ArrowLeft: ['kx', -1], ArrowRight: ['kx', 1], ArrowUp: ['ky', -1], ArrowDown: ['ky', 1] };
  function onKey(e) { if (!G || !inp) return; var k = KEYS[e.key]; if (k) { e.preventDefault(); if (e.type === 'keydown') { inp[k[0]] = k[1]; inp.tap = true; } else if (inp[k[0]] === k[1]) inp[k[0]] = 0; inp.down = !!(inp.kx || inp.ky); } else if (e.type === 'keydown' && (e.key === 'p' || e.key === 'Escape')) pause(!paused); }
  function onHide() { if (document.hidden) pause(true); }
  function open(o) {
    opts = o || {}; load();
    if (!document.getElementById('pdt-css')) { var s = document.createElement('style'); s.id = 'pdt-css'; s.textContent = css; document.head.appendChild(s); }
    if (root) close();
    root = document.createElement('div'); root.className = 'pdt'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'رحلة حبّة'); document.body.appendChild(root); document.body.style.overflow = 'hidden'; document.body.classList.add('pdt-on');
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey); window.addEventListener('resize', size); document.addEventListener('visibilitychange', onHide);
    var q = new URLSearchParams(location.search), p = q.get('p'); auto = opts.test && /^(good|flee|feed)$/.test(q.get('bot') || '') ? q.get('bot') : '';
    if (p === 'journey' && JN) return JN.play();
    if (p && Object.keys(STG).some(function (k) { return STG[k].list.some(function (z) { return z.id === p; }); })) play(p); else menu();
  }
  function close() {
    if (!root) return; stop(); G = null; window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.removeEventListener('resize', size); document.removeEventListener('visibilitychange', onHide);
    root.remove(); root = null; document.body.style.overflow = ''; document.body.classList.remove('pdt-on');
  }
  window.pdMini = window.pdMini || {};
  window.pdMini.trip = { open: open, close: close };
})();
