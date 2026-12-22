// The library's word index (src/duckLib.js) against SQLite's own full-text search, on the same pieces and real exam questions:
//   node test/lib.mjs          in workers/transfer: a small library made of the site's notes; also checks that a change loads only itself
//   DUCK_CACHE=.duck-cache node test/lib.mjs real   the real library (duck-read.yml runs it after a load)
// No network and no key. Fails when a load leaves D1 different from a whole one, or the two searches agree on too little.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { searchIndex } from '../src/duckLib.js';
import { words } from '../src/duckText.js';
import { pieceOf } from '../duckRows.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), TOP = path.join(HERE, '..'), CH = path.join(TOP, '../../apps/web/public/challenge');
const real = process.argv[2] === 'real', J = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const C = real ? path.resolve(process.env.DUCK_CACHE || '.duck-cache') : fs.mkdtempSync(path.join(os.tmpdir(), 'lib-'));
const put = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v)); };
const fail = (m) => { console.error('FAIL ' + m); process.exitCode = 1; };
const newDb = () => { const d = new DatabaseSync(':memory:'); d.exec('CREATE TABLE duck_piece (id INTEGER PRIMARY KEY, s, c, h, r, t); CREATE TABLE duck_word (b INTEGER PRIMARY KEY, v TEXT); CREATE TABLE duck_meta (k TEXT PRIMARY KEY, v TEXT)'); return d; };
const load = (db, cache, env = {}) => {
  const cur = (db.prepare("SELECT v FROM duck_meta WHERE k = 'lib'").get() || {}).v || '', at = (c) => execFileSync('node', ['duck-read.mjs', ...c], { cwd: TOP, env: { ...process.env, GITHUB_STEP_SUMMARY: '', DUCK_CACHE: cache, ...env }, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  const n = at(['sql', cur]);
  if (n === 'none') return 0;
  const sql = fs.readFileSync(path.join(TOP, 'duck-lib.sql'), 'utf8');
  const big = sql.split(/;\n(?=INSERT|UPDATE|DELETE)/).reduce((m, x) => Math.max(m, Buffer.byteLength(x)), 0);
  if (big > 100000) fail('a statement of ' + big + ' bytes: D1 takes 100,000');
  db.exec(sql); at(['loaded']);
  return (sql.match(/^(INSERT|UPDATE)/gm) || []).length;
};
const db = newDb();
if (real) {
  // a copy without loaded.json, so the real one is untouched and everything goes in
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lib-'));
  fs.cpSync(C, tmp, { recursive: true, filter: (p) => !/loaded(\.next)?\.json$/.test(p) });
  load(db, tmp);
} else {
  const docs = J(path.join(TOP, '../../apps/web/public/duck/search.json')), files = new Map();
  docs.forEach((d) => { const id = 'f' + (d.s + d.c).length + '_' + d.r.replace(/\W/g, '') + '_' + (d.i % 7); if (!files.has(id)) files.set(id, { f: { id, year: 'سنة 3', subject: d.s, name: d.c || d.h, link: 'https://drive.google.com/' + id, mod: '1' }, parts: [] }); files.get(id).parts.push({ part: 'ش ' + d.i, text: `${d.h} ${d.en || ''}\n${d.t}` }); });
  const list = Array.from(files.values()).map((x) => x.f), save = () => put(path.join(C, 'list.json'), list);
  save(); files.forEach((x, id) => put(path.join(C, 'files', id + '.json'), { mod: '1', parts: x.parts }));
  const first = load(db, C);
  if (load(db, C)) fail('nothing changed, but something was loaded');
  // one file is changed, one is gone, one is new, and one has a new copy that could not be read
  const [a, b, c] = list; a.mod = '2'; put(path.join(C, 'files', a.id + '.json'), { mod: '2', parts: [{ part: 'ش 1', text: 'zolpidem is a hypnotic of the Z drugs that binds the GABA receptor' }] });
  list.splice(1, 1); void b; c.mod = '2'; put(path.join(C, 'files', c.id + '.json'), { mod: '2', parts: files.get(c.id).parts, err: 'x', tries: 1 });
  list.push({ ...a, id: 'new', link: 'https://drive.google.com/new', mod: '1' }); put(path.join(C, 'files/new.json'), { mod: '1', parts: [{ part: 'ش 1', text: 'eszopiclone is another hypnotic of the same family, longer acting than zaleplon' }] });
  save(); const second = load(db, C);
  const t = db.prepare('SELECT t FROM duck_piece').all().map((x) => x.t), hit = async (q) => (await search(q, 6)).length;
  if (!t.some((x) => /zolpidem is/.test(x)) || !(await hit('zolpidem hypnotic')) || !(await hit('eszopiclone')) || t.some((x) => files.get(b.id).parts.some((p) => p.text.trim().slice(0, 2400) === x)) || !t.some((x) => files.get(c.id).parts[0].text.trim().slice(0, 2400) === x)) fail('a change did not reach D1 as it should');
  console.log(`first load ${first} statements, the change ${second}`);
}
function search(q, n, div = 4) {
  const ws = Array.from(new Set(words(q))).slice(0, 12);
  return ws.length ? searchIndex(async (bs) => db.prepare(`SELECT b, v FROM duck_word WHERE b IN (${bs.map(() => '?').join(',')})`).all(...bs), ws, Math.max(1, Math.ceil(ws.length / div)), n) : Promise.resolve([]);
}
// the search it replaces
db.exec('CREATE VIRTUAL TABLE fts USING fts5(w)');
{ const ins = db.prepare('INSERT INTO fts (rowid, w) VALUES (?, ?)'); db.exec('BEGIN');
  const L = J(path.join(C, 'list.json')); let now = 0;
  for (const f of L) { let c; try { c = J(path.join(C, 'files', f.id + '.json')); } catch { continue; } if (c.err && !c.parts.length) continue; const ps = c.parts.map((p) => pieceOf({ year: f.year, subject: f.subject, name: f.name, part: p.part, text: p.text, link: f.link })).filter(Boolean).slice(0, 1000);
    for (const p of ps) { const row = db.prepare('SELECT id FROM duck_piece WHERE id > ? ORDER BY id LIMIT 1').get(now); if (!row) break; now = row.id; ins.run(now, p.w.join(' ')); } }
  db.exec('COMMIT'); }
const qs = ['tox-qbank.js', 'dd-qbank.js', 'patho-qbank.js', 'pathophys-qbank.js', 'botany-data.js', 'biochem2-data.js'].filter((f) => fs.existsSync(path.join(CH, f)))
  .flatMap((f) => (fs.readFileSync(path.join(CH, f), 'utf8').match(/['"]([A-Z][^'"\n]{28,220}[?:])['"]/g) || []).map((x) => x.slice(1, -1)).filter((x, k) => k % 5 === 0)).slice(0, 300);
const pieces = db.prepare('SELECT COUNT(*) AS n FROM duck_piece').get().n;
let same = 0, of = 0, firstIn = 0, n = 0, scanned = 0, ms = 0;
for (const q of qs) {
  const ws = Array.from(new Set(words(q))).slice(0, 12); if (!ws.length) continue;
  const need = Math.max(1, Math.ceil(ws.length / 4)), m = ws.map((w) => `"${w}"`).join(' OR ');
  const old = db.prepare('SELECT rowid AS id, w FROM fts WHERE fts MATCH ? ORDER BY bm25(fts) LIMIT 6').all(m).filter((d) => { const h = new Set(d.w.split(' ')); return ws.filter((w) => h.has(w)).length >= need; }).map((d) => d.id);
  scanned += db.prepare('SELECT COUNT(*) AS n FROM fts WHERE fts MATCH ?').get(m).n;
  const t0 = performance.now(), got = (await search(q, 6)).map((x) => x.id); ms += performance.now() - t0;
  if (!old.length) continue;
  n++; of += old.length; same += old.filter((x) => got.includes(x)).length; if (got.includes(old[0])) firstIn++;
}
const pct = (x, y) => Math.round((100 * x) / Math.max(1, y)), size = db.prepare('SELECT COUNT(*) AS n, MAX(length(v)) AS m, SUM(length(v)) AS s FROM duck_word').get();
const msg = `Word index: ${pieces} pieces, ${size.n} rows (biggest ${Math.round(size.m / 1000)} KB, all ${(size.s / 1e6).toFixed(1)} MB). ${n} exam questions: ${pct(same, of)}% of the old search's pieces found, its first one in ${pct(firstIn, n)}%. The old search went over ${Math.round(scanned / qs.length)} pieces a question. ${(ms / qs.length).toFixed(1)} ms a search.`;
console.log(msg);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, msg + '\n');
if (n < 50 || pct(same, of) < 85 || pct(firstIn, n) < 95) fail('the index and the full-text search differ too much');
