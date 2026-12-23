// a deck and an exam as the cards make them: node deck.mjs deck|exam <en|ar> <n> '<topic>' <out>
import fs from 'node:fs'; import { search, post } from './ask.mjs'; import { words as w0 } from '/home/user/pharmaduck/workers/transfer/src/duckText.js';
const DOC = new Map(JSON.parse(fs.readFileSync('/home/user/pharmaduck/apps/web/public/duck/search.json')).map((x) => [x.i, x])); const Gk = { α: 'alpha', β: 'beta', γ: 'gamma' }; globalThis.WD = (s) => w0(String(s || '').replace(/[αβγ]/g, (c) => ` ${Gk[c]} `));
const [kind, lang, n, topic, out] = process.argv.slice(2), W = '/home/user/pharmaduck/apps/web/src/lib/';
const mod = (f, stub) => import('data:text/javascript,' + encodeURIComponent(stub + '\n' + fs.readFileSync(W + f, 'utf8').replace(/^import [\s\S]*?;$/gm, '')));
globalThis.SN = async (q, r, k) => search(q, k).map((i) => DOC.get(i));
const D = await mod('duckDeck.js', "const freshDes = () => '', searchNotes = globalThis.SN, fold = (x) => x, words = globalThis.WD;");
const t0 = Date.now(), log = (...x) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...x), dev = 'd' + Date.now().toString(36);
const ask = async (q, o) => { for (let k = 0; k < 12; k++) { const r = await post('/duck/ask', { id: dev, q, h: [], ...o }); if (r.a) return r; log('no', r.error, JSON.stringify(r.why || '').slice(0, 200)); await new Promise((z) => setTimeout(z, 30000)); } throw new Error('busy'); };
if (kind === 'deck') {
  const d = { ...D.newDeck('برزنتيشن', ''), topic, n: +n, lang, theme: 'light', des: 'tiles' }, ids = await D.idsOf(d);
  let r = await ask(D.outlineQ(d), { mode: 'deck', ids, find: topic }), plan = D.planOf(D.jsonOf(r.a), d); log('plan', r.by, plan.drug, plan.slides.map((s) => `${s.t} [${s.p}]`));
  const no = D.lacks(plan); if (no.length) { log('lacks', no); r = await ask(D.outlineQ(d) + D.lackQ(no), { mode: 'deck', ids, find: topic }); const p2 = D.planOf(D.jsonOf(r.a), d); if (p2 && D.lacks(p2).length < no.length) plan = p2; log('again', plan.slides.map((s) => `${s.t} [${s.p}]`)); }
  d.plan = plan; d.slides = {};
  Object.assign(d, await D.writeDeck(d, { say: (k) => log('slide', k), ask: async (q, { ids, redo, pos }) => { const r = await ask(q, { mode: 'deckfill', lang, ids, find: topic, ...(redo ? { redo: 1 } : {}) }); log('fill', redo ? 'AGAIN' : '', pos.join(), r.by, JSON.stringify(r.ms), JSON.stringify(r.chk && r.chk.rev)); return r; } }));
  console.log('nosrc', d.nosrc.length, 'allOut', D.allOut(d), 'slides', Object.keys(d.slides).length, 'of', plan.slides.length, 'pts', plan.slides.map((s) => (d.slides[s.i] || { pts: [] }).pts.length).join(), 'arabic', plan.slides.map((s) => (d.slides[s.i] || { pts: [] }).pts.filter((x) => /[ء-ي]/.test(x.t)).length).join());
  d.st = 'done'; fs.writeFileSync(out, JSON.stringify({ deck: d }));
  for (const p of plan.slides) { const s = d.slides[p.i]; console.log(`\n## ${p.t}${s ? ` (${s.lay}, ${s.refs.length} refs)` : ' — none'}`); s && s.pts.forEach((x) => console.log(`- [${x.h}] ${x.t}`)); }
} else {
  const T = await mod('duckTools.js', 'const searchNotes = async () => [], findChapter = async () => null, chapters = async () => [], words = (x) => x.split(" ");');
  const t = { kind: 'exam', topic, n: +n, lang }, qs = [], all = search(topic, 18), g = [all.slice(0, 6), all.slice(6, 12), all.slice(12, 18)].filter((x) => x.length);
  for (let b = 0; qs.length < +n && b < 4; b++) { const r = await ask(T.Q.exam(t, Math.min(10, +n - qs.length + 2), qs.map((x) => x.q.slice(0, 80))), { mode: 'exam', lang, ids: g[b % g.length], find: topic }); const got = T.READ.exam(D.jsonOf(r.a)); log('exam', r.by, JSON.stringify(r.ms), JSON.stringify(r.why||'').slice(0,700), 'got', got.length, JSON.stringify(r.chk && r.chk.rev)); qs.push(...got.slice(0, +n - qs.length)); }
  fs.writeFileSync(out, JSON.stringify(qs, null, 1)); qs.forEach((x, k) => console.log(`\n${k + 1}. ${x.q}\n${x.o.map((o, i) => `   ${i === x.a ? '*' : ' '} ${o}`).join('\n')}\n   → ${x.e}`));
}
