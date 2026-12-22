// «اسأل البطة»: one piece of the library's text → what D1 keeps of it (src/duckLib.js), for duck-read.mjs
import { words } from './src/duckText.js';

export const q = (s) => "'" + String(s == null ? '' : s).replace(/'/g, "''") + "'";
const DRIVE = /^https:\/\/(drive|docs)\.google\.com\//;

// { year, subject, name, part, text, link } → { w: its words, row: [s, c, h, r, t] }, or null when the text is too short to be worth finding
export function pieceOf({ year, subject, name, part, text, link }) {
  const t = String(text || '').trim();
  if (t.length < 40) return null;
  return { w: words(`${subject} ${name} ${subject} ${t}`), row: [[year, subject].filter(Boolean).join(' · '), name, part, DRIVE.test(link || '') ? link : '', t.slice(0, 2400)] };
}
