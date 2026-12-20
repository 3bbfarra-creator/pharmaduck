/* «اسأل البطة» (2026-12-20): the duck's knowledge = the «شرح» of every challenge, in the shared notes format
   (public/challenge/notes-blocks.js: a section is { h, en, idea, blocks }). Run before every build
   (package.json "build"); writes, under public/duck/ (generated, not in git):
     search.json        what the browser searches (lib/duck.js): [{ i, s, r, c, h, en, t }] per section
     s/<n>.json         the same sections in shards of SHARD, which the worker reads by id (workers/transfer/src/duck.js),
                        so the text the AI is given always comes from the site's own files, never from the browser
   Each data file runs in a sandbox with a bare `window`; every object with `blocks` or `idea` is a section, and its
   chapter is the nearest object above it with a title. Add a new challenge's notes file to FILES with its route. */
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'public/challenge');
const OUT = path.join(ROOT, 'public/duck');
const SHARD = 50;
const MAX_T = 1400;   // characters of one section's text

// file → [route, subject name]
const FILES = [
  ['lessons.js', '/challenge', 'الفارما'],
  ['biochem-data.js', '/biochem/1', 'الكيمياء الحيوية 1'],
  ['biochem2-data.js', '/biochem/2', 'الكيمياء الحيوية 2'],
  ['botany-data.js', '/botany', 'النبات'],
  ['ceutics-data.js', '/pharmaceutics/1', 'الصيدلانيات 1'],
  ['ceutics2-data.js', '/pharmaceutics/2', 'الصيدلانيات 2'],
  ['ceutics3-data.js', '/pharmaceutics/3', 'الصيدلانيات 3'],
  ['dd-data.js', '/drug-design', 'تصميم الأدوية'],
  ['genetics-data.js', '/genetics', 'الوراثة الجزيئية'],
  ['medchem-notes.js', '/medchem/1', 'الكيمياء الدوائية 1'],
  ['medchem2-notes.js', '/medchem/2', 'الكيمياء الدوائية 2'],
  ['medchem3-notes.js', '/medchem/3', 'الكيمياء الدوائية 3'],
  ['micro-data.js', '/micro', 'المايكرو'],
  ['organic-notes.js', '/organic/1', 'العضوية 1'],
  ['organic2-notes.js', '/organic/2', 'العضوية 2'],
  ['organic3-notes.js', '/organic/3', 'العضوية 3'],
  ['patho-data.js', '/pathology', 'الباثولوجي'],
  ['pathophys-data.js', '/pathophys', 'فسيولوجيا الأمراض'],
  ['pharmacotherapy-data.js', '/pharmacotherapy', 'العلاج الدوائي'],
  ['research-data.js', '/research', 'البحث العلمي'],
  ['tox-data.js', '/toxicology', 'السموم'],
];

const noop = () => {};
const stubEl = () => ({ style: {}, appendChild: noop, append: noop, setAttribute: noop, addEventListener: noop, classList: { add: noop } });
const sandbox = () => {
  const win = {};
  const ctx = {
    window: win, self: win, console: { log: noop, warn: noop, error: noop }, navigator: {}, addEventListener: noop,
    localStorage: { getItem: () => null, setItem: noop },
    document: { createElement: stubEl, head: stubEl(), body: stubEl(), querySelector: () => null, querySelectorAll: () => [], addEventListener: noop },
  };
  win.window = win;
  return { win, ctx };
};

const clean = (s) => String(s).replace(/\*\*/g, '').replace(/\|/g, ' / ').replace(/\s+/g, ' ').trim();
// every string inside a block, in reading order
function textOf(x, out = []) {
  if (x == null) return out;
  if (typeof x === 'string') { if (x.trim()) out.push(clean(x)); return out; }
  if (typeof x === 'number') return out;
  if (Array.isArray(x)) { x.forEach((y) => textOf(y, out)); return out; }
  if (typeof x === 'object') {
    for (const k of Object.keys(x)) { if (k === 'k' || k === 'sl' || k === 'scene' || k === 'tpl' || k === 'img') continue; textOf(x[k], out); }
  }
  return out;
}
const lineOf = (b) => {
  if (!b || typeof b !== 'object') return '';
  const head = b.t ? clean(b.t) + ': ' : '';
  if (b.k === 'terms' || b.k === 'steps') return head + (b.i || []).map((p) => (Array.isArray(p) ? p.filter(Boolean).map(clean).join(' = ') : clean(p))).join('؛ ');
  if (b.k === 'vs') return head + [b.th, ...(b.rows || [])].filter(Boolean).map((r) => r.map(clean).join(' | ')).join(' ؛ ');
  if (b.k === 'key') return '🔑 ' + clean(b.b || '');
  return head + textOf(b.i || b.b || '').join('، ');
};

const docs = [];
for (const [file, route, subject] of FILES) {
  const p = path.join(SRC, file);
  if (!fs.existsSync(p)) { console.warn(`duck index: ${file} is missing, skipped`); continue; }
  const { win, ctx } = sandbox();
  try { vm.runInNewContext(fs.readFileSync(p, 'utf8'), ctx, { timeout: 5000, filename: file }); } catch (e) { console.warn(`duck index: ${file}: ${e.message}`); continue; }
  const seen = new Set();
  // chapter ids → their titles, from the *_CHAPTERS lists (lessons are often keyed by chapter id)
  const chapName = {};
  for (const k of Object.keys(win)) {
    if (Array.isArray(win[k])) win[k].forEach((c) => { if (c && typeof c.id === 'string' && (c.ar || c.t)) chapName[c.id] = clean(c.ar || c.t); });
  }
  const walk = (x, chap, depth) => {
    if (!x || typeof x !== 'object' || depth > 9 || seen.has(x)) return;
    seen.add(x);
    if (!Array.isArray(x) && (Array.isArray(x.blocks) || typeof x.idea === 'string') && (x.h || x.en || x.idea)) {
      const parts = [x.idea && clean(x.idea), ...(x.blocks || []).map(lineOf)].filter(Boolean);
      let t = parts.join('\n');
      if (t.length > MAX_T) t = t.slice(0, MAX_T) + '…';
      docs.push({ s: subject, r: route, c: chap || '', h: clean(x.h || x.en || ''), en: x.h && x.en ? clean(x.en) : '', t });
      return;
    }
    // a chapter: has a title and something below it
    const title = !Array.isArray(x) && typeof x.t === 'string' && x.t.length < 120 ? clean(x.ar || x.t) : '';
    const own = title || (!Array.isArray(x) && typeof x.id === 'string' && chapName[x.id]) || chap;
    for (const k of Object.keys(x)) walk(x[k], (!Array.isArray(x) && !title && chapName[k]) || (!Array.isArray(x) && !own && /^[a-z][a-z0-9_-]{2,}$/i.test(k) && x[k] && x[k].sec ? k : own), depth + 1);
  };
  for (const k of Object.keys(win)) if (k !== 'window' && /^PD_/.test(k)) walk(win[k], '', 0);
}
docs.forEach((d, i) => { d.i = i; });

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 's'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'search.json'), JSON.stringify(docs.map(({ i, s, r, c, h, en, t }) => ({ i, s, r, c, h, en, t }))));
for (let n = 0; n * SHARD < docs.length; n++) {
  fs.writeFileSync(path.join(OUT, 's', `${n}.json`), JSON.stringify(docs.slice(n * SHARD, (n + 1) * SHARD)));
}
const kb = Math.round(fs.statSync(path.join(OUT, 'search.json')).size / 1024);
console.log(`duck index: ${docs.length} sections from ${FILES.length} challenges, search.json ${kb} KB`);
