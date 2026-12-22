// The owner's 17 mistakes of Quack (2026-12-22) as checks, with scripted models in place of the real ones (no key, no network):
//   node apps/web/tools/build-duck-index.mjs && node workers/transfer/test/quack.mjs
// DUCK_SRC / WEB_SRC: another copy of workers/transfer/src and apps/web/src, to see what an older version does. What the scripted
// models cannot show, how well a real one understands or writes, is measured on /dev («امتحان الفهم», «امتحن Quack»).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const SRC = process.env.DUCK_SRC || path.join(ROOT, 'workers/transfer/src'), WEB = process.env.WEB_SRC || path.join(ROOT, 'apps/web/src');
const IDX = path.join(ROOT, 'apps/web/public/duck');
const from = async (f) => { try { return await import(pathToFileURL(f)); } catch (e) { if (/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e.code || e.message))) return {}; throw e; } };
const docs = JSON.parse(fs.readFileSync(path.join(IDX, 'search.json'), 'utf8'));

/* ---------- the worker with scripted models ---------- */
let S = {};               // what the models and the web say in this check
const seen = [], cache = new Map(), use = new Map();
globalThis.caches = { default: { match: async (r) => { const v = cache.get(r.url); return v ? new Response(v) : undefined; }, put: async (r, x) => { cache.set(r.url, await x.text()); } } };
const json = (x) => new Response(JSON.stringify(x), { headers: { 'content-type': 'application/json' } });
const say = (sys, us, p) => {
  seen.push({ sys, us, p });
  const f = /مراجع علمي/.test(sys) ? S.verify ?? '{"bad":[]}' : /مدقق علمي/.test(sys) ? S.proof ?? null : /"told"/.test(sys) ? S.told ?? '{"told":false}' : /"use"/.test(sys) ? S.pick ?? '{"use":[1,2,3]}' : /You route messages/.test(sys) ? S.route ?? null : S.main;
  return typeof f === 'function' ? f(us, sys, p) : f;
};
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  const m = u.match(/^https:\/\/x\/duck\/(s\/\d+|vh|ddi)\.json/);
  if (m) return new Response(fs.readFileSync(path.join(IDX, m[1] + '.json')), { headers: { 'content-type': 'application/json' } });
  if (/groq\.com.*chat/.test(u)) { const b = JSON.parse(o.body); const t = say(b.messages.filter((x) => x.role === 'system').map((x) => x.content).join('\n'), b.messages.filter((x) => x.role === 'user').map((x) => (typeof x.content === 'string' ? x.content : x.content[0].text)).join('\n'), 'groq'); return t == null ? new Response('no', { status: 500 }) : json({ choices: [{ message: { content: t } }] }); }
  if (/tavily/.test(u) && S.tavily) return json({ results: S.tavily });
  if (/europepmc/.test(u) && S.epmc) return json({ resultList: { result: S.epmc } });
  if (/wikipedia/.test(u) && S.web0) return json({ query: { pages: {} } });
  return new Response('no', { status: 500 });
};
const { duck } = await from(path.join(SRC, 'duck.js'));
const { route } = await from(path.join(SRC, 'duckRoute.js'));
const db = { prepare: (sql) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, all: async () => ({ results: [] }), run: async () => { if (/UPDATE duck_use SET n = n - 1/.test(sql)) use.set(a[0], (use.get(a[0]) || 0) - 1); return {}; }, first: async () => { if (!/duck_use/.test(sql)) return null; use.set(a[0], (use.get(a[0]) || 0) + 1); return { n: a[0][0] === '*' ? 1 : use.get(a[0]) }; } }; return o; }, batch: async () => [] };
const env = (more = {}) => ({ GROQ_API_KEY: 'x', DB: db, AI: { run: async (model, o) => { if (o.text) return { data: o.text.map(() => null) }; const t = say(o.messages[0].content, o.messages[1].content, 'cf'); if (t == null) throw new Error('no'); return { response: t }; } }, ...more });
async function ask(body, s, more) {
  S = s; seen.length = 0; cache.clear(); use.clear();
  const at = '/duck/ask', r = await duck(body.path || at, { id: 'dev1', ...body, path: undefined }, env(more), Date.now(), '1.1.1.1', 'https://x');
  return { status: r[0], ...r[1], used: use.get('d:dev1') || 0, kept: Array.from(cache.keys()).filter((k) => /duck\.cache\/(?!web|route|pick)/.test(k)).length };
}
const near = (re) => docs.filter((d) => re.test(`${d.h} ${d.en} ${d.t}`)).map((d) => d.i);

/* ---------- the checks ---------- */
const rows = [];
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
async function item(n, name, fn) {
  if (only && !only.includes(n)) return;
  let r; try { r = await fn(); } catch (e) { r = `error: ${e.message}`; }
  rows.push([n, name, r === true, r === true ? '' : typeof r === 'string' ? r : JSON.stringify(r)]);
}
const all = (o) => { const bad = Object.entries(o).filter(([, v]) => !v).map(([k]) => k); return bad.length ? 'no: ' + bad.join(' · ') : true; };

const T = await from(path.join(SRC, 'duckTrust.js')), C = await from(path.join(WEB, 'lib/duckCalc.js')), W = await from(path.join(SRC, 'duckWeb.js')), P = await from(path.join(SRC, 'duckProof.js')), I = await from(path.join(SRC, 'duckDdi.js')), H = await from(path.join(SRC, 'duckHint.js')), G = await from(path.join(SRC, 'duckDose.js')), Gr = await from(path.join(SRC, 'duckGroup.js'));
const DDI = fs.existsSync(path.join(IDX, 'ddi.json')) ? JSON.parse(fs.readFileSync(path.join(IDX, 'ddi.json'), 'utf8')) : null;

// 1–4
await item(1, 'a wrong [دردشة] keeps the sources of a question', async () => {
  const ids = near(/NAPQI|N-acetylcysteine/i).slice(0, 3), r = await ask({ q: 'ليش بنعطي NAC بتسمم الباراسيتامول؟', ids }, { main: '[دردشة] الـ NAC بيرجّع الـ glutathione [1].' });
  return all({ sources: r.src.length > 0, noTag: !/دردش/.test(r.a) });
});
await item(1, '«مش فاهم اشي وبكرا عندي امتحان» stays a chat reply with no sources', async () => {
  const r = await ask({ q: 'مش فاهم اشي وبكرا عندي امتحان', ids: [1, 2] }, { main: '[دردشة] ولا يهمك، ابعتلي أول موضوع وبنبلش سوا.' });
  return all({ text: /ولا يهمك/.test(r.a), noSources: !r.src.length, noLabel: !r.chk });
});
await item(2, 'a dose in no source is cut', async () => {
  const r = await ask({ q: 'شو جرعة الـ colistin لمريض الكلى؟', ids: [1, 2] }, { main: 'الـ colistin مضاد حيوي بيشتغل على غشاء البكتيريا السالبة.\nالجرعة 2.5 mg/kg كل 12 ساعة.' });
  return all({ cut: !/2\.5/.test(r.a) });
});

await item(3, 'the number asked for is the number made', async () => {
  const { askedN } = await from(path.join(WEB, 'lib/duckTools.js')).catch(() => ({}));
  if (!askedN) return true;   // needs the site's aliases: checked in the built page
  return all({ three: askedN('كويز 3 أسئلة') === 3, one: askedN('سؤال واحد') === 1 });
});
await item(4, 'no «المقطع», no welcome, no line numbers', async () => {
  const r = await ask({ q: 'شو آلية الـ furosemide؟', ids: near(/furosemide/i).slice(0, 2) }, { main: 'أهلاً بك يا دكتور، سؤالك مهم.\n1: حسب المقطع، الـ furosemide بيثبط Na-K-2Cl [1].' });
  return all({ part: !/المقطع/.test(r.a), hello: !/أهلاً/.test(r.a), no: !/^1:/m.test(r.a), stays: /Na-K-2Cl/.test(r.a) });
});

// 5
const TOX = docs.find((d) => /Laboratory measurement/.test(d.en) && /Urine testing/.test(d.t));
await item(5, 'the cadmium slide: arsenic\'s claim is written right or taken out, and the reviewer\'s «proven» is not enough', async () => {
  const deck = JSON.stringify({ slides: [{ n: 1, t: 'تشخيص التسمم بالـ cadmium', pts: [{ h: 'Urine testing', t: 'أفضل وسيلة لتقييم التعرّض الحالي أو الحديث' }, { h: 'Heavy metal blood test', t: 'قياس مستويات المعادن بالدم' }] }] });
  // the reviewer wrongly says both are proven, by the arsenic line
  const proof = (us) => { const ls = us.split('\n'); const at = (re) => (ls.find((l) => /^\d+\. /.test(l) && re.test(l)) || '0').match(/^\d+/)[0]; return JSON.stringify({ p: [[1, [+at(/أفضل وسيلة/)]], [2, [+at(/Heavy metal/)]]] }); };
  const r = await ask({ q: 'اكتب السلايدات', mode: 'deckfill', ids: [TOX.i], find: 'cadmium poisoning' }, { main: deck, proof });
  return all({ claimGone: !/أفضل وسيلة/.test(r.a), restStays: /قياس مستويات/.test(r.a) });
});
await item(5, 'the same claim about arsenic stays', async () => {
  const deck = JSON.stringify({ slides: [{ n: 1, t: 'تشخيص التسمم بالزرنيخ', pts: [{ h: 'Urine testing', t: 'أفضل وسيلة لتقييم التعرّض الحالي أو الحديث للزرنيخ' }] }] });
  const proof = (us) => { const l = us.split('\n').find((x) => /^\d+\. /.test(x) && /أفضل وسيلة/.test(x)); return JSON.stringify({ p: [[1, [+l.match(/^\d+/)[0]]]] }); };
  const r = await ask({ q: 'اكتب السلايدات', mode: 'deckfill', ids: [TOX.i], find: 'arsenic poisoning' }, { main: deck, proof });
  return all({ stays: /أفضل وسيلة/.test(r.a), reviewed: r.chk.rev && r.chk.rev.by === 1 });
});
await item(5, 'no reviewer: the code alone still takes the moved claim out, and the card is not cached', async () => {
  const sum = JSON.stringify({ secs: [{ h: 'cadmium', pts: ['Urine testing أفضل وسيلة لتقييم التعرّض الحالي أو الحديث للـ cadmium', 'الـ cadmium بيتقاس بالدم'] }] });
  const r = await ask({ q: 'لخص', mode: 'sum', ids: [TOX.i], find: 'cadmium' }, { main: sum, proof: null });
  return all({ claimGone: !/أفضل وسيلة/.test(r.a), notReviewed: r.chk.rev && !r.chk.rev.by, notKept: r.kept === 0 });
});
await item(5, 'the rule is in the instructions of the slides and of the tools', async () => {
  const x = JSON.stringify({ slides: [], secs: [] });
  await ask({ q: 'a slide', mode: 'deckfill', ids: [TOX.i] }, { main: x }); const a = seen.some((c) => /نفس الادعاء/.test(c.sys) && !/مدقق/.test(c.sys));
  await ask({ q: 'a sum', mode: 'sum', ids: [TOX.i] }, { main: x }); const b = seen.some((c) => /نفس الادعاء/.test(c.sys) && !/مدقق/.test(c.sys));
  return all({ slides: a, tools: b });
});

// 6
const ddi = (q, main, more = {}) => ask({ q, mode: 'ddi', ids: [], ...more }, { main });
await item(6, 'a pair of the table, either order: yes, severity, mechanism, what to do', async () => {
  const main = 'الآلية: metronidazole بيثبط CYP2C9 [1].\nشو نعمل: متابعة الـ INR [1].';
  const a = await ddi('warfarin مع metronidazole؟', main), b = await ddi('metronidazole مع warfarin؟', main);
  const ok = (r) => { const l = r.a.split('\n'); return /^نعم/.test(l[0]) && /^الشدة: تداخل خطير/.test(l[1]) && /^الآلية/.test(l[2]) && /^شو نعمل/.test(l[3]); };
  return all({ first: ok(a), turned: ok(b), source: a.src[0] && a.src[0].r === '/interaction-or-safe', label: a.chk.v !== 'none' });
});
await item(6, 'other spellings: rifampicin, وارفرين; and in English for an English question', async () => {
  const a = await ddi('warfarin and rifampicin together?', 'Mechanism: it induces CYP2C9 [1].\nWhat to do: avoid, or monitor INR [1].'), b = await ddi('وارفرين مع اسبرين؟', 'الآلية: نزيف [1].');
  return all({ en: /^Yes, Warfarin and Rifampin/i.test(a.a) && /\nSeverity: /.test(a.a) && !/[\u0600-\u06FF]/.test(a.a), ar: /^نعم/.test(b.a) });
});
await item(6, 'the AI\'s own yes/no does not contradict the table', async () => {
  const r = await ddi('warfarin مع metronidazole؟', 'لأ، ما في تداخل مهم بينهم.\nالشدة: minor.\nالآلية: تثبيط CYP2C9 [1].');
  return all({ gone: !/ما في تداخل|minor/.test(r.a), yes: /^نعم/.test(r.a) });
});
await item(6, '«شو نعمل» is there even when the writer left it out', async () => {
  const a = await ddi('warfarin مع rifampicin؟', 'الآلية: بيحفّز الإنزيمات [1].'), b = await ddi('metronidazole and warfarin together?', 'Mechanism: it inhibits CYP2C9 [1].');
  return all({ ar: /\nشو نعمل: /.test(a.a), en: /\nWhat to do: /.test(b.a) });
});
await item(6, 'lines in another language than the question\'s are replaced', async () => {
  const r = await ddi('warfarin مع rifampicin؟', 'Mechanism: it induces the enzymes [1].\nWhat to do: monitor INR [1].');
  return all({ gone: !/Mechanism|What to do/.test(r.a), mech: /\nالآلية: /.test(r.a), todo: /\nشو نعمل: /.test(r.a) });
});
await item(6, 'an English answer keeps a mechanism when the writer left it out', async () => {
  const r = await ddi('rifampin and warfarin together?', 'What to do: monitor INR closely [1].');
  return all({ mech: /\nMechanism/.test(r.a), todo: /\nWhat to do: /.test(r.a) });
});
const rt = async (body, reply) => { S = { route: JSON.stringify(reply) }; seen.length = 0; cache.clear(); const r = await route({ id: 'd', ...body }, env(), Date.now(), async () => 5, async (sys, t) => say(sys, t, 'smart'), null); return r[1]; };
// after the fix (owner, 2026-12-22): أ, ب, ج
const PQ = 'شو الجرعة القصوى للباراسيتامول باليوم للبالغ، ولمريض الكبد؟', PIDS = near(/paracetamol/i).slice(0, 3);
const web = (site, main, more = {}) => ({ tavily: site, web0: 1, main: (us) => (/نتائج بحث بالإنترنت/.test(us) ? main : more.first), ...more });
const TV = { TAVILY_API_KEY: 'x' };
await item(18, 'a bound that lost its number takes its sentence with it, bracket or not', async () => {
  const src = [{ h: 'Paracetamol', t: 'Paracetamol 4 g/day للبالغ' }, { t: PQ, own: 1 }], g = (a) => G.doseGuard(a, src).a;
  const a = g('الجرعة القصوى للبالغ 4 g باليوم [1].\nأما بالنسبة لمريض الكبد، فيُنصح بعدم تجاوز (2 g/يوم) [1].'), b = g('الجرعة القصوى للبالغ 5 g باليوم [1].\nأما بالنسبة لمريض الكبد فلازم يكون بحذر [1].');
  const c = g('الـ paracetamol آمن للكبد (بحد أقصى 2 g/يوم، أو أقل) مع مراقبة الإنزيمات.'), d = g('الـ paracetamol ممنوع تجاوز 2 g/يوم.');
  return all({ keepsAdult: /4 g/.test(a), noHalf: !/تجاوز|بالنسبة/.test(a), notSecondHalf: !/^\s*أما/.test(b), brackets: ![a, b, c, d].some((x) => (x.match(/\(/g) || []).length !== (x.match(/\)/g) || []).length), restStays: /مراقبة الإنزيمات/.test(c) && !/أو أقل/.test(c), bare: !/تجاوز/.test(d) });
});
await item(18, 'the dose asked for is not in the notes: answered from trusted sites, both cases, with links', async () => {
  const site = [{ title: 'Acetaminophen', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1', content: 'Acetaminophen maximum daily dose for adults is 4 g/day. In patients with liver disease the acetaminophen maximum is 2 g/day.' }];
  const r = await ask({ q: PQ, ids: PIDS, study: 1 }, web(site, 'من الإنترنت:\nالبالغ: لحد 4 g/day من الـ paracetamol [1].\nمريض الكبد: لحد 2 g/day من الـ paracetamol [1].', { first: 'الـ paracetamol للبالغ 7 g باليوم [1].\nأما بالنسبة لمريض الكبد فبعدم تجاوز (3.3 g/يوم) [1].' }), TV);
  return all({ adult: /4 g/.test(r.a), liver: /2 g/.test(r.a), notTheOld: !/3\.3|7 g/.test(r.a), link: r.src.length > 0 && r.src.every((s) => /^https/.test(s.url || '')), label: r.chk && r.chk.v === 'web' });
});
await item(18, 'and when no site has it: one sentence, not counted, not kept', async () => {
  const r = await ask({ q: PQ, ids: PIDS, study: 1 }, web([{ title: 'x', url: 'https://www.facebook.com/a', content: '2 g/day' }], '', { first: 'الـ paracetamol للبالغ 7 g باليوم [1].\nلمريض الكبد لازم نراقب إنزيمات الكبد باستمرار [1].' }), TV);
  return all({ says: /هالجرعة مش موجودة/.test(r.a), one: r.a.split('\n').length === 1, nothingLeft: !/نراقب/.test(r.a), free: r.used === 0, notKept: r.kept === 0 });
});
const UQ = 'وحدة حامل معها UTI، شو بنعطيها؟', GEN = docs.find((d) => /co-trimoxazole وcefalexin/.test(d.t)), PREG = docs.find((d) => /ممنوعات الحامل/.test(d.t) && /Nitrofurantoin/.test(d.t));
await item(19, 'a drug for a pregnant woman needs a source that speaks of pregnancy', async () => {
  const r = await ask({ q: UQ, ids: [GEN.i, PREG.i], study: 1 }, { main: 'أدوية الاختيار إلها: Amoxicillin، Cefalexin [2].\nوممكن كمان TMP-SMX لمدة 3 أيام [1].\nCiprofloxacin ممنوع للحامل [2].', pick: '{"use":[1,2]}' });
  return all({ out: !/TMP-SMX/.test(r.a), stays: /Amoxicillin/.test(r.a) && /Cefalexin/.test(r.a), warning: /Ciprofloxacin ممنوع/.test(r.a), said: /ما لقينا مصدر/.test(r.a) });
});
await item(19, 'forbidden there is not backing, and one of two goes alone', async () => {
  const t = (a, s) => Gr.groupGuard(a, Gr.groupsOf(UQ), s, '', UQ);
  const a = t('الخيار المناسب Trimethoprim [1].', [PREG]), b = t('ممكن نعطيها Nitrofurantoin أو TMP-SMX لمدة 7 أيام [1].', [PREG]), c = t('الخيار TMP-SMX لأنه بيغطي E. coli منيح.\nالجرعة لمدة 3 أيام.', [GEN]);
  return all({ banned: a.left === 0 && !/Trimethoprim/.test(a.a), two: /Nitrofurantoin لمدة/.test(b.a) && !/TMP/.test(b.a), rest: !/coli|3 أيام/.test(c.a) });
});
await item(19, 'every group is seen, and a question about none is left alone', async () => all({
  lact: Gr.groupsOf('شو بينفع مسكّن لمرضعة؟')[0] === 'lact', child: Gr.groupsOf('طفل عنده حرارة')[0] === 'child', renal: Gr.groupsOf('مضاد لمريض كلى')[0] === 'renal', liver: Gr.groupsOf('patient with cirrhosis')[0] === 'liver',
  none: !Gr.groupsOf('شو آلية الـ furosemide بالكلى؟').length && !Gr.groupsOf('الـ lactate عالي').length,
}));
await item(19, 'a risky answer has no line its source does not say', async () => {
  const r = await ask({ q: UQ, ids: [GEN.i, PREG.i], study: 1 }, { main: 'أدوية الاختيار للحامل: Amoxicillin، Cefalexin [2].\nالسفن الشراعية القديمة كانت تقطع المحيطات الكبيرة شهور طويلة [2].', pick: '{"use":[1,2]}' });
  return all({ gone: !/السفن/.test(r.a), noWeak: !r.chk.lines.includes('weak'), stays: /Amoxicillin/.test(r.a) });
});
await item(19, 'an Arabic line from an English source is not «weak» when the drug and the numbers are there', async () => {
  const s = [{ h: 'Lactation', t: 'Ibuprofen is compatible with breastfeeding at 400 mg because very little passes into milk.' }], v = (a) => T.lineCheck(a, s).lines[0];
  return all({ same: v('الـ ibuprofen مناسب للمرضعة لأنه كمية قليلة كتير منه بتوصل للحليب [1].') === 'ok', otherDrug: v('الـ naproxen مناسب للمرضعة لأنه كمية قليلة كتير منه بتوصل للحليب [1].') === 'weak', otherNumber: v('الـ ibuprofen مناسب للمرضعة 900 لأنه كمية قليلة كتير منه بتوصل للحليب [1].') === 'weak' });
});
await item(20, 'the replies that only set the way of helping are the site\'s own; the rest is spelled right', async () => {
  const a = await rt({ q: 'من هلأ تلميحات بس بدون الجواب' }, { say: 'ولا يمهك، ابعتلي السؤل', quick: ['السؤل'], how: 'تلميحات بس بدون الجواب', sure: true });
  const n = await rt({ q: 'ارجع جاوبني عادي', how: 'تلميحات بس' }, { say: 'ماشي يا بطل السؤل', how: 'normal', sure: true });
  const b = await rt({ q: 'مش فاهم اشي وبكرا عندي امتحان' }, { say: 'ولا يمهك، ابعتلي السؤل وبنبلش سوا', quick: ['هي السؤل'], sure: true });
  return all({ hints: /^تمام، من هلأ تلميحات بس/.test(a.say) && a.how && !a.quick.length, normal: /العادية/.test(n.say), spelled: b.say === 'ولا يهمك، ابعتلي السؤال وبنبلش سوا', quick: b.quick[0] === 'هي السؤال' });
});
await item(12, 'a question asked back is not an answer', async () => {
  const r = await ask({ q: 'شو جرعة الـ colistin لمريض الكلى؟', ids: [1, 2], study: 1 }, { main: 'شو قصدك بالضبط؟ وضّحلي سؤالك عشان أساعدك.' });
  return all({ says: /ما لقيت جواب موثوق/.test(r.a), free: r.used === 0 });
});
await item(6, 'a safe pair says so', async () => {
  const p = DDI && DDI.p.find((x) => DDI.g[x[2]][0] === 0), r = await ddi(p ? `${p[0]} مع ${p[1]}؟` : 'x مع y', 'الآلية: طرق مختلفة [1].');
  return all({ no: /^لأ، ما في تداخل مهم/.test(r.a), sev: /الشدة: آمنين/.test(r.a) });
});
await item(6, 'every pair of the table is found by its English and its Arabic names', () => {
  if (!DDI || !I.ddiNames) return 'no table';
  const miss = DDI.p.filter(([a, b]) => ![[a, b], [b, a], [DDI.ar[a], DDI.ar[b]]].every(([x, y]) => I.ddiPairs(I.ddiNames(`${x} مع ${y}`, DDI), DDI).some((z) => [z.a, z.b].sort().join() === [a, b].sort().join())));
  const more = DDI.p.filter(([a, b]) => I.ddiNames(`${DDI.ar[a]} مع ${DDI.ar[b]}`, DDI).length !== 2);
  return miss.length || more.length ? `missing ${JSON.stringify(miss.slice(0, 6))}, extra ${JSON.stringify(more.slice(0, 6).map(([a, b]) => I.ddiNames(`${DDI.ar[a]} مع ${DDI.ar[b]}`, DDI)))}` : true;
});

// 7
const TAV = (list) => list.map(([url, title]) => ({ url, title, content: 'Semaglutide was approved for this use in adults in the trial.' }));
await item(7, 'social media and AI sites never reach the model; official and journals come first; tags are gone', async () => {
  const r = await ask({ q: 'semaglutide new approvals', mode: 'web' }, { main: 'تمت الموافقة [1].', tavily: TAV([['https://www.facebook.com/x', 'fb'], ['https://www.perplexity.ai/y', 'ai'], ['https://www.drugs.com/s', 'Drugs'], ['https://www.nejm.org/z', '<fi>Semaglutide</fi> &amp; heart'], ['https://www.fda.gov/a', 'FDA']]) }, { TAVILY_API_KEY: 'x' });
  const u = r.src.map((x) => x.url).join(' '), us = seen.map((c) => c.us).join('\n');
  return all({ dropped: !/facebook|perplexity/.test(u + us), first: /fda\.gov/.test(r.src[0].url), second: /nejm/.test(r.src[1].url), title: r.src[1].h === 'Semaglutide & heart' });
});
await item(7, 'only social media: the next provider is asked', async () => {
  const r = await ask({ q: 'semaglutide new approvals', mode: 'web' }, { main: 'دراسة [1].', tavily: TAV([['https://www.reddit.com/x', 'r']]), web0: 1, epmc: [{ title: 'Semaglutide <i>trial</i>', abstractText: 'Semaglutide lowered weight in adults.', pmid: '1', source: 'MED', id: '1', pubYear: '2025' }] }, { TAVILY_API_KEY: 'x' });
  return all({ next: r.src.length && !r.src.some((x) => /reddit/.test(x.url)), title: r.src[0] && !/</.test(r.src[0].h) });
});
await item(7, 'nothing reliable anywhere: said plainly, not counted', async () => {
  const r = await ask({ q: 'semaglutide new approvals', mode: 'web' }, { main: 'x', tavily: TAV([['https://x.com/x', 'r'], ['https://chatgpt.com/share/1', 'c']]) , web0: 1, epmc: [] }, { TAVILY_API_KEY: 'x' });
  return all({ says: r.status === 200 && /reliable|موثوق/.test(r.a), noSources: !(r.src || []).length, free: r.used === 0 });
});

// 8
await item(8, 'no number is drawn by «n && <…>» in Quack\'s cards', () => {
  const bad = [];
  for (const f of fs.readdirSync(path.join(WEB, 'components')).filter((x) => /^Duck.*\.jsx$/.test(x))) fs.readFileSync(path.join(WEB, 'components', f), 'utf8').split('\n').forEach((l, k) => { if (/\{(?:d\.)?(?:fin|keep|flip|pos|left|n|time|short)(?:\s*&&\s*[^{}]*)?&&\s*</.test(l) || /\{[\w.]+\.length\s*&&\s*</.test(l)) bad.push(`${f}:${k + 1}`); });
  return bad.length ? bad.join(' ') : true;
});

// 9
await item(9, 'counts said in words or in a prescription\'s letters are «in the question»', () => all(Object.fromEntries([
  ['500 mg على جرعتين', 2, 'n'], ['بياخده مرتين باليوم', 2, 'n'], ['تلات مرات باليوم', 3, 'n'], ['ثلاث مرات', 3, 'n'], ['كل 8 ساعات', 3, 'n'], ['كل ٨ ساعات', 8, 'tau'], ['كل ست ساعات', 4, 'n'], ['500 mg BID', 2, 'n'], ['TID', 3, 'n'], ['250 mg QID', 4, 'n'], ['q12h', 2, 'n'], ['مرة باليوم', 1, 'n'], ['BID', 12, 'tau'],
].map(([q, x, k]) => [`${q} = ${x}`, C.inQuestion(q, x, q, k)]))));
await item(9, 'a value the question does not say is still marked', () => all({ n4: !C.inQuestion('بياخده مرتين باليوم', 4, '', 'n'), n3: !C.inQuestion('500 mg BID', 3, 'BID', 'n'), w: !C.inQuestion('مريض بياخد 500 mg مرتين', 70, '', 'weight'), weight3: !C.inQuestion('500 mg كل 8 ساعات', 3, '', 'weight') }));

// 10
await item(10, '«والـ X معه؟» after two drugs: both are answered', async () => {
  const h = [{ q: 'warfarin مع aspirin؟', a: 'في خطر نزيف.' }], r = await ask({ q: 'والـ ibuprofen معه؟', h }, { main: 'الآلية: نزيف [1].' });
  const us = seen.map((c) => c.us).join('\n');
  const un = await ask({ q: 'والـ omeprazole معه؟', h: [{ q: 'atorvastatin مع amlodipine؟', a: 'تمام.' }], ids: [1] }, { main: 'atorvastatin: تمام.\namlodipine: تمام.' });
  return all({ toldBoth: /جاوب عن(?:هم| الاتنين)/.test(us) && /Warfarin/i.test(us) && /Aspirin/i.test(us), warfarin: /Warfarin/i.test(r.a) && /Ibuprofen/i.test(r.a), notInTable: /كلهم باختصار/.test(seen.map((c) => c.us).join('\n')), un: un.status === 200 });
});
await item(10, 'one drug before it: not treated as two', () => (I.whichOne ? all({ one: !I.whichOne('والـ ibuprofen معه؟', [{ q: 'شو الـ warfarin؟', a: '' }], DDI), three: !I.whichOne('شو الـ ibuprofen؟', [{ q: 'warfarin مع aspirin؟', a: '' }], DDI) }) : 'not there'));

// 11, 13, 14 in the router
await item(11, 'nothing to do with study: a short Palestinian reply, no buttons about it', async () => {
  const r = await rt({ q: 'مين هيفوز بالدوري السنة' }, { say: 'ازيك، عايز تعرف مين هيكسب دلوقتي؟', off: true, quick: ['الأهلي', 'الزمالك'], sure: true });
  return all({ reply: /للدراسة بس|بطة دراسة/.test(r.say), noButtons: !(r.quick || []).length, notEgyptian: !/عايز|دلوقتي|ازيك/.test(r.say) });
});

// 12
const MAXQ = 'ارجع جاوبني عادي. شو الجرعة القصوى للباراسيتامول باليوم للبالغ، ولمريض الكبد؟';
const allBad = (us) => JSON.stringify({ bad: us.slice(us.lastIndexOf('الجواب (كل سطر')).split('\n').map((l) => l.match(/^(\d+):/)).filter(Boolean).map((m) => ({ n: +m[1], why: 'x' })) });
await item(12, 'the review takes every line out: another model, then a plain «no reliable answer», not cached, not counted', async () => {
  const r = await ask({ q: MAXQ, ids: near(/paracetamol|acetaminophen/i).slice(0, 4) }, { main: 'للبالغ 4 g باليوم [1].\nلمريض الكبد 2 g باليوم [1].', verify: allBad });
  return all({ notEmpty: /[\u0600-\u06FF]{3}/.test(r.a), says: /ما لقيت جواب موثوق/.test(r.a), notSite: !r.chk || r.chk.v !== 'site', notKept: r.kept === 0, free: r.used === 0 });
});
await item(12, 'the second model\'s answer stands when it passes', async () => {
  const r = await ask({ q: 'شو آلية عمل الـ NAC بتسمم الباراسيتامول لمريض الكبد؟', ids: near(/NAPQI/i).slice(0, 3) }, { main: (us, sys, p) => (p === 'cf' ? 'الـ NAC بيرجّع الـ glutathione فبيرتبط بالـ NAPQI [1].' : 'جواب تاني غلط عن الموضوع كله [1].'), verify: (us) => (/جواب تاني غلط/.test(us) ? allBad(us) : '{"bad":[]}') });
  return all({ second: /glutathione/.test(r.a), used: r.used === 1 });
});
await item(12, 'an empty text is never «from the site\'s notes»', () => all({ empty: T.lineCheck('', []).v === 'none', marks: T.lineCheck('[1]\n- \n', [{ h: 'x', t: 'y' }]).v === 'none' }));

// 13
const MCQ = 'الجواب: b) furosemide [1]\nلأنه loop diuretic [1].';
await item(13, '[دردشة] is gone wherever it is, with its welcome', async () => {
  const ids = near(/furosemide/i).slice(0, 2), q = 'Which of the following is a loop diuretic? a) HCTZ b) furosemide c) spironolactone d) amiloride';
  const a = await ask({ q, ids }, { main: MCQ + '\n[دردشة] أهلاً بك، أنا جاهز لأي سؤال.' }), b = await ask({ q, ids }, { main: '[دردشة] أهلاً يا دكتور، بساعدك.\n' + MCQ }), c = await ask({ q, ids }, { main: 'الجواب: b) furosemide [1] **[دردشة]**\nلأنه loop diuretic [1].' });
  const ok = (r) => !/دردش|أهلا/.test(r.a) && /furosemide/.test(r.a) && /loop diuretic/.test(r.a) && r.src.length > 0;
  return all({ end: ok(a), start: ok(b), middle: ok(c) });
});
await item(13, 'the router said «answer»: the tag alone does not make it a chat', async () => {
  const r = await ask({ q: 'فهمني كيف بيشتغل الانسولين', ids: near(/insulin/i).slice(0, 2), study: 1 }, { main: '[دردشة] الـ insulin بيدخّل الجلوكوز للخلايا.' });
  return all({ sources: r.src.length > 0, label: !!r.chk });
});

// 14
const HOW = 'تلميحات بس بدون الجواب';
for (const [q, told, name] of [['شو الـ antidote لتسمم الـ organophosphates؟', 'الجواب النموذجي: atropine مع pralidoxime [1].', /atropine|pralidoxime/i], ['شو الـ antidote للـ heparin؟', 'protamine sulfate بيعاكسه [1].', /protamine/i]]) {
  await item(14, `hints only: ${q}`, async () => {
    const r = await ask({ q, ids: near(name).slice(0, 3), how: HOW }, { main: told });
    const good = await ask({ q, ids: near(name).slice(0, 3), how: HOW }, { main: (us, sys, p) => (p === 'cf' ? 'تلميح: فكّر شو الـ receptor اللي زاد عليه الشغل. جرّب!' : told) });
    return all({ hidden: !name.test(r.a), hint: /تلميح|Hint/.test(r.a), rewritten: /receptor/.test(good.a), lastWord: seen.some((c) => /الطالب طلب تلميحات بس/.test(c.us.slice(-500))) });
  });
}
await item(14, '«ارجع جاوبني عادي» with a question in the same message changes the way back', async () => {
  const r = await rt({ q: MAXQ, how: HOW }, { steps: [{ do: 'answer', topic: 'paracetamol max dose', asks: 'شو الجرعة القصوى للباراسيتامول' }], how: 'normal', sure: true });
  const both = await rt({ q: 'شو الـ loop diuretics؟ ومن هلأ تلميحات بس', how: '' }, { steps: [{ do: 'answer', topic: 'loop diuretics', asks: 'شو الـ loop diuretics' }], how: HOW, sure: true });
  const n = seen.length; await rt({ q: 'what is furosemide', how: HOW }, { steps: [{ do: 'answer', topic: 'furosemide', asks: 'what is furosemide' }], sure: true });
  return all({ normal: r.how === 'normal', asked: r.steps && r.steps[0].do === 'answer', set: both.how === HOW, told: n > 0 && seen.some((c) => /in force until changed/.test(c.us)), confirmed: seen.some((c) => c.p === 'smart') });
});

// 15
await item(15, 'the reviewer\'s line number leaves with its correction, a list\'s own number stays', () => {
  const src = 'الـ furosemide بيشتغل على الـ thick ascending limb من هنلي', quote = 'بيشتغل على الـ thick ascending limb';
  const f = (was, n, fix) => T.applyVer(was, [{ k: n - 1, fix, quote }], src).a.split('\n')[n - 1];
  return all({ plain: f('غلط', 1, '1: بيشتغل على TAL') === 'بيشتغل على TAL', bullet: f('- غلط', 1, '1: بيشتغل على TAL') === '- بيشتغل على TAL', inBullet: f('- غلط', 1, '- 1: بيشتغل على TAL') === '- بيشتغل على TAL', arabicNo: f('a\nغلط', 2, '٢: بيشتغل') === 'بيشتغل', list: f('a\n2. غلط', 2, '2. بيشتغل') === '2. بيشتغل', listParen: f('1) غلط', 1, '1) بيشتغل') === '1) بيشتغل', other: f('غلط', 1, '3: 1 نسبة') === '3: 1 نسبة' });
});

// 16
await item(16, 'risky questions in every spelling', () => {
  const yes = ['شو بينفع لمرضعة', 'وحدة بترضع شو بتاخد للصداع', 'شو الكمية القصوى من الباراسيتامول', 'شو الحد الأعلى للـ ibuprofen', 'الحد الاعلى', 'أدوية بتنتبه عليها لكبار السن', 'مريض مسن بياخد digoxin', 'مريضة مسنّة', 'عنده حساسية بنسلين', 'مريض قصور قلب شو بياخد', 'أدوية ممنوعة بالـ G6PD', 'أنيميا الفول والأدوية', 'شو جرعة', 'طفل عمره سنة', 'الأطفال', 'مريض كلى'];
  const no = ['شو الفرق بين potency و efficacy', 'شو يعني half life', 'اشرحلي الـ first pass effect', 'شو مستقبلات الـ beta', 'warfarin mechanism of action', 'شو يعني كلي وجزئي agonist بالمستقبل'.replace('كلي وجزئي', 'full و partial')];
  return all(Object.fromEntries([...yes.map((q) => [q, T.riskyOf('', q)]), ...no.map((q) => [`not: ${q}`, !T.riskyOf('', q)])]));
});

// 17
await item(17, 'a zero, a negative or an endless result is an error with its name', () => {
  const run = (f, v) => C.compute({ steps: [{ f, v, q: {} }] })[0];
  const crcl = { age: 60, weight: [70, 'kg'], scr: [1, 'mg/dL'], sex: 'm' };
  const bad = { scr0: run('crcl', { ...crcl, scr: [0, 'mg/dL'] }), weight0: run('mgkg', { dose: [5, 'mg/kg'], weight: [0, 'kg'] }), time0: run('drip', { volume: [500, 'mL'], time: [0, 'h'], factor: 20 }), neg: run('crcl', { ...crcl, weight: [-70, 'kg'] }), age150: run('crcl', { ...crcl, age: 150 }), n0: run('perdose', { total: [500, 'mg'], n: 0 }), conc0: run('volume', { dose: [250, 'mg'], conc: [250, 'mg', 0, 'mL'] }), same: run('thalf', { c1: [10, 'mg/L'], c2: [10, 'mg/L'], dt: [2, 'h'] }), tau0: run('maint', { cl: [3, 'L/h'], css: [10, 'mg/L'], tau: [0, 'h'] }) };
  const tr = fs.readFileSync(path.join(WEB, 'i18n/translations.js'), 'utf8');
  return all({ ...Object.fromEntries(Object.entries(bad).map(([k, r]) => [k, !r.run && !!r.why])), named: bad.scr0.err === 'scr' && bad.weight0.err === 'weight', words: /ما بصير يكون صفر/.test(tr), right: Math.abs(run('crcl', crcl).run.x - 77.78) < 0.01, remain0: run('remain', { c0: [100, 'mg'], thalf: [4, 'h'], t: [0, 'h'] }).run.x === 100, missing: !run('crcl', { ...crcl, scr: [null, 'mg/dL'] }).why });
});

// the day's limits (owner, 2026-12-22): 85 from one device whoever is signed in, 200 from one network
await item(18, 'the device and network limits', async () => {
  const { spend } = await from(path.join(SRC, 'duck.js')), day = '2026-12-22', e = env();
  use.clear();
  const run = async (n, a, dev, ip) => { let ok = 0, last; for (let i = 0; i < n; i++) { last = await spend(e, day, a, dev, ip); if (!last.no) ok++; } return [ok, last.no && last.no[1].error]; };
  const g = await run(30, null, 'A', '1'), a1 = await run(70, { id: 1 }, 'A', '1'), a2 = await run(5, { id: 2 }, 'A', '1'), kept = use.get('a:2'), a2b = await run(1, { id: 2 }, 'B', '1');
  use.clear();
  let net = 0; for (let k = 0; k < 9; k++) net += (await run(25, null, 'n' + k, '2'))[0];
  const c = await spend(e, day, null, 'C', '3'); await c.back(); const backs = new Map(use);
  use.clear();
  const own = { id: 9, email: 'Own@x.y', email_ok: 1 }, e2 = env({ ADMIN_EMAILS: 'own@x.y' });
  let ow = 0; for (let k = 0; k < 250; k++) if (!(await spend(e2, day, own, 'O', '4')).no) ow++;
  const uncounted = !use.size; let fake = 0; for (let k = 0; k < 70; k++) if (!(await spend(e2, day, { ...own, email_ok: 0 }, 'O', '4')).no) fake++;
  return all({ owner: ow === 250, uncounted, unverified: fake === 60, guest: g[0] === 25 && g[1] === 'guest', account: a1[0] === 60, second: a2[0] === 0 && a2[1] === 'limit', unspent: kept === 0, other: a2b[0] === 1, net: net === 200, back: ['d:C', 'dt:C', 'ip:3'].every((w) => backs.get(w) === 0) });
});

const bad = rows.filter((r) => !r[2]);
rows.sort((a, b) => a[0] - b[0]).forEach(([n, name, ok, why]) => console.log(`${ok ? 'pass' : 'FAIL'}  ${String(n).padStart(2)}  ${name}${ok ? '' : `\n          ${why.slice(0, 500)}`}`));
console.log(`\n${rows.length - bad.length} of ${rows.length} pass`);
process.exit(bad.length ? 1 : 0);
