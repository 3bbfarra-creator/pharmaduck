// Quack's prepared answers held against today's code checks, with no model (owner, 2026-12-24: «افحص الـ 1,754 جواب»).
//   node test/ready.mjs            reads the test site's D1 (.github/workflows/quack-exam.yml) and prints what fails and why, 40 answers picked
//                                  at random to be read by eye, and why sections have none. Deletes nothing
//   node test/ready.mjs drop       …and deletes the ones that fail, so the night writes others in their place, and moves the good ones to the key they are looked up by
// The answers are made of the site's own notes, so the log may be public.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { sameQ } from '../src/duck.js';
import { caseOf, hollow, lineCheck, numCheck, riskyOf, strayWords } from '../src/duckTrust.js';

const V = (f) => JSON.parse(fs.readFileSync(new URL('../../../apps/web/public/duck/' + f, import.meta.url), 'utf8')), docs = V('search.json'), hs = V('vh.json'), at = new Map(hs.map((h, i) => [h, i]));
const doc = new Map(docs.map((d) => [d.i, d])), count = (s, re) => (String(s).match(re) || []).length;
// → why it fails, or ''
export async function fails({ k, h, q, v }) {
  let r; try { r = JSON.parse(v); } catch { return 'unread'; }
  const secs = (r.x || [h]).map((x) => doc.get(at.get(x)));
  if (secs.some((d) => !d)) return 'its section changed';
  if (riskyOf('', q)) return 'a risky question';
  if (caseOf(q)) return 'a patient';
  const given = [q, ...secs.map((d) => `${d.h} ${d.en || ''} ${d.t}`)].join('\n'), lc = lineCheck(r.a, secs, '');
  if (lc.v !== 'site') return `a line not from its section (${lc.v})`;
  if ((r.a.match(/\[(\d+)\]/g) || []).some((c) => +c.slice(1, -1) > secs.length)) return 'cites a source it does not have';
  if (numCheck(lc.a, given).length) return 'a number in no source';
  if (strayWords(r.a, given).length) return 'a word in another script';
  if (hollow(r.a, r.a, q, () => false)) return 'answers nothing';
  if (!/[\u0600-\u06FF]/.test(q) && count(r.a, /[\u0600-\u06FF]/g) > count(r.a, /[a-z]/gi) * 0.3) return 'answered in Arabic to English';
  return '';
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const sql = (c) => JSON.parse(execFileSync('npx', ['--yes', 'wrangler@4', 'd1', 'execute', 'pharmaduck-test', '--remote', '--json', '-c', 'wrangler.test.toml', '--command', c], { maxBuffer: 1 << 28, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }))[0].results;
  const rows = sql('SELECT k, h, q, v, bad FROM duck_ready'), live = rows.filter((x) => x.v && x.bad === 0), why = {}, gone = [], moved = [], marks = new Set();   // marks: «this section is done», which goes too, or nothing is written in their place
  for (const x of live) { const w = await fails(x); if (w) { (why[w] = why[w] || []).push(x.q); gone.push(x.k); const xs = w !== 'unread' && JSON.parse(x.v).x; marks.add(xs ? 'hard:' + xs.map((h) => h.slice(0, 8)).join('') : 'sec:' + x.h); } else { const u = (await sameQ(x.q)).url; if (u !== x.k) moved.push([x.k, u]); } }
  console.log(`${live.length} prepared answers, ${gone.length} fail`);
  for (const [w, l] of Object.entries(why)) console.log(`- ${w}: ${l.length}\n${l.slice(0, 12).map((q) => `    ${q}`).join('\n')}`);
  console.log(`${moved.length} pass and are kept under an old key, where a student's question no longer finds them`);
  // the sections with none: never tried, or what came of the tries
  const tried = new Set(rows.filter((x) => /^sec:/.test(x.k)).map((x) => x.h)), had = new Set(live.flatMap((x) => [x.h, ...(JSON.parse(x.v).x || [])])), asked = new Map();
  rows.filter((x) => !/^(sec|hard|try):/.test(x.k)).forEach((x) => asked.set(x.h, (asked.get(x.h) || 0) + 1));
  const none = docs.filter((d) => !had.has(hs[d.i])), kind = (d) => (!tried.has(hs[d.i]) ? 'not tried' : asked.get(hs[d.i]) ? 'its questions were made and their answers did not pass' : 'only questions left out before an answer (risky, short, too long) or none');
  const by = {}; none.forEach((d) => (by[kind(d)] = by[kind(d)] || []).push(d));
  console.log(`\n${none.length} of ${docs.length} sections have none`);
  for (const [w, l] of Object.entries(by)) console.log(`- ${w}: ${l.length} (${Object.entries(l.reduce((o, d) => ((o[d.s] = (o[d.s] || 0) + 1), o), {})).map((e) => e.join(' ')).join('، ')}); risky by their text: ${l.filter((d) => riskyOf('', `${d.h} ${d.t}`)).length}`);
  console.log(`hard parts done: ${rows.filter((x) => /^hard:/.test(x.k)).length} of ${V('chap.json').length}`);
  rows.filter((x) => /^hard:/.test(x.k) && x.q).forEach((x) => console.log(`  left after 3 tries: ${x.q}`));
  const ok = live.filter((x) => !gone.includes(x.k)), pick = Array.from({ length: Math.min(40, ok.length) }, (_, n) => ok[Math.floor((n + Math.random()) * ok.length / 40)]);
  for (const x of pick) { const r = JSON.parse(x.v); console.log(`\n#${(r.x || [x.h]).map((h) => at.get(h)).join(',')} ${x.q}\n${r.a}`); }
  if (process.argv[2] === 'drop') {
    const esc = (k) => `'${k.replace(/'/g, "''")}'`, drop = [...gone, ...marks], out = [];
    for (let i = 0; i < drop.length; i += 300) for (const t of ['duck_ready', 'duck_sim']) out.push(`DELETE FROM ${t} WHERE k IN (${drop.slice(i, i + 300).map(esc).join(', ')});`);
    moved.forEach(([a, b]) => ['duck_ready', 'duck_sim'].forEach((t) => out.push(`UPDATE OR REPLACE ${t} SET k = ${esc(b)} WHERE k = ${esc(a)};`)));
    if (out.length) { fs.writeFileSync('ready.sql', out.join('\n')); execFileSync('npx', ['--yes', 'wrangler@4', 'd1', 'execute', 'pharmaduck-test', '--remote', '--yes', '-c', 'wrangler.test.toml', '--file', 'ready.sql'], { stdio: 'inherit' }); }
  }
}
