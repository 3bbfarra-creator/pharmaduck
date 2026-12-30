/* The places of a diagram's boxes, arrows and words (components/DuckTool.jsx Flow; owner, 2026-12-27: RAAS came with angiotensin I under
   angiotensin II). An arrow that goes back (the feedback) makes a ring, and the longest path then pushes every box of it down: those arrows are
   found first and left out of the levels, and are drawn at the side, dashed. */
export const BW = 210, BH = 62, GX = 30, GY = 60, TOP = 56;
// a box is as tall as its words: the line under a title was cut at 38 letters, and «500 mcg q30min × 3 ثم…» or «40–80…» is half a dose (his trial, 2026-12-30)
export const wrap = (s, n) => { const out = []; let line = ''; String(s).split(' ').forEach((w) => { if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }); if (line) out.push(line); return out; };
export const linesOf = (n) => ({ t: wrap(n.t, 24).slice(0, 3), s: n.s ? wrap(n.s, 34) : [] });
const tall = (f) => Math.max(BH, ...f.nodes.map((n) => { const l = linesOf(n); return 22 + l.t.length * 17 + l.s.length * 15; }));
export function backEdges(f) {
  const at = new Map(f.nodes.map((n, i) => [n.id, i])), back = new Set();
  const reach = (from, to) => { const seen = new Set([from]), q = [from]; while (q.length) { const x = q.pop(); if (x === to) return true; f.edges.forEach(([a, b], k) => { if (a === x && !back.has(k) && !seen.has(b)) { seen.add(b); q.push(b); } }); } return false; };
  // of a ring's arrows, the one that says it goes back, else the one that climbs furthest up the list the steps were written in
  const up = ([a, b, l]) => at.get(a) - at.get(b) + (/feed ?back|negative|تغذي|راجع|رجوع/i.test(l || '') ? 100 : 0);
  for (;;) {
    const ring = f.edges.map((e, k) => k).filter((k) => !back.has(k) && reach(f.edges[k][1], f.edges[k][0]));
    if (!ring.length) return back;
    back.add(ring.sort((x, y) => up(f.edges[y]) - up(f.edges[x]))[0]);
  }
}
export function layoutFlow(f) {
  const BH = tall(f);
  const back = backEdges(f), fwd = f.edges.filter((_, k) => !back.has(k)), lvl = {};
  f.nodes.forEach((n) => { lvl[n.id] = 0; });
  for (let k = 0; k < f.nodes.length; k++) fwd.forEach(([a, b]) => { if (lvl[b] < lvl[a] + 1) lvl[b] = lvl[a] + 1; });
  const rows = [];
  f.nodes.forEach((n) => { (rows[lvl[n.id]] = rows[lvl[n.id]] || []).push(n); });
  const full = rows.filter(Boolean), W0 = Math.max(Math.max(...full.map((r) => r.length)) * (BW + GX) + GX, BW + 2 * GX), pos = {};
  full.forEach((r, y) => r.forEach((n, x) => { pos[n.id] = { x: (W0 - r.length * (BW + GX) + GX) / 2 + x * (BW + GX), y: TOP + y * (BH + GY) }; }));
  const wide = (l) => String(l || '').length * 7.4 + 8, box = (x, y, w, h) => ({ x, y, w, h }), hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const boxes = f.nodes.map((n) => box(pos[n.id].x, pos[n.id].y, BW, BH)), taken = [];
  // the arrows that go back, or would cross a box on their way down, each in its own lane: back at the right, the others on the side they come from
  let right = W0, left = 0;
  const edges = f.edges.map(([a, b, l], k) => {
    const p = pos[a], q = pos[b], isBack = back.has(k), x1 = p.x + BW / 2, y1 = p.y + BH, x2 = q.x + BW / 2, y2 = q.y;
    const at = (t) => { const m = 1 - t; return [m * m * m * x1 + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t * x2, m * m * m * y1 + 3 * m * m * t * (y1 + GY / 2) + 3 * m * t * t * (y2 - GY / 2) + t * t * t * y2]; };
    const over = !isBack && Array.from({ length: 19 }, (_, i) => (i + 1) / 20).some((t) => { const [x, y] = at(t); return boxes.some((o) => x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h); });
    if (isBack || over) {
      const ya = p.y + BH * 0.7, yb = q.y + BH * 0.3, w = wide(l), east = isBack || x1 > x2, side = east ? 1 : -1;
      let x;
      if (east) { right += 26; x = right; if (l) right += w; } else { left -= 26; x = left; if (l) left -= w; }
      const from = east ? p.x + BW : p.x, to = east ? q.x + BW : q.x;
      let ly = (ya + yb) / 2; while (taken.some((o) => hit(o, box(east ? x + 4 : x - w, ly - 12, w, 16)))) ly += 18;
      const b1 = box(east ? x + 4 : x - w, ly - 12, w, 16); if (l) taken.push(b1);
      // out below the boxes of its row, so it does not run through the one beside it
      const beside = (id, y) => f.nodes.some((n) => n.id !== id && pos[n.id].y === y && (east ? pos[n.id].x > pos[id].x : pos[n.id].x < pos[id].x));
      const s = beside(a, p.y) ? `M${x1} ${y1} V${y1 + 12} H${x}` : `M${from} ${ya} H${x}`, e = beside(b, q.y) ? `V${q.y - 14} H${x2 + side * 14} V${q.y - 2}` : `V${yb} H${to + side * 2}`;
      return { d: `${s} ${e}`, back: isBack, l, lx: east ? x + 5 : x - 5, ly, end: east ? 'start' : 'end' };
    }
    let lx = 0, ly = 0;
    if (l) for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78]) { [lx, ly] = at(t); const o = box(lx + 5, ly - 9, wide(l), 16); if (t === 0.78 || ![...boxes, ...taken].some((z) => hit(z, o))) { taken.push(o); break; } }
    right = Math.max(right, l ? lx + 8 + wide(l) : 0);
    return { d: `M${x1} ${y1} C ${x1} ${y1 + GY / 2}, ${x2} ${y2 - GY / 2}, ${x2} ${y2 - 2}`, back: false, l, lx: lx + 6, ly: ly + 4, end: 'start' };
  });
  return { x0: left ? left - 8 : 0, W: right - left + (left ? 8 : 0) + (right > W0 ? 8 : 0), H: TOP + full.length * (BH + GY), BH, pos, edges, lvl };
}
