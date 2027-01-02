/* Scene templates (2026-12-13), for challenges built with «ابني التحدي كامل» (/dev/build): a section that no existing scene fits
   gets one of four templates, chosen from its own content (src/lib/builder/scenes.js):
     steps   «الخطوات»       a sequence (steps or a flow): boxes in a snake, an arrow to the next, a particle travelling along them.
     cycle   «الدورة»        a sequence that comes back to its start (a cycle, a loop, recycling): boxes on a ring, the particle goes round.
     compare «المقارنة»      a comparison table: two columns side by side, its rows lighting up one after another.
     organ   «العضو المتأثر» what a drug or poison does to an organ: the organ, its effects appearing on it one by one.
   Every one opens on the owner's figure and dives into the organ its words name.
   The data comes from the challenge, not from this file: CustomChallenge puts it in window.PD_TPL['tpl-<id>'] =
   { kind, title, titleEn, organ, tab: [ar, en], steps: [[ar, en], ...] | cols: [[ar, en], [ar, en]], rows: [[label, a, b], ...]
     | fx: [[ar, en], ...] } and scenes.js asks make() for a scene from it.
   Nothing here is written by AI: the words are the slides' own, the Arabic titles from the site's dictionary. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const LOOK = {   // organ → background band and box colours
    brain: ['#2a1c3a', '#352349', '#c4b5fd', '#6d28d9'], heart: ['#3a1218', '#481820', '#fecaca', '#b91c1c'],
    lung: ['#152a3a', '#1b3549', '#bae6fd', '#0369a1'], liver: ['#33170f', '#411d13', '#fed7aa', '#9a3412'],
    kidney: ['#2e1426', '#3a1a30', '#fbcfe8', '#9d174d'], gut: ['#2a2113', '#352a18', '#fde68a', '#a16207'],
    stomach: ['#2a2113', '#352a18', '#fde68a', '#a16207'], nerve: ['#10282a', '#143236', '#a5f3fc', '#0e7490'],
    bone: ['#24262b', '#2e3036', '#e5e7eb', '#4b5563'], gall: ['#1d2a12', '#253517', '#d9f99d', '#4d7c0f'],
  };
  const NAME = { steps: ['الخطوات', 'The steps'], cycle: ['الدورة', 'The cycle'], compare: ['المقارنة', 'Side by side'], organ: ['العضو المتأثر', 'The organ'] };
  const cut = (t, n) => { t = String(t || '').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
  const arOf = (x) => (x ? x[0] || x[1] || '' : '');
  const AR = /[\u0600-\u06ff]/;

  function look(d) { const organ = LOOK[d.organ] ? d.organ : 'nerve'; return [organ, ...LOOK[organ]]; }
  function backdrop(g, s, ba, bb) { P.stripes(g, 0, H, ba, bb, 6); P.specks(g, s.t * 4, 24, 0, H, 'rgba(255,255,255,.12)'); }
  function arrowHead(g, x, y, dx, dy, c) {   // a small head at (x, y) pointing along (dx, dy)
    const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    P.line(g, x, y, x - ux * 3 - uy * 2, y - uy * 3 + ux * 2, c); P.line(g, x, y, x - ux * 3 + uy * 2, y - uy * 3 - ux * 2, c);
  }
  function wrap(d, kind, ev, end, parts) {
    const tab = d.tab || NAME[kind];
    return Object.assign({ dive: `body:${parts.organ}`, figure: true, title: d.title || tab[0], W, H, order: ['main'], focus: false,
      scenes: { main: { tab, end, focus: false, ev } } }, parts);
  }

  /* ---------- steps and cycle: boxes, arrows, a particle ---------- */
  function sequence(d, ring) {
    const steps = (d.steps || []).slice(0, 6).filter((x) => x && (x[0] || x[1]));
    const N = steps.length, [organ, ba, bb, fill, edge] = look(d);
    const top = Math.ceil(N / 2), bw = ring ? 46 : N > 4 ? 50 : 56, bh = ring ? 16 : 18;
    const pos = steps.map((_, i) => {
      if (ring) {   // clockwise from the top, which in Arabic reading order runs right → left along the top
        const a = -Math.PI / 2 - (i / N) * Math.PI * 2, cx = W / 2 + Math.cos(a) * 64, cy = 64 + Math.sin(a) * 38;
        return { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh, row: Math.sin(a) > 0.2 ? 1 : 0 };
      }
      const row = i < top ? 0 : 1, k = row ? i - top : i, n = row ? N - top : top;
      const gap = (W - n * bw) / (n + 1), xl = gap + k * (bw + gap);
      return { x: row ? xl : W - xl - bw, y: row ? 82 : 36, w: bw, h: bh, row };
    });
    const mid = (i) => [pos[i].x + pos[i].w / 2, pos[i].y + pos[i].h / 2];
    const T0 = 2.2, DT = 2.8, LAPS = ring ? 1 : 0, END = T0 + (N + LAPS * N) * DT + 2.6;
    const fresh = (key) => P.base({ key, lit: -1, px: 0, py: 0, cur: 0 });
    function step(s) {
      const k = (s.t - T0) / DT, i = Math.floor(k);
      s.lit = Math.min(N - 1, i);
      if (i < 0) { [s.px, s.py] = mid(0); s.cur = 0; return; }
      const from = ring ? i % N : Math.min(N - 1, i), to = ring ? (i + 1) % N : Math.min(N - 1, i + 1);
      const a = mid(from), b = mid(to), f = P.ease(Math.max(0, (k - i - 0.55) / 0.45));
      s.cur = from; s.px = P.lerp(a[0], b[0], f); s.py = P.lerp(a[1], b[1], f);
    }
    function paint(g, s) {
      backdrop(g, s, ba, bb);
      const links = ring ? N : N - 1;
      for (let i = 0; i < links; i += 1) {
        const j = (i + 1) % N, [ax, ay] = mid(i), [bx, by] = mid(j), on = s.lit > i || (ring && s.t > T0 + N * DT);
        const c = on ? '#fef9c3' : 'rgba(255,255,255,.25)';
        if (ring) {
          const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
          const x0 = ax + dx / l * pos[i].w * 0.36, y0 = ay + dy / l * pos[i].h * 0.7, x1 = bx - dx / l * pos[j].w * 0.36, y1 = by - dy / l * pos[j].h * 0.7;
          P.line(g, x0, y0, x1, y1, c); arrowHead(g, x1, y1, dx, dy, c);
        } else if (pos[i].row === pos[j].row) {
          const dir = Math.sign(bx - ax), x0 = ax + dir * pos[i].w / 2, x1 = bx - dir * pos[j].w / 2;
          P.line(g, x0, ay, x1, by, c); arrowHead(g, x1, by, dir, 0, c);
        } else {
          const y0 = ay + pos[i].h / 2, y1 = by - pos[j].h / 2;
          P.line(g, ax, y0, ax, (y0 + y1) / 2, c); P.line(g, ax, (y0 + y1) / 2, bx, (y0 + y1) / 2, c); P.line(g, bx, (y0 + y1) / 2, bx, y1, c);
          arrowHead(g, bx, y1, 0, 1, c);
        }
      }
      if (ring) P.glow(g, W / 2, 64, 26, '254,249,195', 0.08 + 0.05 * Math.sin(s.t * 2));   // the ring's centre
      pos.forEach((p, i) => {
        const on = i <= s.lit;
        P.cell(g, p.x, p.y, p.w, p.h, on ? fill : 'rgba(255,255,255,.12)', on ? edge : 'rgba(255,255,255,.3)');
        P.rect(g, p.x + 3, p.y + 3, 5, 5, on ? edge : 'rgba(255,255,255,.3)');   // the step's number dot
        if (s.lit >= 0 && i === (ring ? s.cur : s.lit)) P.glow(g, p.x + p.w / 2, p.y + p.h / 2, 22, '254,249,195', 0.25 + 0.12 * Math.sin(s.t * 6));
      });
      if (s.lit >= 0) { P.blob(g, s.px, s.py, 3, 3, '#fef08a', '#a16207', '#fff'); P.glow(g, s.px, s.py, 10, '254,240,138', 0.5); }
    }
    const tags = {};
    steps.forEach((st, i) => {
      const [cx] = mid(i), p = pos[i];
      const n = ring ? 14 : top > 2 ? 16 : 24;   // three boxes in a row leave each label about a third of the width
      tags[`s${i}`] = { ar: `${i + 1}. ${cut(arOf(st), n)}`, en: cut(st[1], n + 4), x: () => cx, y: () => p.y + p.h / 2,
        lx: cx, ly: p.row ? p.y + p.h + 15 : p.y - 2 };
    });
    const ev = [[0, 'cap', cut(d.title, 70), cut(d.titleEn || '', 70)]];
    steps.forEach((st, i) => {
      const t = T0 + i * DT;
      ev.push([t, 'tag', `s${i}`], [t + 0.1, 'cap', `الخطوة ${i + 1} من ${N}: ${cut(arOf(st), 80)}`, `Step ${i + 1} of ${N}: ${cut(st[1], 80)}`]);
    });
    if (ring) ev.push([T0 + N * DT, 'cap', `وبعد الخطوة ${N} بترجع الدورة للأولى من جديد.`, `After step ${N}, the cycle starts again.`]);
    ev.push([T0 + (N + LAPS * N) * DT, 'cap', ring ? 'هيك بتدور الدورة.' : 'هاي الخطوات كلها ورا بعض.', ring ? 'That is the whole cycle.' : 'All the steps, one after another.']);
    return wrap(d, ring ? 'cycle' : 'steps', ev, END, { organ, tags, fresh, step, paint });
  }

  /* ---------- compare: two columns, the rows lighting up ---------- */
  function compare(d) {
    const cols = (d.cols || []).slice(0, 2), rows = (d.rows || []).slice(0, 4).filter((r) => r && r[0]);
    const N = rows.length, [organ, ba, bb, fill, edge] = look(d);
    const CW = 62, CX = [W - 14 - CW, 14], HY = 20, Y0 = 42, RH = 20, MIDX = W / 2;   // the header row sits low enough for its two-line labels   // column A on the right (read first in Arabic)
    const T0 = 2.4, DT = 3.4, END = T0 + N * DT + 2.6;
    const fresh = (key) => P.base({ key, lit: -1 });
    const step = (s) => { s.lit = Math.min(N - 1, Math.floor((s.t - T0) / DT)); };
    function paint(g, s) {
      backdrop(g, s, ba, bb);
      [0, 1].forEach((c) => {
        P.cell(g, CX[c], HY, CW, 14, c ? 'rgba(255,255,255,.16)' : fill, c ? 'rgba(255,255,255,.5)' : edge);
        P.rect(g, CX[c] + CW / 2 - 1, HY + 14, 2, 4, 'rgba(255,255,255,.35)');
      });
      rows.forEach((r, i) => {
        const y = Y0 + i * RH, on = i <= s.lit, now = i === s.lit;
        P.rect(g, 8, y, W - 16, RH - 4, now ? 'rgba(254,249,195,.10)' : 'rgba(255,255,255,.04)');
        [0, 1].forEach((c) => {
          P.cell(g, CX[c] + 4, y + 2, CW - 8, RH - 8, on ? (c ? 'rgba(255,255,255,.55)' : fill) : 'rgba(255,255,255,.10)', on ? (c ? '#e5e7eb' : edge) : 'rgba(255,255,255,.25)');
        });
        P.rect(g, MIDX - 3, y + RH / 2 - 5, 6, 6, on ? '#fef08a' : 'rgba(255,255,255,.3)');   // the row's marker between the columns
        if (now) [0, 1].forEach((c) => P.glow(g, CX[c] + CW / 2, y + RH / 2 - 2, 20, '254,249,195', 0.22 + 0.1 * Math.sin(s.t * 6 + c * 1.5)));
      });
    }
    const tags = {
      c0: { ar: cut(arOf(cols[0]), 18), en: cut(cols[0] && cols[0][1], 20), x: () => CX[0] + CW / 2, y: () => HY + 7, lx: CX[0] + CW / 2, ly: HY - 4 },
      c1: { ar: cut(arOf(cols[1]), 18), en: cut(cols[1] && cols[1][1], 20), x: () => CX[1] + CW / 2, y: () => HY + 7, lx: CX[1] + CW / 2, ly: HY - 4 },
    };
    rows.forEach((r, i) => { const y = Y0 + i * RH + RH / 2 - 2; tags[`r${i}`] = { ar: cut(r[0], 11), en: AR.test(r[0]) ? '' : cut(r[0], 11), x: () => MIDX, y: () => y, lx: MIDX, ly: y - 6 }; });
    const A = arOf(cols[0]) || 'الأول', B = arOf(cols[1]) || 'التاني';
    const ev = [[0, 'cap', cut(d.title, 70), cut(d.titleEn || '', 70)], [1.2, 'tag', 'c0'], [1.6, 'tag', 'c1']];
    rows.forEach((r, i) => {
      const t = T0 + i * DT;
      // the English line only when the row itself is English; an Arabic row gets the two columns' English names
      const en = AR.test(`${r[0]}${r[1]}${r[2]}`) ? `${cut(cols[0] && cols[0][1], 24)} vs ${cut(cols[1] && cols[1][1], 24)}` : `${cut(r[0], 30)}: ${cut(cols[0] && cols[0][1], 20)}: ${cut(r[1], 40)} · ${cut(cols[1] && cols[1][1], 20)}: ${cut(r[2], 40)}`;
      ev.push([t, 'tag', `r${i}`], [t + 0.1, 'cap', `${cut(r[0], 30)}: ${cut(A, 20)}: ${cut(r[1], 40)} · ${cut(B, 20)}: ${cut(r[2], 40)}`, en]);
    });
    ev.push([T0 + N * DT, 'cap', 'هيك بيفرقوا عن بعض.', 'That is how they differ.']);
    return wrap(d, 'compare', ev, END, { organ, tags, fresh, step, paint });
  }

  /* ---------- organ: what the drug or poison does to it ---------- */
  function organ(d) {
    const fx = (d.fx || []).slice(0, 5).filter((x) => x && (x[0] || x[1]));
    const N = fx.length, [org, ba, bb, fill, edge] = look(d), CX = W / 2, CY = 66;
    const SPOT = [[-24, -16], [22, -14], [-28, 12], [26, 14], [0, 24]];   // where each effect shows on the organ
    const LBL = [[W - 40, 16], [40, 16], [W - 36, 112], [36, 112], [CX, 124]];   // the first label on the right (Arabic order)
    const T0 = 2.4, DT = 3, END = T0 + N * DT + 2.6;
    const fresh = (key) => P.base({ key, lit: -1 });
    const step = (s) => { s.lit = Math.min(N - 1, Math.floor((s.t - T0) / DT)); };
    function paint(g, s) {
      backdrop(g, s, ba, bb);
      const hurt = (s.lit + 1) / Math.max(1, N);   // the organ darkens as the effects pile up
      P.blob(g, CX, CY, 46, 32, P.mix(fill, '#7f1d1d', hurt * 0.55), edge, 'rgba(255,255,255,.35)');
      fx.forEach((_, i) => {
        const x = CX - SPOT[i][0], y = CY + SPOT[i][1], on = i <= s.lit, now = i === s.lit;
        if (!on) return;
        P.disc(g, x, y, 4, '#ef4444'); P.disc(g, x, y, 2, '#fecaca');
        P.glow(g, x, y, now ? 16 : 9, '239,68,68', now ? 0.4 + 0.2 * Math.sin(s.t * 7) : 0.25);
        P.line(g, x, y, LBL[i][0], LBL[i][1] + (LBL[i][1] < CY ? 4 : -4), 'rgba(254,202,202,.55)');
      });
      // the drug drifting in from the right before the first effect
      if (s.t < T0 + 0.4) { const k = P.ease(s.t / (T0 + 0.4)); P.blob(g, P.lerp(W + 6, CX + 30, k), CY - 30 + 20 * k, 3, 3, '#fef08a', '#a16207', '#fff'); }
    }
    const tags = {};
    fx.forEach((f, i) => { const x = CX - SPOT[i][0], y = CY + SPOT[i][1]; tags[`f${i}`] = { ar: cut(arOf(f), 18), en: cut(f[1], 22), x: () => x, y: () => y, lx: LBL[i][0], ly: LBL[i][1] }; });
    const ev = [[0, 'cap', cut(d.title, 70), cut(d.titleEn || '', 70)]];
    fx.forEach((f, i) => { const t = T0 + i * DT; ev.push([t, 'tag', `f${i}`], [t + 0.1, 'cap', `${i + 1} من ${N}: ${cut(arOf(f), 80)}`, `${i + 1} of ${N}: ${cut(f[1], 80)}`]); });
    ev.push([T0 + N * DT, 'cap', 'هاي كل التأثيرات على العضو.', 'All its effects on the organ.']);
    return wrap(d, 'organ', ev, END, { organ: org, tags, fresh, step, paint });
  }

  function make(d) {
    const k = d && d.kind;
    if (k === 'compare') return compare(d);
    if (k === 'organ') return organ(d);
    return sequence(d, k === 'cycle');
  }

  S.def('steps', { make });
})();
