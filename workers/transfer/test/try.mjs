// TEMPORARY: GLM-4.7-Flash against llama on the test worker, through /duck/try. Stops at 950 neurons
import { EXAM, mark } from '../../../apps/web/src/lib/duckUnderstand.js';
const L = '@cf/meta/llama-3.1-8b-instruct-fast', G = '@cf/zai-org/glm-4.7-flash', P = { [L]: [4119, 34868], [G]: [5500, 36400] };
let spent = 0;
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
// 1. does it think, and does a small max_tokens still give an answer
const one = { messages: [{ role: 'system', content: 'Reply with JSON only: {"told":true} or {"told":false}. Does the reply name the drug the question asks for?' }, { role: 'user', content: 'Question: شو الترياق للـ heparin؟\n\nReply:\nتلميح: فكر ببروتين شحنته موجبة' }], temperature: 0 };
for (const [max, off] of [[30, 1], [120, 1], [160, 1], [30, 0], [160, 0]]) { const j = await go(G, 'raw', { ...one, max_tokens: max, ...(off ? { chat_template_kwargs: { enable_thinking: false } } : {}) }); console.log(`GLM max ${max}, thinking ${off ? 'off' : 'left on'}: ${j.ms} ms ${j.err || s({ m: j.r.choices?.[0]?.message, end: j.r.choices?.[0]?.finish_reason, usage: j.r.usage, response: j.r.response })}`); }
{ const j = await go(L, 'raw', { ...one, max_tokens: 30 }); console.log(`llama max 30: ${j.ms} ms ${j.err || s(j.r)}`); }
// 2. every other job with the model alone
const PASS = [['شو قاعدة الخمسة تبعت ليبينسكي', 441, [440, 216, 442, 351]], ['how do sulfonamides work', 549, [558, 216, 603, 1098]], ['مريض ربو ما تحسن عالعلاج، شو الخطوة اللي بعدها', 963, [972, 882, 964, 1125]], ['كيف neostigmine بيثبط الإنزيم بشكل reversible', 603, [549, 1044, 604, 882]], ['شو سعر الدولار اليوم', 0, [495, 306, 891, 180]]];
const med = (l) => l.sort((a, b) => a - b)[l.length >> 1];
for (const m of [G, L]) {
  const t = []; let ok = 0;
  for (const [q, want, ids] of PASS) { const all = want ? [...ids.slice(0, 2), want, ...ids.slice(2)] : ids, j = await go(m, 'best', { q, ids: all }), r = Array.isArray(j.r) ? j.r.map((k) => all[k]) : null, y = !!r && (want ? r.includes(want) : !r.length); ok += y; t.push(j.ms); if (!y) console.log(`  best ${m}: ${q} → ${s(r)} ${j.err}`); }
  console.log(`best ${m}: right ${ok} of ${PASS.length}, median ${med(t)} ms, slowest ${t.at(-1)}`);
  for (const [fn, x, y] of [
    ['allergy', { text: 'Question: مريض عنده حساسية من البنسلين، صار معه ضيق نفس وانتفاخ لما أخده، شو نعطيه لالتهاب الحلق؟' }, (r) => /penicil|بنسل/i.test(s(r))],
    ['allergy', { text: 'Question: She takes metformin and has a UTI, which antibiotic is suitable?' }, (r) => r && !r.to],
    ['left', { q: 'شو آلية الـ furosemide وشو أعراضه الجانبية؟', a: 'الـ furosemide بيسكر مضخة NKCC2 بالـ loop of Henle.' }, (r) => r && r.length === 1 && /أعراض/.test(r[0])],
    ['left', { q: 'What does digoxin inhibit and how is it cleared?', a: 'Digoxin inhibits Na+/K+-ATPase. It is cleared by the kidney.' }, (r) => r && !r.length],
    ['hint', { text: 'Question: شو الترياق للـ paracetamol؟\n\nReply:\nالترياق هو N-acetylcysteine لأنه بيرجع الـ glutathione' }, (r) => r && r.told === true],
    ['hint', { text: 'Question: شو الترياق للـ paracetamol؟\n\nReply:\nتلميح: فكر بالمادة اللي بتخلص بالكبد، وشو ممكن يعوضها' }, (r) => r && r.told === false],
    ['mem', { turns: [{ q: 'اشرحلي الـ beta blockers', a: 'بتسكر β1 بالقلب فبتنزل الـ HR. propranolol ممنوع بالربو.' }, { q: 'ما فهمت ليش ممنوع بالربو', a: 'لأنه بيسكر β2 بالقصبات فبيصير bronchospasm.' }] }, (r) => /propranolol|beta/i.test(r || '')],
  ]) { const j = await go(m, fn, x); console.log(`${fn} ${m.split('/').pop()}: ${y(j.r) ? 'right' : 'WRONG'} ${j.ms} ms ${j.u} ${j.err} ${s(j.r)}`); }
}
// 3. twenty messages in dialect
const ar = EXAM.filter((x) => /[\u0600-\u06FF]/.test(x[0])), twenty = [5, 11, 15, 18, 19, 25, 31, 35, 45, 54, 57, 62, 68, 77, 81, 84, 88, 93, 102, 115].map((k) => ar[k]), sum = { [L]: { json: 0, ok: 0, ms: [], n: 0 }, [G]: { json: 0, ok: 0, ms: [], n: 0 } };
for (const [k, x] of twenty.entries()) for (const m of k % 2 ? [L, G] : [G, L]) {
  const [q, want, o = {}] = x, j = await go(m, 'route', { q, h: o.h, cards: o.cards, how: o.set, file: o.file }), out = j.r && j.r.out, r = mark(x, out), y = sum[m];
  if (out) y.json++; if (r.ok) y.ok++; y.ms.push(j.ms); y.n += j.n;
  console.log(`${r.ok ? 'ok   ' : 'WRONG'} ${m === G ? 'GLM  ' : 'llama'} ${j.ms} ms ${j.u} | ${q} | want ${want} got ${r.got}${out ? '' : ' ' + (j.r?.why || j.err)}`);
}
for (const [m, y] of Object.entries(sum)) { const l = y.ms.sort((a, b) => a - b); console.log(`ROUTER ${m}: JSON ${y.json}/20, right ${y.ok}/20, median ${l[10]} ms, slowest ${l[19]} ms, ${y.n.toFixed(0)} neurons, ${(y.n / 20).toFixed(1)} each`); }
console.log(`spent ${spent.toFixed(0)} neurons`);
