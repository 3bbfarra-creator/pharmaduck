/* «رحلة حبّة», the short stages of a journey (owner, 2027-01-02: one drug per journey, one way of playing). Loaded before trip.js, which passes its tools in K.
   Everywhere the student drags the swarm, as in the liver; each organ has one trick:
     pill   = the whole tablet in the stomach: pass through the gap of every contraction, a knock breaks some of it off
     gut    = villi: each takes CAP molecules, so visit many of them
     blood  = the target: touch PDE III, keep away from adenosine receptors; his airway opens with what is held
     kidney = a winding tubule: keep off the doors that take molecules back to the blood
   K.swim(kind) is a round of the same shape as the other engines. G.gate (trip-journey.js) = a decision is open: the world waits, the swarm still moves.
   G.curve = [[0..1 of the stage, 0..100]]. Every number here is the game's own. */
window.PD_TRIP_SWIM = function (K, ring) {
  'use strict';
  var W = K.W, TAU = Math.PI * 2, GA = 2.39996, CAP = 3, CONC = 100 / 40;   // 40 molecules = the whole tablet
  var cl = K.cl, mix = K.mix, ease = K.ease, rr = K.rr, shade = K.shade, rnd = Math.random, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, sqrt = Math.sqrt;
  var say = function (G, k, a) { G.ev.push([k, a]); };
  var V = { pill: 150, gut: 118, blood: 125, kidney: 135 }, GAP = { pill: 300, gut: 88, blood: 118, kidney: 150 };
  var TIP = { pill: 'اسحب الحبة ومرّقها من الفتحة. كل خبطة بتكسر منها شوي.', gut: 'اسحب جزيئاتك عالزغابات. كل وحدة بتاخد ' + CAP + ' بس، فلفّ عليهم كلهم.', blood: 'قرّب من PDE III، وابعد عن Adenosine.', kidney: 'خلّيك بنص الأنبوب، وابعد عن الأبواب الحمرا.' };
  // what the curve should do at x (0..1): [from, to]
  function goal(G, x) { return G.kind === 'pill' ? [0, 12 + 18 * x] : G.kind === 'gut' ? [66 * x * G.n0 / 40, 100] : G.kind === 'blood' ? [50, 100] : [72 * max(0, x - 0.15), 100]; }
  function half(G, y, s) { return G.kind === 'kidney' ? 200 + 58 * sin((y - G.cam) / 120) + s * 98 : 200 + s * 172; }   // the wall at height y

  function swim(kind) {
    function newGame(P, H) {
      var G = { P: P, kind: kind, H: H, top: 176, t: 0, ts: 1, ph: 0, cam: 0, cx: 200, cy: H * 0.68, mol: [], it: [], left: 0, fx: [], ev: [], curve: [], cs: 0, v: 0, n0: kind === 'kidney' ? 40 : kind === 'blood' ? P.ph[0].stock : P.n || 0,
        tox: 0, sick: 0, shake: 0, over: null, ban: { t: 0, max: 3, p: P.ph[0], i: 0 }, q: P.ph[0], inW: 0, all: 0, hits: 0, got: 0, bad: 0, occ: P.start || 0, occ2: 0, tight: 0, mx: 200, my: H * 0.68, side: 1, k: 0, air: 1 };
      for (var i = 0; i < G.n0; i++) add(G, 200 + (rnd() - 0.5) * 80, G.cy + (rnd() - 0.5) * 80, kind === 'kidney' && i % 10 > 0);   // about one in ten leaves unchanged
      if (kind === 'gut') for (i = 4; i--;) { spawn(G); G.it[G.it.length - 1].y = 18 + i * GAP.gut; }   // the gut is not empty when it opens
      say(G, 'news', 0); return G;
    }
    function add(G, x, y, met) { G.mol.push({ x: x, y: y, vx: 0, vy: 0, k: 0.75 + rnd() * 0.5, a: rnd() * 6, va: (rnd() - 0.5) * 2.4, w: rnd() * 6, met: met }); }
    function spawn(G) {
      var k = G.k++, s = G.side = k % 5 === 3 ? G.side : -G.side, o = { y: -70, s: s, t: 0, n: 0, v: k };
      if (kind === 'pill') { o.gx = cl(200 + s * (50 + rnd() * 70), 90, 310); o.y = -90; }
      if (kind === 'gut') { o.food = G.far && k % 3 === 1; o.l = 84 + 22 * rnd(); }
      if (kind === 'blood') { o.b2 = rnd() < (G.q.b2 || 0.2) && k > 1; o.x = 200 + s * (72 + 46 * rnd()); }
      G.it.push(o);
    }
    function burst(G, x, y, c) { for (var i = 0; i < 9; i++) G.fx.push({ x: x, y: y, a: i * 0.7, t: 0, c: c }); }

    function step(G, dt, inp) {
      var P = G.P, i, j, m, o, dx, dy, d, raw = dt, T = P.T;
      if (G.ban) { G.ban.t += dt; G.ts += (0.05 - G.ts) * min(1, dt * 8); if (G.ban.t > G.ban.max || (inp.tap && G.ban.t > 0.8)) G.ban = null; }
      else if (G.over) G.ts += (0.12 - G.ts) * min(1, dt * 3); else G.ts += (1 - G.ts) * min(1, dt * 5);
      inp.tap = false; dt *= G.ts; var w = G.gate ? dt * 0.1 : dt; G.t += w; if (G.over) G.overT += raw;
      var v = V[kind] * (1 + 0.2 * min(1, G.t / T)) * w; G.cam += v; G.left -= v;
      var x = min(1, G.t / T), last = (T - G.t) * V[kind] < G.H * 0.5;   // nothing new comes that could not be reached
      if (G.left <= 0 && !G.over) { G.left += GAP[kind] * (kind === 'gut' && G.far ? 1.2 : kind === 'pill' ? 1 - 0.18 * x : 1); if (!last) spawn(G); }
      if (!G.over) { G.cx += inp.dx + (inp.kx || 0) * 270 * dt; G.cy += inp.dy + (inp.ky || 0) * 270 * dt; } inp.dx = inp.dy = 0;
      G.cx = cl(G.cx, 50, W - 50); G.cy = cl(G.cy, G.top + 70, G.H - 70); G.tight += ((inp.down ? 1 : 0) - G.tight) * min(1, dt * 5);

      var wt = dt; if (G.ban) dt = raw;   // it still gathers while a card is read
      /* the swarm: seats like a sunflower's, a spring to each */
      var n = G.mol.length, r0 = G.tab ? 46 : 0, sp = mix(9, 6.6, G.tight), vx0 = (G.px === undefined ? 0 : G.cx - G.px); G.px = G.cx; G.lean = mix(G.lean || 0, cl(vx0 / max(dt, 0.004) / 500, -0.5, 0.5), min(1, dt * 8));
      G.mx += (G.cx - G.mx) * min(1, dt * 14); G.my += (G.cy - G.my) * min(1, dt * 14);
      for (i = 0; i < n; i++) {
        m = G.mol[i]; var ro = r0 + sp * sqrt(i + 0.4), an = i * GA + G.cam * 0.002, tx = G.cx + cos(an) * ro + 4 * sin(G.cam * 0.012 + m.w), ty = G.cy + sin(an) * ro * 1.08 + 4 * cos(G.cam * 0.01 + m.w * 2), kk = 30 + 16 * G.tight;
        dx = tx - m.x; dy = ty - m.y; d = sqrt(dx * dx + dy * dy); var lim = d > 130 ? 130 / d : 1; m.vx += (dx * lim * kk * m.k - m.vx * 8.5) * dt; m.vy += (dy * lim * kk * m.k - m.vy * 8.5) * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.va * dt;
        m.x = cl(m.x, half(G, m.y, -1) + 9, half(G, m.y, 1) - 9); m.y = cl(m.y, 20, G.H - 12);
      }
      dt = wt;
      /* what comes down to it */
      for (i = G.it.length; i--;) {
        o = G.it[i]; o.y += v; o.t += dt; if (o.hit) o.hit += dt; if (o.y > G.H + 110) { G.it.splice(i, 1); continue; }
        if (G.over || G.gate || G.ban) continue;
        if (kind === 'pill') {   // a ring of the stomach's own muscle; 62 = half of its opening
          if (!o.hit && abs(o.y - G.my) < 34 && abs(G.mx - o.gx) > 62 - (G.tab ? 26 : 14)) { o.hit = 0.001; G.hits++; G.shake = 0.5; say(G, 'zone', -1); burst(G, G.mx + (G.mx > o.gx ? 30 : -30), G.my, 1); G.cx = mix(G.cx, o.gx, 0.6); if (G.tab) { G.knock = (G.knock || 0) + 6; for (j = 0; j < 2; j++) add(G, G.mx, G.my); } }
        } else if (kind === 'gut' && !o.food && o.n < CAP && o.y > G.top - 20) {
          tx = o.s < 0 ? 28 + o.l : W - 28 - o.l; o.cd = (o.cd || 0) - dt;
          if (o.cd <= 0) for (j = G.mol.length; j--;) { m = G.mol[j]; if (abs(m.x - tx) < 30 && abs(m.y - o.y) < 30) { G.mol.splice(j, 1); o.n++; o.hit = 0.001; o.cd = 0.1; G.got++; say(G, 'eat'); G.fx.push({ k: 'in', x: m.x, y: m.y, tx: tx - -o.s * 60, o: o, t: 0 }); break; } }
        } else if (kind === 'blood' && !o.hit && o.y > G.top - 30) {
          for (j = G.mol.length; j--;) { m = G.mol[j]; dx = m.x - o.x; dy = m.y - o.y; if (dx * dx + dy * dy < 38 * 38) { G.mol.splice(j, 1); o.hit = 0.001; G.got++; if (o.b2) { G.bad++; G.occ2 = min(100, G.occ2 + 30); G.shake = 0.3; say(G, 'zone', 1); } else { G.occ = min(100, G.occ + (G.q.gain || 15)); say(G, 'open'); } burst(G, o.x, o.y, o.b2); break; } }
        } else if (kind === 'kidney') {
          tx = half(G, o.y, o.s);
          for (j = G.mol.length; j--;) { m = G.mol[j]; dx = tx - m.x; dy = o.y - m.y; d = sqrt(dx * dx + dy * dy); var reach = 74 * G.q.pull; if (d < reach) { m.vx += dx / d * 1500 * (1 - d / reach) * dt; m.vy += dy / d * 1500 * (1 - d / reach) * dt; if (d < 22) { G.mol.splice(j, 1); G.bad++; o.hit = 0.001; say(G, 'plug'); G.fx.push({ k: 'in', x: m.x, y: m.y, tx: tx + o.s * 60, o: o, t: 0, met: m.met }); } } }
        }
      }
      for (i = G.fx.length; i--;) { G.fx[i].t += dt; if (G.fx[i].t > 0.6) G.fx.splice(i, 1); }
      if (G.over || G.gate) return;

      /* the number of this stage, and how he is */
      if (kind === 'pill') { if (!G.tab && !G.crushed) G.tab = 1; G.v = min(100, (G.crushed ? 82 : 0) + 20 * x + (G.knock || 0)); var want = G.crushed ? 34 : Math.round(G.v * 0.4); if (G.mol.length < want && rnd() < dt * (G.crushed ? 60 : 4)) add(G, G.mx, G.my); G.tox = mix(G.tox, G.crushed ? 0.42 : 0, dt); }
      if (kind === 'gut') G.v = G.got * CONC;
      if (kind === 'kidney') G.v = 100 * (G.n0 - G.bad) / G.n0 * x;
      if (kind === 'blood') { G.occ = max(0, G.occ - dt * (G.q.off || 4)); G.occ2 = max(0, G.occ2 - dt * 4); G.v = G.occ; G.air += (G.occ / 50 - G.air) * min(1, dt * 2); }
      var q = goal(G, x), z = G.v > q[1] || G.occ2 > 45 ? 1 : G.v < q[0] - (kind === 'gut' || kind === 'kidney' ? 6 : 0) ? -1 : 0; if (G.zone !== undefined && z === 0 && G.zone) say(G, 'zone', 0); G.zone = z; G.all += dt; if (!z) G.inW += dt;
      if (kind === 'blood') { if (!G.ban) { G.sick = z < 0 ? G.sick + dt * (0.03 + 0.1 * (50 - G.occ) / 50) : max(0, G.sick - dt * 0.12); G.tox = G.occ2 > 45 ? G.tox + dt * 0.14 : max(0, G.tox - dt * 0.08); } }
      G.cs -= dt; if (G.cs <= 0) { G.cs = 0.25; G.curve.push([x, G.v]); }
      G.pct = Math.round(kind === 'gut' ? 100 * G.got / G.n0 : kind === 'kidney' ? 100 * (G.n0 - G.bad) / G.n0 : 100 * G.inW / max(0.1, G.all));
      if (G.tox >= 1) end(G, 'high'); else if (G.sick >= 1) end(G, 'low'); else if (G.t >= T || (kind === 'gut' && !G.mol.length)) end(G, kind === 'gut' && G.pct < 50 ? 'low' : 'win');
    }
    function end(G, how) { G.over = how; G.overT = 0; G.ban = null; G.curve.push([min(1, G.t / G.P.T), G.v]); G.stars = how !== 'win' ? 0 : G.pct >= 82 ? 3 : G.pct >= 60 ? 2 : 1; say(G, 'end', how); }

    function bot(G, mode, inp) {
      inp.down = true; inp.kx = inp.ky = 0; if (mode === 'idle') return; var bx = 200, best = 1e9, y0 = G.H * 0.66;
      if (kind === 'kidney') { bx = half(G, G.cy, -1) + 98; G.it.forEach(function (o) { if (abs(o.y - G.cy) < 90) bx -= o.s * 26; }); if (mode === 'feed') bx = 200; }
      else G.it.forEach(function (o) { var d = G.cy + 24 - o.y, ok = kind === 'pill' ? d > -20 : kind === 'gut' ? !o.food && o.n < CAP && d > -25 : !o.hit && !o.b2 && d > -20; if (ok && d < best && d < 330) { best = d; bx = kind === 'pill' ? o.gx : kind === 'gut' ? (o.s < 0 ? 50 + o.l : W - 50 - o.l) : o.x; } });
      if (kind === 'blood') G.it.forEach(function (o) { if (o.b2 && !o.hit && abs(o.y - G.cy) < 105 && abs(o.x - bx) < 110) bx = cl(o.x < 200 ? o.x + 130 : o.x - 130, 50, 350); });
      if (mode === 'feed' && kind !== 'kidney') bx = 200; inp.kx = cl((bx - G.cx) / 16, -1, 1); inp.ky = cl((y0 - G.cy) / 20, -1, 1);
    }

    /* ================= drawing ================= */
    function makeArt(P, S, th) {
      var L = K.PAL[th], lt = th === 'light', A = { S: S, th: th, c: L }, tint = th === 'dark' ? '#C98C93' : th === 'dusk' ? '#BE8BB0' : 0; K.mols(A, P, S);
      if (kind === 'pill') A.wall = K.cutOrg(S, 'wall', W, 620, 0, tint);
      if (kind === 'gut') A.vil = [0, 1].map(function (i) { return [K.cutOrg(S, 'vil' + i, 76, 120, Math.PI / 2, tint), K.cutOrg(S, 'vil' + i, 76, 120, -Math.PI / 2, tint)]; });
      if (kind === 'blood') A.b = ring.makeArt(P, S, th);
      if (kind === 'kidney') { A.cel = [K.cutOrg(S, 'cel', 46, 56, Math.PI / 2, tint), K.cutOrg(S, 'cel', 46, 56, -Math.PI / 2, tint)]; A.glo = K.cutOrg(S, 'glo', 200, 152, Math.PI / 2, tint); }
      A.flesh = lt ? '#F4A79D' : th === 'dusk' ? '#9A5484' : '#A34A56'; return A;
    }
    function ell(c, x, y, a, b) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); }
    function tile(c, im, y) { var e = im.height * 0.03; c.drawImage(im, 0, e, im.width, im.height - 2 * e, -6, y, W + 12, 622); }   // without the picture's own edge
    function lump(c, A, o, G) {   // one contraction: the wall comes in from both sides and leaves the gap
      var L = A.c, t = G.cam * 0.02 + o.v, q = 6 * sin(t), a = o.gx - 62 - q, b = o.gx + 62 + q;
      [[-20, a, 1], [W + 20, b, -1]].forEach(function (e) {
        var g = c.createLinearGradient(0, o.y - 46, 0, o.y + 46); g.addColorStop(0, shade(A.flesh, 0.22)); g.addColorStop(0.5, A.flesh); g.addColorStop(1, shade(A.flesh, -0.42)); c.fillStyle = g;
        c.beginPath(); c.moveTo(e[0], o.y - 74); c.bezierCurveTo(mix(e[0], e[1], 0.5), o.y - 46, e[1], o.y - 54, e[1], o.y); c.bezierCurveTo(e[1], o.y + 54, mix(e[0], e[1], 0.5), o.y + 46, e[0], o.y + 74); c.closePath(); c.fill(); c.strokeStyle = shade(A.flesh, A.th === 'light' ? -0.3 : 0.25); c.globalAlpha = 0.7; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1;
        c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(mix(e[0], e[1], 0.35), o.y - 34); c.quadraticCurveTo(mix(e[0], e[1], 0.8), o.y - 36, e[1] - e[2] * 10, o.y - 10); c.stroke();
      });
      if (!o.hit && o.y < G.my) { c.strokeStyle = L.ok; c.globalAlpha = 0.5 + 0.3 * sin(G.cam * 0.05); c.lineWidth = 3; c.setLineDash([7, 7]); c.beginPath(); c.moveTo(a + 8, o.y); c.lineTo(b - 8, o.y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    }
    function tablet(c, G, A) {   // the scored tablet, chipped by every knock
      c.save(); c.translate(G.mx, G.my); c.rotate(G.lean * 0.6 + 0.05 * sin(G.cam * 0.02)); var k = 1 - 0.012 * G.v; c.scale(k, k);
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 14; c.shadowOffsetY = 6; var g = c.createRadialGradient(-14, -14, 4, 0, 0, 46); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.6, '#DFF7EC'); g.addColorStop(1, '#8FCDB2'); c.fillStyle = g; c.beginPath();
      for (var i = 0; i < 40; i++) { var a = i / 40 * TAU, chip = 0; for (var h = 0; h < min(6, G.hits); h++) chip = max(chip, 9 * (1 - abs(sin((a - h * 2.1) / 2)) * 4)); c.lineTo(cos(a) * (40 - chip), sin(a) * (30 - chip)); } c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#4E9C7B'; c.lineWidth = 1.6; c.stroke();
      c.strokeStyle = '#6DB594'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, -21); c.lineTo(0, 21); c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)'; ell(c, -15, -14, 11, 5); c.restore();
    }
    function draw(c, G, A, o) {
      var L = A.c, H = G.H, TP = G.top, t = G.cam * 0.012, i, g, y, s, lt = A.th === 'light';
      c.save(); if (G.shake > 0.01 && !(o && o.still)) c.translate((rnd() - 0.5) * 9 * G.shake, (rnd() - 0.5) * 9 * G.shake);
      g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, L.bg1); g.addColorStop(0.5, L.bg0); g.addColorStop(1, L.bg1); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
      if (kind === 'pill') {
        if (A.wall) for (y = -1240 + G.cam % 1240, i = 0; y < H; y += 620, i++) { if (y < -620) continue; if (i % 2) { c.save(); c.translate(0, y + 620); c.scale(1, -1); tile(c, A.wall, -1); c.restore(); } else tile(c, A.wall, y - 1); }
        c.fillStyle = lt ? 'rgba(214,232,120,.30)' : 'rgba(196,220,80,.10)'; c.fillRect(-8, -8, W + 16, H + 16); c.strokeStyle = lt ? 'rgba(120,150,30,.4)' : 'rgba(225,245,140,.35)'; c.lineWidth = 1.5; for (i = 0; i < 14; i++) { c.beginPath(); c.arc((i * 89) % 380 + 10 + 6 * sin(t + i), (i * 173 + G.cam * 1.25) % (H + 40) - 20, 3 + i % 4 * 2, 0, TAU); c.stroke(); }
        var left = (G.P.T - G.t) * V.pill; if (left < H * 0.66) { y = H * 0.66 - left; c.fillStyle = A.flesh; c.fillRect(-8, -8, W + 16, y); for (i = 0; i < 9; i++) { c.fillStyle = shade(A.flesh, i % 2 ? 0 : 0.14); ell(c, i * 50, y, 34, 26); } c.fillStyle = '#16050B'; ell(c, 200, y - 6, 64, 46); c.strokeStyle = L.ok; c.lineWidth = 5; c.stroke(); }   // the pylorus
        G.it.forEach(function (q) { lump(c, A, q, G); });
      } else if (kind === 'gut') {
        [-1, 1].forEach(function (s) { c.fillStyle = A.flesh; c.beginPath(); c.moveTo(s < 0 ? -8 : W + 8, -8); for (y = -8; y <= H + 20; y += 14) c.lineTo(200 + s * (174 - 7 * sin((y - G.cam) / 23)), y); c.lineTo(s < 0 ? -8 : W + 8, H + 20); c.fill(); });
        G.it.forEach(function (q) {
          var x0 = q.s < 0 ? 18 : W - 18, tip = x0 - q.s * (q.l + 5 * sin(t * 1.6 + q.v)), k = 1 + 0.12 * max(0, 1 - (q.hit || 1) * 4), im = A.vil[q.v % 2][q.s < 0 ? 0 : 1], w = abs(tip - x0) + 14, full = q.n >= CAP; c.globalAlpha = full ? 0.5 : 1;
          if (!full && !q.food) { g = c.createRadialGradient(tip, q.y, 4, tip, q.y, 44); g.addColorStop(0, L.ok + '66'); g.addColorStop(1, L.ok + '00'); c.fillStyle = g; c.beginPath(); c.arc(tip, q.y, 44, 0, TAU); c.fill(); }
          if (im) c.drawImage(im, q.s < 0 ? tip - w : tip, q.y - 36 * k, w, 72 * k); else { c.fillStyle = shade(A.flesh, 0.15); rr(c, min(x0, tip), q.y - 22 * k, abs(tip - x0), 44 * k, 21); c.fill(); }
          c.globalAlpha = 1; for (i = 0; i < CAP; i++) { c.fillStyle = i < q.n ? A.col : 'rgba(0,0,0,.4)'; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.beginPath(); c.arc(tip + q.s * (16 + i * 11), q.y, 3.8, 0, TAU); c.fill(); c.stroke(); }
          if (q.food) { c.fillStyle = '#B98043'; c.strokeStyle = '#6B4218'; c.lineWidth = 2; c.save(); c.translate(tip + q.s * 14, q.y); K.blob(c, 31, 9, 0.12, q.v); c.fill(); c.stroke(); c.fillStyle = '#DDAF6D'; ell(c, -8, -8, 9, 6); ell(c, 9, 7, 7, 5); c.restore(); }
        });
      } else if (kind === 'blood') {
        for (y = -200 + G.cam % 200; y < H; y += 200) for (i = 0; i < 2; i++) c.drawImage(A.b.lip, i * 200, y, 201, 201);
        G.it.forEach(function (q) {
          var k = 0.86 * (1 + 0.16 * max(0, sin(min(1, (q.hit || 0) * 4) * Math.PI))), c1 = q.b2 ? L.high : L.ok; c.save(); c.translate(q.x, q.y); c.scale(k, k); g = c.createRadialGradient(0, 0, 20, 0, 0, 92); g.addColorStop(0, c1 + (q.hit ? '99' : '44')); g.addColorStop(1, c1 + '00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill();
          K.put(c, q.b2 ? A.b.r2 : A.b.r1, 0, 0); if (q.hit) K.put(c, A.mol, 0, 0, 1.9); c.restore();
          c.font = '700 14px ' + K.FONT; c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = lt ? '#fff' : '#14060C'; var nm = G.P.lb[q.b2 ? 1 : 0]; c.strokeText(nm, q.x, q.y + 62); c.fillStyle = lt ? shade(c1, -0.35) : shade(c1, 0.45); c.fillText(nm, q.x, q.y + 62);
        });
      } else {
        [-1, 1].forEach(function (s) { c.fillStyle = lt ? '#E8868A' : '#7A1E33'; c.beginPath(); c.moveTo(s < 0 ? -8 : W + 8, -8); for (y = -8; y <= H + 20; y += 12) c.lineTo(half(G, y, s), y); c.lineTo(s < 0 ? -8 : W + 8, H + 20); c.fill(); for (i = 0; i < 6; i++) { y = (i * 151 + G.cam * 0.6) % (H + 40) - 20; var bx = half(G, y, s) + s * (72 + 10 * (i % 2)); c.fillStyle = L.rA; ell(c, bx, y, 11, 9); c.fillStyle = L.rB; ell(c, bx, y, 5, 4); } });
        for (y = -60 + G.cam % 48; y < H + 50; y += 48) [-1, 1].forEach(function (s) { var x = half(G, y + 24, s) + s * 20, im = A.cel[s < 0 ? 0 : 1]; if (im) c.drawImage(im, x - 28, y, 56, 47); else { c.fillStyle = lt ? '#F0BE94' : '#9A6444'; rr(c, x - 21, y + 1, 42, 45, 11); c.fill(); c.fillStyle = L.nB; c.beginPath(); c.arc(x, y + 23, 7, 0, TAU); c.fill(); } });
        if (G.cam < H) { if (A.glo) c.drawImage(A.glo, 200 - 76, TP - 40 + G.cam, 152, 200); }
        G.it.forEach(function (q) { var x = half(G, q.y, q.s), r = 74 * G.q.pull; for (i = 0; i < 3; i++) { var z = (t * 1.4 + i / 3) % 1; c.globalAlpha = z * 0.5; c.strokeStyle = L.high; c.lineWidth = 2.5; c.beginPath(); c.arc(x, q.y, 18 + (r - 18) * (1 - z), q.s < 0 ? -1 : Math.PI - 1, q.s < 0 ? 1 : Math.PI + 1); c.stroke(); } c.globalAlpha = 1; c.fillStyle = '#2A0A12'; c.beginPath(); c.ellipse(x, q.y, 13, 21, 0, 0, TAU); c.fill(); c.strokeStyle = L.high; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(x - q.s * 3, q.y - 5); c.lineTo(x + q.s * 3, q.y); c.lineTo(x - q.s * 3, q.y + 5); c.stroke(); });
        y = H - 40 + 60 * (1 - min(1, G.t / G.P.T * 1.4)); c.fillStyle = '#F5C542'; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(-8, H + 10); for (i = -8; i <= W + 12; i += 12) c.lineTo(i, y + 3 * sin(i / 24 + t * 3)); c.lineTo(W + 8, H + 10); c.fill(); c.globalAlpha = 1;
      }
      // the swarm
      var n = G.mol.length, zc = G.zone > 0 ? L.high : G.zone < 0 ? L.low : L.ok, R = (G.tab ? 52 : 26) + 7 * sqrt(n); g = c.createRadialGradient(G.mx, G.my, 4, G.mx, G.my, R * 1.25); g.addColorStop(0, zc + '55'); g.addColorStop(1, zc + '00'); c.fillStyle = g; c.beginPath(); c.arc(G.mx, G.my, R * 1.25, 0, TAU); c.fill();
      G.mol.forEach(function (m) { c.save(); c.translate(m.x, m.y); c.rotate(m.a); K.put(c, m.met ? A.met : A.mol, 0, 0, m.met ? 1.15 : 1); c.restore(); }); if (G.tab && !G.crushed) tablet(c, G, A);
      G.fx.forEach(function (f) { var z = f.t / 0.6; c.globalAlpha = 1 - z; if (f.k === 'in') K.put(c, f.met ? A.met : A.mol, mix(f.x, f.tx, ease(z)), mix(f.y, f.o.y, ease(z)), 1 + 0.3 * (1 - z)); else { c.fillStyle = f.c ? L.high : L.ok; c.beginPath(); c.arc(f.x + cos(f.a) * (14 + 62 * ease(z)), f.y + sin(f.a) * (14 + 62 * ease(z)), 4.5 * (1 - z) + 1, 0, TAU); c.fill(); } }); c.globalAlpha = 1;
      var dz = max(G.tox, G.sick); g = c.createRadialGradient(200, H * 0.55, H * 0.3, 200, H * 0.55, H * 0.68); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, L.vig); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
      if (dz > 0.15) { c.globalAlpha = cl(dz * (0.5 + 0.3 * sin(t * 9)), 0, 0.8); var dc = G.tox > G.sick ? L.high : L.low; g = c.createRadialGradient(200, H * 0.55, H * 0.24, 200, H * 0.55, H * 0.62); g.addColorStop(0, dc + '00'); g.addColorStop(1, dc); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16); c.globalAlpha = 1; }
      c.restore();
      if (kind === 'blood') airway(c, G, A);
      g = c.createLinearGradient(0, 0, 0, TP - 90); g.addColorStop(0, L.bg1); g.addColorStop(0.55, L.bg1 + 'e6'); g.addColorStop(1, L.bg1 + '00'); c.fillStyle = g; c.fillRect(0, 0, W, TP - 90);
      if (o && o.hint && !G.gate) K.bubble(c, G, A, o.hint, o.ha); hud(c, G, A, TP - 122); K.news(c, G, A);
    }
    function airway(c, G, A) {   // the owner's picture in three widths: it opens as PDE III is held
      var L = A.c, a = cl(G.air, 0, 2), i = min(1, Math.floor(a)), b = 1 + 0.025 * sin(G.cam * 0.03); c.save(); c.translate(58, G.H - 62); c.fillStyle = L.hud; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill(); c.strokeStyle = G.occ < 50 ? L.low : L.ok; c.lineWidth = 3; c.stroke(); c.scale(b, b); c.fillStyle = '#14060C'; c.beginPath(); c.arc(0, 0, 32, 0, TAU); c.fill();
      if (A.b.air && A.b.air[0]) { c.globalAlpha = 1 - ease(a - i); c.drawImage(A.b.air[i], -46, -46, 92, 92); c.globalAlpha = ease(a - i); c.drawImage(A.b.air[i + 1], -46, -46, 92, 92); } else { c.fillStyle = A.flesh; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill(); c.fillStyle = '#14060C'; c.beginPath(); c.arc(0, 0, 10 + 12 * a, 0, TAU); c.fill(); } c.restore();
    }
    function chart(c, G, L, x, y, w, h) {
      var X = function (q) { return x + w * q; }, Y = function (v) { return y + h - h * min(v, 100) / 100; }, k = G.curve, i, now = min(1, G.t / G.P.T), col = function (q) { var z = goal(G, q[0]); return q[1] > z[1] ? L.high : q[1] < z[0] - 6 ? L.low : L.ok; };
      c.fillStyle = L.band; c.beginPath(); for (i = 0; i <= 10; i++) c.lineTo(X(i / 10), Y(goal(G, i / 10)[1])); for (i = 10; i >= 0; i--) c.lineTo(X(i / 10), Y(goal(G, i / 10)[0])); c.fill();
      c.lineWidth = 2.8; c.lineJoin = c.lineCap = 'round'; for (i = 1; i < k.length; i++) { c.strokeStyle = col(k[i]); c.beginPath(); c.moveTo(X(k[i - 1][0]), Y(k[i - 1][1])); c.lineTo(X(k[i][0]), Y(k[i][1])); c.stroke(); } c.fillStyle = col([now, G.v]); c.beginPath(); c.arc(X(now), Y(G.v), 4, 0, TAU); c.fill();
    }
    var CAPT = { pill: 'طلع من الحبة', gut: 'وصل الدم', blood: 'مسكت من PDE III', kidney: 'نازل بالبول' };
    function hud(c, G, A, y) {
      var L = A.c, x = 10, w = W - 20, h = 112, z = G.zone, zc = z > 0 ? L.high : z < 0 ? L.low : L.ok;
      c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.fillStyle = L.hud; rr(c, x, y, w, h, 20); c.fill(); c.restore(); c.strokeStyle = z ? zc : L.hl; c.lineWidth = z ? 2 : 1; rr(c, x, y, w, h, 20); c.stroke();
      c.save(); c.translate(x + w - 102, y + 8); c.scale(0.96, 0.96); K.patient(c, G.P, { tox: G.tox, sick: G.sick, t: G.t + (G.overT || 0) }, A.th); c.restore(); K.organ(c, 'lung', x + w - 96, y + h - 18, max(G.tox, G.sick), G.tox > G.sick ? L.high : L.low, L);
      chart(c, G, L, x + 14, y + 32, w - 14 - 118, h - 44); c.direction = 'ltr'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = zc; c.font = '700 17px ' + K.FONT; var v = Math.round(G.v) + '%'; c.fillText(v, x + 14, y + 17); var vw = c.measureText(v).width; c.direction = 'rtl'; c.font = '500 11.5px ' + K.FONT; c.fillStyle = L.mut; c.fillText(CAPT[kind], x + 20 + vw, y + 18);
    }
    function coach(G, tell) {
      if (kind === 'pill') { tell('gap', G.crushed ? 'انطحنت! كل الدوا طلع مرة وحدة' : 'اسحب الحبة ومرّقها من الفتحة', 3.6); if (G.hits) tell('hit', 'كل خبطة بتكسر منها شوي', 2.6); }
      if (kind === 'gut') { tell('vil', 'قرّب من الزغابات لياخدوك للدم', 3.6); if (G.it.some(function (o) { return o.n >= CAP; })) tell('full', 'هاي امتلت، روح عاللي بعدها', 2.8); }
      if (kind === 'blood') { tell('pde', 'المس PDE III، وابعد عن Adenosine', 4); if (G.zone < 0) tell('air', 'القصبة بتضيق! امسك PDE III', 3); if (G.occ2 > 45) tell('ad', 'Adenosine كتير، وأبو سامي تعب', 3); }
      if (kind === 'kidney') { tell('mid', 'خلّيك بالنص، الأبواب بترجّعك للدم', 3.8); if (G.t > 7) tell('grey', 'الرمادي نواتج الكبد، وهي الأغلب', 3); }
    }
    return { newGame: newGame, step: step, draw: draw, makeArt: makeArt, bot: bot, chart: chart, coach: coach, tip: TIP[kind] };
  }
  return { pill: swim('pill'), gut: swim('gut'), blood: swim('blood'), kidney: swim('kidney') };
};
