/* Quack's papers drawn in the site's look, like its presentations (owner, 2026-12-21: «خلي الملخص والبوستر كمان بنفس
   الشكل، والبحث اذا بيطلع ملفات»): the summary (A4 pages), the poster (one A3 page) and a written answer of the
   report tool and the other answer tools (A4 pages from its markdown), drawn on canvases with lib/deckDraw.js's kit
   (Readex Pro, the three site looks, «لمعة», lucide icons) and saved as a PDF by pdf-lib. A paper is a list of units
   (a heading, a box, one point, one table row…) measured first, then laid on pages, so a page breaks between them. */
import { KIT, lookOf, loadFonts, pdfOf } from '@/lib/deckDraw';
import { pOf } from '@/lib/duckDeck';
import { desOf } from '@/lib/duckDesigns';

const { AR, f, fit, lines, heightOf, paginate, rr, shine, glass, bg, icon, tile, pill, save, blobOf } = KIT;
export const A4 = { W: 1240, H: 1754, pt: [595.28, 841.89] };
export const A3 = { W: 1754, H: 2480, pt: [841.89, 1190.55] };

// an icon for a heading, from its words
const ICON_OF = [
  [/intro|مقدم|تعريف|overview|background|definition/i, 'idea'], [/objective|aim|هدف|أهداف/i, 'target'],
  [/mechan|آلي|pathophys|path/i, 'atom'], [/method|طريق|design|منهج/i, 'flask'], [/result|نتائج|data|بيانات/i, 'chart'],
  [/treat|manage|therap|علاج|دوا|drug|dose|جرع/i, 'pill'], [/diagnos|تشخيص|test|lab|فحص/i, 'test'],
  [/symptom|sign|clinical|أعراض|علامات|present/i, 'steth'], [/side|adverse|tox|سمي|آثار جانبية|warning|تحذير/i, 'alert'],
  [/conclu|summary|خلاص|خاتم|takeaway/i, 'check'], [/ref|مراجع|source|مصادر/i, 'book'], [/cause|risk|سبب|أسباب|عوامل/i, 'search'],
  [/interact|تداخل/i, 'layers'], [/case|حال|patient|مريض/i, 'user'], [/epidem|prevalence|انتشار/i, 'users'],
];
export const iconFor = (t, or = 'spark') => (ICON_OF.find(([re]) => re.test(t || '')) || [0, or])[1];

/* ---- units ---- */
// each unit: { h, draw(ctx, x, y, w) (async), keep: stays on the page of the next unit, head: drawn again after a break }
// V: the design (lib/duckDesigns.js SITE); only headings differ here, the page's top is coverHead's
function U(ctx, T, rtl, w, s, V = 'tiles') {
  const P = 34 * s;   // body text
  let no = 0;
  return {
    sec(h, en, ic) {
      if (V !== 'tiles') return secOf(ctx, T, rtl, w, s, V, h, ++no);
      const ts = 40 * s, is = 66 * s;
      const hL = fit(ctx, h, w - is - 26 * s, 999, { max: ts, min: ts, weight: 700, lh: 1.2 });
      const eL = en && en !== h ? fit(ctx, en, w - is - 26 * s, 999, { max: 24 * s, min: 24 * s, lh: 1.3 }) : null;
      const th = heightOf(hL) + (eL ? heightOf(eL) + 4 : 0);
      const hh = Math.max(is, th) + 26 * s;
      return {
        h: hh + 26 * s, keep: true,
        async draw(c, x, y) {
          await tile(c, T, ic || iconFor(`${h} ${en || ''}`, 'book'), rtl ? x + w - is : x, y + 6 * s, is);
          const tx = rtl ? x : x + is + 26 * s, tw = w - is - 26 * s;
          const ty = y + 6 * s + Math.max(0, (is - th) / 2);
          lines(c, hL, tx, ty, tw, { color: T.text, weight: 700, rtl });
          if (eL) lines(c, eL, tx, ty + heightOf(hL) + 4, tw, { color: T.faint, rtl });
          const g = c.createLinearGradient(rtl ? x + w : x, 0, rtl ? x : x + w, 0);
          g.addColorStop(0, T.accent); g.addColorStop(0.4, T.line); g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g; c.fillRect(x, y + hh, w, 3);
        },
      };
    },
    sub(h) {
      const L = fit(ctx, h, w, 999, { max: 34 * s, min: 34 * s, weight: 700, lh: 1.25 });
      return { h: heightOf(L) + 18 * s, keep: true, draw(c, x, y) { lines(c, L, x, y + 6 * s, w, { color: T.accent, weight: 700, rtl }); } };
    },
    box(t, kind) {   // 'idea' or 'key'
      const pad = 26 * s, ic = 44 * s;
      const L = fit(ctx, t, w - pad * 2 - ic - 18 * s, 999, { max: P, min: P, lh: 1.5, weight: kind === 'key' ? 600 : 400 });
      const bh = Math.max(heightOf(L), ic) + pad * 2;
      return {
        h: bh + 22 * s,
        async draw(c, x, y) {
          rr(c, x, y, w, bh, 22 * s);
          c.fillStyle = kind === 'key' ? 'rgba(245,158,11,.13)' : T.glass2; c.fill();
          c.lineWidth = 2; c.strokeStyle = kind === 'key' ? 'rgba(245,158,11,.55)' : T.line; c.stroke();
          rr(c, rtl ? x + w - 8 * s : x, y + 16 * s, 8 * s, bh - 32 * s, 4 * s);
          c.fillStyle = kind === 'key' ? '#F59E0B' : shine(c, T, x, y, 8, bh); c.fill();
          await icon(c, kind === 'key' ? 'alert' : 'idea', kind === 'key' ? '#F59E0B' : T.accent, rtl ? x + w - pad - ic : x + pad, y + pad, ic, 2.2);
          lines(c, L, rtl ? x + pad : x + pad + ic + 18 * s, y + pad, w - pad * 2 - ic - 18 * s, { color: T.text, rtl, weight: kind === 'key' ? 600 : 400 });
        },
      };
    },
    pt(x0, n) {   // a point; n = its number in a numbered list
      const p = pOf(x0), dot = n ? 46 * s : 26 * s, gap = 18 * s, iw = w - dot - gap;
      const hL = p.h ? fit(ctx, p.h, iw, 999, { max: P, min: P, weight: 700, lh: 1.35 }) : null;
      const tL = p.t ? fit(ctx, p.t, iw, 999, { max: P, min: P, lh: 1.5 }) : null;
      const th = (hL ? heightOf(hL) : 0) + (tL ? heightOf(tL) : 0);
      return {
        h: th + 16 * s,
        draw(c, x, y) {
          const dx = rtl ? x + w - dot : x;
          if (n) {
            rr(c, dx, y + 2 * s, dot, dot, dot / 2); c.fillStyle = shine(c, T, dx, y, dot, dot); c.fill();
            c.font = f(700, 24 * s); c.fillStyle = T.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
            c.fillText(String(n), dx + dot / 2, y + 2 * s + dot / 2 + 1); c.textBaseline = 'alphabetic';
          } else { rr(c, dx + 6 * s, y + P * 0.5, 16 * s, 16 * s, 8 * s); c.fillStyle = shine(c, T, dx, y, 20, 20); c.fill(); }
          const tx = rtl ? x : x + dot + gap;
          let yy = y;
          if (hL) yy += lines(c, hL, tx, yy, iw, { color: T.accent, weight: 700, rtl });
          if (tL) lines(c, tL, tx, yy, iw, { color: T.text, rtl });
        },
      };
    },
    para(t) {
      const L = fit(ctx, t, w, 999, { max: P, min: P, lh: 1.6 });
      const mk = (L1) => ({ h: heightOf(L1) + 18 * s, L: L1, cut: (n) => [mk({ ...L1, ls: L1.ls.slice(0, n) }), mk({ ...L1, ls: L1.ls.slice(n) })], draw(c, x, y) { lines(c, L1, x, y, w, { color: T.text, rtl }); } });
      return mk(L);
    },
    // a table: its rows as units, the head drawn again at the top of a new page
    table(head, rows) {
      const n = head.length, first = n > 4 ? 0.2 : n > 2 ? 0.28 : 0.4;
      const cw = head.map((_, k) => (k === 0 ? w * first : (w * (1 - first)) / (n - 1)));
      const t0 = Math.max(20, (n > 4 ? 24 : 27) * s), pad = 14 * s;
      // small enough that the longest word stays whole in its column («Osteoarthriti s»)
      ctx.font = f(700, t0);
      const over = Math.max(1, ...[head, ...rows].flatMap((r) => r.flatMap((t, k) => String(t || '').split(/\s+/).map((x) => ctx.measureText(x).width / (cw[k] - pad * 2)))));
      const ts = Math.max(17 * s, Math.floor(t0 / over));
      const row = (cells, isHead) => {
        const Ls = cells.map((t, k) => fit(ctx, t || '—', cw[k] - pad * 2, 999, { max: ts, min: ts, lh: 1.4, weight: isHead || k === 0 ? 700 : 400 }));
        const rh = Math.max(...Ls.map(heightOf)) + pad * 2;
        return {
          h: rh,
          draw(c, x, y) {
            let cx = rtl ? x + w : x;
            if (isHead) { rr(c, x, y, w, rh, [16 * s, 16 * s, 0, 0]); c.fillStyle = shine(c, T, x, y, w, rh); c.fill(); }
            else { c.fillStyle = T.glass; c.fillRect(x, y, w, rh); c.fillStyle = T.line; c.fillRect(x, y + rh - 2, w, 2); }
            Ls.forEach((L, k) => {
              const bx = rtl ? cx - cw[k] : cx;
              lines(c, L, bx + pad, y + pad, cw[k] - pad * 2, { color: isHead ? T.ink : k === 0 ? T.accent : T.text, weight: isHead || k === 0 ? 700 : 400, rtl });
              cx += rtl ? -cw[k] : cw[k];
            });
          },
        };
      };
      const H = row(head, true);
      const whole = rows.some((r) => r.includes('■'));   // a timetable stays on one page
      return [{ ...H, keep: true }, ...rows.map((r, k) => ({ ...row(r), head: H, keep: whole && k < rows.length - 1 })), { h: 22 * s, draw() {} }];
    },
    gap(h) { return { h: h * s, draw() {} }; },
  };
}

// a section heading of the other designs
function secOf(ctx, T, rtl, w, s, V, h, n) {
  const ts = (V === 'band' ? 36 : 42) * s, ind = { band: 30, side: 34, frame: 0, count: 120 }[V] * s;
  const L = fit(ctx, h, w - ind * (V === 'band' ? 2 : 1), 999, { max: ts, min: ts, weight: 700, lh: 1.25 });
  const hh = Math.max(heightOf(L), V === 'count' ? 80 * s : 0);
  return {
    h: hh + { band: 70, side: 48, frame: 74, count: 50 }[V] * s, keep: true,
    draw(c, x, y0) {
      const y = y0 + 16 * s, tx = rtl ? x + (V === 'band' ? ind : 0) : x + ind, tw = w - ind * (V === 'band' ? 2 : 1);
      if (V === 'band') {
        rr(c, x, y, w, hh + 30 * s, 16 * s); c.fillStyle = shine(c, T, x, y, w, hh); c.fill();
        lines(c, L, tx, y + 15 * s, tw, { color: T.ink, weight: 700, rtl });
      } else if (V === 'side') {
        rr(c, rtl ? x + w - 12 * s : x, y, 12 * s, hh, 6 * s); c.fillStyle = shine(c, T, x, y, 12, hh); c.fill();
        lines(c, L, tx, y, tw, { color: T.accent, weight: 700, rtl });
      } else if (V === 'frame') {
        lines(c, L, x, y, w, { color: T.text, weight: 700, side: 'center' });
        rr(c, x + w / 2 - 80 * s, y + hh + 12 * s, 160 * s, 6 * s, 3 * s); c.fillStyle = shine(c, T, x + w / 2 - 80, y, 160, 6); c.fill();
      } else {
        const nL = fit(ctx, String(n).padStart(2, '0'), 110 * s, 999, { max: 72 * s, min: 72 * s, weight: 700, lh: 1.1, rows: 1 });
        const nx = rtl ? x + w - 110 * s : x;
        lines(c, nL, nx, y - 2 * s, 110 * s, { weight: 700, rtl, grad: shine(c, T, nx, y, 110 * s, 80 * s) });
        lines(c, L, tx, y + (hh - heightOf(L)) / 2, tw, { color: T.text, weight: 700, rtl });
      }
    },
  };
}

/* ---- pages ---- */
function measureCtx() { const c = document.createElement('canvas'); c.width = 10; c.height = 10; return c.getContext('2d'); }
// the first page's head: icon, title in «لمعة», the line under it, who and when
function coverHead(ctx, T, rtl, P, doc, V = 'tiles') {
  const M = P.M, w = P.W - 2 * M, is = 96;
  if (V !== 'tiles') {
    const mid = V === 'frame', pad = V === 'band' || mid ? 48 : V === 'side' ? 44 : 0, iw = w - pad * (V === 'side' ? 1 : 2);
    const t1 = fit(ctx, doc.title, iw, 300, { max: V === 'count' ? 76 : 62, min: 38, weight: 700, lh: 1.2, rows: 4 });
    const by1 = [doc.sub, doc.who, new Date().toLocaleDateString(rtl ? 'ar' : 'en-GB', { day: 'numeric', year: 'numeric', month: 'long' })].filter(Boolean).map((x) => fit(ctx, x, iw, 100, { max: 27, min: 22, lh: 1.45, rows: 2 }));
    const th = heightOf(t1), mh = by1.reduce((h, L) => h + heightOf(L) + 4, 0), up = mid ? 130 : 0;
    const ih = up + th + mh + 24;
    return {
      h: ih + (pad && V !== 'side' ? pad * 2 : 0) + 60,
      async draw(c) {
        const x = V === 'side' ? (rtl ? M : M + pad) : M + pad;
        let y = M + (V === 'side' ? 0 : pad);
        const bh = ih + pad * 2;
        if (V === 'band') { rr(c, M, M, w, bh, 36); c.fillStyle = shine(c, T, M, M, w, bh); c.fill(); }
        if (V === 'side') { rr(c, rtl ? P.W - M - 16 : M, M, 16, ih, 8); c.fillStyle = shine(c, T, M, M, 16, ih); c.fill(); }
        if (mid) {
          rr(c, M, M, w, bh, 30); c.lineWidth = 4; c.strokeStyle = T.accent; c.stroke();
          rr(c, M + 14, M + 14, w - 28, bh - 28, 20); c.lineWidth = 1.5; c.strokeStyle = T.line; c.stroke();
          await tile(c, T, doc.ic || iconFor(doc.title, 'book'), P.W / 2 - 48, y, is);
        }
        if (V === 'count') { c.globalAlpha = 0.09; await icon(c, doc.ic || iconFor(doc.title, 'book'), T.accent, rtl ? M - 20 : P.W - M - 300, M - 30, 320, 1.4); c.globalAlpha = 1; }
        y += up;
        lines(c, t1, x, y, iw, { weight: 700, rtl, side: mid ? 'center' : 'start', ...(V === 'band' ? { color: T.ink } : V === 'side' || mid ? { color: T.text } : { grad: shine(c, T, x, y, iw, th) }) });
        y += th + 24;
        by1.forEach((L) => { lines(c, L, x, y, iw, { color: V === 'band' ? T.ink : T.muted, rtl, side: mid ? 'center' : 'start' }); y += heightOf(L) + 4; });
      },
    };
  }
  const tL = fit(ctx, doc.title, w - is - 30, 260, { max: 64, min: 40, weight: 700, lh: 1.18, rows: 3 });
  const sL = doc.sub ? fit(ctx, doc.sub, w, 120, { max: 32, min: 24, lh: 1.4, rows: 2 }) : null;
  const h = Math.max(is, heightOf(tL)) + (sL ? heightOf(sL) + 16 : 0) + 110;
  return {
    h,
    async draw(c) {
      await tile(c, T, doc.ic || iconFor(doc.title, 'book'), rtl ? P.W - M - is : M, M, is);
      const tx = rtl ? M : M + is + 30, tw = w - is - 30;
      const ty = M + Math.max(0, (is - heightOf(tL)) / 2);
      lines(c, tL, tx, ty, tw, { weight: 700, rtl, grad: shine(c, T, tx, ty, tw, heightOf(tL)) });
      let y = M + Math.max(is, heightOf(tL)) + 16;
      if (sL) y += lines(c, sL, M, y, w, { color: T.muted, rtl }) + 16;
      const by = [doc.who, new Date().toLocaleDateString(rtl ? 'ar' : 'en-GB', { day: 'numeric', year: 'numeric', month: 'long' })].filter(Boolean).map((x) => `\u2068${x}\u2069`).join('  ·  ');
      c.font = f(600, 22);
      if (c.measureText(by).width + 30 <= w) pill(c, T, by, rtl ? P.W - M : M, y + 6, { size: 22, fill: T.glass2, color: T.muted, side: rtl ? 'end' : 'start' });
      else lines(c, fit(c, by, w, 66, { max: 24, min: 18, lh: 1.35, rows: 2 }), M, y, w, { color: T.muted, rtl });
      rr(c, M, y + 74, w, 3, 2); c.fillStyle = T.line; c.fill();
    },
  };
}
function footer(c, T, rtl, P, k, n, title) {
  c.font = f(400, 20); c.fillStyle = T.faint; c.textBaseline = 'alphabetic';
  c.direction = 'ltr'; c.textAlign = rtl ? 'left' : 'right';
  c.fillText(`${k} / ${n}`, rtl ? P.M : P.W - P.M, P.H - 50);
  c.direction = AR.test(title) ? 'rtl' : 'ltr'; c.textAlign = rtl ? 'right' : 'left';
  const t = title.length > 70 ? title.slice(0, 68) + '…' : title;
  c.fillText(t, rtl ? P.W - P.M : P.M, P.H - 50);
}

/* A paper of flowing units on A4 pages: [{ canvas }] */
async function flow(doc, make, scale = 1) {
  await loadFonts();
  const T = lookOf(doc.theme);
  const rtl = !!doc.rtl;
  const P = { ...A4, M: 90 };
  const m = measureCtx();
  const w = P.W - 2 * P.M;
  const V = desOf('site', doc.des);
  const units = make(U(m, T, rtl, w, 1, V)).flat(3).filter(Boolean);
  const top0 = coverHead(m, T, rtl, P, doc, V);
  const bottom = P.H - 110;
  // lay the units on pages
  const pages = paginate(units, P.M + top0.h, P.M + 20, bottom);
  const out = [];
  for (let k = 0; k < pages.length; k++) {
    const c = document.createElement('canvas');
    c.width = Math.round(P.W * scale); c.height = Math.round(P.H * scale);
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    ctx.__rec = [];
    bg(ctx, T, k === 0, P.W, P.H);
    if (k === 0) await top0.draw(ctx);
    for (const { u, y: yy } of pages[k]) await u.draw(ctx, P.M, yy, w);
    footer(ctx, T, rtl, P, k + 1, pages.length, doc.title);
    out.push({ canvas: c, text: ctx.__rec, W: P.W, H: P.H });
  }
  return out;
}

/* ---- the summary ---- */
export function drawSummary(s, scale) {
  return flow(s, (u) => s.secs.map((x) => [
    u.sec(x.h, x.en),
    x.idea ? u.box(x.idea, 'idea') : null,
    ...x.pts.map((p) => u.pt(p)),
    x.table ? u.table(x.table.head, x.table.rows) : null,
    x.key ? u.box(x.key, 'key') : null,
    u.gap(26),
  ]), scale);
}

/* ---- a written answer (the report tool and the others): its markdown as a paper ---- */
const clean = (t) => String(t).replace(/\*\*|__|`/g, '').trim();
export function blocksOf(md) {
  const out = [];
  const L = String(md || '').replace(/\r/g, '').split('\n');
  for (let k = 0; k < L.length; k++) {
    const ln = L[k].trim().replace(/^>\s?(?!\d)/, '');   // a quoted line; «> 60 min» is not one
    if (!ln || /^[-*_]{3,}$/.test(ln)) continue;
    let m;
    if (/^\|.*\|$/.test(ln)) {   // a table: its lines together, the |---| line left out
      const rows = [];
      for (; k < L.length && /^\|.*\|$/.test(L[k].trim()); k++) {
        const r = L[k].trim().slice(1, -1).split('|').map((x) => clean(x));
        if (!r.every((x) => /^:?-{2,}:?$/.test(x))) rows.push(r);
      }
      k--;
      if (rows.length > 1) { const n = rows[0].length; out.push({ k: 'table', head: rows[0], rows: rows.slice(1).map((r) => rows[0].map((_, j) => r[j] || '')).slice(0, 30), n }); }
    } else if ((m = ln.match(/^(#{1,4})\s+(.*)$/))) out.push({ k: m[1].length <= 2 ? 'sec' : 'sub', t: clean(m[2]) });
    else if ((m = ln.match(/^(?:[-*•●▪]|\d+[.)])\s+(.*)$/))) {
      const num = /^\d/.test(ln);
      const raw = m[1];
      const b = raw.match(/^\*\*(.+?)\*\*\s*[:：-]?\s*(.*)$/);
      out.push({ k: num ? 'num' : 'pt', p: b ? { h: clean(b[1]).replace(/[:：]$/, ''), t: clean(b[2]) } : { h: '', t: clean(raw) } });
    } else if (/^\*\*[^*]+\*\*\s*[:：]?$/.test(ln)) out.push({ k: 'sub', t: clean(ln).replace(/[:：]$/, '') });
    else out.push({ k: 'para', t: clean(ln) });
  }
  return out;
}
export function drawAnswer(a, scale) {
  const bs = blocksOf(a.text);
  let n = 0;
  return flow(a, (u) => bs.map((b) => {
    if (b.k !== 'num') n = 0;
    if (b.k === 'sec') return [u.gap(10), u.sec(b.t)];
    if (b.k === 'sub') return u.sub(b.t);
    if (b.k === 'pt') return u.pt(b.p);
    if (b.k === 'num') return u.pt(b.p, ++n);
    if (b.k === 'table') return u.table(b.head, b.rows);
    return u.para(b.t);
  }), scale);
}

/* ---- the poster: one A3 page, the sections in two columns ---- */
export async function drawPoster(po, scale = 1) {
  await loadFonts();
  const T = lookOf(po.theme);
  const rtl = !!po.rtl;
  const P = { ...A3, M: 90 };
  const c = document.createElement('canvas');
  c.width = Math.round(P.W * scale); c.height = Math.round(P.H * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);
  ctx.__rec = [];
  const w = P.W - 2 * P.M, gap = 40, colW = (w - gap) / 2;
  const plan = (s) => {
    const m = measureCtx();
    // the head band
    const tL = fit(m, po.title, w - 260, 330, { max: 96 * s, min: 52, weight: 700, lh: 1.14, rows: 3 });
    const sL = po.sub ? fit(m, po.sub, w - 260, 140, { max: 40 * s, min: 26, lh: 1.4, rows: 2 }) : null;
    const headH = 90 + heightOf(tL) + (sL ? heightOf(sL) + 18 : 0) + (po.who ? 80 : 30);
    // the key messages
    const keys = po.key || [];
    const kw = keys.length ? (w - gap * (keys.length - 1)) / keys.length : 0;
    const kLs = keys.map((k) => fit(m, k, kw - 60, 999, { max: 32 * s, min: 32 * s, weight: 600, lh: 1.45 }));
    const keyH = keys.length ? Math.max(...kLs.map(heightOf)) + 130 : 0;
    // the sections
    const secs = po.secs.map((x) => {
      const u = U(m, T, rtl, colW - 60, s);
      const hd = u.sec(x.h, '', iconFor(x.h));
      const ps = x.pts.map((p) => u.pt(p));
      return { hd, ps, h: 60 + hd.h + ps.reduce((a, p) => a + p.h, 0) };
    });
    const cols = [[], []], ch = [0, 0];
    secs.forEach((x) => { const k = ch[0] <= ch[1] ? 0 : 1; cols[k].push(x); ch[k] += x.h + gap; });
    const refs = po.refs || [];
    const rLs = refs.map((r, k) => fit(m, `${k + 1}. ${r}`, w - 60, 999, { max: 22 * s, min: 22 * s, lh: 1.4 }));
    const refH = refs.length ? rLs.reduce((a, L) => a + heightOf(L) + 6, 0) + 100 : 0;
    const all = P.M + headH + gap + (keyH ? keyH + gap : 0) + Math.max(...ch) + (refH ? refH : 0) + P.M;
    return { tL, sL, headH, keys, kw, kLs, keyH, cols, ch, refs, rLs, refH, all };
  };
  let L;
  for (let s = 1.5; s >= 0.6; s -= 0.05) { L = plan(s); if (L.all <= P.H) break; }
  bg(ctx, T, true, P.W, P.H);
  let y = P.M;
  // head
  glass(ctx, T, P.M, y, w, L.headH, 40, true);
  rr(ctx, P.M + 40, y, w - 80, 8, 4); ctx.fillStyle = shine(ctx, T, P.M, y, w, 8); ctx.fill();
  await tile(ctx, T, po.ic || iconFor(po.title, 'flask'), rtl ? P.M + 50 : P.W - P.M - 50 - 150, y + 50, 150);
  const tx = rtl ? P.M + 230 : P.M + 50, tw = w - 280;
  lines(ctx, L.tL, tx, y + 50, tw, { weight: 700, rtl, grad: shine(ctx, T, tx, y + 50, tw, heightOf(L.tL)) });
  let yy = y + 50 + heightOf(L.tL) + 18;
  if (L.sL) yy += lines(ctx, L.sL, tx, yy, tw, { color: T.muted, rtl }) + 18;
  if (po.who) pill(ctx, T, po.who, rtl ? tx + tw : tx, yy + 6, { size: 26, fill: T.glass2, color: T.text, side: rtl ? 'end' : 'start' });
  y += L.headH + gap;
  // key messages
  if (L.keyH) {
    for (let k = 0; k < L.keys.length; k++) {
      const kx = rtl ? P.W - P.M - (k + 1) * L.kw - k * gap : P.M + k * (L.kw + gap);
      rr(ctx, kx, y, L.kw, L.keyH, 30); ctx.fillStyle = shine(ctx, T, kx, y, L.kw, L.keyH); ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1;
      ctx.lineWidth = 3; ctx.strokeStyle = T.accent; ctx.stroke();
      await icon(ctx, 'spark', T.accent, rtl ? kx + L.kw - 30 - 50 : kx + 30, y + 26, 50, 2.2);
      lines(ctx, L.kLs[k], kx + 30, y + 96, L.kw - 60, { color: T.text, weight: 600, rtl });
    }
    y += L.keyH + gap;
  }
  // the two columns
  for (let c2 = 0; c2 < 2; c2++) {
    let cy = y;
    const cx = rtl ? P.W - P.M - (c2 + 1) * colW - c2 * gap : P.M + c2 * (colW + gap);
    for (const x of L.cols[c2]) {
      glass(ctx, T, cx, cy, colW, x.h, 30, true);
      await x.hd.draw(ctx, cx + 30, cy + 30, colW - 60);
      let py = cy + 30 + x.hd.h;
      for (const p of x.ps) { p.draw(ctx, cx + 30, py, colW - 60); py += p.h; }
      cy += x.h + gap;
    }
  }
  y += Math.max(...L.ch);
  if (L.refH) {
    const ry = Math.min(y, P.H - P.M - L.refH);
    glass(ctx, T, P.M, ry, w, L.refH - 10, 26);
    const hL = fit(ctx, rtl ? 'المراجع' : 'References', w - 60, 40, { max: 28, min: 28, weight: 700, rows: 1 });
    lines(ctx, hL, P.M + 30, ry + 24, w - 60, { color: T.accent, weight: 700, rtl });
    let ty = ry + 70;
    L.rLs.forEach((rl) => { ty += lines(ctx, rl, P.M + 30, ty, w - 60, { color: T.muted, rtl: rtl && AR.test(rl.ls[0] || '') }) + 6; });
  }
  return [{ canvas: c, text: ctx.__rec, W: P.W, H: P.H }];
}

/* the pages as one PDF, with its text layer (deckDraw.js pdfOf) */
export async function savePdf(pages, name, size = A4) {
  const bytes = await pdfOf(pages, size.pt, { title: name.replace(/\.pdf$/, '') });
  save(new Blob([bytes], { type: 'application/pdf' }), name);
}

// the site theme the student uses now, the paper's look until they choose another
export function siteLook() {
  const c = document.documentElement.classList;
  return c.contains('pd-light') ? 'light' : c.contains('pd-dusk') ? 'dusk' : 'duck';
}
