/* The editable PowerPoint of a presentation, in the design the student sees (owner, 2026-12-22: «خلي PowerPoint قابل
   للتعديل ياخد التصميم كمان»). The same slides as lib/deckDraw.js, in the same places, as PowerPoint's own shapes and
   text boxes: places are written in deckDraw's 1920×1080 units (144 of them = an inch, 2 = a point). Text is in Readex
   Pro, the site's font (owner, 2026-12-22: «الخط خليه مميز»), put inside the file (withFont) so PowerPoint shows it on a
   device that doesn't have it, and measured here so it fits its box. PowerPoint's gradients can't be written by pptxgenjs, so
   the «لمعة» is a flat accent colour; icons are small pictures. */
import { keptOf, refsOf, refPages, pOf, fileName, THEMES } from '@/lib/duckDeck';
import { unzipSync, zipSync, strFromU8, strToU8 } from 'fflate';
import { KIT, lookOf, loadFonts } from '@/lib/deckDraw';
import { desOf } from '@/lib/duckDesigns';

const FACE = 'Readex Pro';
const W = 1920, H = 1080, M = 110, TOP = 250, BOT = H - 100;
const { fit, heightOf, icon, picImg } = KIT;
const hex = (c) => String(c).replace('#', '').toUpperCase();

export async function deckPptx(d) {
  const { default: Pptx } = await import('pptxgenjs');
  await loadFonts();
  const rtl = d.lang !== 'en', V = desOf('deck', d.des), L = lookOf(d.theme), F = THEMES[d.theme] || THEMES.duck;
  const T = { bg: hex(L.bg[0]), box: F.band, text: hex(L.text), accent: hex(L.accent), two: hex(L.accent2), ink: hex(L.ink), fill: hex(L.shine[1]), muted: F.muted };
  const p = new Pptx();
  p.layout = 'LAYOUT_WIDE'; p.rtlMode = rtl;
  p.title = d.plan.title; p.author = d.who || 'PharmaDuck'; p.company = 'PharmaDuck';
  const S = p.ShapeType, u = (v) => v / 144;
  const X = (x, w) => (rtl ? W - x - w : x);   // a box measured from the start side
  const m = document.createElement('canvas').getContext('2d');
  // measured narrower than its box: a viewer that can't use the font inside the file sets the text in another one
  const size = (t, w, h, o) => fit(m, t, w * (KIT.AR.test(t) ? 0.88 : 0.93), h, o);
  const at = (x, y, w, h) => ({ x: u(x), y: u(y), w: u(w), h: u(h) });
  const shape = (s, k, x, y, w, h, fill, o = {}) => s.addShape(k, { ...at(x, y, w, h), ...(fill ? { fill: { color: fill, ...(o.tr ? { transparency: o.tr } : {}) } } : {}), line: o.line ? { color: o.line, width: o.lw || 1.25 } : { type: 'none' }, ...(o.r ? { rectRadius: u(o.r) } : {}) });
  // each run of a text in pieces carries its direction: without it PowerPoint reads «حجب β2» from the left
  const put = (s, t, x, y, w, h, px, o = {}) => s.addText(Array.isArray(t) ? t.map((r) => ({ ...r, options: { ...r.options, rtlMode: rtl } })) : t, { ...at(x, y, w, h), fontFace: FACE, fontSize: Math.max(8, Math.floor(px) / 2), color: o.color || T.text, bold: !!o.bold, align: o.align || (rtl ? 'right' : 'left'), valign: o.valign || 'top', margin: 0, rtlMode: rtl, lang: rtl ? 'ar-SA' : 'en-US', wrap: true });
  const pngs = new Map();
  const pic = async (s, name, color, x, y, w) => {
    const k = `${name}|${color}`;
    if (!pngs.has(k)) { const c = document.createElement('canvas'); c.width = 256; c.height = 256; await icon(c.getContext('2d'), name, '#' + color, 0, 0, 256, 2.1); pngs.set(k, c.toDataURL('image/png').replace(/^data:/, '')); }
    s.addImage({ data: pngs.get(k), ...at(x, y, w, w) });
  };
  const box = (s, x, y, w, h) => {
    if (V === 'clean') shape(s, S.rect, x, y + h - 3, w, 3, T.accent, { tr: 65 });
    else if (V === 'frame') shape(s, S.rect, x, y, w, h, T.box, { line: T.accent, tr: 40 });
    else if (V === 'band') { shape(s, S.rect, x, y, w, h, T.box); shape(s, S.rect, rtl ? x + w - 8 : x, y, 8, h, T.accent); } else shape(s, S.roundRect, x, y, w, h, T.box, { r: V === 'split' ? 40 : 24 });
  };
  const tile = async (s, name, x, y, w) => { shape(s, V === 'split' ? S.ellipse : V === 'frame' ? S.rect : S.roundRect, x, y, w, w, T.fill, V === 'split' || V === 'frame' ? {} : { r: w * 0.25 }); await pic(s, name, T.ink, x + w * 0.2, y + w * 0.2, w * 0.6); };
  // what stands behind every slide
  const page = () => {
    const s = p.addSlide();
    s.background = { color: T.bg };
    if (V === 'frame') { shape(s, S.rect, 34, 34, W - 68, H - 68, null, { line: T.accent, lw: 2 }); shape(s, S.rect, 48, 48, W - 96, H - 96, null, { line: T.accent, lw: 0.5 }); }
    if (V === 'clean') shape(s, S.rect, 0, 0, W, 14, T.fill);
    if (V === 'band') shape(s, S.rect, 0, H - 22, W, 22, T.fill);
    return s;
  };
  /* ---- points ---- */
  const ptFit = (q, w, s) => {
    const h = q.h ? size(q.h, w, 9999, { max: s, min: s, weight: 700, lh: 1.25 }) : null, t = q.t ? size(q.t, w, 9999, { max: s * 0.9, min: s * 0.9, lh: 1.38 }) : null;
    return { q, s, all: (h ? heightOf(h) : 0) + (t ? heightOf(t) : 0) };
  };
  const group = (ps, w, h, max, min) => { let G; for (let s = max; s >= min; s -= 2) { G = ps.map((q) => ptFit(q, w, s)); if (G.every((g) => g.all <= h)) break; } return G; };
  const pt = (s, g, x, y, w, o = {}) => {
    const runs = [];
    if (g.q.h) runs.push({ text: g.q.h, options: { bold: true, color: o.color || T.accent, fontSize: g.s / 2, breakLine: !!g.q.t } });
    if (g.q.t) runs.push({ text: g.q.t, options: { color: T.text, fontSize: Math.round(g.s * 0.9) / 2 } });
    put(s, runs, x, y, w, g.all + 8, g.s, o);
  };
  const dot = (s, x, y, w, t) => {
    shape(s, S.ellipse, x, y, w, w, T.fill);
    if (t) put(s, String(t), x, y, w, w, w * 0.46, { bold: true, color: T.ink, align: 'center', valign: 'middle' });
  };
  const list = (s, ps, x0, y0, w, h, numbered, top, from = 0) => {
    const gap = 18, pad = 26, dw = numbered ? 56 : 24, iw = w - pad * 2 - dw - 22;
    let G, tot;
    for (let z = 48; z >= 20; z -= 2) { G = ps.map((q) => ptFit(q, iw, z)); tot = G.reduce((a, g) => a + g.all + pad * 2, 0) + gap * (ps.length - 1); if (tot <= h) break; }
    let y = top ? y0 + 20 : y0 + Math.max(0, (h - tot) / 2 - 10);
    G.forEach((g, k) => {
      const rh = g.all + pad * 2;
      box(s, x0, y, w, rh);
      dot(s, rtl ? x0 + w - pad - dw : x0 + pad, numbered ? y + (rh - dw) / 2 : y + pad + g.s * 0.34, dw, numbered ? from + k + 1 : 0);
      pt(s, g, rtl ? x0 + pad : x0 + pad + dw + 22, y + pad, iw);
      y += rh + gap;
    });
  };
  const cards = async (s, ps, x0, y0, w, h, ic) => {
    const n = ps.length, cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), gap = 30, pad = 38, is = 72;
    const cw = (w - gap * (cols - 1)) / cols, room = (h - gap * (rows - 1)) / rows;
    const G = group(ps, cw - pad * 2, room - pad * 2 - is - 26, n <= 3 ? 48 : 44, 20);
    const ch = Math.min(room, Math.max(...G.map((g) => g.all)) + pad * 2 + is + 26), y1 = y0 + Math.max(0, (h - (ch * rows + gap * (rows - 1))) / 2);
    for (let k = 0; k < n; k++) {
      const r = Math.floor(k / cols), c = k % cols, inRow = r === rows - 1 ? n - r * cols : cols, shift = (cols - inRow) * (cw + gap) / 2;
      const cx = rtl ? x0 + w - (c + 1) * cw - c * gap - shift : x0 + c * (cw + gap) + shift, cy = y1 + r * (ch + gap);
      box(s, cx, cy, cw, ch);
      if (V !== 'split') shape(s, S.rect, cx + 30, cy, cw - 60, 6, T.fill);
      await pic(s, ps[k].ic || ic || 'spark', T.accent, rtl ? cx + cw - pad - is : cx + pad, cy + pad, is);
      pt(s, G[k], cx + pad, cy + pad + is + 26, cw - pad * 2);
    }
  };
  const steps = (s, ps, x0, y0, w, h) => {
    const n = ps.length;
    if (n > 5) { list(s, ps, x0, y0, w, h, true); return; }
    const gap = 26, cw = (w - gap * (n - 1)) / n, dw = 96, pad = 30;
    const G = group(ps, cw - pad * 2, h - dw - 70 - pad * 2, n <= 3 ? 46 : 40, 20), ch = Math.max(...G.map((g) => g.all)) + pad * 2;
    const y = y0 + Math.max(0, (h - (40 + dw + 30 + ch)) / 2 - 20) + 40;
    shape(s, S.rect, x0 + cw / 2, y + dw / 2 - 3, w - cw, 6, T.accent, { tr: 45 });
    G.forEach((g, k) => {
      const cx = rtl ? x0 + w - (k + 1) * cw - k * gap : x0 + k * (cw + gap);
      dot(s, cx + cw / 2 - dw / 2, y, dw, k + 1);
      box(s, cx, y + dw + 30, cw, ch);
      pt(s, g, cx + pad, y + dw + 30 + pad, cw - pad * 2, { align: 'center' });
    });
  };
  const compare = (s, x, x0, y0, w, h) => {
    const cols = [0, 1].map((c) => x.pts.filter((q) => (q.c || 0) === c)), gap = 90, cw = (w - gap) / 2, pad = 36, hh = 100, sp = 28, iw = cw - pad * 2 - 40;
    let G, need;
    for (let z = 44; z >= 20; z -= 2) { G = cols.map((c) => c.map((q) => ptFit(q, iw, z))); need = Math.max(...G.map((c) => c.reduce((a, g) => a + g.all + sp, 0))) + hh + pad * 2 - sp; if (need <= h) break; }
    const bh = Math.min(h, need), y1 = y0 + (h - bh) / 2;
    [0, 1].forEach((c) => {
      const cx = rtl ? x0 + w - (c + 1) * cw - c * gap : x0 + c * (cw + gap), col = c ? T.two : T.accent;
      box(s, cx, y1, cw, bh);
      shape(s, V === 'tiles' || V === 'split' ? S.roundRect : S.rect, cx, y1, cw, hh, c ? T.box : T.fill, { ...(V === 'tiles' || V === 'split' ? { r: 24 } : {}), ...(c ? { line: T.two } : {}) });
      const n = (x.s.cols || [])[c] || '—', nL = size(n, cw - 60, hh - 20, { max: 40, min: 22, weight: 700, rows: 1 });
      put(s, n, cx + 30, y1, cw - 60, hh, nL.s, { bold: true, color: c ? T.two : T.ink, align: 'center', valign: 'middle' });
      let y = y1 + hh + pad;
      G[c].forEach((g) => { shape(s, S.ellipse, rtl ? cx + cw - pad - 18 : cx + pad, y + g.s * 0.36, 18, 18, col); pt(s, g, rtl ? cx + pad : cx + pad + 40, y, iw, { color: col }); y += g.all + sp; });
    });
    shape(s, S.ellipse, x0 + w / 2 - 50, y1 + bh / 2 - 50, 100, 100, T.bg, { line: T.accent, lw: 1.5 });
    put(s, 'VS', x0 + w / 2 - 50, y1 + bh / 2 - 50, 100, 100, 34, { bold: true, color: T.accent, align: 'center', valign: 'middle' });
  };
  const keyFact = async (s, x, x0, y0, w, h) => {
    const b = size(x.s.big, w, 230, { max: 170, min: 70, weight: 700, lh: 1.1, rows: 1 });
    put(s, x.s.big, x0, y0, w, b.s * 1.25, b.s, { bold: true, color: T.accent, align: 'center', valign: 'middle' });
    let y = y0 + b.s * 1.25 + 16;
    if (x.s.bigT) { const t = size(x.s.bigT, w * 0.78, 120, { max: 40, min: 24, rows: 2 }); put(s, x.s.bigT, x0 + w * 0.11, y, w * 0.78, heightOf(t), t.s, { color: T.muted, align: 'center' }); y += heightOf(t) + 36; }
    if (x.pts.length) await cards(s, x.pts.slice(0, 4), x0, y, w, y0 + h - y, x.s.ic);
  };
  /* ---- a slide's title, and its number (PowerPoint's own, so it follows when slides are moved) ---- */
  const head = async (s, title, ic) => {
    const mid = V === 'frame', num = d.show.num, tail = num && V !== 'split' ? 130 : 0;
    const lead = { tiles: 126, split: num ? 190 : 0, frame: 0, band: 40, clean: 0 }[V];
    if (V === 'tiles') { await tile(s, ic, X(M, 92), 70, 92); shape(s, S.rect, M, 196, W - 2 * M, 3, T.accent, { tr: 50 }); }
    if (V === 'band') { shape(s, S.rect, 0, 56, W, 136, T.box); shape(s, S.rect, X(0, M + 10), 56, M + 10, 136, T.fill); await pic(s, ic, T.ink, X(28, 68), 90, 68); }
    if (mid) shape(s, S.rect, W / 2 - 90, 204, 180, 4, T.accent);
    if (V === 'clean') shape(s, S.rect, X(M, 110), 200, 110, 9, T.accent);
    const tw = W - 2 * M - lead - tail * (mid ? 2 : 1), t = size(title, tw, 124, { max: V === 'clean' ? 64 : 56, min: 32, weight: 700, lh: 1.25, rows: 2 });
    put(s, title, mid ? M + tail : X(M + lead, tw), 56, tw, 136, t.s, { bold: true, color: mid || V === 'clean' ? T.accent : T.text, align: mid ? 'center' : undefined, valign: 'middle' });
    if (num) {
      const big = V === 'split', n = big ? at(X(M, 170), 56, 170, 136) : at(X(W - M - 120, 120), 96, 120, 56);
      s.slideNumber = { ...n, fontFace: FACE, fontSize: big ? 54 : 14, bold: big, color: big ? T.accent : T.muted, align: big ? (rtl ? 'right' : 'left') : (rtl ? 'left' : 'right') };
    }
  };
  const cover = async () => {
    const s = page(), ic = d.plan.ic || 'spark', title = d.plan.title, sub = d.plan.sub, mid = V === 'frame';
    const by = [d.who, new Date().toLocaleDateString(rtl ? 'ar' : 'en-GB', { year: 'numeric', month: 'long' })].filter(Boolean).join('  ·  ');
    const [bx, bw] = { tiles: [X(M, 1260), 1260], split: [X(800, 1010), 1010], frame: [260, 1400], band: [M, W - 2 * M], clean: [M, W - 2 * M] }[V];
    const al = mid ? 'center' : undefined;
    const tL = size(title, bw, V === 'band' ? 300 : V === 'tiles' ? 320 : 400, { max: V === 'clean' ? 120 : 96, min: 48, weight: 700, lh: 1.27, rows: 4 }), th = heightOf(tL) + 10;
    const sL = sub ? size(sub, bw, 130, { max: 38, min: 26, lh: 1.4, rows: 2 }) : null, sh = sL ? heightOf(sL) + 8 : 0;
    let y = V === 'tiles' ? 420 : V === 'clean' ? 250 : V === 'band' ? 480 : (H - th - (sh ? sh + 34 : 0)) / 2 - (mid ? -40 : 30);
    if (V === 'tiles') await tile(s, ic, X(M, 120), 250, 120);
    if (V === 'split') { const px = rtl ? W - 700 : 0; shape(s, S.rect, px, 0, 700, H, T.fill); await pic(s, ic, T.ink, px + 175, H / 2 - 175, 350); }
    if (V === 'band') { shape(s, S.rect, 0, 480, W, 380, T.fill); await tile(s, ic, X(M, 150), 230, 150); }
    if (mid) await tile(s, ic, W / 2 - 60, y - 170, 120);
    put(s, title, bx, y, bw, V === 'band' ? 380 : th, tL.s, { bold: true, color: V === 'band' ? T.ink : V === 'tiles' ? T.accent : T.text, align: al, valign: V === 'band' ? 'middle' : 'top' });
    y = V === 'band' ? 890 : y + th + 30;
    if (V === 'clean') { shape(s, S.rect, X(M, 300), y, 300, 12, T.accent); y += 46; }
    if (sL) { put(s, sub, bx, y, bw, sh, sL.s, { color: T.muted, align: al }); y += sh + 20; }
    if (V === 'tiles') shape(s, S.rect, X(M, 220), y, 220, 8, T.fill);
    put(s, by, bx, V === 'band' ? 160 : H - 160, bw, 50, 28, { color: V === 'band' || V === 'tiles' ? T.muted : T.accent, bold: true, align: mid ? 'center' : V === 'band' ? (rtl ? 'left' : 'right') : undefined });
  };
  const kept = keptOf(d);
  {
    if (d.show.cover) await cover();
    for (const x of kept) {
      const s = page();
      await head(s, x.s.t || x.t, x.s.ic || 'spark');
      const ps = x.pts.map(pOf), lay = x.kind === 'sum' ? 'sum' : x.s.lay || 'list', src = d.show.src && x.s.refs.length;
      let x0 = M, w = W - 2 * M;
      const h = BOT - TOP - (src ? 20 : 0), im = d.show.pics && lay === 'list' && x.s.refs.map((r) => r.im).find(Boolean);
      const got = im ? await picImg(im[0]) : null;
      if (got) {
        const pw = 700, px = rtl ? M : W - M - pw, k = Math.min((pw - 40) / got.naturalWidth, (h - 100) / got.naturalHeight), iw = got.naturalWidth * k, ih = got.naturalHeight * k;
        const c = document.createElement('canvas'), z = Math.min(1, 1600 / got.naturalWidth);
        c.width = Math.round(got.naturalWidth * z); c.height = Math.round(got.naturalHeight * z); c.getContext('2d').drawImage(got, 0, 0, c.width, c.height);
        box(s, px, TOP, pw, h);
        s.addImage({ data: c.toDataURL('image/png').replace(/^data:/, ''), ...at(px + (pw - iw) / 2, TOP + 20 + (h - 100 - ih) / 2, iw, ih) });
        const cap = im[rtl ? 1 : 2] || im[1] || '';
        if (cap) put(s, cap, px + 20, TOP + h - 60, pw - 40, 44, 24, { color: T.muted, align: 'center', valign: 'middle' });
        w -= pw + 40; if (rtl) x0 = M + pw + 40;
      }
      if (!ps.length) { /* a title alone */ } else if ((lay === 'cards' && ps.length >= 2) || lay === 'sum') await cards(s, ps.slice(0, 6), x0, TOP, w, h, lay === 'sum' ? 'check' : x.s.ic);
      else if (lay === 'steps' && ps.length >= 2) steps(s, ps, x0, TOP, w, h);
      else if (lay === 'compare' && x.s.cols) compare(s, { ...x, pts: ps }, x0, TOP, w, h);
      else if (lay === 'key' && x.s.big) await keyFact(s, { ...x, pts: ps }, x0, TOP, w, h);
      else list(s, ps, x0, TOP, w, h);
      if (src) put(s, (rtl ? 'المصدر: ' : 'Source: ') + Array.from(new Set(x.s.refs.map((r) => (r.k === 'lib' ? r.c : r.s)))).join(' · '), M, H - 78, W - 2 * M, 34, 20, { color: T.muted, valign: 'middle' });
      if (d.show.notes && x.s.notes) s.addNotes(x.s.notes);
    }
    let from = 0;
    for (const r of d.show.refs ? refPages(refsOf(d, kept)) : []) {
      const s = page();
      await head(s, rtl ? 'المراجع' : 'References', 'book');
      list(s, r.map((t) => ({ h: '', t })), M, TOP, W - 2 * M, BOT - TOP, true, true, from);
      from += r.length;
    }
  }
  return p;
}
/* The font inside the file, as PowerPoint embeds one: its two weights (public/fonts/ReadexPro-*.eot, made by
   tools/make-pptx-fonts.py) in ppt/fonts, named in presentation.xml. Without them (offline) the text still asks for it. */
export async function withFont(buf) {
  let fonts;
  try {
    fonts = await Promise.all([400, 700].map(async (w) => {
      const r = await fetch(`/fonts/ReadexPro-${w}.eot`);
      const b = r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
      if (!b || b[34] !== 0x4C || b[35] !== 0x50) throw new Error('font');   // the EOT mark: not a page served in its place
      return b;
    }));
  } catch { return new Uint8Array(buf); }
  const z = unzipSync(new Uint8Array(buf));
  const change = (f, fn) => { z[f] = strToU8(fn(strFromU8(z[f]))); };
  fonts.forEach((b, k) => { z[`ppt/fonts/font${k + 1}.fntdata`] = b; });
  change('[Content_Types].xml', (x) => x.replace(/(<Types[^>]*>)/, '$1<Default Extension="fntdata" ContentType="application/x-fontdata"/>'));
  change('ppt/_rels/presentation.xml.rels', (x) => x.replace('</Relationships>', [1, 2].map((k) => `<Relationship Id="rIdFont${k}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font${k}.fntdata"/>`).join('') + '</Relationships>'));
  change('ppt/presentation.xml', (x) => x.replace(/<p:presentation /, '<p:presentation embedTrueTypeFonts="1" ')
    .replace(/(<p:notesSz[^>]*\/>)/, `$1<p:embeddedFontLst><p:embeddedFont><p:font typeface="${FACE}"/><p:regular r:id="rIdFont1"/><p:bold r:id="rIdFont2"/></p:embeddedFont></p:embeddedFontLst>`));
  return zipSync(z, { level: 6 });
}
export async function buildPptx(d) {
  const buf = await (await deckPptx(d)).write({ outputType: 'arraybuffer' });
  KIT.save(new Blob([await withFont(buf)], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }), fileName(d));
}
