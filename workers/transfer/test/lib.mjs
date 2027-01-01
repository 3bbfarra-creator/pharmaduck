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
import { besides, buildIndex, PER_FILE, searchIndex, withNear } from '../src/duckLib.js';
import vm from 'node:vm';
import { words } from '../src/duckText.js';
import { bridge, copies, pieceOf } from '../duckRows.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), TOP = path.join(HERE, '..'), CH = path.join(TOP, '../../apps/web/public/challenge');
const real = process.argv[2] === 'real', J = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const C = real ? path.resolve(process.env.DUCK_CACHE || '.duck-cache') : fs.mkdtempSync(path.join(os.tmpdir(), 'lib-'));
const put = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v)); };
const fail = (m) => { console.error('FAIL ' + m); process.exitCode = 1; };
const newDb = () => { const d = new DatabaseSync(':memory:'); d.exec('CREATE TABLE duck_piece (id INTEGER PRIMARY KEY, s, c, h, r, t); CREATE TABLE duck_word (b INTEGER PRIMARY KEY, v TEXT); CREATE TABLE duck_near (h TEXT PRIMARY KEY, v TEXT); CREATE TABLE duck_meta (k TEXT PRIMARY KEY, v TEXT)'); return d; };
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
let at = C;
if (real) {
  // a copy without loaded.json, so the real one is untouched and everything goes in
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lib-'));
  fs.cpSync(C, tmp, { recursive: true, filter: (p) => !/loaded(\.next)?\.json$/.test(p) });
  load(db, tmp); at = tmp;
} else {
  const docs = J(path.join(TOP, '../../apps/web/public/duck/search.json')), files = new Map();
  docs.forEach((d) => { const id = 'f' + (d.s + d.c).length + '_' + d.r.replace(/\W/g, '') + '_' + (d.i % 7); if (!files.has(id)) files.set(id, { f: { id, year: 'سنة 3', subject: d.s, name: d.c || d.h, link: 'https://drive.google.com/' + id, mod: '1' }, parts: [] }); files.get(id).parts.push({ part: 'ش ' + d.i, text: `${d.h} ${d.en || ''}\n${d.t}` }); });
  const list = Array.from(files.values()).map((x) => x.f), save = () => put(path.join(C, 'list.json'), list);
  // the same three lectures in another year's file, cut in other places
  const three = Array.from(files.values()).filter((x) => x.parts.length > 5).slice(0, 3);
  files.set('copy', { f: { ...three[0].f, id: 'copy', year: 'سنة 4', name: 'copy' }, parts: [] });
  const lines = three.flatMap((x) => x.parts.slice(0, 5).flatMap((p) => p.text.split('\n'))); while (lines.length) files.get('copy').parts.push({ part: 'ص ' + lines.length, text: lines.splice(0, 2).join('\n') });
  list.push(files.get('copy').f);
  save(); files.forEach((x, id) => put(path.join(C, 'files', id + '.json'), { mod: '1', parts: x.parts }));
  const first = load(db, C);
  if (load(db, C)) fail('nothing changed, but something was loaded');
  // one file is changed, one is gone, one is new, and one has a new copy that could not be read
  const [a, b, c] = list; a.mod = '2'; put(path.join(C, 'files', a.id + '.json'), { mod: '2', parts: [{ part: 'ش 1', text: 'zolpidem is a hypnotic of the Z drugs that binds the GABA receptor' }] });
  list.splice(1, 1); void b; c.mod = '2'; put(path.join(C, 'files', c.id + '.json'), { mod: '2', parts: files.get(c.id).parts, err: 'x', tries: 1 });
  list.push({ ...a, id: 'new', link: 'https://drive.google.com/new', mod: '1' }); put(path.join(C, 'files/new.json'), { mod: '1', parts: [{ part: 'ش 1', text: 'eszopiclone is another hypnotic of the same family, longer acting than zaleplon' }] });
  save(); const second = load(db, C);
  // the same file, called an exam now: its pieces leave D1, and with them the kept answers that stand on one or on its neighbour
  const no = (id) => J(path.join(C, 'loaded.json')).files[id].no * PER_FILE, ids = () => db.prepare('SELECT id FROM duck_piece').all().map((x) => x.id);
  const ex = list.find((f) => f.id !== 'copy' && files.has(f.id) && files.get(f.id).parts.length > 5 && f !== c && f !== a), from = no(ex.id), was = files.get(ex.id).parts;
  put(path.join(C, 'files', ex.id + '.json'), { mod: '1', parts: was.map((p, i) => (i === 2 ? { ...p, text: '4. Which of the following is a loop diuretic?\na. Furosemide\nb. Thiazide\nc. Spironolactone\nd. Mannitol' } : p)) });
  load(db, C);
  const mid = ids(), row = (t, k, l) => ({ t, k, v: JSON.stringify(l.map((i) => ({ i }))) });
  put(path.join(C, 'rows.json'), [{ success: true, results: [row('duck_cache', 'cites', ['l:' + (from + 2)]), row('duck_cache', "nei'ghbour", [4, 'l:' + (from + 3)]), row('duck_ready', 'ready', ['l:' + (from + 2)]), row('duck_cache', 'far', ['l:' + (from + 4)]), row('duck_cache', 'notes', [7])] }]);
  const stale = fileURLToPath(new URL('../duck-stale.sql', import.meta.url));
  fs.rmSync(stale, { force: true }); execFileSync('node', ['duck-read.mjs', 'stale', path.join(C, 'rows.json')], { cwd: TOP, env: { ...process.env, GITHUB_STEP_SUMMARY: '', DUCK_CACHE: C }, stdio: 'ignore' });
  const gone = fs.readFileSync(stale, 'utf8'); fs.rmSync(stale);
  if (mid.includes(from + 2) || !mid.includes(from + 1) || !mid.includes(from + 3)) fail('an exam piece is still in D1, or a slide beside it left');
  if (!/duck_cache WHERE k IN \('cites', 'nei''ghbour'\)/.test(gone) || !/duck_ready WHERE k IN \('ready'\)/.test(gone) || !/duck_sim/.test(gone) || /far|notes/.test(gone)) fail('the kept answers of an exam piece: ' + gone);
  put(path.join(C, 'files', ex.id + '.json'), { mod: '1', parts: was }); load(db, C);
  if (!ids().includes(from + 2)) fail('a piece that is a slide again did not come back');
  const t = db.prepare('SELECT t FROM duck_piece').all().map((x) => x.t), hit = async (q) => (await search(q, 6)).length;
  if (!t.some((x) => /zolpidem is/.test(x)) || !(await hit('zolpidem hypnotic')) || !(await hit('eszopiclone')) || t.some((x) => files.get(b.id).parts.some((p) => p.text.trim().slice(0, 2400) === x)) || !t.some((x) => files.get(c.id).parts[0].text.trim().slice(0, 2400) === x)) fail('a change did not reach D1 as it should');
  console.log(`first load ${first} statements, the change ${second}`);
}
function search(q, n, div = 4) {
  const ws = Array.from(new Set(words(q))).slice(0, 12);
  return ws.length ? searchIndex(async (bs) => db.prepare(`SELECT b, v FROM duck_word WHERE b IN (${bs.map(() => '?').join(',')})`).all(...bs), ws, Math.max(1, Math.ceil(ws.length / div)), n) : Promise.resolve([]);
}
const all = db.prepare('SELECT id, c, h, t FROM duck_piece ORDER BY id').all(), byId = new Map(all.map((x) => [x.id, x]));
const twin = copies(all.map((x) => [x.id, x.t]));
if (!real) {
  const mine = all.filter((x) => x.c === 'copy'), left = mine.filter((x) => twin.has(x.id)).length;
  if (left < mine.length * 0.7) fail(`only ${left} of ${mine.length} copied pieces were seen as copies`);
  if (copies([[1000, 'give amoxicillin 500 mg every eight hours for the whole week to any adult with this infection'], [2000, 'give amoxicillin 250 mg every eight hours for the whole week to any adult with this infection']]).size) fail('a piece with another dose is not a copy');
}
// the search it replaces
db.exec('CREATE VIRTUAL TABLE fts USING fts5(w)');
// every: the exams' pieces too, as D1 had them before 2026-12-23
const W = new Map(), every = new Map();
{ const ins = db.prepare('INSERT INTO fts (rowid, w) VALUES (?, ?)'); db.exec('BEGIN');
  const nos = J(path.join(at, 'loaded.json')).files;
  for (const f of J(path.join(C, 'list.json'))) {
    if (!nos[f.id]) continue;
    const ps = J(path.join(C, 'files', f.id + '.json')).parts.map((p) => pieceOf({ year: f.year, subject: f.subject, name: f.name, part: p.part, text: p.text, link: f.link })).filter(Boolean).slice(0, PER_FILE);
    ps.forEach((p, i) => { const id = nos[f.id].no * PER_FILE + i; every.set(id, { w: p.w, h: p.row[2], t: p.row[4] }); if (byId.has(id)) { W.set(id, p.w); if (!twin.has(id)) ins.run(id, p.w.join(' ')); } });
  }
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

// What the bridge, the copies and the neighbours bring (owner, 2026-12-22), on the site's questions with known answers: a found piece
// «holds the answer» when all the right option's words are in it with a third of the question's. Before: the best 10 of every piece
// by the question's words. After: 6 of them without copies, up to 4 slides of the notes sections found, and neighbours of the first two.
const V = (f) => J(path.join(TOP, '../../apps/web/public/duck', f));
if (fs.existsSync(path.join(TOP, '../../apps/web/public/duck/vh.json'))) {
  const docs = V('search.json'), vh = V('vh.json'), get = (ix) => async (bs) => bs.filter((b) => ix.has(b)).map((b) => ({ b, v: ix.get(b) }));
  const notes = buildIndex(docs.map((d) => [d.i, words(`${d.h} ${d.h} ${d.en} ${d.en} ${d.c} ${d.ce || ''} ${d.t}`)])), full = buildIndex(Array.from(W)), cut = buildIndex(Array.from(W).filter((x) => !twin.has(x[0])));
  const near = new Map(db.prepare('SELECT h, v FROM duck_near').all().map((x) => [x.h, x.v.split(' ').map(Number)]));
  const bank = ['qbank', 'tox-qbank', 'tox-past', 'dd-qbank', 'dd-past', 'genetics-qbank', 'genetics-past', 'pathophys-qbank', 'pharmacotherapy-qbank', 'pharmacotherapy-past', 'medchem-past', 'medchem2-past', 'medchem3-past'].flatMap((f) => {
    const w = {}; w.window = w; try { vm.runInNewContext(fs.readFileSync(path.join(CH, f + '.js'), 'utf8'), w, { timeout: 5000 }); } catch { return []; }
    return Object.values(w).filter((x) => Array.isArray(x)).flat().map((r) => ({ f, q: r && r.q, r: r && Array.isArray(r.o) ? r.o[typeof r.a === 'number' ? r.a : r.c] : '' })).filter((x) => typeof x.q === 'string' && typeof x.r === 'string' && !/all of|none of|both|true|false|صح|غلط/i.test(x.r));
  }).map((x) => ({ f: x.f, Q: x.q, R: x.r, q: Array.from(new Set(words(x.q))).slice(0, 12), r: Array.from(new Set(words(x.r))) })).filter((x) => x.q.length > 2 && x.r.length);
  const ask = bank.filter((_, k) => k % Math.ceil(bank.length / 500) === 0), n = ask.length, c = { before: 0, words: 0, bridge: 0, after: 0, twice: 0, linked: 0, exams: 0, lost: 0, won: 0, self: 0, inNotes: 0, slides: 0, none: 0, allWas: 0, allNow: 0 };
  const holds = (ts, x) => ts.some((t) => { const h = new Set(words(t)); return x.r.every((w) => h.has(w)) && x.q.filter((w) => h.has(w)).length * 3 >= x.q.length; });
  // the same search as the worker's: 6 pieces, up to 4 slides of the notes sections found, and the neighbours of the first two
  const texts = async (ix, links, rows, x, need, secs) => {
    const T = (l) => l.map((id) => rows.get(id).t), fresh = (await searchIndex(get(ix), x.q, need, 6)).map((y) => y.id);
    const slides = Array.from(new Set([0, 1].flatMap((k) => secs.map((i) => (links.get(vh[i]) || [])[k])).filter((y) => y >= 0))).filter((y) => !fresh.includes(y)).slice(0, 4);
    return { words: T(fresh), slides: T(slides), wide: fresh.slice(0, 2).map((id) => withNear(rows.get(id), id, new Map(besides(id).filter((k) => rows.has(k)).map((k) => [k, rows.get(k)])), x.q, words).t) };
  };
  const twinE = copies(Array.from(every, ([id, x]) => [id, x.t])), cutE = buildIndex(Array.from(every).filter((x) => !twinE.has(x[0])).map(([id, x]) => [id, x.w]));
  const nearE = new Map(Object.entries(await bridge(cutE, docs, vh, V('words.json'))).map(([h, v]) => [h, v.split(' ').map(Number)]));
  for (const x of ask) {
    const need = Math.max(1, Math.ceil(x.q.length / 4)), find = async (ix, k) => (await searchIndex(get(ix), x.q, need, k)).map((y) => y.id);
    const old = await find(full, 10), secs = await find(notes, 4), now = await texts(cut, near, byId, x, need, secs), was = await texts(cutE, nearE, every, x, need, secs);
    if (old.some((id) => twin.has(id))) c.twice++;
    if (now.slides.length) c.linked++;
    const has = holds([...now.words, ...now.slides, ...now.wide], x), had = holds([...was.words, ...was.slides, ...was.wide], x);
    c.before += holds(old.map((id) => byId.get(id).t), x); c.words += holds(now.words, x); c.bridge += holds([...now.words, ...now.slides], x); c.after += has;
    c.exams += had; // Quack reads the notes' own sections beside the library: with them
    const note = holds(secs.map((i) => docs[i].t), x); c.allWas += had || note; c.allNow += has || note;
    if (had && !has) {
      // what was lost: was it the same exam question finding itself (most of its words in one piece)? and is its answer elsewhere?
      const ts = [...was.words, ...was.slides, ...was.wide].filter((t) => holds([t], x)), some = ts.some((t) => { const h = new Set(words(t)); return x.q.filter((w) => h.has(w)).length < x.q.length * 0.8; });
      c.lost++; if (!some) c.self++;
      const where = note ? 'notes' : holds(Array.from(byId.values(), (y) => y.t), x) ? 'slide' : 'neither';
      c[{ notes: 'inNotes', slide: 'slides', neither: 'none' }[where]]++;
      // the bank's own question (it is in this repository) and the slides nearest to it, by name and page only
      if (real) {
        const near2 = Array.from(byId, ([id, y]) => { const h = new Set(words(y.t)); return [x.r.filter((w) => h.has(w)).length / x.r.length + x.q.filter((w) => h.has(w)).length / x.q.length, id]; }).sort((a, z) => z[0] - a[0]).slice(0, 3).map(([p, id]) => `${id} ${p.toFixed(2)} ${byId.get(id).c || ''} ${byId.get(id).h || ''}`);
        console.log(['LOST', where, some ? 'exam' : 'itself', x.f, x.Q, x.R, secs.map((i) => docs[i].i).join(' '), near2.join(' ; ')].map((y) => String(y).replace(/\s+/g, ' ')).join('\t'));
      }
    } if (has && !had) c.won++;
  }
  // the dictionary: a section's Arabic title as the question; a slide found that has all its English title's words is a right one
  const dict = V('words.json'), ar = docs.filter((d) => d.c && d.en && words(d.en).length > 1 && words(d.h).some((w) => /[\u0600-\u06FF]/.test(w))).filter((_, k) => k % 3 === 0), d2 = { was: 0, now: 0 };
  for (const d of ar) {
    const ws = Array.from(new Set(words(d.h))), en = Array.from(new Set(ws.flatMap((w) => (Object.hasOwn(dict, w) ? dict[w] : /^[a-z]/.test(w) ? [w] : [])))), t = words(d.en);
    const right = async (l) => (l.length ? (await searchIndex(get(cut), l, Math.max(1, Math.ceil(l.length / 4)), 3)).some((x) => { const h = new Set(words(byId.get(x.id).t)); return t.every((w) => h.has(w)); }) : false);
    const a = await right(ws); d2.was += a; d2.now += a || await right(en);
  }
  const own = real ? '' : ` ${pct(docs.filter((d) => d.c && near.has(vh[d.i]) && near.get(vh[d.i]).some((id) => byId.get(id).t.includes(d.t.slice(0, 60)))).length, docs.filter((d) => d.c && near.has(vh[d.i])).length)}% of the linked sections found themselves.`;
  const m2 = `Bridge: ${near.size} of ${docs.length} sections linked. ${twin.size} of ${all.length} pieces are copies, met by ${pct(c.twice, n)}% of the questions.${own} The answer of ${n} questions is in the pieces found: before ${pct(c.before, n)}% (10 pieces) · 6 without copies ${pct(c.words, n)}% · with the bridge ${pct(c.bridge, n)}% · with neighbours ${pct(c.after, n)}%. With the exams' ${every.size - all.length} pieces in, as before: ${c.exams} of ${n} questions, without them ${c.after} (${c.lost} lost, ${c.won} won). Of the lost, ${c.self} were the question itself in an exam's file; the answer of ${c.inNotes} is in the notes found, of ${c.slides} in a slide that was not found, of ${c.none} in neither. With the notes: ${c.allWas} before, ${c.allNow} now. ${ar.length} Arabic titles: the right slide found for ${pct(d2.was, ar.length)}% by their own words, ${pct(d2.now, ar.length)}% with the dictionary.`;
  console.log(m2);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, m2 + '\n');
  // the main measure since 2026-12-23 (owner): the notes and the library together, without the exams. 232 of 461 (50%) that day
  if (real && c.allNow < n * 0.48) fail(`the answer of only ${c.allNow} of ${n} questions is found: nothing loaded`);
  if (near.size < docs.length / 3 || (!real && +own.match(/\d+/)[0] < 85)) fail('the bridge is thin');
}
