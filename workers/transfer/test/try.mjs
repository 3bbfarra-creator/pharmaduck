// TEMPORARY: GLM-4.7-Flash against llama on the test worker, through /duck/try. Stops at 950 neurons
import { EXAM, mark } from '../../../apps/web/src/lib/duckUnderstand.js';
const L = '@cf/meta/llama-3.1-8b-instruct-fast', G = '@cf/zai-org/glm-4.7-flash', P = { [L]: [4119, 34868], [G]: [5500, 36400] };
let spent = 627;
const cost = (m, i, o) => (i * P[m][0] + o * P[m][1]) / 1e6;
async function go(model, fn, x) {
  if (spent > 930) { console.log(`STOP at ${spent.toFixed(0)}`); process.exit(); }
  let j = null, t = '';
  for (let k = 0; k < 4 && !j; k++) { try { const r = await fetch(process.env.BASE + '/duck/try', { method: 'POST', headers: { origin: 'https://test.pharmaduck.com', 'content-type': 'application/json' }, body: JSON.stringify({ key: process.env.KEY, model, fn, x }) }); t = await r.text(); if (r.status === 200) j = JSON.parse(t); } catch (e) { t = String(e); } if (!j) await new Promise((ok) => setTimeout(ok, 4000)); }
  if (!j) { console.log(`no reply: ${t.slice(0, 200)}`); process.exit(); }
  if (/4006|3036/.test(j.err)) { console.log(`QUOTA: ${j.err}`); process.exit(); }
  const u = fn === 'raw' ? [{ i: j.r?.usage?.prompt_tokens || 0, o: j.r?.usage?.completion_tokens || 0 }] : j.use;
  j.n = u.reduce((s, y) => s + cost(model, y.i, y.o), 0); spent += j.n; j.u = u.map((y) => `${y.i}/${y.o}${y.e ? ' guess' : ''}`).join(' ');
  return j;
}
const s = (x) => JSON.stringify(x);
for (const text of [['أهلا', 'شو آلية الـ digoxin']]) { const r = await fetch(process.env.BASE + '/duck/try', { method: 'POST', headers: { origin: 'https://test.pharmaduck.com', 'content-type': 'application/json' }, body: JSON.stringify({ key: process.env.KEY, model: '@cf/baai/bge-m3', fn: 'raw', x: { text } }) }).then((y) => y.json()); console.log('bge', s({ ...r.r, data: undefined }), r.err); }
const HQ = [['Question: شو الترياق للـ paracetamol؟\n\nReply:\nالترياق هو N-acetylcysteine لأنه بيرجع الـ glutathione', true], ['Question: شو الترياق للـ paracetamol؟\n\nReply:\nتلميح: فكر بالمادة اللي بتخلص بالكبد، وشو ممكن يعوضها', false], ['Question: which drug reverses warfarin?\n\nReply:\nHint: think of the vitamin that the clotting factors need', false], ['Question: ليش الـ digoxin خطر مع نقص البوتاسيوم؟\n\nReply:\nتلميح: على شو بيتنافس الـ digoxin بالمضخة؟', false]];
const LQ = [['شو آلية الـ furosemide وشو أعراضه الجانبية؟', 'الـ furosemide بيسكر مضخة NKCC2 بالـ loop of Henle.', 1], ['كيف بيشتغل metformin وإيمتى بنوقفه؟', 'بيقلل إنتاج الجلوكوز بالكبد.', 1], ['What does digoxin inhibit and how is it cleared?', 'Digoxin inhibits Na+/K+-ATPase. It is cleared by the kidney.', 0], ['شو أعراض نقص فيتامين د وكيف بنعالجه؟', 'أعراضه وجع عظام وضعف عضلات.', 1], ['شو الفرق بين SABA و LABA وإيمتى بنستخدم كل واحد؟', 'الـ SABA مفعولها قصير وللنوبة، والـ LABA مفعولها طويل وللوقاية مع ICS.', 0]];
for (const m of [G, L]) {
  for (const [text, want] of HQ) { const j = await go(m, 'hint', { text }); console.log(`hint ${m.split('/').pop()}: ${j.r && j.r.told === want ? 'right' : 'WRONG'} ${j.ms} ms ${j.u} ${j.err} ${s(j.r)}`); }
  for (const [q, a, n] of LQ) { const j = await go(m, 'left', { q, a }); console.log(`left ${m.split('/').pop()}: ${j.r && j.r.length === n ? 'right' : 'WRONG'} ${j.ms} ms ${j.u} ${j.err} ${s(j.r)}`); }
}
console.log(`spent ${spent.toFixed(0)} neurons`);
// six questions the way a student's go: the router, then the answer, with the browser's search
const WEB = new URL('../../../apps/web/', import.meta.url), fs = await import('node:fs'), src = fs.readFileSync(new URL('src/lib/duck.js', WEB), 'utf8');
const { words } = await import('data:text/javascript,' + encodeURIComponent(src.slice(src.indexOf('const STOP'), src.indexOf('let idx = null'))));
const docs = JSON.parse(fs.readFileSync(new URL('public/duck/search.json', WEB), 'utf8')), toks = docs.map((d) => new Map(words(`${d.h} ${d.en} ${d.h} ${d.en} ${d.t}`).map((w) => [w, 1]))), df = new Map(); toks.forEach((t) => t.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)));
const search = (q, n) => toks.map((t, i) => [[...new Set(words(q))].reduce((k, w) => k + (t.has(w) ? Math.log(docs.length / df.get(w)) : 0), 0), i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => docs[x[1]].i);
const post = (p, b) => fetch(process.env.BASE + p, { method: 'POST', headers: { origin: 'https://test.pharmaduck.com', 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => ({ status: r.status, ...(await r.json()) })).catch((e) => ({ err: String(e) }));
for (const [n, q] of ['ليش الـ clavulanic acid بينحط مع الـ amoxicillin', 'شو بصير بالجسم لما الواحد تلدغه أفعى وكيف بيتعالج', 'اشرحلي الفرق بين الـ creaming والـ cracking بالمستحلبات', 'مريض ربو ما تحسن على ICS شو الخطوة اللي بعدها', 'what is the Cori cycle and why does it matter', 'شو جرعة الـ NAC بتسمم الباراسيتامول وإيمتى بنبلش فيها'].entries()) {
  const id = `try${Date.now().toString(36)}${n}`, t0 = Date.now(), r = await post('/duck/route', { id, q, fresh: 1 }), st = (r.steps || [])[0] || {}, parts = st.find || [], ls = [search(q, 8), ...parts.map((p) => search(p, 4))], ids = [...new Set(Array.from({ length: 8 }, (_, k) => ls.map((l) => l[k])).flat().filter((i) => i != null))].slice(0, 16), t1 = Date.now();
  const a = await post('/duck/ask', { id, q, ids, parts, mean: st.mean, hard: st.hard, study: 1, fresh: 1 });
  console.log(`student: ${q} | ${st.do} ${t1 - t0} ms, answer ${a.status} ${a.by} ${Date.now() - t1} ms | ${s(a.a || a.error || a.err).slice(0, 150)}`);
}
