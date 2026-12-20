// «اسأل البطة» (2026-12-20): the Drive library's text (sheet tab "duck", written by apps/google-apps-script/DuckText.gs)
// → duck-lib.sql for the D1 full-text table duck_lib (schema.sql), searched by src/duck.js.
//   node duck-lib.mjs            needs GOOGLE_SHEET_ID and GOOGLE_API_KEY (the site's own VITE_GOOGLE_* secrets)
// Prints the content hash; the workflow loads the file only when that hash differs from duck_meta 'lib', so an
// unchanged library costs no D1 writes. With no sheet or no tab yet it writes nothing and prints "none".
import fs from 'node:fs';
import crypto from 'node:crypto';
import { words } from './src/duckText.js';

const ID = process.env.GOOGLE_SHEET_ID, KEY = process.env.GOOGLE_API_KEY;
const OUT = new URL('./duck-lib.sql', import.meta.url);
const none = (why) => { console.error('duck-lib: ' + why); console.log('none'); process.exit(0); };
if (!ID || !KEY) none('no GOOGLE_SHEET_ID / GOOGLE_API_KEY');

const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${ID}/values/${encodeURIComponent('duck!A:H')}?key=${KEY}`);
if (!r.ok) none('sheet tab "duck" not readable (' + r.status + ')');
const rows = ((await r.json()).values || []).slice(1);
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
