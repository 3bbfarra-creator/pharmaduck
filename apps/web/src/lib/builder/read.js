/* Reading a developer's files in the browser (nothing is uploaded). Written for «ابني تحدي» (2026-12-13), brought back
   for «استخرج النصوص» (pages/ExtractPage.jsx, owner 2026-12-14: «أداة تقرأ الملفات تبعون الشباتر والامتحانات وتستخرجهم
   كنصوص؟ عشان يكون أسهل عالمطورين»). Every reader gives the same shape, one entry per slide / page / heading:
     { n, title, lines: [{ t, lvl, num, raw }], tables: [[[cell, …], …]] }
   lvl = indent level (0 = top), num = the line was numbered (1. / a) / step …).
   PowerPoint (.pptx): titles from the title placeholder, bullet levels from the slide, tables kept as tables.
   Word (.docx): Title/Heading styles start a new entry, list levels kept, tables kept.
   PDF: per page, the biggest text near the top is the title; indentation gives the levels.
   Pictures: scanned PDF pages, pictures inside PDF pages, slides and Word files, and photos given directly are read
   with OCR (below). Text (.txt/.md): "# " lines are titles, "-"/"*"/"1." lines are bullets. */
import { unzipSync, strFromU8 } from 'fflate';
import { loadPdfjs, openPdf } from '@/lib/pdfjs.js';

/* ---------- OCR (owner, 2026-12-13: «لو pdf فيه صور بدها مسح أو الملف كامل بده مسح») ----------
   Tesseract.js reads pictures in the browser (English and Arabic), loaded only when a file needs it: a scanned PDF
   page (almost no real text), a page or slide with a big picture on it, or a photo/screenshot given directly. Its
   files come from jsDelivr, pinned. Handwriting and drawn tick marks are beyond it: a past question whose answer was
   only ticked comes out without an answer, and the rules stop publishing until a developer marks it. */
const workers = {};
export async function worker(langs, say, slot = 0) {   // also used by lib/pdfSearch.js; slot 1 = the second reader (readPdf)
  const key = langs + (slot || '');
  if (!workers[key]) {
    if (say) say('عم بحمّل قارئ الصور (أول مرة بس)…');
    workers[key] = (async () => {
      const { createWorker } = await import('tesseract.js');
      return createWorker(langs.split('+'), 1, {
        workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
        corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',   // the language data: tesseract's own jsDelivr default
      });
    })().catch((e) => { delete workers[key]; throw Object.assign(new Error('ocr-load'), { code: 'ocrload', cause: e }); });
  }
  return workers[key];
}
// English first (most slides and exams; an Arabic model in the mix turns short English words like «IgD» into Arabic
// letters). When English reads badly (confidence under 70), English + Arabic reads it again and the better one wins.
export async function ocr(img, say, slot = 0, ar = false) {   // also used by lib/duckConvert.js; ar: the page is known to be Arabic
  const en = ar ? {} : (await (await worker('eng', say, slot)).recognize(img)).data;
  let best = en;
  if ((en.confidence || 0) < 70) {
    const mix = (await (await worker('eng+ara', say, slot)).recognize(img)).data;
    if (ar || (mix.confidence || 0) > (en.confidence || 0)) best = mix;
  }
  return String(best.text || '').split(/\n/).map((l) => l.trim()).filter((l) => l.length > 1 && /[A-Za-z\u0600-\u06FF0-9]/.test(l));
}
const blobOf = (bytes, name) => new Blob([bytes], { type: /\.png$/i.test(name) ? 'image/png' : /\.gif$/i.test(name) ? 'image/gif' : 'image/jpeg' });
const seenIn = (lines, have) => { const h = have.map((x) => x.toLowerCase().replace(/\s+/g, ' ')); return (l) => !h.some((x) => x.includes(l.toLowerCase().replace(/\s+/g, ' ').slice(0, 40))); };

// Arabic in a PDF can look right and hold other letters inside («نمنالنرح» for «المناطق»): real Arabic has one of these words in every ten or
// so. Such a page is read as a picture. The same test as workers/transfer/duckArabic.mjs: keep the two the same
const COMMON = new Set('من في على إلى الى أو او عن أن ان هذا هذه التي الذي ما لا كان كانت مع بين كل هو هي ذلك قد ثم بعد قبل كما حيث لم غير عند أي لها له فيها بها به'.split(' '));
export const garbled = (t) => {
  const ws = t.replace(/[\u064B-\u0652\u0640]/g, '').match(/[\u0621-\u064A]{2,}/g) || [];
  return ws.length >= 15 && (t.match(/[\u0621-\u064A]/g) || []).length > (t.match(/[A-Za-z]/g) || []).length && ws.filter((w) => COMMON.has(w)).length / ws.length < 0.05;
};
// «لا» comes turned round out of many Arabic PDFs: «اإلدارة», «االنسان», «هللا»
const turned = (s) => s.replace(/ا([أإآ])ل/g, 'ال$1').replace(/(?<![\u0621-\u064A])([وفبك]?)اال/g, '$1الا').replace(/هللا/g, 'الله');
const clean = (s) => turned(String(s || '')).replace(/ /g, ' ').replace(/[​-‏‪-‮]/g, '').replace(/\s+/g, ' ').trim();
const BUL = /^\s*(?:[•●○◦▪▫■□➢➤►▶✓✔\-–—*·]|\(?[0-9]{1,2}[.)]|\(?[a-hA-H][.)](?=\s))\s+/;
const isNum = (s) => /^\s*(?:\(?[0-9]{1,2}[.)]|\(?[a-hA-H][.)](?=\s)|step\s*\d+)/i.test(s);
const line = (raw, lvl = 0) => {
  const t = clean(String(raw).replace(BUL, ''));
  return t ? { t, lvl, num: isNum(raw), raw: clean(raw) } : null;
};

function xml(s) { return new DOMParser().parseFromString(s, 'application/xml'); }
const tags = (el, name) => Array.from(el.getElementsByTagName(name));

/* ---------- PowerPoint ---------- */
export async function readPptx(buf, say) {
  const all = unzipSync(new Uint8Array(buf), { filter: (f) => /^ppt\/(slides\/(_rels\/)?slide\d+\.xml(\.rels)?|media\/)/.test(f.name) });
  const files = Object.fromEntries(Object.entries(all).filter(([k]) => /^ppt\/slides\/slide\d+\.xml$/.test(k)));
  const names = Object.keys(files).sort((a, b) => Number(a.match(/(\d+)\.xml$/)[1]) - Number(b.match(/(\d+)\.xml$/)[1]));
  const out = names.map((name, i) => {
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
    // pictures on the slide (ppt/media via the slide's .rels): big ones are read by OCR later
    const rels = all[name.replace('slides/', 'slides/_rels/') + '.rels'];
    const pics = [];
    if (rels) {
      const r = xml(strFromU8(rels));
      const ids = new Set(tags(doc, 'a:blip').map((b) => b.getAttribute('r:embed')));
      for (const rel of tags(r, 'Relationship')) {
        const target = 'ppt/' + String(rel.getAttribute('Target') || '').replace(/^\.\.\//, '');
        if (ids.has(rel.getAttribute('Id')) && all[target] && all[target].length > 25000 && /\.(png|jpe?g|gif)$/i.test(target)) pics.push(target);
      }
    }
    return { n: i + 1, title, lines, tables, pics };
  });
  const withPics = out.filter((p) => p.pics.length);
  let k = 0;
  for (const p of withPics) {
    for (const t of p.pics) {
      k++;
      if (say) say(`عم بقرا الصور بالشرائح ${k}…`);
      const got = await ocr(blobOf(all[t], t), say);
      const fresh = got.filter(seenIn(got, [p.title, ...p.lines.map((l) => l.t)]));
      if (!p.title && fresh.length) p.title = fresh.shift();
      fresh.forEach((l) => { const x = line(l, 0); if (x) p.lines.push(x); });
    }
    delete p.pics;
  }
  out.forEach((p) => { delete p.pics; });
  return out;
}

/* ---------- Word ---------- */
export async function readDocx(buf, say) {
  const files = unzipSync(new Uint8Array(buf), { filter: (f) => f.name === 'word/document.xml' || f.name === 'word/_rels/document.xml.rels' || f.name.startsWith('word/media/') });
  const relMap = {};
  if (files['word/_rels/document.xml.rels']) for (const r of tags(xml(strFromU8(files['word/_rels/document.xml.rels'])), 'Relationship')) relMap[r.getAttribute('Id')] = 'word/' + String(r.getAttribute('Target') || '').replace(/^\.\.\//, '');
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
    // a picture in the paragraph (screenshots of questions, scanned pages): read by OCR into the current entry
    for (const b of tags(el, 'a:blip')) {
      const f = relMap[b.getAttribute('r:embed')];
      if (f && files[f] && files[f].length > 25000 && /\.(png|jpe?g|gif)$/i.test(f)) {
        if (say) say('عم بقرا صورة بالملف…');
        (await ocr(blobOf(files[f], f), say)).forEach((l) => { const x = line(l, 0); if (x) cur.lines.push(x); });
      }
    }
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
// two pages at a time on a computer; a phone's memory holds one reader
const readers = () => (window.matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 2) < 4 ? 1 : 2);
// a picture's fingerprint, so a slide background or logo repeated on every page is read once, on the first page it is on
async function picId(page, id, img) {
  const o = img || await new Promise((ok) => { (id.startsWith('g_') ? page.commonObjs : page.objs).get(id, ok); setTimeout(ok, 3000); });
  if (!o) return '';
  let d = o.data, step = d ? Math.max(1, Math.floor(d.length / 20011)) : 1;
  if (o.bitmap) {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(o.bitmap, 0, 0, 96, 96);
    d = g.getImageData(0, 0, 96, 96).data; step = 1;
  }
  if (!d) return '';
  let h = 2166136261;
  for (let i = 0; i < d.length; i += step) h = Math.imul(h ^ d[i], 16777619);
  return `${o.width}x${o.height}:${h >>> 0}`;
}
// max: read only the first pages. later («اسأل البطة»): { ready(pages, left), stop() } — when at least half the pages have
// their own text, ready() gets it at once and the pictures are read after it; stop() ends that reading
export async function readPdf(buf, say, onPage, max, later) {
  const doc = await openPdf(buf);   // lib/pdfjs.js: the error carries pdfpass / pdfbad / pdfread
  const pdfjs = await loadPdfjs();
  const pages = [];
  const scans = {};   // page number → OCR lines (a scanned page, or one with a big picture on it)
  const need = [];    // the pages to read as pictures: { n, whole }
  const seen = new Set();
  const note = { ocr: 0, ocrBad: 0, ocrOff: '' };
  const last = Math.min(doc.numPages, max || Infinity);
  for (let n = 1; n <= last; n++) {
    if (onPage) onPage(n, doc.numPages);
    const page = await doc.getPage(n);
    const tc = await page.getTextContent().catch(() => ({ items: [] }));
    const ar = garbled(tc.items.map((it) => it.str || '').join(' ')), whole = ar || tc.items.reduce((a, it) => a + String(it.str || '').trim().length, 0) < 40;
    // a picture big enough to hold text (not a logo) and not read on a page before; w×h in the picture's own pixels
    let bigPic = false;
    if (!whole) {
      try {
        const ops = await page.getOperatorList();
        for (let i = 0; i < ops.fnArray.length; i++) {
          const f = ops.fnArray[i], a = ops.argsArray[i] || [];
          const inline = f === pdfjs.OPS.paintInlineImageXObject;
          if (!inline && f !== pdfjs.OPS.paintImageXObject && f !== pdfjs.OPS.paintJpegXObject) continue;
          const w = inline ? a[0] && a[0].width : a[1], h = inline ? a[0] && a[0].height : a[2];
          if (w && h && w * h < 160000) continue;
          const id = await picId(page, String(a[0]), inline ? a[0] : null).catch(() => '');
          if (!id || !seen.has(id)) bigPic = true;
          if (id) seen.add(id);
        }
      } catch (e) { /* no operator list */ }
    }
    if (whole || bigPic) need.push({ n, whole, ar });
    page.cleanup();
    const rows = [];
    (ar ? [] : tc.items).forEach((it) => {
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
  const build = () => pages.map((rows, i) => {
    const sc = scans[i + 1];
    if (sc && sc.whole) {   // a scanned page: OCR only; a short first line is its title
      const L = sc.lines.filter((l) => !/^\d{1,3}$/.test(l));
      const title = L.length > 1 && L[0].length < 70 && !/^\(?\d{1,3}[.)]/.test(L[0]) ? L.shift() : '';
      return { n: i + 1, title, lines: L.map((l) => line(l, 0)).filter(Boolean), tables: [] };
    }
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
    if (sc) sc.lines.filter(seenIn(sc.lines, [title, ...lines.map((l) => l.t)])).forEach((l) => { const x = line(l, 0); if (x) lines.push(x); });   // words inside its pictures
    return { n: i + 1, title: clean(title), lines, tables: [] };
  });
  if (later && need.length && need.filter((x) => x.whole).length <= pages.length / 2) later.ready(build(), need.length);
  let next = 0;
  const readNext = async (slot) => {
    if (slot) await worker('eng', say).catch(() => {});   // the first reader's download is then in the cache for the second
    while (next < need.length && !note.ocrOff && !(later && later.stop())) {
      const { n, whole, ar } = need[next++];
      if (say) say(`عم بقرا صفحة ${n} من ${doc.numPages} كصورة (OCR)…`);
      if (onPage) onPage(next, need.length, true);
      try {
        const page = await doc.getPage(n);
        // at most ~2400 px on the long side: big scanned pages at ×2 are too much for the browser and the OCR
        const v1 = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: Math.max(0.5, Math.min(2, 2400 / Math.max(v1.width, v1.height))) });
        const cv = document.createElement('canvas');
        cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
        scans[n] = { lines: await ocr(cv, say, slot, ar), whole };
        note.ocr++;
        cv.width = 0; cv.height = 0;   // free the picture now, not at the end of a long file
        page.cleanup();
      } catch (e) {
        note.ocrBad++;
        if (e && e.code === 'ocrload') note.ocrOff = 'load';   // the reader didn't load: don't try it on every page
      }
    }
  };
  await Promise.all(Array.from({ length: need.length > 2 ? readers() : 1 }, (_, slot) => readNext(slot)));
  const out = build();
  doc.destroy().catch(() => {});   // the worker stays (shared, lib/pdfjs.js); this file's memory goes
  out.note = note;   // how the OCR went, for the builder's log
  return out;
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

// a part of the site that didn't load (the site was updated while the page was open, or the connection dropped)
const chunkErr = (e) => {
  if (e && !e.code && /dynamically imported module|Importing a module script failed|error loading dynamically|Failed to fetch/i.test(String(e.message || e))) throw Object.assign(new Error('chunk'), { code: 'chunk', cause: e });
  throw e;
};
// any file the builder accepts → pages; also the plain text (for past exams)
export async function readFile(file, say, onPage, max, later) {
  const buf = await file.arrayBuffer();
  const name = (file.name || '').toLowerCase();
  const head = String.fromCharCode(...new Uint8Array(buf.slice(0, 5)));
  if (head === '%PDF-' || name.endsWith('.pdf')) return readPdf(buf, say, onPage, max, later).catch(chunkErr);
  if (name.endsWith('.pptx')) return readPptx(buf, say);
  if (name.endsWith('.docx')) return readDocx(buf, say);
  if (/^image\//.test(file.type || '') || /\.(png|jpe?g|webp|gif|bmp)$/.test(name)) {   // a photo or screenshot: OCR
    if (say) say(`عم بقرا ${file.name} بالـ OCR…`);
    const L = await ocr(file, say);
    const title = L.length > 1 && L[0].length < 70 && !/^\(?\d{1,3}[.)]/.test(L[0]) ? L.shift() : '';   // a short first line is its title
    return [{ n: 1, title, lines: L.map((l) => line(l, 0)).filter(Boolean), tables: [] }];
  }
  if (/\.(txt|md|csv)$/.test(name)) return readText(new TextDecoder().decode(buf));
  throw new Error('type');
}
export const pagesText = (pages) => pages.map((p) => [p.title, ...p.lines.map((l) => l.raw || l.t), ...p.tables.flat().map((r) => r.join(' | '))].filter(Boolean).join('\n')).join('\n');
