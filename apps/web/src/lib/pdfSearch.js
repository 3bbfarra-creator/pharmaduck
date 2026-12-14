/* «خلّي الـ PDF بيبحث» (owner, 2026-12-14: «اداة تقرأ ملف الـ pdf اذا كان فيه صور ممسوحة او كله ممسوح، وتخليه يصير يبحث،
   بعدها تطلّع الـ pdf تاني وهو كله بيبحث… هاي الاداة هتكون للكل»): pages/PdfSearchPage.jsx at /pdf-search, for every visitor.
   In the browser: pdf.js finds the pages with no text or with a big picture (the same test as lib/builder/read.js), draws
   each at up to ~2400 px, Tesseract reads it (English, then English+Arabic when it reads badly) and writes the words as an
   invisible text-only PDF page (its own renderer, pdfTextOnly), and pdf-lib lays that page over the original one. The
   original pages, pictures and size stay as they were; only a hidden text layer is added, so search, select and copy work.
   Pages that already have text are left alone. Nothing is uploaded. */
import { loadPdfjs, openPdf } from '@/lib/pdfjs.js';
import { worker } from '@/lib/builder/read.js';

export const PDF_MAX = 100 * 1024 * 1024;   // owner, 2026-12-14: «خلي حد حجم الملف 100 ميجا»

// seconds a scanned page takes (measured 2026-12-14: ~2 s a reading on a 2-core computer, often two readings; phones are about twice as slow),
// plus the reader's first download; refined while it runs from the real speed
const PHONE = typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '');
export const PHONE_NOTE = PHONE;
export const SEC_PAGE = PHONE ? 7 : 3.5;   // many pages are read twice (English, then with Arabic)
export const SEC_START = 12;
export const estimate = (n) => (n ? SEC_START + n * SEC_PAGE : 0);

async function read(canvas, langs, say) {
  const w = await worker(langs, say);
  const r = await w.recognize(canvas, { pdfTextOnly: true, pdfTitle: 'PharmaDuck' }, { pdf: true, text: true });
  return r.data;
}

// step 1, fast: open the file and list the pages that need reading (no text, or a big picture)
export async function planPdf(file, { all = false, onPage = () => {} } = {}) {
  if (file.size > PDF_MAX) throw Object.assign(new Error('big'), { code: 'big' });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const doc = await openPdf(bytes.slice().buffer);   // pdf.js keeps its copy; pdf-lib gets the original bytes
  const pdfjs = await loadPdfjs();
  const need = [];
  for (let n = 1; n <= doc.numPages; n++) {
    onPage(n, doc.numPages);
    if (all) { need.push(n); continue; }
    const page = await doc.getPage(n);
    const tc = await page.getTextContent().catch(() => ({ items: [] }));
    const chars = tc.items.reduce((a, it) => a + String(it.str || '').trim().length, 0);
    let bigPic = false;
    try {
      const ops = await page.getOperatorList();
      ops.fnArray.forEach((f, i) => {
        const a = ops.argsArray[i] || [];
        const w = f === pdfjs.OPS.paintInlineImageXObject ? (a[0] && a[0].width) : a[1];
        const h = f === pdfjs.OPS.paintInlineImageXObject ? (a[0] && a[0].height) : a[2];
        if ((f === pdfjs.OPS.paintImageXObject || f === pdfjs.OPS.paintJpegXObject || f === pdfjs.OPS.paintInlineImageXObject) && (!w || !h || w * h >= 160000)) bigPic = true;
      });
    } catch (e) { /* no operator list: judge by the text alone */ }
    if (chars < 40 || bigPic) need.push(n);
    page.cleanup();
  }
  return { bytes, doc, need, pages: doc.numPages, secs: estimate(need.length) };
}

// step 2: read the listed pages and lay a hidden text layer over each. onPage(i, total, secsLeft)
export async function runPlan(plan, { say = () => {}, onPage = () => {}, langs = 'auto', stop = () => false } = {}) {
  const { doc, need } = plan;
  const { PDFDocument } = await import('pdf-lib');
  let out;
  try { out = await PDFDocument.load(plan.bytes, { ignoreEncryption: true, updateMetadata: false }); }
  catch (e) { throw Object.assign(new Error('pdfbad'), { code: 'pdfbad', cause: e }); }
  const st = { pages: plan.pages, ocr: 0, had: plan.pages - need.length, empty: 0, bad: 0, words: 0 };
  const t0 = Date.now(); let tFirst = 0;
  for (let i = 0; i < need.length; i++) {
    if (stop()) throw Object.assign(new Error('stopped'), { code: 'stopped' });
    const n = need[i];
    // after the first page the reader is loaded, so the real speed is (now − end of page 1) / pages since
    const per = i >= 2 && tFirst ? (Date.now() - tFirst) / 1000 / (i - 1) : SEC_PAGE;
    onPage(i + 1, need.length, Math.round((need.length - i) * per + (i ? 0 : SEC_START)), n);
    const page = await doc.getPage(n);
    try {
      // drawn without the page's /Rotate, so the text lands in the page's own coordinates
      const v1 = page.getViewport({ scale: 1, rotation: 0 });
      const vp = page.getViewport({ scale: Math.max(0.5, Math.min(3, 2400 / Math.max(v1.width, v1.height))), rotation: 0 });
      const cv = document.createElement('canvas');
      cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
      await page.render({ canvasContext: g, viewport: vp }).promise;
      let d = await read(cv, langs === 'ara' ? 'eng+ara' : 'eng', say);
      // a page that is mostly English with a few Arabic lines still reads ~70–90 in English alone, with the Arabic turned
      // into Latin junk that no search finds (owner, 2026-12-14: «اذا كان في كلام عربي بالملف، فما بتقدر تبحث عنه»),
      // so anything under 92 is read again with Arabic and the better reading is kept
      if (langs === 'auto' && (d.confidence || 0) < 92) { const m = await read(cv, 'eng+ara', say); if ((m.confidence || 0) > (d.confidence || 0)) d = m; }
      cv.width = 0; cv.height = 0;
      const words = String(d.text || '').split(/\s+/).filter((x) => x.length > 1).length;
      if (words && d.pdf) {
        const layer = await PDFDocument.load(new Uint8Array(d.pdf));
        const [emb] = await out.embedPdf(layer, [0]);
        const pg = out.getPage(n - 1);
        const box = pg.getCropBox();
        pg.drawPage(emb, { x: box.x, y: box.y, width: box.width, height: box.height });
        st.ocr++; st.words += words;
      } else st.empty++;   // nothing readable on it (a picture, a blank page): left as it was
    } catch (e) {
      st.bad++;
      if (e && e.code === 'ocrload') throw e;   // the reader itself didn't load: no use trying every page
    }
    if (i === 0) tFirst = Date.now();
    page.cleanup();
  }
  doc.destroy().catch(() => {});
  say('عم بجهّز الملف…');
  const pdf = await out.save({ useObjectStreams: true });
  st.secs = Math.round((Date.now() - t0) / 1000);
  return { pdf, st };
}
