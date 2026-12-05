// The Word file and the before-hand-in check are used once in a while, so their code (and fflate/pdf.js)
// loads only when the button is pressed (2026-12-05). Same names as docx.js / precheck.js.
export const downloadDocx = (...a) => import('./docx.js').then((m) => m.downloadDocx(...a));
export const precheckFile = (...a) => import('./precheck.js').then((m) => m.precheckFile(...a));
// the Word file is small: fetch it while the student reads, so «نزّل» answers at once
export const warmDocx = () => { try { (window.requestIdleCallback || setTimeout)(() => import('./docx.js').catch(() => {}), 2500); } catch (e) { /* ignore */ } };
