// Which facts of the site's notes stand on an exam's option alone (owner, 2026-12-23)? Each line of the notes against the library's
// slides and the past exams, by its English terms and its numbers. It prints the site's own text and scores, never the library's:
//   DUCK_CACHE=.duck-cache node test/notes-src.mjs   (duck-read.yml, after the notes' index)
// ONLY \t file \t slide \t section \t best slide piece \t its subject \t exam question \t line \t question → answer \t the same against a slide and its neighbours \t which \t words it lacks
// A low score is a line to look at, not a verdict: scans read badly, and a slide may say it in other words.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { clean, words } from '../src/duckText.js';
import { kindsOf } from '../duckKind.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), CH = path.join(HERE, '../../../apps/web/public/challenge');
const C = process.env.DUCK_CACHE || '.duck-cache', J = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const run = (f) => { const w = {}; w.window = w; vm.runInNewContext(fs.readFileSync(path.join(CH, f), 'utf8'), w, { timeout: 5000 }); return w; };
const key = (t) => [...new Set(words(t).filter((x) => /^[a-z][a-z0-9]{2,}$|^\d+$/.test(x)))];
const NUM = /\d+(\.\d+)?\s*(mg|mcg|µg|μg|g\b|mL|IU|mEq|%|ملغ|وحدة)|(كل|q)\s*\d+|\d+\s*(ساع|يوم|أيام|أسبوع|أسابيع|شهر|شهور|دقيق|hours?|days?|weeks?|min)|مرة باليوم|مرتين|مرات باليوم|once (daily|a day)|twice|\b(BID|TID|QID)\b/i;

const lines = [];
for (const f of fs.readdirSync(CH).filter((x) => /(-data|-notes|^lessons)\.js$/.test(x))) {
  const seen = new Set(), walk = (o) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
    if (Array.isArray(o.blocks)) for (const b of o.blocks) for (const t of [b.b, ...(b.i || []).map((i) => (Array.isArray(i) ? i.join(' = ') : i)), ...(b.rows || []).map((r) => r.join(' | '))]) {
      if (typeof t === 'string') { const c = clean(t).replace(/\s+/g, ' '); lines.push({ f, sl: String(b.sl ?? o.sl ?? ''), h: o.h || '', t: c, k: key(`${c} ${key(c).length < 2 ? b.t || '' : ''}`), num: NUM.test(c) }); }
    }
    Object.values(o).forEach(walk);
  };
  try { walk(run(f)); } catch (e) { console.log('skipped', f, e.message); }
}
const exams = fs.readdirSync(CH).filter((x) => /-past\.js$|^qbank\.js$/.test(x)).flatMap((f) => Object.values(run(f)).filter(Array.isArray).flat()
  .map((r) => (Array.isArray(r) ? { q: r[3], o: r[4], a: r[5], e: r[6] } : { ...(r || {}), a: r && (r.a ?? r.c), e: r && (r.why || r.e) })).filter((r) => typeof r.q === 'string' && Array.isArray(r.o) && r.s !== 'gen')
  .map((r) => ({ q: r.q, r: String(r.o[r.a]), h: new Set(words([r.q, r.o[r.a], r.e].join(' '))) })));

// slides by word, so 14,000 lines meet 15,000 pieces in seconds
const inv = new Map(), subj = [], where = [], bare = [];
for (const f of J(path.join(C, 'list.json'))) {
  let ps; try { ps = J(path.join(C, 'files', f.id + '.json')).parts.filter((p) => String(p.text || '').trim().length >= 40); } catch { continue; }
  const kinds = kindsOf(f, ps.map((p) => p.text), ps.map((p) => p.part));
  ps.forEach((p, i) => { if (kinds[i][0] === 'exam') return; const n = subj.push(f.subject) - 1; where.push(`${f.id}|${f.name} ${p.part}`); bare.push(String(p.text).toLowerCase().replace(/[^a-z0-9]/g, '')); for (const w of new Set(words(p.text))) { let a = inv.get(w); if (!a) inv.set(w, a = []); a.push(n); } });
}
// a closer look at a listed line: a slide with the ones beside it in the same file, whatever a scan did to spaces and endings
const near = (k) => {
  const st = k.map((w) => (w.length > 7 ? w.slice(0, 6) : w.length > 5 ? w.slice(0, 5) : w)), has = st.map((w) => bare.map((t) => t.includes(w)));
  let best = -1, at = 0;
  for (let n = 0; n < bare.length; n++) {
    const id = where[n].split('|')[0], win = [n - 1, n, n + 1].filter((i) => i === n || (where[i] && where[i].split('|')[0] === id));
    const c = st.reduce((a, w, i) => a + (has[i][n] ? 1.01 : win.some((j) => has[i][j]) ? 1 : 0), 0); if (c > best) { best = c; at = n; }
  }
  const id = where[at].split('|')[0], win = [at - 1, at, at + 1].filter((i) => where[i] && where[i].split('|')[0] === id);
  return [`${Math.floor(best)}/${k.length}`, `${subj[at]}: ${where[at].split('|')[1]}`, 'missing: ' + k.filter((w, i) => !win.some((j) => has[i][j])).join(' ')];
};
let bad = 0;
for (const x of lines) {
  if (x.k.length < 2) continue;
  const hit = new Map(); for (const w of x.k) for (const n of inv.get(w) || []) hit.set(n, (hit.get(n) || 0) + 1);
  let best = 0, at = -1; for (const [n, c] of hit) if (c > best) { best = c; at = n; }
  best /= x.k.length;
  const ex = exams.map((e) => [x.k.filter((w) => e.h.has(w)).length / x.k.length, e]).sort((a, z) => z[0] - a[0])[0];
  const no = !/\d/.test(x.sl);
  if ((best < 0.7 && ex[0] >= 0.6) || (x.num && no && best < 1)) { bad++; console.log(['ONLY', x.f, x.sl.slice(0, 16), x.h, best.toFixed(2), subj[at] || '', ex[0].toFixed(2), (x.num ? '# ' : '') + x.t.slice(0, 220), `${ex[1].q.slice(0, 130)} → ${ex[1].r.slice(0, 70)}`, ...near(x.k)].join('\t')); }
}
console.log(`Notes: ${lines.length} lines, ${subj.length} slide pieces, ${exams.length} exam questions, ${bad} lines to look at.`);
