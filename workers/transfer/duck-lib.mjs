// «اسأل البطة» (2026-12-20): the Drive library's text (sheet tab "duck", written by apps/google-apps-script/DuckText.gs,
// which runs on its own in any Google Sheet) → duck-lib.sql for the D1 full-text table duck_lib (schema.sql), read by src/duck.js.
//   node duck-lib.mjs            needs DUCK_SHEET_ID (secret): the sheet, shared «Anyone with the link: Viewer»
// Prints the content hash; the workflow loads the file only when that hash differs from duck_meta 'lib', so an
// unchanged library costs no D1 writes. With no sheet or no tab yet it writes nothing and prints "none".
import fs from 'node:fs';
import crypto from 'node:crypto';
import { words } from './src/duckText.js';

const ID = process.env.DUCK_SHEET_ID;
const OUT = new URL('./duck-lib.sql', import.meta.url);
const none = (why) => { console.error('duck-lib: ' + why); console.log('none'); process.exit(0); };
if (!ID || !/^[A-Za-z0-9_-]{20,80}$/.test(ID)) none('no DUCK_SHEET_ID');

// a sheet shared by link reads as CSV without any key
const r = await fetch(`https://docs.google.com/spreadsheets/d/${ID}/gviz/tq?tqx=out:csv&headers=1&sheet=duck`);
const body = r.ok ? await r.text() : '';
if (!r.ok || /^\s*</.test(body)) none('sheet tab "duck" not readable (' + r.status + '): share it «Anyone with the link: Viewer»');
const rows = csv(body).slice(1);
function csv(text) {   // RFC 4180: quoted cells may hold commas, quotes ("") and new lines
  const out = []; let row = [], cell = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else inQ = false; } else cell += c; continue; }
    if (c === '"') inQ = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); out.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out;
}
const q = (s) => "'" + String(s == null ? '' : s).replace(/'/g, "''") + "'";
const DRIVE = /^https:\/\/(drive|docs)\.google\.com\//;

const lines = ['DELETE FROM duck_lib;'];
let n = 0;
for (const [fileId, year, subject, name, part, text, link] of rows) {
  const t = String(text || '').trim();
  if (!fileId || t.length < 40) continue;
  const w = words(`${subject} ${name} ${subject} ${t}`).join(' ');
  const s = [year, subject].filter(Boolean).join(' · ');
  lines.push(`INSERT INTO duck_lib (w, s, c, h, r, t) VALUES (${q(w)}, ${q(s)}, ${q(name)}, ${q(part)}, ${q(DRIVE.test(link || '') ? link : '')}, ${q(t.slice(0, 2400))});`);
  n++;
}
if (!n) none('the "duck" tab is empty');
const hash = crypto.createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 16);
lines.push(`INSERT OR REPLACE INTO duck_meta (k, v) VALUES ('lib', ${q(hash)});`);
fs.writeFileSync(OUT, lines.join('\n') + '\n');
console.error(`duck-lib: ${n} pieces of text`);
console.log(hash);
