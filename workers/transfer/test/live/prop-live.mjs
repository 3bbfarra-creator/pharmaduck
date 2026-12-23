// a whole proposal, as the card does it: node prop.mjs <name> '<json of topic, pop, place, design, lang, start>' [stage: titles|find|write] [title index]
import fs from 'node:fs';
const B = 'https://pharmaduck-transfer-test.pharmaduck.workers.dev', [name, spec, upto = 'write', ti = '0'] = process.argv.slice(2), F = `prop-${name}.json`;
const src = fs.readFileSync('/home/user/pharmaduck/apps/web/src/lib/duckProp.js', 'utf8').replace(/^import .*$/gm, '');
const P = await import('data:text/javascript,' + encodeURIComponent("const freshDes = () => '', lastInfo = () => ({}), post = null, currentAccount = () => null, coverLines = (i, rtl) => [i.who];\n" + src));
const post = async (u, b) => { const r = await fetch(B + u, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://test.pharmaduck.com' }, body: JSON.stringify(b) }); return { st: r.status, ...(await r.json()) }; };
const dev = 'd' + Date.now().toString(36) + 'xxxxxxxxxxxx';
const pw = 'x' + Math.random().toString(36).slice(2) + 'Q9', who = 'pt' + Date.now().toString(36);
const acc = await post('/acct/signup', { user: who, uname: who, username: who, name: who, email: who + '@example.com', pw, pass: pw, password: pw });
if (!acc.token) { console.log(acc); process.exit(1); }
const token = acc.token, t0 = Date.now(), log = (...x) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...x);
const ask = async (q, o) => { for (let k = 0; ; k++) { const t = Date.now(), r = await post('/duck/ask', { q, ids: [], id: dev, token, ...o }); if (r.a) return { ...r, took: Date.now() - t }; log('no', r.st, r.error, JSON.stringify(r.why || '').slice(0, 200)); if (k > 9) process.exit(1); await new Promise((z) => setTimeout(z, 25000)); } };
let d = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : { ...P.newProp(''), ...JSON.parse(spec) };
const save = (o) => { d = { ...d, ...o }; fs.writeFileSync(F, JSON.stringify(d)); };
if (!d.titles.length) {
  let g = null, r; for (let k = 0; k < 2 && !g; k++) { r = await ask(P.titleQ(d) + (k ? '\n\nJSON only.' : ''), { mode: 'ptitle', find: d.topic }); g = P.titlesOf(P.jsonOf(r.a), d); }
  log(r.by, r.took); save({ ...g, title: '' });
}
console.log(d.titles.map((x) => '- ' + x.en).join('\n'), '\nkeys', d.keys, 'wide', d.wide, '\nasp', JSON.stringify(d.asp), '\narea', JSON.stringify(d.area), '\ncore', JSON.stringify(d.core));
if (upto === 'titles') process.exit();
if (!d.found.length) {
  save({ title: d.titles[+ti].t, titleEn: d.titles[+ti].en });
  const about = { topic: d.topic, title: d.titleEn, rq: d.rqs && d.rqs.en, pop: d.pop, place: d.place, design: d.design, core: d.core, asp: d.asp, area: d.area };
  let got = []; const near = () => P.sortFound(d, got).found.filter((s) => P.gradeOf(s) >= 1).length, more = P.wideOf(d);
  const one = async (keys) => { const r = await post('/duck/pfind', { keys, page: 1, about, token }); log(keys, r.src, r.by, r.list && r.list.length); got.push(...(r.list || [])); };
  await one(d.keys); let w = 0;
  while (((!w && (d.area || {}).place) || near() < 25) && w < more.length) await one(more[w++]);
  save(P.sortFound(d, got));
}
console.log('picked', P.picksOk(d), 'found', d.found.length, 'out', d.out.length);
for (const s of d.found) console.log(d.pick.includes(s.k) ? '✓' : ' ', s.g, s.pl || 0, s.pmid, s.y, s.t.slice(0, 120));
if (upto === 'find') process.exit();
while (d.pick.length < 25 && d.pick.length < d.found.length) d.pick.push(d.found.find((s) => !d.pick.includes(s.k)).k);
for (const stage of P.stagesOf(P.jobsOf(d))) await Promise.all(stage.filter((j) => !P.jobDone(d, j)).map(async (job, i) => {
  await new Promise((z) => setTimeout(z, i * 9000));
  let g = null, r; for (let k = 0; k < 2 && !g; k++) { const q = P.jobQ(d, job, k * 7); r = await ask(q + (k ? '\n\nJSON only.' : ''), { mode: 'pwrite', ...P.jobOpt(d, job) }); g = P.jobOf(job, P.jsonOf(r.a), d, r.chk, !k); log(job, q.length, r.by, r.took, 'ok', !!g, JSON.stringify(r.chk && r.chk.warn)); if (!g) fs.writeFileSync(`bad-${name}-${job}.txt`, r.a); }
  if (g) save({ secs: { ...(d.secs || {}), ...g.secs }, ex: { ...(d.ex || {}), ...(g.ex || {}) }, warn: { ...(d.warn || {}), ...g.warn } });
}));
const a = P.assemble(d); fs.writeFileSync(`prop-${name}.md`, `# ${a.title}\n\n${a.body}`);
log('done', a.cited, 'cited', JSON.stringify(P.warnsOf(d), null, 1));
