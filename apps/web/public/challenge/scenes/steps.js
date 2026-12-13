/* قالب «الخطوات» (2026-12-13), for challenges built with «ابني التحدي كامل» (/dev/build):
   a section whose content is a sequence (steps or a flow) and that no existing scene fits gets this one.
   It opens on the owner's figure, dives into the organ its words name, and then the steps light up one after another:
   a box per step, an arrow to the next, a glowing particle travelling along them, the step's caption under the picture.
   The data comes from the challenge, not from this file: CustomChallenge puts it in window.PD_TPL['tpl-<id>'] =
   { title, organ, tab: [ar, en], steps: [[ar, en], ...] } and scenes.js asks make() for a scene from it.
   Nothing here is written by AI: the words are the slides' own steps, the Arabic titles from the site's dictionary. */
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
  const cut = (t, n) => { t = String(t || '').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

  function make(d) {
    const steps = (d.steps || []).slice(0, 6).filter((x) => x && (x[0] || x[1]));
    const N = steps.length, organ = LOOK[d.organ] ? d.organ : 'nerve', [ba, bb, fill, edge] = LOOK[organ];
    // a snake: the top row right → left (Arabic reading order), the bottom row left → right
    const top = Math.ceil(N / 2), bw = N > 4 ? 50 : 56, bh = 18;
    const pos = steps.map((_, i) => {
      const row = i < top ? 0 : 1, k = row ? i - top : i, n = row ? N - top : top;
      const gap = (W - n * bw) / (n + 1), xl = gap + k * (bw + gap);
      return { x: row ? xl : W - xl - bw, y: row ? 82 : 36, w: bw, h: bh, row };
    });
    const mid = (i) => [pos[i].x + pos[i].w / 2, pos[i].y + pos[i].h / 2];
    const T0 = 2.2, DT = 2.8, END = T0 + N * DT + 2.6;

    const fresh = (key) => P.base({ key, lit: -1, px: 0, py: 0 });
    function step(s) {
      const k = (s.t - T0) / DT, i = Math.floor(k);
      s.lit = Math.min(N - 1, i);
      if (i < 0) { [s.px, s.py] = mid(0); return; }
      const a = mid(Math.min(N - 1, i)), b = mid(Math.min(N - 1, i + 1)), f = P.ease(Math.max(0, (k - i - 0.55) / 0.45));
      s.px = P.lerp(a[0], b[0], f); s.py = P.lerp(a[1], b[1], f);
    }
    function paint(g, s) {
      P.stripes(g, 0, H, ba, bb, 6);
      P.specks(g, s.t * 4, 24, 0, H, 'rgba(255,255,255,.12)');
      // arrows between the boxes
      for (let i = 0; i < N - 1; i += 1) {
        const [ax, ay] = mid(i), [bx, by] = mid(i + 1), on = s.lit > i;
        const c = on ? '#fef9c3' : 'rgba(255,255,255,.25)';
        if (pos[i].row === pos[i + 1].row) {
          const dir = Math.sign(bx - ax), x0 = ax + dir * pos[i].w / 2, x1 = bx - dir * pos[i + 1].w / 2;
          P.line(g, x0, ay, x1, by, c); P.line(g, x1, by, x1 - dir * 3, by - 2, c); P.line(g, x1, by, x1 - dir * 3, by + 2, c);
        } else {
          const y0 = ay + pos[i].h / 2, y1 = by - pos[i + 1].h / 2;
          P.line(g, ax, y0, ax, (y0 + y1) / 2, c); P.line(g, ax, (y0 + y1) / 2, bx, (y0 + y1) / 2, c); P.line(g, bx, (y0 + y1) / 2, bx, y1, c);
          P.line(g, bx, y1, bx - 2, y1 - 3, c); P.line(g, bx, y1, bx + 2, y1 - 3, c);
        }
      }
      // the boxes: dim until their step, then lit, the current one glowing
      pos.forEach((p, i) => {
        const on = i <= s.lit;
        P.cell(g, p.x, p.y, p.w, p.h, on ? fill : 'rgba(255,255,255,.12)', on ? edge : 'rgba(255,255,255,.3)');
        P.rect(g, p.x + 3, p.y + 3, 5, 5, on ? edge : 'rgba(255,255,255,.3)');   // the step's number dot
        if (i === s.lit) P.glow(g, p.x + p.w / 2, p.y + p.h / 2, 22, '254,249,195', 0.25 + 0.12 * Math.sin(s.t * 6));
      });
      if (s.lit >= 0) { P.blob(g, s.px, s.py, 3, 3, '#fef08a', '#a16207', '#fff'); P.glow(g, s.px, s.py, 10, '254,240,138', 0.5); }
    }
    const tags = {};
    steps.forEach((st, i) => {
      const [cx] = mid(i), p = pos[i];
      const n = top > 2 ? 16 : 24;   // three boxes in a row leave each label about a third of the width
      tags[`s${i}`] = { ar: `${i + 1}. ${cut(st[0] || st[1], n)}`, en: cut(st[1], n + 4), x: () => cx, y: () => p.y + p.h / 2,
        lx: cx, ly: p.row ? p.y + p.h + 15 : p.y - 2 };
    });
    const ev = [[0, 'cap', cut(d.title, 70), cut(d.titleEn || '', 70)]];
    steps.forEach((st, i) => {
      const t = T0 + i * DT;
      ev.push([t, 'tag', `s${i}`], [t + 0.1, 'cap', `الخطوة ${i + 1} من ${N}: ${cut(st[0] || st[1], 80)}`, `Step ${i + 1} of ${N}: ${cut(st[1], 80)}`]);
    });
    ev.push([T0 + N * DT, 'cap', 'هاي الخطوات كلها ورا بعض.', 'All the steps, one after another.']);
    const scenes = { flow: { tab: d.tab || ['الخطوات', 'The steps'], end: END, focus: false, ev } };
    return { dive: `body:${organ}`, figure: true, title: d.title || 'الخطوات', W, H, order: ['flow'], scenes, tags, fresh, step, paint, focus: false };
  }

  S.def('steps', { make });
})();
