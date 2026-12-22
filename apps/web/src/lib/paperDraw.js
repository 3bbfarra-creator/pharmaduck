/* «بحث بروفشينال» (owner, 2026-12-21: «خلي الطالب يختار شو لغة البحث وهل بده يكون بستايل الموقع، ولا شكل بحث
   بروفشينال»): a report tool answer drawn as an academic paper instead of the site's look (lib/docDraw.js drawAnswer).
   White A4 pages, Amiri (a serif with Arabic and Latin, public/fonts, OFL) in black, the title centred over a rule,
   numbered section headings, tables with three rules and no fills, references with a hanging number, a running head
   from page 2 and the page number at the foot. It reads the same markdown as drawAnswer (blocksOf) and draws with
   lib/deckDraw.js's fit()/lines(), so the PDF keeps its hidden text layer (search, select, copy). */
import { KIT, setFace } from '@/lib/deckDraw';
import { A4, blocksOf } from '@/lib/docDraw';
import { desOf, inkOf, isAr } from '@/lib/duckDesigns';

const { AR, rr, fit, lines, heightOf } = KIT;
const FAM = '"PD Amiri", "Amiri", "Times New Roman", serif';
const INK = '#111111', SOFT = '#555555', RULE = '#222222';
const P = { ...A4, MX: 130, MT: 140, MB: 150 };
const BODY0 = 27, LH = 1.65;

/* The designs (lib/duckDesigns.js PRO): the same words, laid out differently. fam: the typeface · head: page 1's top ·
   sec: a section heading · table · strip: a colour strip down every page. The first one is the look before designs. */
const NASKH = '"PD Naskh", "PD Amiri", "Times New Roman", serif', ALM = '"PD Almarai", "Readex Pro", Arial, sans-serif';
const DES = {
  classic: { fam: FAM, head: 'center', sec: 'plain', table: 'rules' },
  band: { fam: ALM, head: 'band', sec: 'under', table: 'fill', body: 25 },
  side: { fam: NASKH, head: 'start', sec: 'bar', table: 'zebra', strip: true, body: 25 },
  cover: { fam: FAM, head: 'cover', sec: 'center', table: 'rules' },
  journal: { fam: NASKH, head: 'journal', sec: 'block', table: 'zebra', body: 24 },
  modern: { fam: ALM, head: 'box', sec: 'num', table: 'grid', body: 25 },
};
const mix = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const extra = {};
// Noto Naskh Arabic and Almarai (public/fonts, OFL), each loaded only when its design is drawn
function loadFace(fam, file) {
  if (!extra[fam]) {
    extra[fam] = Promise.all([['arabic', 'U+0600-06FF,U+0750-077F,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF'], ['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+2000-200B,U+2010-206F,U+20AC,U+2122,U+2212']]
      .flatMap(([sub, range]) => [400, 700].map(async (w) => {
        const ff = new FontFace(fam, `url(/fonts/${file}-${sub}-${w}-normal.woff2)`, { weight: String(w), unicodeRange: range });
        document.fonts.add(await ff.load());
      }))).catch(() => { delete extra[fam]; });
  }
  return extra[fam];
}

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

// plain: a student's own file (lib/duckConvert.js): no numbers added, each paragraph in its own direction, pictures kept
function units(m, bs, rtl0, w, plain = false, D = DES.classic, C = INK) {
  const BODY = D.body || BODY0;
  let rtl = rtl0;
  const out = [];
  let sec = 0, sub = 0, n = 0, refs = false;
  const text = (t, size, weight, indent = 0, label = '') => {
    const iw = w - indent;
    const rtl1 = rtl;
    const L = fit(m, t, iw, big, { max: size, min: size, weight, lh: LH });
    const lb = label ? fit(m, label, indent, big, { max: size, min: size, weight: 400, lh: LH, rows: 1 }) : null;
    return {
      h: heightOf(L) + size * 0.55,
      draw(c, x, y) {
        const ix = rtl1 ? x : x + indent;
        lines(c, L, ix, y, iw, { color: INK, weight, rtl: rtl1 });
        if (lb) lines(c, lb, rtl1 ? x + w - indent : x, y, indent - 8, { color: INK, rtl: rtl1 });
      },
    };
  };
  for (const b of bs) {
    if (b.k !== 'num') n = 0;
    if (plain) rtl = isAr(b.k === 'table' ? b.rows.flat().join(' ') : b.t || (b.p && `${b.p.h} ${b.p.t}`));
    const rt = rtl;
    if (b.k === 'img') {
      const k = Math.min(w / b.w, 900 / b.h, 2), iw = b.w * k, ih = b.h * k;
      out.push({ h: ih + 24, draw(c, x, y) { c.drawImage(b.pic, x + (w - iw) / 2, y + 6, iw, ih); } });
    } else if (b.k === 'sec') {
      refs = !plain && REFS.test(b.t);
      const bare = plain || UNNUM.test(b.t) || /^\d+[.)]?\s/.test(b.t);
      if (!bare) { sec++; sub = 0; }
      const t = bare ? b.t : `${sec}. ${b.t}`;
      out.push(heading(m, bare || D.sec !== 'num' ? t : b.t, w, rt, D.sec, C, bare ? 0 : sec));
    } else if (b.k === 'sub') {
      sub++;
      const t = sec && !/^\d/.test(b.t) ? `${sec}.${sub} ${b.t}` : b.t;
      const L = fit(m, t, w, big, { max: 29, min: 29, weight: 700, lh: 1.3 });
      out.push({ h: heightOf(L) + 26, keep: true, draw(c, x, y) { lines(c, L, x, y + 10, w, { color: C, weight: 700, rtl: rt }); } });
    } else if (b.k === 'table') {
      out.push(...table(m, b.head, b.rows, rtl, w, D.table, C));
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

// a section heading in the design's way; n = its number (drawn in a square by «num»)
function heading(m, t, w, rtl, kind, C, n) {
  const S = kind === 'block' ? 29 : 33, sq = kind === 'num' && n ? 56 : 0;
  const ind = kind === 'bar' ? 28 : kind === 'block' ? 20 : sq ? sq + 20 : 0;
  const L = fit(m, t, w - ind - (kind === 'block' ? 20 : 0), big, { max: S, min: S, weight: 700, lh: 1.3 });
  const hh = Math.max(heightOf(L), sq);
  return {
    h: hh + { plain: 46, under: 62, bar: 52, center: 66, block: 68, num: 56 }[kind], keep: true,
    draw(c, x, y) {
      const color = kind === 'plain' ? INK : C, iw = w - ind - (kind === 'block' ? 20 : 0);
      const tx = rtl ? x + (kind === 'block' ? 20 : 0) : x + ind, ty = y + (kind === 'block' ? 36 : 28);
      c.fillStyle = C;
      if (kind === 'under') { c.fillRect(x, ty + hh + 8, w, 2); c.fillRect(rtl ? x + w - 130 : x, ty + hh + 5, 130, 7); }
      if (kind === 'bar') c.fillRect(rtl ? x + w - 9 : x, ty, 9, hh);
      if (kind === 'block') { c.fillStyle = mix(C, 0.1); c.fillRect(x, ty - 12, w, hh + 24); c.fillStyle = C; c.fillRect(x, ty + hh + 12, w, 2); }
      if (kind === 'center') { c.fillRect(x + w / 2 - 60, ty + hh + 10, 120, 3); lines(c, L, x, ty, w, { color, weight: 700, side: 'center' }); return; }
      if (sq) {
        const sx = rtl ? x + w - sq : x;
        rr(c, sx, ty, sq, sq, 12); c.fill();
        const nL = fit(m, String(n), sq, big, { max: 30, min: 30, weight: 700, rows: 1 });
        lines(c, nL, sx, ty + sq / 2 - 19, sq, { color: '#fff', weight: 700, side: 'center' });
      }
      lines(c, L, tx, ty + (sq ? Math.max(0, (sq - heightOf(L)) / 2) : 0), iw, { color, weight: 700, rtl });
    },
  };
}

// a table with three rules (over the head, under it, under the last row) and no fills; a row is one unit, the head
// is drawn again on the next page
function table(m, head, rows, rtl, w, kind = 'rules', C = INK) {
  const nc = head.length, pad = 12, S = 22, whole = rows.some((r) => r.includes('■'));
  // a timetable's months are narrow and its activity wide; other tables share the width
  const c0 = whole ? w * 0.3 : w / nc, cn = (w - c0) / Math.max(1, nc - 1), cw = (j) => (j ? cn : c0), at = (j) => (j ? c0 + (j - 1) * cn : 0);
  const cell = (t, weight, j) => fit(m, t || '', cw(j) - pad * 2, big, { max: S, min: S, weight, lh: 1.45 });
  const row = (cells, weight, top, bottom, k = -1) => {
    const Ls = cells.map((t, j) => cell(t, weight, j));
    const h = Math.max(...Ls.map(heightOf)) + pad * 2;
    return {
      h,
      draw(c, x, y) {
        const hd0 = k < 0;
        if (hd0 && (kind === 'fill' || kind === 'grid')) { c.fillStyle = C; c.fillRect(x, y, w, h); }
        if (kind === 'zebra' && (hd0 || k % 2)) { c.fillStyle = mix(C, hd0 ? 0.18 : 0.06); c.fillRect(x, y, w, h); }
        const color = hd0 && (kind === 'fill' || kind === 'grid') ? '#FFFFFF' : hd0 && kind === 'zebra' ? C : INK;
        Ls.forEach((L, j) => {
          const cx = rtl ? x + w - at(j) - cw(j) : x + at(j);
          lines(c, L, cx + pad, y + pad, cw(j) - pad * 2, { color, weight, rtl: AR.test(L.ls[0] || '') || rtl });
        });
        if (kind !== 'rules') {
          c.fillStyle = kind === 'grid' ? mix(C, 0.45) : mix(C, 0.25);
          c.fillRect(x, y + h - 1.5, w, 1.5);
          if (kind === 'grid') for (let j = 0; j <= nc; j++) c.fillRect(Math.min(x + w - 1.5, rtl ? x + w - at(j) : x + at(j)), y, 1.5, h);
          return;
        }
        c.fillStyle = RULE;
        if (top) c.fillRect(x, y, w, top);
        if (bottom) c.fillRect(x, y + h - bottom, w, bottom);
      },
    };
  };
  const hd = row(head, 700, 2.5, 1.2);
  // a timetable that fits one page is not split over two (owner, 2026-12-22)
  const body = rows.map((r, k) => ({ ...row(r, 400, 0, k === rows.length - 1 ? 2.5 : 0, k), head: hd, keep: whole && k < rows.length - 1 }));
  return [{ h: 14, keep: true, draw() {} }, { ...hd, keep: true }, ...body, { h: 24, draw() {} }];
}

// page 1's top in the design's way: { h, draw(c, x, y) }; null for the classic one, drawn below
function topOf(m, kind, { title, cover, date, w, rtl, C }) {
  if (kind === 'center') return null;
  const meta = [...cover, date];
  if (kind === 'cover') {
    const tL = fit(m, title, w - 160, 620, { max: 66, min: 38, weight: 700, lh: 1.3 });
    const cL = meta.map((x) => fit(m, x, w - 120, big, { max: 30, min: 30, lh: 1.5 }));
    return {
      h: 0,
      draw(c, x) {
        c.strokeStyle = C; c.lineWidth = 5; c.strokeRect(70, 70, P.W - 140, P.H - 140);
        c.lineWidth = 1.5; c.strokeRect(86, 86, P.W - 172, P.H - 172);
        const ty = Math.max(300, P.H * 0.38 - heightOf(tL) / 2);
        c.fillStyle = C; c.fillRect(P.W / 2 - 90, ty - 50, 180, 6); c.fillRect(P.W / 2 - 90, ty + heightOf(tL) + 44, 180, 6);
        lines(c, tL, x + 80, ty, w - 160, { color: C, weight: 700, side: 'center' });
        let y = P.H - 210 - cL.reduce((h, L) => h + heightOf(L) + 10, 0);
        cL.forEach((L, k) => { lines(c, L, x + 60, y, w - 120, { color: k === cL.length - 1 ? SOFT : INK, side: 'center' }); y += heightOf(L) + 10; });
      },
    };
  }
  const box = kind === 'box' ? 44 : 0, iw = w - box * 2;
  const tL = fit(m, title, iw, big, { max: kind === 'journal' ? 42 : 48, min: 34, weight: 700, lh: 1.3 });
  const cL = meta.map((x) => fit(m, x, iw, big, { max: 24, min: 24, lh: 1.45 }));
  const th = heightOf(tL), mh = cL.reduce((h, L) => h + heightOf(L) + 4, 0);
  const put = (c, x, y, c1, c2) => { lines(c, tL, x, y, iw, { color: c1, weight: 700, rtl }); let yy = y + th + 22; cL.forEach((L) => { lines(c, L, x, yy, iw, { color: c2, rtl }); yy += heightOf(L) + 4; }); };
  if (kind === 'band') {
    return { h: th + mh + 90, draw(c, x, y) { c.fillStyle = C; c.fillRect(0, 0, P.W, y + th + mh + 62); c.fillStyle = mix('#000000', 0.18); c.fillRect(0, y + th + mh + 50, P.W, 12); put(c, x, y - 20, '#FFFFFF', 'rgba(255,255,255,.85)'); } };
  }
  if (kind === 'journal') {
    return { h: th + mh + 100, draw(c, x, y) { c.fillStyle = C; c.fillRect(x, y - 24, w, 8); c.fillRect(x, y - 11, w, 2); put(c, x, y + 14, INK, SOFT); c.fillStyle = C; c.fillRect(x, y + th + mh + 54, w, 2); c.fillRect(x, y + th + mh + 60, w, 8); } };
  }
  if (kind === 'box') {
    return { h: th + mh + 130, draw(c, x, y) { rr(c, x, y - 20, w, th + mh + 106, 26); c.fillStyle = mix(C, 0.09); c.fill(); c.lineWidth = 2.5; c.strokeStyle = C; c.stroke(); put(c, x + box, y + 20, C, SOFT); } };
  }
  return { h: th + mh + 80, draw(c, x, y) { put(c, x, y, C, SOFT); c.fillStyle = C; c.fillRect(rtl ? x + w - 180 : x, y + th + mh + 36, 180, 9); } };
}

/* the answer as paper pages: [{ canvas, text, W, H }], for docDraw.js savePdf */
export async function drawPaper(a, scale = 1) {
  const key = a.plain ? 'classic' : desOf('pro', a.des), D = DES[key];
  const C = key === 'classic' ? INK : inkOf(a.des);
  await loadAmiri();
  if (D.fam === NASKH) await loadFace('PD Naskh', 'noto-naskh-arabic');
  if (D.fam === ALM) await loadFace('PD Almarai', 'almarai');
  await document.fonts.ready;
  setFace(D.fam);
  try {
    const rtl = !!a.rtl;
    let md = String(a.text || '');
    // a first «# title» line is the paper's title
    let title = a.title;
    const first = md.match(/^\s*#\s+(.+)\s*\n/);
    if (first) { title = first[1].replace(/\*\*/g, '').trim(); md = md.slice(first[0].length); }
    const m = document.createElement('canvas').getContext('2d');
    const w = P.W - 2 * P.MX;
    const us = units(m, a.blocks || blocksOf(md), rtl, w, !!a.plain, D, C);
    // page 1's head: the title, the date, a rule
    const tL = fit(m, title, w - 60, big, { max: 46, min: 46, weight: 700, lh: 1.3 });
    const date = new Date().toLocaleDateString(rtl ? 'ar' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const dL = fit(m, date, w, big, { max: 23, min: 23, lh: 1.3, rows: 1 });
    // the cover lines (a proposal: who wrote it, the supervisor, the university), each centred under the title
    const cL = (a.cover || []).map((x) => fit(m, x, w, big, { max: 25, min: 25, lh: 1.4, rows: 2 }));
    const coverH = cL.reduce((h, L) => h + heightOf(L) + 6, cL.length ? 12 : 0);
    const H1 = a.plain ? null : topOf(m, D.head, { title, cover: a.cover || [], date, w, rtl, C });
    const headH = a.plain || H1 ? (H1 ? H1.h : 0) : heightOf(tL) + coverH + heightOf(dL) + 70;
    const bottom = P.H - P.MB;
    const full = D.head === 'cover' && !a.plain;   // the cover has a page of its own
    const pages = full ? [[], []] : [[]];
    let y = full ? P.MT : P.MT + headH, start = true;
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
      if (a.plain) { /* the file's own words only */ } else if (k === 0 && H1) H1.draw(ctx, P.MX, P.MT);
      else if (k === 0) {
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
      if (D.strip && !a.plain) { ctx.fillStyle = C; ctx.fillRect(rtl ? P.W - 34 : 0, 0, 34, P.H); }
      if (full && k === 0) { out.push({ canvas: c, text: ctx.__rec, W: P.W, H: P.H }); continue; }
      const nL = fit(ctx, String(k + 1), 200, 40, { max: 21, min: 21, rows: 1 });
      lines(ctx, nL, P.W / 2 - 100, P.H - 95, 200, { color: SOFT, side: 'center' });
      out.push({ canvas: c, text: ctx.__rec, W: P.W, H: P.H });
    }
    return out;
  } finally { setFace(); }
}
