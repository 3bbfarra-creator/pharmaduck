// «اسأل البطة»: one piece of the library's text → its duck_lib INSERT. Shared by duck-lib.mjs (the sheet) and
// duck-read.mjs (Drive read by GitHub Actions), so both fill the table the same way.
import { words } from './src/duckText.js';

export const q = (s) => "'" + String(s == null ? '' : s).replace(/'/g, "''") + "'";
const DRIVE = /^https:\/\/(drive|docs)\.google\.com\//;

// { year, subject, name, part, text, link } → INSERT, or '' when the text is too short to be worth finding
export function rowSql({ year, subject, name, part, text, link }) {
  const t = String(text || '').trim();
  if (t.length < 40) return '';
  const w = words(`${subject} ${name} ${subject} ${t}`).join(' ');
  const s = [year, subject].filter(Boolean).join(' · ');
  return `INSERT INTO duck_lib (w, s, c, h, r, t) VALUES (${q(w)}, ${q(s)}, ${q(name)}, ${q(part)}, ${q(DRIVE.test(link || '') ? link : '')}, ${q(t.slice(0, 2400))});`;
}
