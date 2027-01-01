/* «تحويل الملفات» (owner, 2026-12-22: «خلي في امكانية لتحويل الملفات، اذا الطالب بده يحول صيغة الملف»): the student's
   own file, or the last thing Quack made in the chat, in another format. Everything happens in the browser: nothing is
   uploaded, no AI writes anything (the words stay the student's), and it costs no question.
   A source is one of
     files: [File]                      a PDF, Word, PowerPoint, text file or pictures
     { title, text, rtl, cover, look }  a paper of the chat, its markdown (contentOf)
   convert() → { blob, name }. What a browser can't do is said on the card (components/DuckConvert.jsx), not hidden:
   Word and PowerPoint files are laid out again from their words, tables and pictures; a PDF's pages can be kept as
   pictures («نفس الشكل») or turned into text to edit. */
import { unzipSync, zipSync, strFromU8 } from 'fflate';
import { isAr } from '@/lib/duckDesigns';

const EXT = { pdf: 'pdf', docx: 'docx', pptx: 'pptx', txt: 'txt', md: 'txt' };
export function kindOf(f) {
  const name = String((f && f.name) || '').toLowerCase();
  if (/^image\//.test((f && f.type) || '') || /\.(png|jpe?g|webp|gif|bmp|heic)$/.test(name)) return 'img';
  return EXT[(name.match(/\.([a-z]+)$/) || [])[1]] || '';
}
const TARGETS = {
  pdf: ['docx', 'pptx', 'jpg', 'txt'], docx: ['pdf', 'jpg', 'txt'], pptx: ['pdf', 'docx', 'jpg', 'txt'],
  img: ['pdf', 'docx', 'jpg', 'png', 'txt'], txt: ['docx', 'pdf', 'jpg'], chat: ['docx', 'pdf', 'jpg', 'txt'],
};
export const targetsOf = (src) => TARGETS[src] || [];

/* ---------- what the message asks for ---------- */
// The smart router understands the request (duckRoute.js «convert»). This reads only a message that names a format and
// says to change into it, or that is nothing but the format («بدي وورد»), so it works at once and when the router is down.
const PRE = '(?:لل|بال|ال|ل|ب|ك|و)?ـ?';
const FMT = [
  ['docx', new RegExp(`^(?:${PRE}(?:وورد|ورد|word|docx?))$`, 'i')], ['pdf', new RegExp(`^(?:${PRE}(?:pdf|بيدياف|بدف|بي_?دي_?اف))$`, 'i')],
  ['pptx', new RegExp(`^(?:${PRE}(?:pptx?|powerpoint|بوربوينت|باوربوينت|بوربوينت))$`, 'i')],
  ['png', new RegExp(`^(?:${PRE}png)$`, 'i')], ['jpg', new RegExp(`^(?:${PRE}(?:jpe?g|صور[ةه]?|images?|pictures?))$`, 'i')], ['txt', new RegExp(`^(?:${PRE}(?:txt|نص|text))$`, 'i')],
];
const VERB = /(^|\s)(?:و)?(?:ت|ي|أ|ا|ن)?حو[ّ]?ل(?:لي|يلي|ه|ها|هم|ولي|لي ياه)(?=\s|$)|^\s*حو[ّ]?ل\s|حوّل|(^|\s)(?:ت|ا|أ|ن|ي)حو[ّ]?ل\s|تحويل|\bconvert\b|\bturn\b.*\binto\b|\bexport\b/i;
const FILL = new Set('بدي بدنا بدو اياه ياه اعطيني اعطيه ابعتلي ابعته ابعتلياه هاته هات نفس نفسه البحث الملف ملف صيغة بصيغة نسخة نسخه منه اله إله هاد هادا هو خليه خليها كمان طيب ممكن لو سمحت حمللي نزللي please as a an file me send give it in the i want same version of format can you'.split(' '));
export function convAsk(q) {
  const ws = String(q).replace(/بي\s*دي\s*(?:اف|إف)/g, 'بيدياف').replace(/(باور|بور)\s*بوينت/g, 'بوربوينت').replace(/power\s+point/gi, 'powerpoint')
    .replace(/[.,،؟?!:؛()«»"']/g, ' ').split(/\s+/).filter(Boolean);
  const hits = ws.map((w, k) => { const f = FMT.find(([, re]) => re.test(w)); return f ? { k, to: f[0], w } : null; }).filter(Boolean);
  if (!hits.length || ws.length > 14) return null;
  const rest = ws.filter((w, k) => !hits.some((h) => h.k === k) && !FILL.has(w.toLowerCase()));
  const only = !rest.length && !['jpg', 'txt'].includes(hits[hits.length - 1].to);
  if (!only && !VERB.test(String(q))) return null;
  // «من PDF لوورد»: the one it goes to
  const to = hits.find((h) => /^(?:لل|ل)/.test(h.w) || /^(?:to|into|as|إلى|الى|ل|لـ)$/i.test(ws[h.k - 1] || '')) || hits[hits.length - 1];
  return { to: to.to };
}

/* ---------- reading a file into blocks (the shape of docDraw.js blocksOf, plus { k: 'img' }) ---------- */
const xml = (u8) => new DOMParser().parseFromString(strFromU8(u8), 'application/xml');
const tags = (el, name) => Array.from(el.getElementsByTagName(name));
const tidy = (s) => String(s || '').replace(/[\u200B\u200E\u200F\u202A-\u202E]/g, '').replace(/[ \t\u00A0]+/g, ' ').trim();
const inFallback = (n) => { for (let p = n.parentNode; p; p = p.parentNode) if (p.nodeName === 'mc:Fallback') return true; return false; };
const item = (k, t) => ({ k, p: { h: '', t } });
// a paragraph longer than this is cut at a sentence: a drawn page takes whole blocks
function paras(t, k = 'para') {
  const out = [];
  let s = t;
  while (s.length > 1100) {
    const at = Math.max(s.lastIndexOf('. ', 1000), s.lastIndexOf('، ', 1000), s.lastIndexOf(' ', 1000) - 200, 400);
    out.push(s.slice(0, at + 1).trim()); s = s.slice(at + 1).trim();
  }
  if (s) out.push(s);
  return out.map((x, j) => (k === 'para' || j ? { k: 'para', t: x } : item(k, x)));
}
const tableOf = (rows0) => {
  const rows = rows0.filter((r) => r.some(Boolean));
  const n = Math.max(0, ...rows.map((r) => r.length));
  if (!rows.length || !n) return null;
  const full = rows.map((r) => Array.from({ length: n }, (_, j) => r[j] || ''));
  if (n === 1 || rows.length === 1) return null;
  return { k: 'table', head: full[0], rows: full.slice(1), n };
};
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const toBlob = (c, type = 'image/jpeg', q = 0.9) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('canvas'))), type, q));
const bytesOf = async (blob) => new Uint8Array(await blob.arrayBuffer());
async function load(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const im = new Image();
    await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(Object.assign(new Error('pic'), { code: 'pic' })); im.src = url; });
    return im;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 10000); }
}
// a picture on white, at most `max` px on its long side
async function picture(blob, max = 2200, fill = true) {
  const im = await load(blob);
  const w = im.naturalWidth || 800, h = im.naturalHeight || 600, k = Math.min(1, max / Math.max(w, h));
  const c = canvasOf(w * k, h * k), ctx = c.getContext('2d');
  if (fill) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.drawImage(im, 0, 0, c.width, c.height);
  return c;
}
const imgBlock = async (c) => ({ k: 'img', pic: c, bytes: await bytesOf(await toBlob(c)), w: c.width, h: c.height });
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp', svg: 'image/svg+xml' };
// a picture inside a Word or PowerPoint file; one the browser can't draw (emf, wmf) is counted in lost.n
async function inner(files, path, lost) {
  const ext = (path.match(/\.([a-z]+)$/i) || [])[1];
  if (!files[path]) return null;
  try { return await imgBlock(await picture(new Blob([files[path]], { type: MIME[String(ext).toLowerCase()] || '' }), 1600)); } catch { lost.n++; return null; }
}
const relsOf = (files, path, base) => {
  const m = {};
  if (files[path]) {
    tags(xml(files[path]), 'Relationship').forEach((r) => {
      const t = String(r.getAttribute('Target') || '');
      m[r.getAttribute('Id')] = t.startsWith('/') ? t.slice(1) : t.startsWith('../') ? 'ppt/' + t.slice(3) : base + t;
    });
  }
  return m;
};

async function docxBlocks(buf, lost) {
  const files = unzipSync(new Uint8Array(buf), { filter: (f) => /^word\/(document\.xml|numbering\.xml|_rels\/document\.xml\.rels|media\/)/.test(f.name) });
  if (!files['word/document.xml']) throw Object.assign(new Error('not-docx'), { code: 'read' });
  const rel = relsOf(files, 'word/_rels/document.xml.rels', 'word/');
  // numbered or bulleted: numId → its first level's format
  const fmt = {};
  if (files['word/numbering.xml']) {
    const nx = xml(files['word/numbering.xml']), abs = {};
    tags(nx, 'w:abstractNum').forEach((a) => { const f = tags(a, 'w:numFmt')[0]; abs[a.getAttribute('w:abstractNumId')] = f ? f.getAttribute('w:val') : 'bullet'; });
    tags(nx, 'w:num').forEach((x) => { const a = tags(x, 'w:abstractNumId')[0]; fmt[x.getAttribute('w:numId')] = a ? abs[a.getAttribute('w:val')] : 'bullet'; });
  }
  const textIn = (el) => {
    let s = '';
    const walk = (x) => Array.from(x.childNodes).forEach((c) => {
      if (c.nodeName === 'mc:Fallback') return;
      if (c.nodeName === 'w:t' || c.nodeName === 'm:t') s += c.textContent;
      else if (c.nodeName === 'w:tab') s += ' ';
      else if (c.nodeName === 'w:br' || c.nodeName === 'w:cr') s += '\n';
      else { walk(c); if (c.nodeName === 'w:p' && c !== el) s += '\n'; }
    });
    walk(el);
    return s;
  };
  const out = [];
  const each = async (parent) => {
    for (const el of Array.from(parent.childNodes)) {
      if (el.nodeName === 'w:sdt') { const c = tags(el, 'w:sdtContent')[0]; if (c) await each(c); continue; }
      if (el.nodeName === 'w:tbl') {
        const cells = Array.from(el.childNodes).filter((x) => x.nodeName === 'w:tr').map((tr) => Array.from(tr.childNodes).filter((x) => x.nodeName === 'w:tc').map((tc) => tidy(textIn(tc).replace(/\n+/g, ' '))));
        const tb = tableOf(cells);
        if (tb) out.push(tb); else cells.flat().filter(Boolean).forEach((c) => out.push(...paras(c)));
        for (const b of tags(el, 'a:blip')) { const im = await inner(files, rel[b.getAttribute('r:embed')] || '', lost); if (im) out.push(im); }
        continue;
      }
      if (el.nodeName !== 'w:p') continue;
      const st = tags(el, 'w:pStyle')[0], style = st ? st.getAttribute('w:val') || '' : '';
      const num = tags(el, 'w:numId')[0];
      const listed = num && num.getAttribute('w:val') !== '0' ? (fmt[num.getAttribute('w:val')] || 'bullet') : '';
      textIn(el).split('\n').map(tidy).filter(Boolean).forEach((t) => {
        if (/^(title|heading\s?[12]|[12])$/i.test(style) && t.length < 220) out.push({ k: 'sec', t });
        else if (/^(subtitle|heading\s?[3-9]|[3-9])$/i.test(style) && t.length < 220) out.push({ k: 'sub', t });
        else out.push(...paras(t, listed ? (listed === 'bullet' ? 'pt' : 'num') : 'para'));
      });
      for (const b of tags(el, 'a:blip')) { if (inFallback(b)) continue; const im = await inner(files, rel[b.getAttribute('r:embed')] || '', lost); if (im) out.push(im); }
    }
  };
  const body = tags(xml(files['word/document.xml']), 'w:body')[0];
  if (body) await each(body);
  return out;
}

async function pptxBlocks(buf, lost) {
  const files = unzipSync(new Uint8Array(buf), { filter: (f) => /^ppt\/(presentation\.xml|_rels\/presentation\.xml\.rels|slides\/|media\/)/.test(f.name) });
  const rel = relsOf(files, 'ppt/_rels/presentation.xml.rels', 'ppt/');
  let names = files['ppt/presentation.xml'] ? tags(xml(files['ppt/presentation.xml']), 'p:sldId').map((s) => rel[s.getAttribute('r:id')]).filter((n) => files[n]) : [];
  if (!names.length) names = Object.keys(files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => a.match(/(\d+)\.xml/)[1] - b.match(/(\d+)\.xml/)[1]);
  if (!names.length) throw Object.assign(new Error('not-pptx'), { code: 'read' });
  const out = [];
  for (let k = 0; k < names.length; k++) {
    const doc = xml(files[names[k]]), r = relsOf(files, names[k].replace('slides/', 'slides/_rels/') + '.rels', 'ppt/slides/');
    let title = '';
    const body = [];
    tags(doc, 'p:sp').filter((x) => !inFallback(x)).forEach((sp) => {
      const ph = tags(sp, 'p:ph')[0], type = ph ? ph.getAttribute('type') || '' : '';
      if (/^(sldNum|dt|ftr)$/.test(type)) return;
      const ps = tags(sp, 'a:p').map((p) => ({ t: tidy(tags(p, 'a:t').map((x) => x.textContent).join('')), num: tags(p, 'a:buAutoNum').length > 0 })).filter((p) => p.t);
      if (/^(title|ctrTitle)$/.test(type) && !title) { title = ps.map((p) => p.t).join(' '); return; }
      ps.forEach((p) => body.push(...paras(p.t, p.num ? 'num' : ps.length > 1 || ph ? 'pt' : 'para')));
    });
    tags(doc, 'a:tbl').forEach((tb) => { const x = tableOf(tags(tb, 'a:tr').map((tr) => tags(tr, 'a:tc').map((tc) => tidy(tags(tc, 'a:t').map((y) => y.textContent).join(' '))))); if (x) body.push(x); });
    for (const b of tags(doc, 'a:blip')) { if (inFallback(b)) continue; const im = await inner(files, r[b.getAttribute('r:embed')] || '', lost); if (im && im.w * im.h > 6000) body.push(im); }
    out.push({ k: 'sec', t: title || `${k + 1}` }, ...body);
  }
  return out;
}

// the drawn page: { c: canvas, w, h: its size in points }
async function drawPage(page, max = 2000) {
  const v = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: Math.min(3, max / Math.max(v.width, v.height)) });
  const c = canvasOf(vp.width, vp.height);
  await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  return { c, w: v.width, h: v.height };
}
async function eachPage(file, say, fn) {
  const { openPdf } = await import('@/lib/pdfjs.js');
  const doc = await openPdf(await file.arrayBuffer());
  try {
    for (let n = 1; n <= doc.numPages; n++) {
      say(n, doc.numPages);
      const page = await doc.getPage(n);
      await fn(page, n);
      page.cleanup();
    }
  } finally { doc.destroy().catch(() => {}); }
}

// the lines of a PDF page: its pieces of text put in reading order. In an Arabic line the pieces go right to left, and a
// run of English or numbers inside it keeps its own left to right order.
const arText = (s) => /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFC]/.test(s);
export function lineOf(parts0) {
  const parts = parts0.filter((p) => p.s.trim());
  const all = parts.map((p) => p.s).join('');
  const rtl = (all.match(/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFC]/g) || []).length > (all.match(/[A-Za-z]/g) || []).length;
  let L = parts.slice().sort((a, b) => a.x - b.x);
  if (rtl) {
    L.reverse();
    const out = [];
    for (let k = 0; k < L.length;) {
      let j = k;
      while (j < L.length && !arText(L[j].s) && /[A-Za-z0-9]/.test(L[j].s)) j++;
      if (j > k) { out.push(...L.slice(k, j).reverse()); k = j; } else out.push(L[k++]);
    }
    L = out;
  }
  let s = '';
  L.forEach((p, k) => {
    const q = L[k - 1];
    const gap = q ? (p.x >= q.x ? p.x - (q.x + q.w) : q.x - (p.x + p.w)) : 0;
    s += (q && gap > p.h * 0.12 && !/\s$/.test(s) && !/^\s/.test(p.s) ? ' ' : '') + p.s;
  });
  // letters kept as drawn shapes (ﻻ, ﺑ) go back to plain Arabic letters
  return tidy(s.replace(/[\uFB50-\uFDFF\uFE70-\uFEFC]+/g, (x) => x.normalize('NFKC')));
}
function rowsOf(items) {
  const rows = [];
  items.forEach((p) => {
    let r = rows.find((x) => Math.abs(x.y - p.y) <= Math.max(2, p.h * 0.3));
    if (!r) { r = { y: p.y, parts: [] }; rows.push(r); }
    r.parts.push(p);
  });
  return rows.map((r) => ({
    y: r.y, h: Math.max(...r.parts.map((p) => p.h)), x: Math.min(...r.parts.map((p) => p.x)), x2: Math.max(...r.parts.map((p) => p.x + p.w)), t: lineOf(r.parts),
  })).filter((r) => r.t).sort((a, b) => b.y - a.y);
}
// two columns of running text: nearly nothing crosses the middle, and both sides are full of long lines
function columns(items, W) {
  const mid = W / 2, L = [], R = [], X = [];
  items.forEach((p) => (p.x + p.w < mid + 4 ? L : p.x > mid - 4 ? R : X).push(p));
  const len = (a) => { const r = rowsOf(a); return r.length > 9 ? r.reduce((n, x) => n + x.t.length, 0) / r.length : 0; };
  if (!L.length || !R.length || len(L) < 25 || len(R) < 25 || rowsOf(X).length > 6) return [items];
  const top = Math.max(...L.concat(R).map((p) => p.y));
  const rtl = isAr(L.concat(R).map((p) => p.s).join(''));
  return [X.filter((p) => p.y >= top - 2), ...(rtl ? [R, L] : [L, R]), X.filter((p) => p.y < top - 2)].filter((x) => x.length);
}
const BUL = /^(?:[•●○◦▪▫■□➢➤►▶✓✔·\uF0B7\uF0A7]|[-–—*](?=\s))\s*/;
const NUMB = /^\(?\d{1,2}[.)]\s+/;
async function pdfBlocks(file, say) {
  const pages = [];
  await eachPage(file, say, async (page) => {
    const tc = await page.getTextContent().catch(() => ({ items: [] }));
    const items = tc.items.filter((i) => i.str && i.str.trim()).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0, h: Math.hypot(i.transform[2], i.transform[3]) || Math.abs(i.height) || 10 }));
    if (items.reduce((n, i) => n + i.s.trim().length, 0) >= 40) { pages.push({ cols: columns(items, page.getViewport({ scale: 1 }).width).map(rowsOf) }); return; }
    // a scanned page: its words by OCR; the page's picture when they can't be read, so nothing is lost
    const { c } = await drawPage(page);
    let L = [];
    try { L = await (await import('@/lib/builder/read')).ocr(c); } catch { /* the picture */ }
    pages.push(L.join('').length > 20 ? { ocr: L } : { img: await imgBlock(c) });
  });
  const key = (t) => t.replace(/\d+/g, '#');
  const count = {};
  pages.forEach((p) => new Set((p.cols || []).flat().map((r) => key(r.t))).forEach((t) => { count[t] = (count[t] || 0) + 1; }));
  const drop = (r) => /^[-–\s]*\d{1,3}[-–\s]*$/.test(r.t) || (pages.length > 3 && count[key(r.t)] > pages.length * 0.6);
  const hs = pages.flatMap((p) => (p.cols || []).flat().map((r) => r.h)).sort((a, b) => a - b);
  const med = hs[hs.length >> 1] || 10;
  const out = [];
  for (const p of pages) {
    if (p.img) { out.push(p.img); continue; }
    if (p.ocr) { p.ocr.forEach((t) => out.push(...paras(tidy(t)))); continue; }
    for (const col of p.cols) {
      const rows = col.filter((r) => !drop(r));
      const wide = Math.max(1, Math.max(...rows.map((r) => r.x2), 0) - Math.min(...rows.map((r) => r.x), 1e9));
      let cur = null, prev = null;
      const push = () => { if (cur) out.push(...(cur.k === 'sec' ? [{ k: 'sec', t: cur.t }] : paras(cur.t, cur.k))); cur = null; };
      for (const r of rows) {
        const head = r.h >= med * 1.18 && r.t.length < 140;
        const k = head ? 'sec' : BUL.test(r.t) ? 'pt' : NUMB.test(r.t) ? 'num' : 'para';
        const near = prev && prev.y - r.y < Math.max(prev.h, r.h) * 1.95;
        // the line before reached the edge, so this one carries on from it
        const goes = cur && near && (head ? cur.k === 'sec' && Math.abs(prev.h - r.h) < 1 : k === 'para' && cur.k !== 'sec' && prev.x2 - prev.x > wide * 0.72);
        if (goes) cur.t = /[a-z]-$/.test(cur.t) && /^[a-z]/.test(r.t) ? cur.t.slice(0, -1) + r.t : `${cur.t} ${r.t}`;
        else { push(); cur = { k, t: k === 'pt' ? r.t.replace(BUL, '') : k === 'num' ? r.t.replace(NUMB, '') : r.t }; }
        prev = r;
      }
      push();
    }
  }
  return out;
}

/* ---------- the chat's own papers ---------- */
const pt = (x) => (x && typeof x === 'object' ? [x.h, x.t].filter(Boolean).join(': ') : String(x || ''));
const cell = (x) => String(x || '').replace(/\|/g, '/').replace(/\n/g, ' ');
const mdTable = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.map(cell).join(' | ')} |`).join('\n');
// a card of the chat as { title, text, rtl, cover }: null when it has nothing written to put in a file yet
export async function cardText(m) {
  const at = (title, text, more = {}) => (text.trim() ? { title: title || 'Quack', text, rtl: isAr(text), ...more } : null);
  if (m.prop) {
    if (m.prop.st !== 'done') return null;
    const { assemble, coverOf } = await import('@/lib/duckProp');
    const a = assemble(m.prop);
    return { title: a.title, text: a.body, rtl: m.prop.lang === 'ar', cover: coverOf(m.prop), look: 'pro', des: (m.prop.w || {}).des };
  }
  if (m.deck) {
    const { keptOf } = await import('@/lib/duckDeck');
    return m.deck.plan ? at(m.deck.plan.title, keptOf(m.deck).map((s) => `## ${s.t}\n\n${s.pts.map((p) => '- ' + pt(p)).join('\n')}`).join('\n\n')) : null;
  }
  const d = m.tool;
  if (!d || d.st !== 'done') return null;
  const name = (d.ch && d.ch.c) || d.title || d.topic || d.doc || '';
  const H = new Set(d.hid || []);
  if (d.kind === 'sum' && d.secs) {
    return at(name, d.secs.filter((_, k) => !H.has('s' + k)).map((s) => [`## ${s.h}`, s.idea, (s.pts || []).map((p) => '- ' + pt(p)).join('\n'), s.table ? mdTable(s.table.head, s.table.rows) : '', s.key].filter(Boolean).join('\n\n')).join('\n\n'));
  }
  if (d.kind === 'table' && d.tb) return at(name, mdTable(d.tb.head, d.tb.rows));
  if (d.kind === 'cards' && d.cards) return at(name, d.cards.map((c) => `- **${c.f}**: ${c.b}`).join('\n'));
  if (d.kind === 'poster' && d.po) return at(d.po.title || name, d.po.secs.filter((_, k) => !H.has('s' + k)).map((s) => `## ${s.h}\n\n${(s.pts || []).map((p) => '- ' + pt(p)).join('\n')}`).join('\n\n'));
  return null;
}

/* ---------- the conversions ---------- */
const JPG = 'image/jpeg';
const base = (s) => (String(s || 'file').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 70) || 'file');
// one picture, or several in a .zip
async function pics(list, name, ext = 'jpg') {
  if (list.length === 1) return { blob: list[0], name: `${name}.${ext}` };
  const files = {};
  for (let k = 0; k < list.length; k++) files[`${name}-${String(k + 1).padStart(2, '0')}.${ext}`] = await bytesOf(list[k]);
  return { blob: new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' }), name: name + '.zip' };
}
const mdOf = (bs) => bs.map((b, k) => {
  if (b.k === 'img') return '';
  if (b.k === 'table') return [b.head, ...b.rows].map((r) => r.join('\t')).join('\n');
  if (b.k === 'sec' || b.k === 'sub') return (k ? '\n' : '') + b.t;
  return b.t || (b.k === 'pt' ? '- ' : '') + pt(b.p);
}).filter(Boolean).join('\n');

/* s: { files } or { title, text, … } · to: a target of targetsOf · keep: a PDF's pages as they look, in Word
   say(n, all): the page it is on · → { blob, name, lost: pictures that could not be read } */
export async function convert(s, to, { keep = false, say = () => {} } = {}) {
  const lost = { n: 0 };
  const done = (r) => ({ ...r, lost: lost.n });
  const text = (bs, name) => ({ blob: new Blob(['\uFEFF' + mdOf(bs)], { type: 'text/plain;charset=utf-8' }), name: name + '.txt' });
  const drawn = async (pages, name) => {
    if (to === 'jpg') return pics(await Promise.all(pages.map((p) => toBlob(p.canvas))), name);
    const [{ pdfOf }, { A4 }] = await Promise.all([import('@/lib/deckDraw'), import('@/lib/docDraw')]);
    return { blob: new Blob([await pdfOf(pages, A4.pt, { title: name })], { type: 'application/pdf' }), name: name + '.pdf' };
  };
  if (!s.files) {
    const name = base(s.title.replace(/\./g, ' '));
    const D = await import('@/lib/docDraw');
    if (to === 'docx') return done({ blob: await (await import('@/lib/docxOut')).docxBlob({ ...s, des: s.look === 'pro' ? s.des : '' }), name: name + '.docx' });
    if (to === 'txt') return done(text([{ k: 'sec', t: s.title }, ...D.blocksOf(s.text)], name));
    return done(await drawn(s.look === 'pro' ? await (await import('@/lib/paperDraw')).drawPaper(s, 1) : await D.drawAnswer({ ...s, who: (s.cover || []).join('  ·  '), theme: D.siteLook() }, 1), name));
  }
  const f = s.files[0], kind = kindOf(f), name = base(f.name);
  if (kind === 'img') {
    const cs = [];
    for (let k = 0; k < s.files.length; k++) { say(k + 1, s.files.length); cs.push(await picture(s.files[k], 3000, to !== 'png')); }
    if (to === 'jpg' || to === 'png') return done(await pics(await Promise.all(cs.map((c) => toBlob(c, to === 'png' ? 'image/png' : JPG, 0.93))), name, to));
    if (to === 'pdf') {
      const { PDFDocument } = await import('pdf-lib');
      const pdf = await PDFDocument.create();
      for (const c of cs) {
        const im = await pdf.embedJpg(await bytesOf(await toBlob(c)));
        const pg = pdf.addPage(c.width > c.height ? [841.89, 595.28] : [595.28, 841.89]);
        const { width: W, height: H } = pg.getSize(), z = Math.min((W - 40) / c.width, (H - 40) / c.height);
        pg.drawImage(im, { x: (W - c.width * z) / 2, y: (H - c.height * z) / 2, width: c.width * z, height: c.height * z });
      }
      return done({ blob: new Blob([await pdf.save()], { type: 'application/pdf' }), name: name + '.pdf' });
    }
    const { ocr } = await import('@/lib/builder/read');
    const bs = [];
    for (const c of cs) (await ocr(c)).forEach((l) => bs.push(...paras(tidy(l))));
    if (!bs.length) throw Object.assign(new Error('empty'), { code: 'empty' });
    return done(to === 'txt' ? text(bs, name) : { blob: await (await import('@/lib/docxOut')).docxBlob({ title: name, blocks: bs, auto: true }), name: name + '.docx' });
  }
  if (kind === 'pdf' && (to === 'jpg' || to === 'pptx' || (to === 'docx' && keep))) {
    const pages = [];
    await eachPage(f, say, async (page) => {
      const p = await drawPage(page);
      pages.push({ blob: await toBlob(p.c), w: p.w, h: p.h });
      p.c.width = 0; p.c.height = 0;   // its memory back now, not at the end of a long file
    });
    if (to === 'jpg') return done(await pics(pages.map((p) => p.blob), name));
    if (to === 'docx') {
      const ps = [];
      for (const p of pages) ps.push({ bytes: await bytesOf(p.blob), w: p.w, h: p.h });
      return done({ blob: await (await import('@/lib/docxOut')).docxBlob({ title: name, pages: ps }), name: name + '.docx' });
    }
    const { default: Pptx } = await import('pptxgenjs');
    const pp = new Pptx(), W = pages[0].w / 72, H = pages[0].h / 72;
    pp.defineLayout({ name: 'FILE', width: W, height: H });
    pp.layout = 'FILE'; pp.title = name;
    for (const p of pages) {
      const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).replace(/^data:/, '')); r.onerror = no; r.readAsDataURL(p.blob); });
      const z = Math.min(W / p.w, H / p.h), w = p.w * z, h = p.h * z;
      pp.addSlide().addImage({ data, x: (W - w) / 2, y: (H - h) / 2, w, h });
    }
    return done({ blob: await pp.write({ outputType: 'blob' }), name: name + '.pptx' });
  }
  let bs;
  if (kind === 'pdf') bs = await pdfBlocks(f, say);
  else if (kind === 'docx') bs = await docxBlocks(await f.arrayBuffer(), lost);
  else if (kind === 'pptx') bs = await pptxBlocks(await f.arrayBuffer(), lost);
  else bs = (await import('@/lib/docDraw')).blocksOf(await f.text()).flatMap((b) => (b.k === 'para' ? paras(b.t) : [b]));
  if (!bs.length || (to === 'txt' && !mdOf(bs))) throw Object.assign(new Error('empty'), { code: 'empty' });
  if (to === 'txt') return done(text(bs, name));
  if (to === 'docx') return done({ blob: await (await import('@/lib/docxOut')).docxBlob({ title: name, blocks: bs, auto: true }), name: name + '.docx' });
  return done(await drawn(await (await import('@/lib/paperDraw')).drawPaper({ title: name, blocks: bs, plain: true, rtl: isAr(mdOf(bs).slice(0, 4000)) }, 1), name));
}
