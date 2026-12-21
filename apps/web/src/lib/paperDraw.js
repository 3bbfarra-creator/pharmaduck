/* «بحث بروفشينال» (owner, 2026-12-21: «خلي الطالب يختار شو لغة البحث وهل بده يكون بستايل الموقع، ولا شكل بحث
   بروفشينال»): a report tool answer drawn as an academic paper instead of the site's look (lib/docDraw.js drawAnswer).
   White A4 pages, Amiri (a serif with Arabic and Latin, public/fonts, OFL) in black, the title centred over a rule,
   numbered section headings, tables with three rules and no fills, references with a hanging number, a running head
   from page 2 and the page number at the foot. It reads the same markdown as drawAnswer (blocksOf) and draws with
   lib/deckDraw.js's fit()/lines(), so the PDF keeps its hidden text layer (search, select, copy). */
import { KIT, setFace } from '@/lib/deckDraw';
import { A4, blocksOf } from '@/lib/docDraw';

const { AR, fit, lines, heightOf } = KIT;
const FAM = '"PD Amiri", "Amiri", "Times New Roman", serif';
const INK = '#111111', SOFT = '#555555', RULE = '#222222';
const P = { ...A4, MX: 130, MT: 140, MB: 150 };
const BODY = 27, LH = 1.65;

let ready = null;
function loadAmiri() {
  if (!ready) {
    ready = Promise.all([['Regular', 400], ['Bold', 700]].map(async ([n, w]) => {
      const ff = new FontFace('PD Amiri', `url(/fonts/Amiri-${n}.ttf)`, { weight: String(w) });
      document.fonts.add(await ff.load());
    })).catch(() => { ready = null; });
  }
  return ready;
}

// headings that keep no number: abstract, keywords, references
const UNNUM = /^(abstract|keywords?|references?|bibliography|الملخص|ملخص|المستخلص|الكلمات المفتاحية|كلمات مفتاحية|المراجع|المصادر)(?![\p{L}])/iu;
const REFS = /^(references?|bibliography|المراجع|المصادر)/i;
const big = 99999;

function units(m, bs, rtl, w) {
  const out = [];
  let sec = 0, sub = 0, n = 0, refs = false;
  const text = (t, size, weight, indent = 0, label = '') => {
    const iw = w - indent;
    const L = fit(m, t, iw, big, { max: size, min: size, weight, lh: LH });
    const lb = label ? fit(m, label, indent, big, { max: size, min: size, weight: 400, lh: LH, rows: 1 }) : null;
    return {
      h: heightOf(L) + size * 0.55,
      draw(c, x, y) {
        const ix = rtl ? x : x + indent;
        lines(c, L, ix, y, iw, { color: INK, weight, rtl });
        if (lb) lines(c, lb, rtl ? x + w - indent : x, y, indent - 8, { color: INK, rtl });
      },
    };
  };
  for (const b of bs) {
    if (b.k !== 'num') n = 0;
    if (b.k === 'sec') {
      refs = REFS.test(b.t);
      const plain = UNNUM.test(b.t) || /^\d+[.)]?\s/.test(b.t);
      if (!plain) { sec++; sub = 0; }
      const t = plain ? b.t : `${sec}. ${b.t}`;
      const L = fit(m, t, w, big, { max: 33, min: 33, weight: 700, lh: 1.3 });
      out.push({ h: heightOf(L) + 46, keep: true, draw(c, x, y) { lines(c, L, x, y + 26, w, { color: INK, weight: 700, rtl }); } });
    } else if (b.k === 'sub') {
      sub++;
      const t = sec && !/^\d/.test(b.t) ? `${sec}.${sub} ${b.t}` : b.t;
      const L = fit(m, t, w, big, { max: 29, min: 29, weight: 700, lh: 1.3 });
      out.push({ h: heightOf(L) + 26, keep: true, draw(c, x, y) { lines(c, L, x, y + 10, w, { color: INK, weight: 700, rtl }); } });
    } else if (b.k === 'table') {
      out.push(...table(m, b.head, b.rows, rtl, w));
    } else if (refs) {
      // a reference: its number hangs in the margin of the list
      const raw = b.k === 'para' ? b.t : [b.p.h, b.p.t].filter(Boolean).join(': ');
      const own = raw.match(/^\[?(\d+)[\].)]\s*(.*)$/);
      n = own ? +own[1] : n + 1;
      out.push(text(own ? own[2] : raw, 23, 400, 52, `[${n}]`));
    } else if (b.k === 'pt' || b.k === 'num') {
      const t = [b.p.h, b.p.t].filter(Boolean).join(b.p.t ? ': ' : '');
      out.push(text(t, BODY, 400, 44, b.k === 'num' ? `${++n}.` : '•'));
    } else out.push(text(b.t, BODY, 400));
  }
  return out;
}

// a table with three rules (over the head, under it, under the last row) and no fills; a row is one unit, the head
// is drawn again on the next page
function table(m, head, rows, rtl, w) {
  const nc = head.length, cw = w / nc, pad = 12, S = 22;
  const cell = (t, weight) => fit(m, t || '', cw - pad * 2, big, { max: S, min: S, weight, lh: 1.45 });
  const row = (cells, weight, top, bottom) => {
    const Ls = cells.map((t) => cell(t, weight));
    const h = Math.max(...Ls.map(heightOf)) + pad * 2;
    return {
      h,
      draw(c, x, y) {
        Ls.forEach((L, j) => {
          const cx = rtl ? x + w - (j + 1) * cw : x + j * cw;
          lines(c, L, cx + pad, y + pad, cw - pad * 2, { color: INK, weight, rtl: AR.test(L.ls[0] || '') || rtl });
        });
        c.fillStyle = RULE;
        if (top) c.fillRect(x, y, w, top);
        if (bottom) c.fillRect(x, y + h - bottom, w, bottom);
      },
    };
  };
  const hd = row(head, 700, 2.5, 1.2);
  const body = rows.map((r, k) => ({ ...row(r, 400, 0, k === rows.length - 1 ? 2.5 : 0), head: hd }));
  return [{ h: 14, draw() {} }, { ...hd, keep: true }, ...body, { h: 24, draw() {} }];
}

/* the answer as paper pages: [{ canvas, text, W, H }], for docDraw.js savePdf */
export async function drawPaper(a, scale = 1) {
  await loadAmiri();
  await document.fonts.ready;
  setFace(FAM);
  try {
    const rtl = !!a.rtl;
    let md = String(a.text || '');
    // a first «# title» line is the paper's title
    let title = a.title;
    const first = md.match(/^\s*#\s+(.+)\s*\n/);
    if (first) { title = first[1].replace(/\*\*/g, '').trim(); md = md.slice(first[0].length); }
    const m = document.createElement('canvas').getContext('2d');
    const w = P.W - 2 * P.MX;
    const us = units(m, blocksOf(md), rtl, w);
    // page 1's head: the title, the date, a rule
    const tL = fit(m, title, w - 60, big, { max: 46, min: 46, weight: 700, lh: 1.3 });
    const date = new Date().toLocaleDateString(rtl ? 'ar' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const dL = fit(m, date, w, big, { max: 23, min: 23, lh: 1.3, rows: 1 });
    // the cover lines (a proposal: who wrote it, the supervisor, the university), each centred under the title
    const cL = (a.cover || []).map((x) => fit(m, x, w, big, { max: 25, min: 25, lh: 1.4, rows: 2 }));
    const coverH = cL.reduce((h, L) => h + heightOf(L) + 6, cL.length ? 12 : 0);
    const headH = heightOf(tL) + coverH + heightOf(dL) + 70;
    const bottom = P.H - P.MB;
    const pages = [[]];
    let y = P.MT + headH, start = true;
    for (let k = 0; k < us.length; k++) {
      const u = us[k];
      let need = u.h;
      for (let j = k; us[j] && us[j].keep && us[j + 1]; j++) need += us[j + 1].h;
      if (!start && y + Math.min(need, bottom - P.MT - 40) > bottom) {
        pages.push([]); y = P.MT; start = true;
        if (u.head) { pages[pages.length - 1].push({ u: u.head, y }); y += u.head.h; }
      }
      pages[pages.length - 1].push({ u, y });
      y += u.h; start = false;
    }
    const out = [];
    for (let k = 0; k < pages.length; k++) {
      const c = document.createElement('canvas');
      c.width = Math.round(P.W * scale); c.height = Math.round(P.H * scale);
      const ctx = c.getContext('2d');
      ctx.scale(scale, scale);
      ctx.__rec = [];
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, P.W, P.H);
      if (k === 0) {
        lines(ctx, tL, P.MX + 30, P.MT, w - 60, { color: INK, weight: 700, side: 'center' });
        let cy = P.MT + heightOf(tL) + 18;
        cL.forEach((L) => { lines(ctx, L, P.MX, cy, w, { color: INK, side: 'center' }); cy += heightOf(L) + 6; });
        lines(ctx, dL, P.MX, cy + (cL.length ? 6 : 0), w, { color: SOFT, side: 'center' });
        ctx.fillStyle = RULE; ctx.fillRect(P.MX, P.MT + headH - 26, w, 1.5);
      } else {
        // the running head
        const rL = fit(ctx, title.length > 80 ? title.slice(0, 78) + '…' : title, w, 40, { max: 19, min: 19, rows: 1 });
        lines(ctx, rL, P.MX, 70, w, { color: SOFT, side: 'center' });
        ctx.fillStyle = '#bbbbbb'; ctx.fillRect(P.MX, 104, w, 1);
      }
      for (const { u, y: yy } of pages[k]) u.draw(ctx, P.MX, yy, w);
      const nL = fit(ctx, String(k + 1), 200, 40, { max: 21, min: 21, rows: 1 });
      lines(ctx, nL, P.W / 2 - 100, P.H - 95, 200, { color: SOFT, side: 'center' });
      out.push({ canvas: c, text: ctx.__rec, W: P.W, H: P.H });
    }
    return out;
  } finally { setFace(); }
}
