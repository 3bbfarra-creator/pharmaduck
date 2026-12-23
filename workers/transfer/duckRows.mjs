// «اسأل البطة»: one piece of the library's text → what D1 keeps of it (src/duckLib.js), for duck-read.mjs
import { words } from './src/duckText.js';
import { PER_FILE, searchIndex } from './src/duckLib.js';

export const q = (s) => "'" + String(s == null ? '' : s).replace(/'/g, "''") + "'";
const DRIVE = /^https:\/\/(drive|docs)\.google\.com\//;

// { year, subject, name, part, text, link } → { w: its words, row: [s, c, h, r, t] }, or null when the text is too short to be worth finding
export function pieceOf({ year, subject, name, part, text, link }) {
  const t = String(text || '').trim();
  if (t.length < 40) return null;
  return { w: words(`${subject} ${name} ${subject} ${t}`), row: [[year, subject].filter(Boolean).join(' · '), name, part, DRIVE.test(link || '') ? link : '', t.slice(0, 2400)] };
}

/* The same lecture is in several files and years (owner, 2026-12-22: shown once). pieces: [[id, text]] → the ids of those already said, nine
   tenths of them or more, by the kept pieces of one other file, however that file is cut. They stay in duck_piece and are only left out
   of the word index. Small files first, so what stays is the lecture itself and not a file of the whole course. A piece with a dose the
   other file does not have is not a copy. */
const DOSE = /\d[\d.,]*\s*(?:mg|mcg|µg|g|ml|l|iu|units?|%|mmol|meq|kg|h|hrs?|hours?|days?|weeks?)\b/gi;
const dosesOf = (t) => (t.match(DOSE) || []).map((x) => x.toLowerCase().replace(/\s+/g, ''));
export function copies(pieces) {
  const files = new Map(), at = new Map(), dose = new Map(), out = new Set();
  for (const p of pieces) { const f = Math.floor(p[0] / PER_FILE); if (!files.has(f)) files.set(f, []); files.get(f).push(p); }
  for (const [f, ps] of Array.from(files).sort((a, z) => a[1].length - z[1].length || a[0] - z[0])) {
    const kept = [];
    for (const [id, t] of ps) {
      const w = words(t), sh = Array.from(new Set(w.slice(3).map((_, k) => w.slice(k, k + 4).join(' ')))), n = new Map(), ds = dosesOf(t);
      sh.forEach((s) => (at.get(s) || []).forEach((g) => n.set(g, (n.get(g) || 0) + 1)));
      if (sh.length > 7 && Array.from(n).some(([g, c]) => c >= sh.length * 0.9 && ds.every((d) => dose.get(g).has(d)))) out.add(id); else kept.push([sh, ds]);
    }
    dose.set(f, new Set(kept.flatMap((x) => x[1])));
    new Set(kept.flatMap((x) => x[0])).forEach((s) => { if (at.has(s)) at.get(s).push(f); else at.set(s, [f]); });
  }
  return out;
}
/* The bridge (owner, 2026-12-22): each section of the notes → its closest pieces of the library, so a section found brings its slides.
   By the section's English words, since the slides are English: its title, its terms, and its Arabic title's words from the dictionary. */
const NEAR = 3;
export async function bridge(index, docs, hashes, dict) {
  const get = async (bs) => bs.filter((b) => index.has(b)).map((b) => ({ b, v: index.get(b) })), out = {};
  for (const d of docs) {
    if (!hashes[d.i] || !d.c) continue;
    const ws = Array.from(new Set([...words(`${d.en || ''} ${d.ce || ''} ${d.t}`).filter((w) => /^[a-z]/.test(w)), ...words(d.h).flatMap((w) => dict[w] || [])])).slice(0, 120);
    if (ws.length < 4) continue;
    const top = await searchIndex(get, ws, Math.max(3, Math.ceil(ws.length * 0.3)), NEAR);
    if (top.length) out[hashes[d.i]] = top.map((x) => x.id).join(' ');
  }
  return out;
}
