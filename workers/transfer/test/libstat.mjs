// What Quack read of Drive: every file in the library's table, with its pieces and letters, by year and subject (owner, 2026-12-31: «انه بس بيشرح المواد اللي الها تحديات»)
import { execFileSync } from 'node:child_process';
const run = (sql) => JSON.parse(execFileSync('npx', ['--yes', 'wrangler@4', 'd1', 'execute', 'pharmaduck-test', '--remote', '--json', '-c', 'wrangler.test.toml', '--command', sql], { encoding: 'utf8', maxBuffer: 1 << 28 }).replace(/^[^[]*/, ''))[0].results;
const l = run('SELECT s, c, COUNT(*) n, MIN(id) a, MAX(id) b, SUM(LENGTH(t)) len, MIN(h) h0, MAX(r) r FROM duck_piece GROUP BY s, c ORDER BY s, MIN(id)');
console.log('files', l.length, 'pieces', l.reduce((a, x) => a + x.n, 0));
const by = new Map(); l.forEach((x) => { const y = by.get(x.s) || [0, 0, 0]; by.set(x.s, [y[0] + 1, y[1] + x.n, y[2] + x.len]); });
by.forEach((v, k) => console.log(`SUBJ\t${k}\t${v.join('\t')}`));
l.forEach((x) => console.log(`FILE\t${x.s}\t${x.c}\t${x.n}\t${x.a}\t${x.b}\t${x.len}\t${x.h0}\t${String(x.r).slice(0, 60)}`));
