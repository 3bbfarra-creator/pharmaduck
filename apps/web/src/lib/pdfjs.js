/* pdf.js, loaded once for the whole site (2026-12-13, owner: «ابني التحدي كامل» kept saying every PDF was broken).
   - The legacy build: it carries its own fill-ins (Promise.withResolvers …), so phones with an older browser read PDFs too.
   - The worker is bundled by Vite as a plain .js classic worker (?worker): the old way handed pdf.js the address of a
     .mjs file, and pharmaduck.com (Hostinger) doesn't serve .mjs as JavaScript, so the browser refused the worker and
     every PDF failed before it was even opened. .htaccess now names .mjs too, as a second guard.
   Used by «ابني تحدي» (lib/builder/read.js) and «مساعد مشروع التخرج» (lib/reviewGuide/precheck.js). */
let lib = null;
export async function loadPdfjs() {
  if (lib) return lib;
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  if (!pdfjs.GlobalWorkerOptions.workerPort && typeof Worker !== 'undefined') {
    try {
      // eslint-disable-next-line import/no-unresolved -- a Vite «?worker» import
      const PdfWorker = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker')).default;
      pdfjs.GlobalWorkerOptions.workerPort = new PdfWorker();
    } catch (e) {
      // eslint-disable-next-line import/no-unresolved -- a Vite «?url» import: the worker file's address
      pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default;
    }
  }
  lib = pdfjs;
  return lib;
}

// open a PDF; the error says which kind of trouble it was: pdfpass (a password), pdfbad (really not a PDF / damaged),
// pdfread (the browser couldn't run the PDF reader: the message carries pdf.js's own words)
export async function openPdf(buf) {
  const pdfjs = await loadPdfjs();
  try {
    return await pdfjs.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
  } catch (e) {
    const name = (e && e.name) || '';
    const code = name === 'PasswordException' ? 'pdfpass' : name === 'InvalidPDFException' ? 'pdfbad' : 'pdfread';
    throw Object.assign(new Error(code === 'pdfread' ? `pdfread: ${String((e && e.message) || e).slice(0, 140)}` : 'pdf'), { code, cause: e });
  }
}
