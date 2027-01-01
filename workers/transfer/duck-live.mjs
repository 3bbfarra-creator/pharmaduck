// What Quack knows beside the code, from the test site's database into the real one (2026-12-30; docs/quack-publish.md): the library, its word
// index, the sections' vectors, the prepared answers and the owner's corrections. They are made on the test site alone (duck-read.yml, its cron).
//   node duck-live.mjs dry      the whole copy into an empty database here, checked row by row; nothing is written anywhere else
//   node duck-live.mjs go       into the real database: only the rows that differ (deploy.yml, once main has Quack)
//   node duck-live.mjs refresh  the same, but only where Quack is published already (duck-read.yml)
// Corrections (duck_fix) are only added: the owner also writes them on the real site. What a student asked is never copied.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';

const FROM = 'pharmaduck-test', TO = 'pharmaduck-transfer', DAY = 90000, FILE_ROWS = 6000;   // D1's free day is 100,000 rows written, for both databases
const PK = { duck_piece: 'id', duck_word: 'b', duck_near: 'h', duck_vec: 'h', duck_ready: 'k', duck_meta: 'k', duck_fix: 'k' };
const ONLY = { duck_meta: "(k = 'lib' OR (k >= 'vec:' AND k < 'vec;'))" };
const wr = (...a) => execFileSync('npx', ['--yes', 'wrangler@4', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] });
const lit = (v) => (v == null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);

// what makes b's tables a's: { sql, last (the library's name, written when all the rest is in), pieces: the ids that changed, n }
export function diff(a, b) {
  const sql = [], last = [], pieces = [], n = {};
  for (const [t, k] of Object.entries(PK)) {
    const all = (d) => new Map(d.prepare(`SELECT * FROM ${t}${ONLY[t] ? ' WHERE ' + ONLY[t] : ''}`).all().map((r) => [r[k], r])), A = all(a), B = all(b), same = (x, y) => y && Object.keys(x).every((c) => x[c] === y[c]);
    n[t] = 0;
    if (t !== 'duck_fix') {
      const gone = [...B.keys()].filter((x) => !A.has(x)); n[t] += gone.length;
      if (t === 'duck_piece') pieces.push(...gone);
      for (let i = 0; i < gone.length; i += 300) sql.push(`DELETE FROM ${t} WHERE ${k} IN (${gone.slice(i, i + 300).map(lit).join(', ')});`);
    }
    for (const [id, r] of A) {
      if (t === 'duck_fix' ? B.has(id) : same(r, B.get(id))) continue;
      n[t]++; if (t === 'duck_piece' && B.has(id)) pieces.push(id);
      (t === 'duck_meta' && id === 'lib' ? last : sql).push(`INSERT OR ${t === 'duck_fix' ? 'IGNORE' : 'REPLACE'} INTO ${t} (${Object.keys(r).join(', ')}) VALUES (${Object.values(r).map(lit).join(', ')});`);
    }
  }
  return { sql, last, pieces, n };
}

const open = (dir, db) => {
  const d = new DatabaseSync(':memory:'); d.exec(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  if (db) for (const t of Object.keys(PK)) {
    const f = path.join(dir, `${db}-${t}.sql`);
    wr('d1', 'export', db, '--remote', '-y', '--no-schema', `--table=${t}`, `--output=${f}`);
    d.exec(fs.readFileSync(f, 'utf8'));
  }
  return d;
};
const ask = (db, q) => JSON.parse(wr('d1', 'execute', db, '--remote', '--json', '--command', q))[0].results;
const lib = (db) => { try { return (ask(db, "SELECT v FROM duck_meta WHERE k = 'lib'")[0] || {}).v || ''; } catch { return null; } };

async function main(cmd) {
  if (!['dry', 'go', 'refresh'].includes(cmd)) { console.error('usage: node duck-live.mjs dry | go | refresh'); process.exit(2); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'duck-live-'));
  try {
    const have = lib(TO);
    if (cmd === 'refresh' && !have) { console.log('Quack is not on the real site yet: nothing copied.'); return; }
    if (cmd === 'go' && have == null) throw new Error('The real database did not answer, or has no Quack tables: nothing copied');
    const a = open(dir, FROM), b = open(dir, cmd === 'dry' ? '' : TO), d = diff(a, b), rows = Object.values(d.n).reduce((x, y) => x + y, 0);
    if (!a.prepare("SELECT v FROM duck_meta WHERE k = 'lib'").get()) throw new Error('The test site has no library now: nothing copied');
    console.log(`Rows to write: ${rows} (${Object.entries(d.n).map(([t, n]) => `${t} ${n}`).join(', ')})`);
    b.exec([...d.sql, ...d.last].join('\n'));
    const left = Object.values(diff(a, b).n).reduce((x, y) => x + y, 0);
    if (left) throw new Error(`After the copy ${left} rows still differ: nothing written`);
    if (cmd === 'dry') { for (const db of [FROM, TO]) console.log(db, wr('d1', 'info', db, '--json').replace(/"(?:uuid|database_id)": "[^"]*",?\s*/g, '')); console.log(`Tried on an empty database here: whole. The real one's library now: ${have == null ? 'no tables' : have || 'none'}`); return; }
    if (rows > DAY) throw new Error(`${rows} rows are more than a free day of D1 (${DAY})`);
    // the kept answers of the real site that stand on a piece that changed, or on its neighbours, go first
    if (d.pieces.length) {
      const out = new Set(d.pieces.flatMap((i) => [i - 1, i, i + 1]));
      const bad = ask(TO, "SELECT k, CASE WHEN json_valid(v) THEN COALESCE(json_extract(v, '$.src'), json_extract(v, '$.secs'), v) ELSE v END AS v FROM duck_cache WHERE v LIKE '%\"l:%'").filter((r) => Array.from(String(r.v).matchAll(/"l:(\d+)"/g), (m) => +m[1]).some((i) => out.has(i)));
      console.log(`Kept answers on changed pieces: ${bad.length}`);
      for (let i = 0; i < bad.length; i += 300) d.sql.unshift(`DELETE FROM duck_cache WHERE k IN (${bad.slice(i, i + 300).map((r) => lit(r.k)).join(', ')});`);
    }
    // in several files, so that the accounts and the leaderboard of the same database are never held for long
    const parts = []; for (let i = 0; i < d.sql.length; i += FILE_ROWS) parts.push(d.sql.slice(i, i + FILE_ROWS)); if (d.last.length) parts.push(d.last);
    for (const [i, p] of parts.entries()) { const f = path.join(dir, `put${i}.sql`); fs.writeFileSync(f, p.join('\n') + '\n'); wr('d1', 'execute', TO, '--remote', '--yes', `--file=${f}`); }
    console.log(rows ? `Written, in ${parts.length} files.` : 'The same already.');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv[2]);
