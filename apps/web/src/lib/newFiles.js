/* «جديد» on files added since the student's last visits (approved 2026-11-17).
   The first visit on a device only remembers every file (nothing is "new" then). After that, a file that was
   not in the list before is new for 7 days from the first time this device saw it. Kept in localStorage
   'pd_seen_files' as { t0, m: { hash(file): firstSeen } }; files that disappear from the list are forgotten. */
import { useEffect, useState } from 'react';

const KEY = 'pd_seen_files';
const DAYS = 7;
let NEW = new Set();
let NEW_LIST = [];

const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
export const fileKey = (f) => (f ? hash(String(f.webViewLink || f.downloadLink || f.fileId || f.name || '')) : '');

function eachFile(hierarchy, fn) {
  (hierarchy || []).forEach((y) => (y.semesters || []).forEach((sm) => (sm.subjects || []).forEach((su) => (su.categories || []).forEach((c) =>
    (c.files || []).forEach((f) => fn(f, { year: y.name, semester: sm.name, subject: su.name, category: c.name }))))));
}

/** Call with the file tree whenever it changes; returns the number of new files. */
export function updateNewFiles(hierarchy) {
  const now = Date.now();
  const seen = new Map();
  eachFile(hierarchy, (f, where) => { const k = fileKey(f); if (k && !seen.has(k)) seen.set(k, { ...f, ...where }); });
  if (!seen.size) return NEW.size;
  let st = null;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { st = null; }
  if (!st || !st.m) {
    st = { t0: now, m: {} };
    seen.forEach((_, k) => { st.m[k] = 0; });
  } else {
    const m = {};
    seen.forEach((_, k) => { m[k] = k in st.m ? st.m[k] : now; });
    st.m = m;
  }
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* storage full or blocked */ }
  NEW = new Set([...seen.keys()].filter((k) => st.m[k] && now - st.m[k] < DAYS * 864e5));
  NEW_LIST = [...NEW].map((k) => seen.get(k)).sort((a, b) => (st.m[fileKey(b)] || 0) - (st.m[fileKey(a)] || 0));
  setTimeout(() => window.dispatchEvent(new Event('pd:new-files')), 0);
  return NEW.size;
}

export const isNewFile = (f) => NEW.has(fileKey(f));
export const newFiles = () => NEW_LIST;

/** how many new files are inside a year / semester / subject / category node */
export function countNew(node) {
  if (!node || !NEW.size) return 0;
  if (Array.isArray(node.files)) return node.files.reduce((a, f) => a + (NEW.has(fileKey(f)) ? 1 : 0), 0);
  return (node.semesters || node.subjects || node.categories || []).reduce((a, k) => a + countNew(k), 0);
}

/** re-render when the new-file list changes */
export function useNewFiles() {
  const [, setV] = useState(0);
  useEffect(() => {
    const on = () => setV((v) => v + 1);
    window.addEventListener('pd:new-files', on);
    return () => window.removeEventListener('pd:new-files', on);
  }, []);
  return NEW_LIST;
}
