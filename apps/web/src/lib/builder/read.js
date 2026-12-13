/* «ابني تحدي» (owner, 2026-12-13): reading the files a developer gives, in the browser (nothing is uploaded).
   Every reader gives the same shape, one entry per slide / page / heading:
     { n, title, lines: [{ t, lvl, num }], tables: [[[cell, …], …]] }
   lvl = indent level (0 = top), num = the line was numbered (1. / a) / step …).
   PowerPoint (.pptx): titles from the title placeholder, bullet levels from the slide, tables kept as tables.
   Word (.docx): Title/Heading styles start a new entry, list levels kept, tables kept.
   PDF: per page, the biggest text near the top is the title; indentation gives the levels.
   Text (.txt/.md): "# " lines are titles, "-"/"*"/"1." lines are bullets (two spaces = one level). */
import { unzipSync, strFromU8 } from 'fflate';

const clean = (s) => String(s || '').replace(/ /g, ' ').replace(/[​-‏‪-‮]/g, '').replace(/\s+/g, ' ').trim();
const BUL = /^\s*(?:[•●○◦▪▫■□➢➤►▶✓✔\-–—*·]|\(?[0-9]{1,2}[.)]|\(?[a-hA-H][.)](?=\s))\s+/;
const isNum = (s) => /^\s*(?:\(?[0-9]{1,2}[.)]|\(?[a-hA-H][.)](?=\s)|step\s*\d+)/i.test(s);
const line = (raw, lvl = 0) => {
  const t = clean(String(raw).replace(BUL, ''));
  return t ? { t, lvl, num: isNum(raw), raw: clean(raw) } : null;
};

function xml(s) { return new DOMParser().parseFromString(s, 'application/xml'); }
const tags = (el, name) => Array.from(el.getElementsByTagName(name));

/* ---------- PowerPoint ---------- */
export function readPptx(buf) {
  const files = unzipSync(new Uint8Array(buf), { filter: (f) => /^ppt\/slides\/slide\d+\.xml$/.test(f.name) });
  const names = Object.keys(files).sort((a, b) => Number(a.match(/(\d+)\.xml$/)[1]) - Number(b.match(/(\d+)\.xml$/)[1]));
  return names.map((name, i) => {
    const doc = xml(strFromU8(files[name]));
    let title = '';
    const lines = [], tables = [];
    for (const sp of tags(doc, 'p:sp')) {
      const ph = tags(sp, 'p:ph')[0];
      const type = ph ? ph.getAttribute('type') || '' : '';
      const paras = tags(sp, 'a:p').map((p) => {
        const ppr = tags(p, 'a:pPr')[0];
        const lvl = ppr ? Number(ppr.getAttribute('lvl') || 0) : 0;
        const t = tags(p, 'a:t').map((x) => x.textContent).join('');
        const numbered = ppr && tags(ppr, 'a:buAutoNum').length > 0;
        return { t, lvl, numbered };
      }).filter((p) => clean(p.t));
      if (!paras.length) continue;
      if (/title|ctrTitle/i.test(type) && !title) { title = clean(paras.map((p) => p.t).join(' ')); continue; }
      if (/subTitle|sldNum|dt|ftr/i.test(type) && /sldNum|dt|ftr/.test(type)) continue;
      paras.forEach((p) => { const l = line(p.t, p.lvl); if (l) { if (p.numbered) l.num = true; lines.push(l); } });
    }
    for (const tbl of tags(doc, 'a:tbl')) {
      const rows = tags(tbl, 'a:tr').map((tr) => tags(tr, 'a:tc').map((tc) => clean(tags(tc, 'a:t').map((x) => x.textContent).join(' '))));
      if (rows.length >= 2 && rows[0].length >= 2) tables.push(rows);
    }
    if (!title && lines.length) title = lines.shift().t;   // no title box: the first line
    return { n: i + 1, title, lines, tables };
  });
}

/* ---------- Word ---------- */
export function readDocx(buf) {
  const files = unzipSync(new Uint8Array(buf), { filter: (f) => f.name === 'word/document.xml' });
  if (!files['word/document.xml']) throw new Error('not-docx');
  const doc = xml(strFromU8(files['word/document.xml']));
  const body = tags(doc, 'w:body')[0];
  const out = [];
  let cur = { n: 1, title: '', lines: [], tables: [] };
  const push = () => { if (cur.title || cur.lines.length || cur.tables.length) out.push(cur); };
  for (const el of Array.from(body ? body.childNodes : [])) {
    if (el.nodeName === 'w:tbl') {
      const rows = tags(el, 'w:tr').map((tr) => tags(tr, 'w:tc').map((tc) => clean(tags(tc, 'w:t').map((x) => x.textContent).join(' '))));
      if (rows.length >= 2 && rows[0].length >= 2) cur.tables.push(rows);
      continue;
    }
    if (el.nodeName !== 'w:p') continue;
    const t = tags(el, 'w:t').map((x) => x.textContent).join('');
    if (!clean(t)) continue;
    const st = tags(el, 'w:pStyle')[0];
    const style = st ? st.getAttribute('w:val') || '' : '';
    const ilvl = tags(el, 'w:ilvl')[0];
    const lvl = ilvl ? Number(ilvl.getAttribute('w:val') || 0) : 0;
    const listed = tags(el, 'w:numPr').length > 0;
    if (/^(Title|Heading1|Heading2|heading 1|heading 2|1|2)$/i.test(style) || /^Heading[12]$/i.test(style)) {
      push(); cur = { n: out.length + 1, title: clean(t), lines: [], tables: [] };
    } else {
      const l = line(t, lvl);
      if (l) { if (listed && /^\s*\d/.test(t)) l.num = true; cur.lines.push(l); }
    }
  }
  push();
  return out;
}

/* ---------- PDF ---------- */
export async function readPdf(buf) {
  const pdfjs = await import('pdfjs-dist');
  // eslint-disable-next-line import/no-unresolved -- a Vite «?url» import: the worker file's address
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const tc = await page.getTextContent();
    const rows = [];
    tc.items.forEach((it) => {
      if (!it.str || !it.str.trim()) return;
      const y = Math.round(it.transform[5]);
      let r = rows.find((x) => Math.abs(x.y - y) <= 2);
      if (!r) { r = { y, parts: [], h: 0, x: 1e9 }; rows.push(r); }
      r.parts.push({ x: it.transform[4], s: it.str });
      r.h = Math.max(r.h, Math.abs(it.transform[3]) || 10);
      r.x = Math.min(r.x, it.transform[4]);
    });
    rows.sort((a, b) => b.y - a.y);
    pages.push(rows.map((r) => ({ ...r, text: r.parts.sort((a, b) => a.x - b.x).map((q) => q.s).join(' ').replace(/\s+/g, ' ').trim() })).filter((r) => r.text));
  }
  // headers/footers repeated on most pages, and page numbers, are dropped
  const count = {};
  pages.forEach((ls) => new Set(ls.map((l) => l.text.replace(/\d+/g, '#'))).forEach((t) => { count[t] = (count[t] || 0) + 1; }));
  const repeated = (t) => pages.length > 4 && count[t.replace(/\d+/g, '#')] > pages.length * 0.6;
  return pages.map((rows, i) => {
    const keep = rows.filter((r) => !/^\d{1,3}$/.test(r.text) && !repeated(r.text));
    if (!keep.length) return { n: i + 1, title: '', lines: [], tables: [] };
    const hs = keep.map((r) => r.h).sort((a, b) => a - b);
    const med = hs[Math.floor(hs.length / 2)];
    const top = keep.slice(0, 3);
    const big = top.reduce((m, r) => (r.h > m.h ? r : m), top[0]);
    let title = '';
    let rest = keep;
    if (big.h >= med * 1.15 || keep.length <= 2) { title = big.text; rest = keep.filter((r) => r !== big); }
    // levels from indentation: the smallest x is level 0, every ~18pt further in is one level deeper
    const x0 = Math.min(...rest.map((r) => r.x), 1e9);
    const lines = [];
    rest.forEach((r) => {
      const lvl = Math.max(0, Math.min(3, Math.round((r.x - x0) / 18)));
      const prev = lines[lines.length - 1];
      // a wrapped line (no bullet, starts lower-case, previous didn't end a sentence) joins the one before
      if (prev && !BUL.test(r.text) && /^[a-z(]/.test(r.text) && !/^\(?[a-h][.)]\s/.test(r.text) && !/[.:;!?]$/.test(prev.t)) { prev.t += ' ' + clean(r.text); prev.raw += ' ' + clean(r.text); return; }
      const l = line(r.text, lvl);
      if (l) lines.push(l);
    });
    return { n: i + 1, title: clean(title), lines, tables: [] };
  });
}

/* ---------- text / markdown ---------- */
export function readText(s) {
  const out = [];
  let cur = null;
  String(s).split(/\r?\n/).forEach((raw) => {
    if (!raw.trim()) return;
    const h = raw.match(/^\s*#{1,3}\s+(.*)$/);
    if (h) { cur = { n: out.length + 1, title: clean(h[1]), lines: [], tables: [] }; out.push(cur); return; }
    if (!cur) { cur = { n: 1, title: '', lines: [], tables: [] }; out.push(cur); }
    const ind = (raw.match(/^\s*/)[0].replace(/\t/g, '  ').length) >> 1;
    const l = line(raw, Math.min(3, ind));
    if (l) cur.lines.push(l);
  });
  return out;
}

// any file the builder accepts → pages; also the plain text (for past exams)
export async function readFile(file) {
  const buf = await file.arrayBuffer();
  const name = (file.name || '').toLowerCase();
  const head = String.fromCharCode(...new Uint8Array(buf.slice(0, 5)));
  if (head === '%PDF-' || name.endsWith('.pdf')) return readPdf(buf);
  if (name.endsWith('.pptx')) return readPptx(buf);
  if (name.endsWith('.docx')) return readDocx(buf);
  if (/\.(txt|md|csv)$/.test(name)) return readText(new TextDecoder().decode(buf));
  throw new Error('type');
}
export const pagesText = (pages) => pages.map((p) => [p.title, ...p.lines.map((l) => l.raw || l.t), ...p.tables.flat().map((r) => r.join(' | '))].filter(Boolean).join('\n')).join('\n');
