/* «خلّي الـ PDF بيبحث» (owner, 2026-12-14: «اداة تقرأ ملف الـ pdf اذا كان فيه صور ممسوحة او كله ممسوح، وتخليه يصير يبحث،
   بعدها تطلّع الـ pdf تاني وهو كله بيبحث… هاي الاداة هتكون للكل»): pages/PdfSearchPage.jsx at /pdf-search, for every visitor.
   In the browser: pdf.js finds the pages with no text or with a big picture (the same test as lib/builder/read.js), draws
   each at up to ~2400 px, Tesseract reads it (English, then English+Arabic when it reads badly) and writes the words as an
   invisible text-only PDF page (its own renderer, pdfTextOnly), and pdf-lib lays that page over the original one. The
   original pages, pictures and size stay as they were; only a hidden text layer is added, so search, select and copy work.
   Pages that already have text are left alone. Nothing is uploaded. */
import { loadPdfjs, openPdf } from '@/lib/pdfjs.js';
import { worker } from '@/lib/builder/read.js';

export const PDF_MAX = 80 * 1024 * 1024;   // a phone runs out of memory well before that
async function read(canvas, langs, say) {
  const w = await worker(langs, say);
  const r = await w.recognize(canvas, { pdfTextOnly: true, pdfTitle: 'PharmaDuck' }, { pdf: true, text: true });
  return r.data;
}
export async function makeSearchable(file, { say = () => {}, onPage = () => {}, all = false, langs = 'auto' } = {}) {
  if (file.size > PDF_MAX) throw Object.assign(new Error('big'), { code: 'big' });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const doc = await openPdf(bytes.slice().buffer);   // pdf.js keeps its copy; pdf-lib gets the original bytes
  const pdfjs = await loadPdfjs();
  const { PDFDocument } = await import('pdf-lib');
  let out;
  try { out = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false }); }
  catch (e) { throw Object.assign(new Error('pdfbad'), { code: 'pdfbad', cause: e }); }
  const st = { pages: doc.numPages, ocr: 0, had: 0, bad: 0, words: 0 };
  for (let n = 1; n <= doc.numPages; n++) {
    onPage(n, doc.numPages);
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
    if (!all && chars >= 40 && !bigPic) { st.had++; page.cleanup(); continue; }
    try {
      say(`عم بقرا صفحة ${n} من ${doc.numPages}…`);
      // drawn without the page's /Rotate, so the text lands in the page's own coordinates
      const v1 = page.getViewport({ scale: 1, rotation: 0 });
      const vp = page.getViewport({ scale: Math.max(0.5, Math.min(3, 2400 / Math.max(v1.width, v1.height))), rotation: 0 });
      const cv = document.createElement('canvas');
      cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
      await page.render({ canvasContext: g, viewport: vp }).promise;
      let d = await read(cv, langs === 'ara' ? 'eng+ara' : 'eng', say);
      if (langs === 'auto' && (d.confidence || 0) < 70) { const m = await read(cv, 'eng+ara', say); if ((m.confidence || 0) > (d.confidence || 0)) d = m; }
      cv.width = 0; cv.height = 0;
      const words = String(d.text || '').split(/\s+/).filter((x) => x.length > 1).length;
      if (words && d.pdf) {
        const layer = await PDFDocument.load(new Uint8Array(d.pdf));
        const [emb] = await out.embedPdf(layer, [0]);
        const pg = out.getPage(n - 1);
        const box = pg.getCropBox();
        pg.drawPage(emb, { x: box.x, y: box.y, width: box.width, height: box.height });
        st.ocr++; st.words += words;
      }
    } catch (e) {
      st.bad++;
      if (e && e.code === 'ocrload') throw e;   // the reader itself didn't load: no use trying every page
    }
    page.cleanup();
  }
  doc.destroy().catch(() => {});
  say('عم بجهّز الملف…');
  const pdf = await out.save({ useObjectStreams: true });
  return { pdf, st };
}
