// What the real site's Quack holds and how its day goes, counts alone (no question, no name, no device). Reads only. One line of exam.run: test/live-use.mjs
import { execFileSync } from 'node:child_process';
const q = (db, s) => JSON.parse(execFileSync('npx', ['--yes', 'wrangler@4', 'd1', 'execute', db, '--remote', '--json', '--command', s], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }))[0].results;
for (const db of ['pharmaduck-transfer', 'pharmaduck-test']) {
  const day = new Date().toISOString().slice(0, 10);
  console.log(`LIVE ${db} tables ${JSON.stringify(q(db, "SELECT (SELECT COUNT(*) FROM duck_piece) AS piece, (SELECT COUNT(*) FROM duck_word) AS word, (SELECT COUNT(*) FROM duck_near) AS near, (SELECT COUNT(*) FROM duck_vec) AS vec, (SELECT COUNT(*) FROM duck_ready) AS ready, (SELECT SUM(k >= 'sec:' AND k < 'sec;') FROM duck_ready) AS secs, (SELECT SUM(v IS NOT NULL) FROM duck_ready) AS qs, (SELECT COUNT(*) FROM duck_meta WHERE k = 'lib') AS lib, (SELECT MAX(LENGTH(v)) FROM duck_ready) AS longest"))}`);
  console.log(`LIVE ${db} used ${q(db, `SELECT who, n FROM duck_use WHERE day = '${day}' AND (who LIKE '#%' OR who LIKE '!x%' OR who LIKE '*%') ORDER BY who`).map((r) => `${r.who}=${r.n}`).join(' ').slice(0, 2500)}`);
  console.log(`LIVE ${db} pictures ${JSON.stringify(q(db, `SELECT COUNT(*) AS people, SUM(n) AS asked FROM duck_use WHERE day = '${day}' AND who LIKE 'see:%'`))}`);
}
