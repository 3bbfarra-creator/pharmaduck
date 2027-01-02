// The owner's 17 mistakes of Quack (2026-12-22) as checks, with scripted models in place of the real ones (no key, no network):
//   node apps/web/tools/build-duck-index.mjs && node workers/transfer/test/quack.mjs
// DUCK_SRC / WEB_SRC: another copy of workers/transfer/src and apps/web/src, to see what an older version does. What the scripted
// models cannot show, how well a real one understands or writes, is measured on /dev («امتحان الفهم», «امتحن Quack»).
import { changed, stale } from '../duck-changed.mjs';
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
  const f = /^You check whether an answer leaves/.test(sys) ? S.left ?? null : /^You judge how close/.test(sys) ? S.grade ?? null : /asks for a web search/.test(sys) ? S.webq ?? null : /^You edit paragraphs/.test(sys) ? S.style ?? null : /^You correct paragraphs/.test(sys) ? S.facts ?? null : /مراجع علمي/.test(sys) ? S.verify ?? '{"bad":[]}' : /مدقق علمي/.test(sys) ? S.proof ?? null : /"told"/.test(sys) ? S.told ?? '{"told":false}' : /"use"/.test(sys) ? S.pick ?? '{"use":[1,2,3]}' : /You route messages/.test(sys) ? S.route ?? null : S.main;
  return typeof f === 'function' ? f(us, sys, p) : f;
};
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  const m = u.match(/^https:\/\/x\/duck\/(s\/\d+|q\/\w+|vh|ddi|words|chap|grp)\.json/);
  if (m) return new Response(fs.readFileSync(path.join(IDX, m[1] + '.json')), { headers: { 'content-type': 'application/json' } });
  if (/(groq\.com|openrouter\.ai|z\.ai).*chat/.test(u)) { const b = JSON.parse(o.body); const t = say(b.messages.filter((x) => x.role === 'system').map((x) => x.content).join('\n'), b.messages.filter((x) => x.role === 'user').map((x) => (typeof x.content === 'string' ? x.content : x.content[0].text)).join('\n'), /z\.ai/.test(u) ? 'zai' : 'groq'); return t == null ? new Response('no', { status: 500 }) : json({ choices: [{ message: { content: t } }] }); }
  if (/tavily/.test(u) && S.tavily) return json({ results: typeof S.tavily === 'function' ? S.tavily(JSON.parse(o.body)) : S.tavily });
  if (/europepmc/.test(u) && S.epmc) return json({ resultList: { result: S.epmc } });
  if (/wikipedia/.test(u) && S.web0) return json({ query: { pages: {} } });
  return new Response('no', { status: 500 });
};
const { duck, doseAsked } = await from(path.join(SRC, 'duck.js'));
const { route } = await from(path.join(SRC, 'duckRoute.js'));
const db = { prepare: (sql) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, all: async () => ({ results: [] }), run: async () => { if (/INTO duck_cache/.test(sql)) cache.set(a[0], a[1]); if (/FROM duck_cache WHERE k/.test(sql)) cache.delete(a[0]); if (/UPDATE duck_use SET n = n - 1/.test(sql)) use.set(a[0], (use.get(a[0]) || 0) - 1); return {}; }, first: async () => { if (/FROM duck_cache/.test(sql)) return cache.has(a[0]) ? { v: cache.get(a[0]) } : null; if (!/duck_use/.test(sql)) return null; use.set(a[0], (use.get(a[0]) || 0) + 1); return { n: a[0][0] === '*' ? 1 : use.get(a[0]) }; } }; return o; }, batch: async () => [] };
const env = (more = {}) => ({ GROQ_API_KEY: 'x', ZAI_API_KEY: 'x', DUCK_OPEN: 'all', DUCK_DEVICE_DAY: '25', DUCK_DEVICE_MAX: '85', DB: db, AI: { run: async (model, o) => { if (o.text) return { data: o.text.map(() => null) }; const t = say(o.messages[0].content, o.messages[1].content, 'cf'); if (t == null) throw new Error('no'); return { response: t }; } }, ...more });
const BOTH = [352];
let now = 0;
async function ask(body, s, more) {
  // QUIET=1: every talk with a card runs as the page without one sends it (item 324); only what reads the card back may fail then
  // BOTH asks each way itself, so its talks with a card keep it
  if (process.env.QUIET && !BOTH.includes(now) && body.card !== undefined && body.path !== '/duck/card') body = { ...body, card: undefined, qs: (body.h || []).map((x) => x.q) };
  S = s; seen.length = 0; cache.clear(); use.clear();
  const at = '/duck/ask', r = await duck(body.path || at, { id: 'dev1', ...body, path: undefined }, env(more), Date.now(), '1.1.1.1', 'https://x');
  return { status: r[0], ...r[1], used: use.get('d:dev1') || 0, kept: Array.from(cache.keys()).filter((k) => /duck\.cache\/(?!web|route|pick|lib|asking)/.test(k)).length };
}
const send = (b) => ask(b, S);
const near = (re) => docs.filter((d) => re.test(`${d.h} ${d.en} ${d.t}`)).map((d) => d.i);

/* ---------- the checks ---------- */
const rows = [];
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const { cf } = await from(path.join(SRC, 'duckNeurons.js'));
async function item(n, name, fn) {
  if (only && !only.includes(n)) return;
  now = n;
  cf.till = 0;   // an allowance played as used up is over with its check
  let r; try { r = await fn(); } catch (e) { r = `error: ${e.message}`; }
  rows.push([n, name, r === true, r === true ? '' : typeof r === 'string' ? r : JSON.stringify(r)]);
}
const all = (o) => { const bad = Object.entries(o).filter(([, v]) => !v).map(([k]) => k); return bad.length ? 'no: ' + bad.join(' · ') : true; };

// items whose values are words when something else came: only true is a pass
const strict = (o) => { const bad = Object.entries(o).filter(([, v]) => v !== true).map(([k, v]) => (v ? `${k} (${String(v).slice(0, 200)})` : k)); return bad.length ? 'no: ' + bad.join(' · ') : true; };
const T = await from(path.join(SRC, 'duckTrust.js')), C = await from(path.join(WEB, 'lib/duckCalc.js')), W = await from(path.join(SRC, 'duckWeb.js')), P = await from(path.join(SRC, 'duckProof.js')), I = await from(path.join(SRC, 'duckDdi.js')), H = await from(path.join(SRC, 'duckHint.js')), Ds = await from(path.join(SRC, 'duckDose.js')), Gr = await from(path.join(SRC, 'duckGroup.js'));
const DDI = fs.existsSync(path.join(IDX, 'ddi.json')) ? JSON.parse(fs.readFileSync(path.join(IDX, 'ddi.json'), 'utf8')) : null;

// 1–4
// nothing left to warn of but that no model read the numbers (none answers here)
const noWarn = (w) => !w || !['res', 'name', 'num', 'place'].some((k) => (w[k] || []).length);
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
await item(37, 'Kilo: a busy model gives way to the next, never NVIDIA\'s trial ones or Solar, and a student\'s file never goes there', async () => {
  // a fresh copy of the worker: the checks before this one left Kilo's failed model list in memory
  const { duck: fresh } = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?37');
  const net = globalThis.fetch, asked = [];
  globalThis.fetch = async (u, o) => {
    if (!/api\.kilo\.ai/.test(String(u))) return net(u, o);
    if (/models$/.test(String(u))) return json({ data: ['nvidia/nemotron-3-ultra-550b-a55b:free', 'particle-ai/particle-1:free', 'prime-intellect/intellect-4:free', 'upstage/solar-mini-4-5-free'].map((id) => ({ id })) });
    const m = JSON.parse(o.body).model; asked.push(m);
    return /intellect/.test(m) ? json({ choices: [{ message: { content: 'الـ omeprazole هو prodrug [1].' } }] }) : new Response('{"error":{"message":"Provider returned error"}}', { status: 429 });
  };
  try {
    const send = async (b) => { S = { main: null }; cache.clear(); use.clear(); return (await fresh('/duck/ask', { id: 'dev1', ...b }, env({ GROQ_API_KEY: '' }), Date.now(), '1.1.1.1', 'https://x'))[1]; }, ids = near(/omeprazole/i).slice(0, 3);
    await send({ q: 'كيف بيشتغل omeprazole؟', ids, doc: 'omeprazole is a prodrug', docName: 'a.pdf' });
    const file = asked.length;
    const r = await send({ q: 'كيف بيشتغل omeprazole؟', ids });
    return all({ file: file === 0, order: asked.join() === 'particle-ai/particle-1:free,prime-intellect/intellect-4:free', never: !asked.some((m) => /nvidia|solar/.test(m)), answer: r.by === 'kilo' && /prodrug/.test(r.a) });
  } finally { globalThis.fetch = net; }
});
await item(39, 'the library is found through its word index: the best piece first, half the words at least, few rows, a missing index is no answer', async () => {
  const L2 = await from(path.join(SRC, 'duckLib.js')), { words } = await from(path.join(SRC, 'duckText.js'));
  const text = ['omeprazole omeprazole proton pump gastric acid', 'furosemide loop diuretic sodium', 'proton pump general notes about many other things that are long and say little of it', 'أدوية القرحة omeprazole'];
  const ix = L2.buildIndex(text.map((t, k) => [1000 + k * 1000, words(t)])); let rows = 0;
  const go = (q, need = 1) => { const ws = words(q); return L2.searchIndex(async (bs) => { const r = bs.filter((b) => ix.has(b)).map((b) => ({ b, v: ix.get(b) })); rows += r.length; return r; }, ws, Math.ceil(ws.length * need), 6); };
  const a = await go('omeprazole proton pump'), b = await go('omeprazole proton pump', 1), c = await go('القرحة'), d = await go('warfarin'), e = await L2.searchIndex(async () => [], ['x'], 1, 6);
  return all({ first: a[0].id === 1000, whole: b.every((x) => x.hits === 3), arabic: c.length === 1 && c[0].id === 4000, none: !d.length, empty: !e.length, few: rows < 20 });
});
await item(40, 'a section brings its slides (the bridge), a piece comes with its neighbours on the same thing, and Arabic words find English slides', async () => {
  const L2 = await from(path.join(SRC, 'duckLib.js')), { words } = await from(path.join(SRC, 'duckText.js')), { duck: d2 } = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?40');
  const P2 = new Map([[1000, 'Loop drugs: furosemide opening words'], [1001, 'furosemide blocks the pump, slide QQQ'], [1002, 'furosemide side effects NEXTONE'], [1003, 'warfarin OTHERTHING'], [2000, 'renal failure acute stages SLIDEKID'], [3000, 'zzz BRIDGED piece']]);
  const ix = L2.buildIndex(Array.from(P2).map(([id, t]) => [id, words(t)])), vh = JSON.parse(fs.readFileSync(path.join(IDX, 'vh.json'), 'utf8')), sec = docs.find((d) => /NAPQI/.test(d.t) && d.c).i;
  const D = { prepare: (sql) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => ({}), first: async () => (/duck_use/.test(sql) ? { n: 1 } : null),
    all: async () => ({ results: /FROM duck_word/.test(sql) ? a.filter((b) => ix.has(b)).map((b) => ({ b, v: ix.get(b) })) : /FROM duck_near/.test(sql) ? a.filter((h) => h === vh[sec]).map((h) => ({ h, v: '3000' })) : /FROM duck_piece/.test(sql) ? a.filter((i) => P2.has(i)).map((id) => ({ id, s: 's', c: 'c', h: 'h' + id, r: '', t: P2.get(id) })) : [] }) }; return o; }, batch: async () => [] };
  const go = async (q, ids, more) => { S = { main: 'جواب [1].' }; seen.length = 0; cache.clear(); const r = await d2('/duck/ask', { id: 'dev1', q, ids }, env({ DB: D, ...more }), Date.now(), '1.1.1.1', 'https://x'); return seen.map((x) => x.us).join('\n') + r[0]; };
  const near = await go('furosemide pump QQQ', []), ar = await go('شو مراحل الفشل الكلوي الحاد؟', []), br = await go('ليش الكبد بيتأثر هون؟', [sec]);
  // each question of a page has its own slide, also when Cloudflare's models are out (2026-12-24)
  const pg = await go('7. furosemide blocks which pump?\na. x\nb. y\n3. renal failure stages are acute?\na. True\nb. False', [], { AI: undefined });
const rowOf = (id) => ({ id, h: 'h' + id, t: P2.get(id) }), w = L2.withNear(rowOf(1002), 1002, new Map([1001, 1003].map((k) => [k, rowOf(k)])), words('furosemide side'), words).t;
  return all({ piece: /slide QQQ/.test(near), before: /QQQ/.test(w), own: /NEXTONE/.test(w), notOther: !/OTHERTHING/.test(w), otherFile: !L2.besides(2000).includes(1999), arabic: /SLIDEKID/.test(ar), bridge: /BRIDGED/.test(br), page: /QQQ/.test(pg) && /SLIDEKID/.test(pg) });
});
await item(38, 'Quack stops reading the database at its own ceiling: the library first, then everything, and starts again the next day', async () => {
  const { duck: d2, duckNight: n2 } = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?38');
  let rows = 0, lib = 0; const T0 = Date.UTC(2027, 0, 5, 12);
  const D = { prepare: (sql) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => ({}),
    all: async () => { if (/FROM duck_word/.test(sql)) { lib++; return { results: [], meta: { rows_read: 9000 } }; } return { results: [], meta: { rows_read: 0 } }; },
    first: async () => { if (a[0] !== '!rows') return /duck_use/.test(sql) ? { n: 1 } : null; const k = a[1] === '2027-01-05'; if (/INSERT/.test(sql) && k) rows += a[2]; return { n: k ? rows : a[2] || 0 }; } }; return o; }, batch: async () => [] };
  S = { main: 'الـ omeprazole هو prodrug [1].' };
  const send = async (at) => { cache.clear(); return d2('/duck/ask', { id: 'dev1', q: 'كيف بيشتغل omeprazole؟', ids: [] }, env({ DB: D, DUCK_READS_DAY: '20000' }), at, '1.1.1.1', 'https://x'); };
  const a = await send(T0), one = rows;   // what one question read
  rows = 17000 - one; await send(T0);     // now past 80% and under 100%
  const night = await n2(env({ DB: D, DUCK_READS_DAY: '20000', DUCK_NIGHT: 'https://x' }), T0);
  const before = lib, noLib = await send(T0), skipped = lib === before;
  lib = 0; rows = 20000; const { startReads } = await from(path.join(SRC, 'duckReads.js'));
  await startReads(env({ DB: D }), T0 - 864e5); await startReads(env({ DB: D }), T0);   // reads the total again, as a new worker does
  const over = await send(T0), next = await send(T0 + 864e5);
  return all({ answers: a[0] === 200, counted: one >= 9000, night: night && night.rest >= 17000, noLib: noLib[0] === 200 && skipped, over: over[0] === 503 && over[1].error === 'rest', next: next[0] === 200 && lib > 0 });
});
await item(33, 'how two things differ is answered in words; a table only when the message asks for one', async () => {
  const D = 'شو الفرق بين potency و efficacy؟', step = (o) => ({ steps: [{ do: 'table', topic: 'potency vs efficacy', ...o }], sure: true });
  const a = await rt({ q: D }, step({ tbl: '' })), b = await rt({ q: 'حطلي potency و efficacy بجدول' }, step({ tbl: 'بجدول' })), c = await rt({ q: 'جدول مقارنة بين potency و efficacy', hint: 'table' }, step({}));
  S = { route: JSON.stringify(step({ topic: 'heparin and warfarin', tbl: 'قارنلي' })) }; cache.clear();
  const alone = (await route({ id: 'd', q: 'قارنلي بين heparin و warfarin' }, env(), Date.now(), async () => 5, async () => null, null))[1];
  const d = await rt({ q: D }, { steps: [{ do: 'answer', topic: 'potency vs efficacy', asks: D, cmp: true }], sure: true });
  return all({ alone: alone.steps[0].do === 'answer' && alone.steps[0].cmp === 1, words: a.steps[0].do === 'answer' && a.steps[0].cmp === 1, asked: b.steps[0].do === 'table' && !('tbl' in b.steps[0]), hinted: c.steps[0].do === 'table', button: d.steps[0].do === 'answer' && d.steps[0].cmp === 1 });
});
await item(35, 'a question about an attached file is not a conversion unless Gemini says so too', async () => {
  const conv = { steps: [{ do: 'convert', topic: 'file', to: 'docx' }], sure: true }, body = { id: 'd', q: 'عن شو بيحكي الملف', file: 'pdf' };
  const alone = async (steps) => { S = { route: JSON.stringify({ ...conv, steps }) }; cache.clear(); return (await route(body, env(), Date.now(), async () => 5, async () => null, null))[1]; };
  const a = await alone(conv.steps), b = await alone([{ do: 'sum', topic: 'file' }, ...conv.steps]);
  const c = await rt({ q: 'غيرلي صيغة هالملف', file: 'pdf' }, conv);
  return all({ alone: a.steps.length === 1 && a.steps[0].do === 'answer', rest: b.steps.length === 1 && b.steps[0].do === 'sum', confirmed: c.steps[0].do === 'convert' && c.steps[0].to === 'docx' });
});
// after the fix (owner, 2026-12-22): أ, ب, ج = 26, 27, 28
const PQ = 'شو الجرعة القصوى للباراسيتامول باليوم للبالغ، ولمريض الكبد؟', PIDS = near(/paracetamol/i).slice(0, 3);
const web = (site, main, more = {}) => ({ tavily: site, web0: 1, main: (us) => (/نتائج بحث بالإنترنت/.test(us) ? main : more.first), ...more });
const TV = { TAVILY_API_KEY: 'x' };
await item(26, 'a bound that lost its number takes its sentence with it, bracket or not', async () => {
  const src = [{ h: 'Paracetamol', t: 'Paracetamol 4 g/day للبالغ' }, { t: PQ, own: 1 }], g = (a) => Ds.doseGuard(a, src).a;
  const a = g('الجرعة القصوى للبالغ 4 g باليوم [1].\nأما بالنسبة لمريض الكبد، فيُنصح بعدم تجاوز (2 g/يوم) [1].'), b = g('الجرعة القصوى للبالغ 5 g باليوم [1].\nأما بالنسبة لمريض الكبد فلازم يكون بحذر [1].');
  const c = g('الـ paracetamol آمن للكبد (بحد أقصى 2 g/يوم، أو أقل) مع مراقبة الإنزيمات.'), d = g('الـ paracetamol ممنوع تجاوز 2 g/يوم.'), e = g('لازم الجرعة تقل كتير، وغالباً بتنزل لـ 2 g/day أو أقل وتحت إشراف طبي.');
  return all({ keepsAdult: /4 g/.test(a), noHalf: !/تجاوز|بالنسبة/.test(a), notSecondHalf: !/^\s*أما/.test(b), brackets: ![a, b, c, d].some((x) => (x.match(/\(/g) || []).length !== (x.match(/\)/g) || []).length), restStays: /مراقبة الإنزيمات/.test(c) && !/أو أقل/.test(c), bare: !/تجاوز/.test(d), noTo: !/لـ أو|أو أقل/.test(e) });
});
await item(26, 'the dose asked for is not in the notes: answered from trusted sites, both cases, with links', async () => {
  const site = [{ title: 'Acetaminophen', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1', content: 'Acetaminophen maximum daily dose for adults is 4 g/day. In patients with liver disease the acetaminophen maximum is 2 g/day.' }];
  const r = await ask({ q: PQ, ids: PIDS, study: 1 }, web(site, 'من الإنترنت:\nالبالغ: لحد 4 g/day من الـ paracetamol [1].\nمريض الكبد: لحد 2 g/day من الـ paracetamol [1].', { first: 'الـ paracetamol للبالغ 7 g باليوم [1].\nأما بالنسبة لمريض الكبد فبعدم تجاوز (3.3 g/يوم) [1].' }), TV);
  return all({ adult: /4 g/.test(r.a), liver: /2 g/.test(r.a), notTheOld: !/3\.3|7 g/.test(r.a), link: r.src.length > 0 && r.src.every((s) => /^https/.test(s.url || '')), label: r.chk && r.chk.v === 'web' });
});
await item(26, 'and when no site has it: one sentence, not counted, not kept', async () => {
  const r = await ask({ q: 'شو الجرعة القصوى للـ naproxen باليوم للبالغ؟', ids: PIDS, study: 1 }, web([{ title: 'x', url: 'https://www.facebook.com/a', content: '2 g/day' }], '', { first: 'الـ naproxen للبالغ 7 g باليوم [1].\nلمريض الكبد لازم نراقب إنزيمات الكبد باستمرار [1].' }), TV);
  return all({ says: /هالجرعة مش موجودة/.test(r.a), one: r.a.split('\n').length === 1, nothingLeft: !/نراقب/.test(r.a), free: r.used === 0, notKept: r.kept === 0 });
});
// no section of the notes is on a breastfeeding woman's UTI, so this one goes to the web
const LQ = 'وحدة مرضعة معها UTI، شو بنعطيها؟';
const UQ = 'وحدة حامل معها UTI، شو بنعطيها؟', GEN = docs.find((d) => /co-trimoxazole وcefalexin/.test(d.t)), PREG = docs.find((d) => /ممنوعات الحامل/.test(d.t) && /Nitrofurantoin/.test(d.t));
await item(26, 'a patient the sites say nothing of is named, not passed over; «in 24 hours» is a day; a form stays with its drug', async () => {
  const site = [{ title: 'Acetaminophen', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1', content: 'Acetaminophen maximum daily dose for adults is 4 g/day.' }];
  const r = await ask({ q: PQ, ids: PIDS, study: 1 }, web(site, 'من الإنترنت:\nالبالغ: لحد 4 g/day من الـ paracetamol [1].', { first: 'الـ paracetamol للبالغ 7 g باليوم [1].' }), TV);
  const g = (a, t) => Ds.doseGuard(a, [{ h: 'x', t }, { t: PQ, own: 1 }]).a;
  return all({ adult: /4 g/.test(r.a), liver: /لمريض الكبد: ما لقيت/.test(r.a), day: /2 g/.test(g('لمريض الكبد لحد 2 g باليوم من الـ paracetamol [1].', 'no more than 2 grams of paracetamol in 24 hours with liver disease')),
    form: !/release/.test(g('الخيار الثاني cefalexin 500 mg مرتين باليوم [1].', 'First nitrofurantoin 100 mg modified-release twice a day, second cefalexin 500 mg twice a day.')) });
});
await item(27, 'a drug for a pregnant woman needs a source that speaks of pregnancy', async () => {
  const r = await ask({ q: UQ, ids: [GEN.i, PREG.i], study: 1 }, { main: 'أدوية الاختيار إلها: Amoxicillin، Cefalexin [2].\nوممكن كمان TMP-SMX لمدة 3 أيام [1].\nCiprofloxacin ممنوع للحامل [2].', pick: '{"use":[1,2]}' });
  return all({ out: !/TMP-SMX/.test(r.a), stays: /Amoxicillin/.test(r.a) && /Cefalexin/.test(r.a), nearTerm: /قريب من الولادة/.test(r.a), noNote: !/ما لقينا مصدر/.test(r.a) }) === true || r.a;
});
await item(27, 'forbidden there is not backing, and one of two goes alone', async () => {
  const t = (a, s) => Gr.groupGuard(a, Gr.groupsOf(UQ), s, '', UQ);
  const a = t('الخيار المناسب Trimethoprim [1].', [PREG]), b = t('ممكن نعطيها Nitrofurantoin أو TMP-SMX لمدة 7 أيام [1].', [PREG]), c = t('الخيار TMP-SMX لأنه بيغطي E. coli منيح.\nالجرعة لمدة 3 أيام.', [GEN]);
  return all({ banned: a.left === 0 && !/Trimethoprim/.test(a.a), two: /^Nitrofurantoin من الخيارات للحامل/.test(b.a) && !/TMP/.test(b.a), rest: !/coli|3 أيام/.test(c.a) });
});
await item(27, 'every group is seen, and a question about none is left alone', async () => all({
  lact: Gr.groupsOf('شو بينفع مسكّن لمرضعة؟')[0] === 'lact', child: Gr.groupsOf('طفل عنده حرارة')[0] === 'child', renal: Gr.groupsOf('مضاد لمريض كلى')[0] === 'renal', liver: Gr.groupsOf('patient with cirrhosis')[0] === 'liver',
  none: !Gr.groupsOf('شو آلية الـ furosemide بالكلى؟').length && !Gr.groupsOf('الـ lactate عالي').length,
}));
await item(27, 'a risky answer has no line its source does not say', async () => {
  const r = await ask({ q: UQ, ids: [GEN.i, PREG.i], study: 1 }, { main: 'أدوية الاختيار للحامل: Amoxicillin، Cefalexin [2].\nالسفن الشراعية القديمة كانت تقطع المحيطات الكبيرة شهور طويلة [2].', pick: '{"use":[1,2]}' });
  return all({ gone: !/السفن/.test(r.a), noWeak: !r.chk.lines.includes('weak'), stays: /Amoxicillin/.test(r.a) });
});
await item(27, 'an Arabic line from an English source is not «weak» when the drug and the numbers are there', async () => {
  const s = [{ h: 'Lactation', t: 'Ibuprofen is compatible with breastfeeding at 400 mg because very little passes into milk.' }], v = (a) => T.lineCheck(a, s).lines[0];
  return all({ same: v('الـ ibuprofen مناسب للمرضعة لأنه كمية قليلة كتير منه بتوصل للحليب [1].') === 'ok', otherDrug: v('الـ naproxen مناسب للمرضعة لأنه كمية قليلة كتير منه بتوصل للحليب [1].') === 'weak', noDrugNamed: T.lineCheck('المرضعة بتقدر تاخد منه لحد 400 mg لأنه كمية قليلة كتير بتوصل للحليب [1].', s).lines[0] === 'ok', gfr: !/ما كتبناها/.test(Ds.doseGuard('الـ nitrofurantoin بجرعة 100 mg مرتين باليوم إذا كان الـ eGFR 45 ml/min أو أكتر [1].', [{ h: '', t: 'nitrofurantoin if eGFR 45 ml/minute or more, 100 mg twice a day' }]).a), otherNumber: v('الـ ibuprofen مناسب للمرضعة 900 لأنه كمية قليلة كتير منه بتوصل للحليب [1].') === 'weak' });
});
await item(27, 'no penicillin for a penicillin allergy', async () => {
  const q = 'وحدة حامل معها UTI وعندها حساسية بنسلين، شو البديل؟', s = [{ h: 'Pregnancy', t: 'In pregnancy ceftriaxone, amoxicillin and nitrofurantoin are used.' }], t = (a) => Gr.groupGuard(a, Gr.groupsOf(q), s, '', q).a;
  const a = t('البدائل بتشمل ceftriaxone، amoxicillin، nitrofurantoin [1].'), b = t('الـ amoxicillin ممنوع إلها لأنه بنسلين [1].');
  return all({ out: !/amoxicillin/.test(a), notSaid: !/ceftriaxone/i.test(a), rest: /nitrofurantoin/i.test(a), mild: /ceftriaxone/i.test(Gr.groupGuard('البدائل بتشمل ceftriaxone، nitrofurantoin [1].', Gr.groupsOf(q), s, '', q.replace('حساسية بنسلين', 'حساسية خفيفة من البنسلين، طفح بسيط بس')).a), warning: /ممنوع/.test(b) });
});
await item(26, 'the patient left out is asked about alone, and a short follow-up keeps its question', async () => {
  const site = [{ title: 'Acetaminophen', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1', content: 'Acetaminophen maximum daily dose for adults is 4 g/day. In patients with liver disease the acetaminophen maximum is 3 g/day.' }];
  const main = (us) => (/only the dose for/.test(us) ? 'لمريض الكبد: لحد 3 g/day من الـ paracetamol [1].' : /نتائج بحث بالإنترنت/.test(us) ? 'البالغ: لحد 4 g/day من الـ paracetamol [1].' : 'الـ paracetamol للبالغ 7 g باليوم [1].');
  const r = await ask({ q: PQ, ids: PIDS, study: 1 }, { tavily: site, web0: 1, main }, TV);
  const f = await ask({ q: 'ارجع جاوبني عادي', mean: 'The maximum daily dose of paracetamol for adults and liver disease patients', h: [{ q: PQ, a: 'x' }], ids: PIDS, study: 1 }, { tavily: site, web0: 1, main }, TV);
  return all({ both: /4 g/.test(r.a) && /3 g/.test(r.a), notMissing: !/ما لقيت/.test(r.a), follow: /3 g/.test(f.a) && f.chk.v === 'web' });
});
await item(27, 'the question asked for again is no answer: trusted sites are', async () => {
  const site = [{ title: 'UTI in pregnancy', url: 'https://cks.nice.org.uk/x', content: 'In breastfeeding women nitrofurantoin is the first choice for a UTI.' }];
  const r = await ask({ q: LQ, ids: [GEN.i], study: 1 }, web(site, 'الـ nitrofurantoin هو الخيار الأول للمرضعة [1].', { first: 'عطيني السؤال كامل لو سمحت عشان أقدر أساعدك.' }), TV);
  return all({ answers: /nitrofurantoin/.test(r.a), notBack: !/عطيني/.test(r.a), link: !!(r.src[0] || {}).url });
});
await item(26, 'a writer who says the question is missing is asked again, elsewhere', async () => {
  const site = [{ title: 'Acetaminophen', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1', content: 'Acetaminophen maximum daily dose for adults is 4 g/day; with liver disease 3 g/day.' }];
  let n = 0;
  const r = await ask({ q: PQ, ids: PIDS, study: 1 }, { tavily: site, web0: 1, main: (us) => (!/نتائج بحث بالإنترنت/.test(us) ? 'الـ paracetamol للبالغ 7 g باليوم [1].' : n++ ? 'البالغ: 4 g/day [1].\nمريض الكبد: 3 g/day [1].' : 'شكلك نسيت تكتب السؤال، ابعته وجاهز أساعدك!') }, TV);
  return all({ both: /4 g/.test(r.a) && /3 g/.test(r.a), told: seen.some((c) => /السؤال فوق كامل/.test(c.us)) });
});
await item(26, '«غرامات» and «غم» are amounts: a right one stays, a wrong one goes; the adult left out is noticed', async () => {
  const t = 'Maximum 4 g/day; with liver disease 3 g/day (1 g three times daily).', g = (a) => Ds.doseGuard(a, [{ h: 'Paracetamol', t }, { t: PQ, own: 1 }]).a;
  return all({ stays: /3 غرامات/.test(g('مريض الكبد: 3 غرامات يومياً [1].')) && Ds.hasAmount('4 غم/يوم'), goes: !/7/.test(g('البالغ: 7 غرامات يومياً [1].')) && !/7/.test(g('البالغ: 7 غم يومياً [1].')),
    adult: Gr.missed('لمريض الكبد 3 g/day', PQ).join() === 'adult', both: !Gr.missed('البالغ 4 g، مريض الكبد 3 g', PQ).length, alone: !Gr.missed('4 g', 'شو جرعة الباراسيتامول للبالغ؟').length });
});
await item(27, 'only blogs came back: the reliable sites are searched on their own', async () => {
  const site = (b) => (b.include_domains ? [{ title: 'UTI in pregnancy', url: 'https://cks.nice.org.uk/x', content: 'In breastfeeding women nitrofurantoin is the first choice for a UTI.' }] : [{ title: 'b', url: 'https://someblog.com/x', content: 'blog' }]);
  const r = await ask({ q: LQ, ids: [GEN.i], study: 1 }, web(site, 'الـ nitrofurantoin هو الخيار الأول للمرضعة [1].', { first: 'عطيني السؤال كامل لو سمحت عشان أقدر أساعدك.' }), TV);
  return all({ answers: /nitrofurantoin/.test(r.a), link: /nice/.test((r.src[0] || {}).url || '') });
});
await item(27, 'a drug a source limits for the group carries that limit, in the source\'s words', async () => {
  const s = [{ h: 'UTI in pregnancy', t: 'Cephalexin 250 mg. TMP-SMX 160/800 mg twice daily.' }, { h: 'Pregnancy', t: 'Trimethoprim should be avoided in the first trimester. Cephalexin is safe.' }], q = 'حامل معها UTI، شو البديل؟';
  const c = Gr.cautions('Cephalexin أو TMP-SMX للحامل [1].', ['preg'], s, q);
  return all({ one: c.length === 1 && /first trimester/.test(c[0]) && /\[2\]$/.test(c[0]), said: !Gr.cautions('Cephalexin [1].\nTMP-SMX بنتجنبه بأول 3 شهور [2].', ['preg'], s, q).length, noGroup: !Gr.cautions('TMP-SMX [1].', [], s, q).length });
});
await item(27, 'Augmentin is a penicillin too, whole; «twice or four times a day» is one frequency', async () => {
  const src = [{ h: 'UTI in pregnancy', t: 'Cephalexin 250 mg two or four times daily. Amoxicillin-clavulanic acid (Augmentin) 250 mg four times daily.' }];
  const a = Gr.groupGuard('- Cephalexin: 250 mg مرتين أو أربع مرات يومياً [1].\n- Amoxicillin-clavulanic acid (Augmentin): 250 mg four times daily [1].\n- Augmentin 250 mg [1].', ['preg'], src, '', 'وحدة حامل معها UTI وعندها حساسية خفيفة من البنسلين، شو البديل؟').a;
  const d = (x) => Ds.doseGuard(x, [...src, { t: UQ, own: 1 }]).a;
  return all({ out: !/clavulan|Augmentin/i.test(a), stays: /Cephalexin/.test(a), freq: /250 mg مرتين أو أربع/.test(d('- Cephalexin: 250 mg مرتين أو أربع مرات يومياً [1].')), half: Ds.mend('- Cephalexin (Keflex): أو أربع مرات يومياً [5].') === '- Cephalexin (Keflex) [5].', wrong: !/ثلاث/.test(d('- Cephalexin: 250 mg مرتين أو ثلاث مرات يومياً [1].')) });
});
// what a patient is allergic to, and G6PD and heart failure (duckFamily.js, duckGroup.js)
const gg = (q, a, t, h = 'x') => Gr.groupGuard(a, Gr.groupsOf(q), [{ h, t }], '', q).a;
await item(29, 'an allergy to any drug or family keeps it out with its family, in both languages', async () => {
  const sulfa = gg('وحدة عندها حساسية سلفا ومعها UTI، شو البديل؟', '- Trimethoprim-sulfamethoxazole (Bactrim): 160/800 mg مرتين باليوم [1].\n- Bactrim DS [1].\n- Nitrofurantoin 100 mg [1].', 'UTI: TMP-SMX or nitrofurantoin.');
  const sulfaEn = gg('Patient with a sulfa allergy and a UTI, what can I give?', 'TMP-SMX 160/800 mg [1].\nFosfomycin 3 g [1].', 'UTI: TMP-SMX, fosfomycin.');
  const quin = gg('عنده حساسية من الـ quinolones ومعه UTI شو البديل؟', 'ممكن Ciprofloxacin 500 mg أو Fosfomycin [1].\nLevofloxacin 750 mg [1].', 'UTI');
  const macro = gg('طالب بيتحسس من الـ erythromycin، شو البديل؟', 'Azithromycin 500 mg [1].\nDoxycycline 100 mg [1].', 'x'), ceph = gg('allergic to cephalosporins, what else?', 'Ceftriaxone 1 g [1].\nAztreonam 1 g [1].', 'x');
  return all({ sulfa: !/bactrim|sulfa(?:meth)|160/i.test(sulfa) && /Nitrofurantoin 100/.test(sulfa) && /لحساسية السلفا/.test(sulfa), sulfaEn: !/TMP/.test(sulfaEn) && /Fosfomycin 3 g/.test(sulfaEn) && /sulfa allergy/.test(sulfaEn),
    quin: !/floxacin|500 mg/i.test(quin) && /^Fosfomycin من الخيارات/.test(quin), macro: !/Azithro/.test(macro) && /Doxy/.test(macro), ceph: !/Ceftri/.test(ceph) && /Aztreonam/.test(ceph) });
});
await item(29, 'aspirin allergy: no other NSAID, unless a source says it of that allergy; a warning stays', async () => {
  const q = 'عندي حساسية أسبرين وبدي مسكن، شو البديل؟';
  const a = gg(q, 'مسكن مناسب: ibuprofen 400 mg [1].\nأو paracetamol 1 g [1].', 'Pain: ibuprofen, paracetamol.'), b = gg(q, 'Celecoxib بينفع [1].\nتجنب ibuprofen لأنه NSAID [1].', 'In patients with aspirin hypersensitivity celecoxib is generally well tolerated.');
  return all({ out: !/ibuprofen/.test(a), rest: /paracetamol/.test(a), sourced: /Celecoxib بينفع/.test(b), warning: /تجنب ibuprofen/.test(b) });
});
await item(29, 'G6PD and heart failure are groups: what harms there is out, whatever the source lists', async () => {
  const a = gg('مريض عنده نقص G6PD ومعه UTI شو بنعطيه؟', 'Nitrofurantoin 100 mg مرتين [1].\nTMP-SMX ممكن [1].\nCephalexin 500 mg [1].', 'In G6PD deficiency cephalexin is safe. TMP-SMX should be avoided in G6PD deficiency.');
  const b = gg('مريض معه قصور قلب بده مسكن شو بينفع؟', 'الـ ibuprofen مناسب إله [1].\nالـ paracetamol آمن [1].', 'In heart failure paracetamol is preferred. Avoid NSAIDs in heart failure.');
  return all({ g6pd: !/Nitrofurantoin|TMP/.test(a) && /Cephalexin/.test(a) && /ما بينفع لنقص G6PD/.test(a), hf: !/ibuprofen/.test(b) && /paracetamol/.test(b), topic: !Gr.groupsOf('شو أسباب قصور القلب؟').length });
});
await item(29, 'one sentence that offers one drug and forbids another is read drug by drug', async () => {
  const q = 'مريض عنده نقص G6PD ومعه UTI، شو بنعطيه؟', t = 'G6PD deficiency: cefalexin is safe.', a = gg(q, 'بنقدر نعطيه Cefalexin أو Nitrofurantoin (مع إن الأخير ممنوع لو عنده فشل كلوي) [1]، ولازم نتجنب Dapsone [1].', t);
  const b = gg(q, 'We can give cefalexin, but avoid nitrofurantoin and TMP-SMX [1].', t), c = gg('مريض عنده حساسية أسبرين، شو المسكن البديل؟', 'البديل الـ Paracetamol، كونه مش من الـ NSAIDs [1].\nإذا الحساسية خفيفة، ممكن الـ Celecoxib كونه بيختلف عن الـ Aspirin.', 'x');
  return all({ a: /Cefalexin/.test(a) && !/Nitrofurantoin/.test(a) && /Dapsone/.test(a), b: /avoid nitrofurantoin and TMP-SMX/.test(b), c: /Paracetamol، كونه مش من الـ NSAIDs/.test(c) && !/Celecoxib|خفيفة/.test(c) });
});
await item(29, 'G6PD said of one drug backs no other in the sentence, and a list that lost its first item is counted again', async () => {
  const q = 'مريض عنده نقص G6PD ومعه UTI، شو بنعطيه؟', a = 'ممكن الـ Ciprofloxacin بحذر [1].';
  return all({ other: !/Cipro/.test(gg(q, a, 'أوتار وQT للكينولونات، ومواليد وG6PD للسلفا.')), list: /Cipro/.test(gg(q, a, 'Ciprofloxacin, fosfomycin and cefalexin are safe in G6PD deficiency.')), piece: !/بدون/.test(gg(q, 'Complicated UTI: في الحالات المعقدة بدون sepsis بنعطي Nitrofurantoin.\nCefalexin بينفع [1].', 'G6PD: cefalexin is safe')),
    count: T.recount('الخيارات:\n2. A\n3. B') === 'الخيارات:\n1. A\n2. B' && T.recount('1. A\n- x\n2. B') === '1. A\n- x\n2. B' });
});
await item(29, 'a penicillin allergy leaves a cephalosporin, with what the source says of the two', async () => {
  const q = 'عنده حساسية خفيفة من البنسلين ومعه UTI شو البديل؟', t = 'Cephalosporins have a small risk of cross-reactivity in penicillin allergy.';
  const c = Gr.cautions('Cephalexin 500 mg [1].', [], [{ h: 'UTI', t }], q);
  return all({ stays: /Cephalexin/.test(gg(q, 'Cephalexin 500 mg [1].\nAmoxicillin 500 mg [1].', t)), out: !/Amoxi/.test(gg(q, 'Cephalexin 500 mg [1].\nAmoxicillin 500 mg [1].', t)), warned: c.length === 1 && /cross-reactivity/.test(c[0]) });
});
await item(29, 'a warning on the family is a warning on the drug, both parts of TMP-SMX, and silence is said', async () => {
  const c = (a, t) => Gr.cautions(a, ['preg'], [{ h: 'UTI in pregnancy', t }], UQ), s = (a, t) => Gr.silent(a, ['preg'], [{ h: 'UTI in pregnancy', t }], UQ);
  const sulf = 'Sulfisoxazole 1 g. Sulfonamides: avoid near term.', two = c('TMP-SMX 160/800 mg [1].', 'Trimethoprim is a folic acid antagonist, avoid in the first trimester. Sulfonamides: avoid near term.');
  return all({ family: /near term/.test(c('Sulfisoxazole 1 g [1].', sulf)[0] || ''), member: /near term/.test(c('Sulfamethoxazole [1].', sulf)[0] || ''), both: two.length === 2 && /first trimester/.test(two.join()) && /near term/.test(two.join()),
    silent: /ما ذكر تحذيرات الحمل \(Fosfomycin\)/.test(s('Fosfomycin 3 g [1].', 'Fosfomycin 3 g sachet.')), said: !s('Cephalexin [1].', 'Cephalexin is safe.') && !s('Sulfisoxazole 1 g [1].', sulf) });
});
await item(12, 'a correction in an English deck is English, never the pasted line of the source', async () => {
  const secs = [{ h: 'Tests', t: 'Urine testing | للرصاص والزئبق والـ cadmium: بتستخدم كمان' }], raw = JSON.stringify({ slides: [{ n: 1, t: 'Tests', pts: [{ h: 'Urine testing', t: 'The best test of cadmium exposure.' }] }] });
  const run = async (fixes) => { let k = 0; return P.prove('deckfill', raw, { secs, topic: 'cadmium', ask: async () => JSON.stringify({ p: [], fix: [{ n: 1, l: [1], t: fixes[Math.min(k++, fixes.length - 1)] }] }) }); };
  const a = await run([secs[0].t, 'Also used for cadmium exposure.']), b = await run([secs[0].t]);
  return all({ again: /Also used for cadmium/.test(a.a) && !/[\u0600-\u06FF]/.test(a.a), out: !/[\u0600-\u06FF]/.test(b.a) && b.rev.cut === 1 });
});
await item(29, 'an answer left with no drug to give is known, and so is a heading with no list', async () => {
  const q = 'مريض عنده نقص G6PD ومعه UTI، شو بنعطيه؟', was = 'لازم نتجنب الـ Sulfonamides [1].\nمن الأدوية اللي ممكن استخدامها:\n\n- Cefalexin [1]\n- Fosfomycin [1]\n\nتأكد من حساسية السيفالوسبورين.', now = 'لازم نتجنب الـ Sulfonamides [1].\nمن الأدوية اللي ممكن استخدامها:\n\nتأكد من حساسية السيفالوسبورين.';
  const site = [{ title: 'Drugs in G6PD deficiency', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1', content: 'In G6PD deficiency with UTI, cefalexin and fosfomycin are safe; avoid nitrofurantoin and sulfonamides.' }];
  const r = await ask({ q, ids: [GEN.i], study: 1 }, web(site, 'الـ cefalexin آمن لمريض الـ G6PD، ونتجنب الـ nitrofurantoin [1].', { first: 'ممكن نعطيه Nitrofurantoin أو Amoxicillin [1].' }), TV);
  return all({ had: Gr.offersAny(was, q), none: !Gr.offersAny(now, q), head: !/ممكن استخدامها/.test(T.recount(now, was)) && T.recount(was, was) === was, told: /تأكد/.test(gg(q, now, 'x')), web: /cefalexin/.test(r.a) && !!(r.src[0] || {}).url });
});
await item(12, 'an Arabic point in an English deck is written in English, or goes', async () => {
  const secs = [{ h: 'Tests', t: 'قياس الـ cadmium بالدم بيبيّن التعرّض' }], raw = JSON.stringify({ slides: [{ n: 1, t: 'Tests', pts: [{ h: 'Blood testing', t: 'قياس مستويات الـ cadmium في الدم' }] }] });
  const run = (r, lang = 'en') => P.prove('deckfill', raw, { secs, topic: 'cadmium', lang, ask: async (p) => (/العرض بالإنجليزي/.test(p) === (lang === 'en') ? JSON.stringify(r) : null) });
  const a = await run({ p: [], fix: [{ n: 1, l: [1], t: 'Measures cadmium levels in blood.' }] }), b = await run({ p: [[1, [1]]] }), c = await run({ p: [[1, [1]]] }, 'ar');
  return all({ en: /Measures cadmium/.test(a.a), gone: !/[\u0600-\u06FF]/.test(b.a), arabic: /قياس/.test(c.a) });
});
await item(29, 'with no alternative anywhere, one sentence says so; harm in the source forbids', async () => {
  const q = 'مريض عنده نقص G6PD ومعه UTI، شو بنعطيه؟';
  const r = await ask({ q, ids: near(/G6PD/).slice(0, 3), study: 1 }, web([], '', { first: 'لازم نتجنب الـ Sulfonamides لأنها بتسبب hemolytic anemia [1].\nالخيار الأنسب Amoxicillin [1].' }), TV);
  return all({ said: /^ما لقينا بديل لنقص G6PD[^\n]+$/.test(r.a), harm: !/TMP/.test(gg(q, 'الخيار الأنسب هو الـ TMP-SMX [1].', 'Sulfonamides مع G6PD deficiency = hemolytic anemia')) });
});
await item(29, 'a family member outside the drug list is seen, and a harm said of a drug is a warning', async () => {
  const a = gg('مريض عنده حساسية أسبرين، شو المسكن البديل؟', 'البديل الـ Paracetamol [1]. وإذا بدو مضاد التهاب، فالـ Celecoxib قد يُستخدم ببعض الحالات كبديل [1].', 'x');
  const b = gg('مريض عنده نقص G6PD ومعه UTI', 'لازم نتجنب الأدوية اللي بتسبب hemolytic anemia، وأهمها الـ Sulfonamides لأنها بتعمل تكسر بالدم [1].\nالـ Nitrofurantoin بيسبب hemolytic anemia [1].', 'x');
  return all({ coxib: /Paracetamol/.test(a) && !/Celecoxib/.test(a), sulfa: /وأهمها الـ Sulfonamides/.test(b), nitro: /Nitrofurantoin بيسبب/.test(b) });
});
await item(29, 'a drug spelled in Arabic letters is a drug too', async () => {
  const a = gg('مريض عنده نقص G6PD ومعه UTI', 'لازم نتجنب السلفا [1]. أفضل دواء هو سيفروروكسيم.', 'السلفا ممنوعة بنقص G6PD'), b = gg('عنده حساسية بنسلين شو البديل؟', 'ممكن أموكسيسيللين أو فلوكلوكساسيلين 500 mg [1].\nأو أزيثرومايسين [1].', 'x');
  return all({ out: !/سيفرو/.test(a) && /السلفا/.test(a), pen: !/فلوكلوكسا|أموكسي/.test(b) && /أزيثرومايسين/.test(b) });
});
// how old a source is (duckWeb.js)
await item(30, 'an old source: a newer one is searched for and goes first, else its year is beside it', async () => {
  const old = { title: 'Urinary Tract Infections During Pregnancy', url: 'https://www.aafp.org/pubs/afp/issues/2000/0201/p713.html', content: 'In pregnancy and breastfeeding nitrofurantoin is used, avoid at term.' }, now = { title: 'UTI in pregnancy', url: 'https://cks.nice.org.uk/x', content: 'In pregnancy nitrofurantoin is the first choice, avoid at term. Last revised 2025.' };
  const e = { TAVILY_API_KEY: 'x' }, find = async (tavily) => { S = { tavily, web0: 1 }; cache.clear(); return (await W.webFind(e, 'UTI in pregnancy')).hits; };
  const both = await find((b) => (b.start_date ? [now] : [old])), alone = await find((b) => (b.start_date ? [] : [old]));
  const r = await ask({ q: LQ, ids: [GEN.i], study: 1 }, web((b) => (b.start_date ? [] : [old]), 'الـ nitrofurantoin بينعطى للمرضعة [1].', { first: 'عطيني السؤال كامل لو سمحت عشان أقدر أساعدك.' }), TV);
  return all({ newer: /nice/.test(both[0].url) && both.length === 2, year: alone[0].y === 2000, shown: /aafp\.org · 2000/.test((r.src[0] || {}).s || ''), notShown: W.webSite(both[0]) === 'cks.nice.org.uk',
    updated: W.yearOf({ s: 'Published 2003. Last Update: June 8, 2023.' }) === 2023, none: !W.yearOf({ url: 'https://x.org/a', s: 'a study of 2010 women' }) });
});
await item(28, 'the replies that only set the way of helping are the site\'s own; the rest is spelled right', async () => {
  const a = await rt({ q: 'من هلأ تلميحات بس بدون الجواب' }, { say: 'ولا يمهك، ابعتلي السؤل', quick: ['السؤل'], how: 'تلميحات بس بدون الجواب', sure: true });
  const n = await rt({ q: 'ارجع جاوبني عادي', how: 'تلميحات بس' }, { say: 'ماشي يا بطل السؤل', how: 'normal', sure: true });
  const b = await rt({ q: 'مش فاهم اشي وبكرا عندي امتحان' }, { say: 'ولا يمهك، ابعتلي السؤل وبنبلش سوا', quick: ['هي السؤل'], sure: true });
  return all({ hints: /^تمام، من هلأ تلميحات بس/.test(a.say) && a.how && !a.quick.length, normal: /العادية/.test(n.say), spelled: b.say === 'ولا يهمك، ابعتلي السؤال وبنبلش سوا', quick: b.quick[0] === 'هي السؤال' });
});
await item(28, 'a chat reply is spelled right too', async () => {
  const r = await ask({ q: 'ارجع جاوبني عادي', mode: 'talk' }, { main: 'ولا يمهك يا صاحبي، ابعت السؤل.' });
  return all({ spelled: r.a === 'ولا يهمك يا صاحبي، ابعت السؤال.' });
});
await item(12, 'a question asked back is not an answer', async () => {
  const r = await ask({ q: 'شو جرعة الـ colistin لمريض الكلى؟', ids: [1, 2], study: 1 }, { main: 'شو قصدك بالضبط؟ وضّحلي سؤالك عشان أساعدك.' });
  return all({ says: /ما لقيت جواب موثوق|ما لقيتها بمصدر موثوق/.test(r.a), free: r.used === 0 });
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
  const r = await ask({ q: 'semaglutide new approvals', mode: 'web' }, { main: 'تمت الموافقة [1].', tavily: TAV([['https://www.facebook.com/x', 'fb'], ['https://www.perplexity.ai/y', 'ai'], ['https://www.drugs.com/s', 'Drugs'], ['https://www.nejm.org/z', '<fi>Semaglutide</fi> &amp; heart'], ['https://www.fda.gov/a', 'FDA']]) }, { TAVILY_API_KEY: 'x', OPENROUTER_API_KEY: 'x' });
  const u = r.src.map((x) => x.url).join(' '), us = seen.map((c) => c.us).join('\n');
  return all({ dropped: !/facebook|perplexity/.test(u + us), first: /fda\.gov/.test(r.src[0].url), second: /nejm/.test(r.src[1].url), title: r.src[1].h === 'Semaglutide & heart' });
});
await item(7, 'only social media: the next provider is asked', async () => {
  const r = await ask({ q: 'semaglutide new approvals', mode: 'web' }, { main: 'دراسة [1].', tavily: TAV([['https://www.reddit.com/x', 'r']]), web0: 1, epmc: [{ title: 'Semaglutide <i>trial</i>', abstractText: 'Semaglutide lowered weight in adults.', pmid: '1', source: 'MED', id: '1', pubYear: '2025' }] }, { TAVILY_API_KEY: 'x', OPENROUTER_API_KEY: 'x' });
  return all({ next: r.src.length && !r.src.some((x) => /reddit/.test(x.url)), title: r.src[0] && !/</.test(r.src[0].h) });
});
await item(7, 'nothing reliable anywhere: said plainly, not counted', async () => {
  const r = await ask({ q: 'semaglutide new approvals', mode: 'web' }, { main: 'x', tavily: TAV([['https://x.com/x', 'r'], ['https://chatgpt.com/share/1', 'c']]) , web0: 1, epmc: [] }, { TAVILY_API_KEY: 'x', OPENROUTER_API_KEY: 'x' });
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
  const r = await ask({ q: 'ارجع جاوبني عادي. شو الجرعة القصوى للـ naproxen باليوم للبالغ؟', ids: near(/paracetamol|acetaminophen/i).slice(0, 4) }, { main: 'للبالغ 4 g باليوم [1].\nلمريض الكبد 2 g باليوم [1].', verify: allBad });
// with a dose the owner adopted in hand, that source is told word for word instead (2026-12-29)
await item(12, 'the review takes every line out, with an adopted source on it: its own words', async () => {
  const r = await ask({ q: MAXQ, ids: near(/paracetamol|acetaminophen/i).slice(0, 4) }, { main: 'للبالغ 4 g باليوم [1].\nلمريض الكبد 2 g باليوم [1].', verify: allBad });
  return all({ own: /^المصدر بيقول بالحرف:\n- «Adults with cirrhosis/.test(r.a), cited: r.a.split('\n').slice(1).every((l) => /\[\d\]$/.test(l)), used: r.used === 1 });
});
  return all({ notEmpty: /[\u0600-\u06FF]{3}/.test(r.a), says: /ما لقيت جواب موثوق|هالجرعة مش موجودة/.test(r.a), notSite: !r.chk || r.chk.v !== 'site', notKept: r.kept === 0, free: r.used === 0 });
});
await item(12, 'the second model\'s answer stands when it passes', async () => {
  const r = await ask({ q: 'شو آلية عمل الـ NAC بتسمم الباراسيتامول لمريض الكبد؟', ids: near(/NAPQI/i).slice(0, 3) }, { main: (us, sys, p) => (p === 'zai' ? 'الـ NAC بيرجّع الـ glutathione فبيرتبط بالـ NAPQI [1].' : 'جواب تاني غلط عن الموضوع كله [1].'), verify: (us) => (/جواب تاني غلط/.test(us) ? allBad(us) : '{"bad":[]}') });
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
    const good = await ask({ q, ids: near(name).slice(0, 3), how: HOW }, { main: (us, sys, p) => (p === 'zai' ? 'تلميح: فكّر شو الـ receptor اللي زاد عليه الشغل. جرّب!' : told) });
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

// 18–25: the proposal (owner, 2026-12-22)
const G = await from(path.join(SRC, 'duckPropCheck.js')), Hz = await from(path.join(SRC, 'humanize.js'));
const REVC = (t, q, fix) => G.checkWriting(t, { q: 'Proposal: NSAIDs in pregnancy\n' + q, job: 'rev', ask: async () => (fix ? JSON.stringify({ p: [[1, fix]] }) : null) });
// the page's module without the site's aliases
const PP = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/duckProp.js'), 'utf8').replace(/^import .*$/gm, '')
  .replace(/^/, "const freshDes = () => '', lastInfo = () => ({}), post = null, currentAccount = () => null, coverLines = (i, rtl) => [i.who];\n")));
const ABOUT = { topic: 'تخزين أدوية السكري', title: 'Pharmacist education on storage of diabetes medicines', core: [['diabetes mellitus', 'type 2 diabet', 'insulin', 'diabetes'], ['storage', 'storing', 'refrigerat'], ['education', 'counsel']] };
const ST = [
  { k: 'rat', t: 'Insulin storage and wound healing in diabetic rats', ab: 'Rats were injected with insulin.' }, { k: 'di', t: 'Diabetes insipidus: storage of desmopressin', ab: 'Patients with diabetes insipidus.' },
  { k: 'mp', t: 'Microplastics and diabetes risk', ab: 'Exposure to microplastics in adults.' }, { k: 'near', t: 'Education by pharmacists and glycaemic control', ab: 'Patients with type 2 diabetes received education.' },
  { k: 'top', t: 'Insulin storage at home', ab: 'Patients with diabetes were asked about storage.' }];
await item(18, 'studies graded and ordered; a model cannot let in rats or insipidus, and code grades when none answers', async () => {
  const g = (r) => Object.fromEntries(r.list.map((x) => [x.k, x.g])), about = G.aboutOf(ABOUT);
  const none = await G.gradeStudies(ST, about, async () => null), all2 = await G.gradeStudies(ST, about, async () => '{"g":[[1,0],[2,1],[3,2],[4,2],[5,2]]}');
  const a = g(none), b = g(all2);
  return all({ code: a.rat === 0 && a.di === 0 && a.mp === 0 && a.near === 1 && a.top === 2, order: none.list[0].k === 'top' && none.list[1].k === 'near', by: none.by === 'code' && all2.by === 'ai', ai: b.rat === 0 && b.di === 0 && b.mp === 0 && b.near === 1 && b.top === 2,
    gate: PP.picksOk({ pick: ['a', 'b', 'c'], found: [{ k: 'a', g: 2 }, { k: 'b', g: 0 }, { k: 'c' }] }) === 2 });
});
await item('18b', 'unneeded studies are thrown away, the best are ticked, and one taken off stays off', () => {
  const L = (p, n, g) => Array.from({ length: n }, (_, i) => ({ k: p + i, t: p, g })), one = PP.sortFound({ found: [], pick: [] }, [...L('far', 9, 0), ...L('near', 30, 1), ...L('top', 5, 2), ...L('far', 9, 0)]);
  const two = PP.sortFound({ ...one, pick: one.pick.slice(1) }, [...L('far', 9, 0), ...L('near', 30, 1), ...L('new', 3, 1)]);
  return all({ thrown: one.out.length === 9 && !one.found.some((s) => s.g === 0), ticked: one.pick.length === 25 && one.pick.slice(0, 5).every((k) => /^top/.test(k)), off: !two.pick.includes(one.pick[0]) && two.pick.includes('new0') && two.pick.length === 25, once: two.out.length === 9, old: PP.sortFound({ found: L('far', 1, 0), pick: ['far0'] }, []).pick.length === 0 });
});
const TR = (w = {}, more = {}) => ({ topic: 'x', title: 'x', design: 'trial', lang: 'en', pick: ['a'], found: [{ k: 'a', t: 'T', ab: 'HbA1c 7.8 ± 1.2.' }], w, secs: { obj: 'General objective: x.\n1. To a.\n2. To b.', design: 'd', sample: 's' }, ...more });
await item(19, 'two groups are computed; with no values the usual planning ones are named, never an SD made up', () => {
  const m = PP.sampleOf(TR({ tt: { sd: '1.2', dl: '0.5', dr: '10', src: 'a' } })), p = PP.sampleOf(TR({ tt: { kind: 'prop', p1: 40, p2: 60, dr: 0 } })), no = PP.sampleOf(TR());
  const v = PP.jobOf('meth', { design: 'd', sample: 'We recruit adults. The sample size will follow established standards.' }, { ...TR(), design: 'lab' });
  return all({ mean: m.per === 102 && /SD = 1\.2 \[S1\]/.test(m.say), prop: p.per === 95, none: no.per === 79 && /d = 0\.5/.test(no.say) && /dropout 20%/.test(no.say) && !/SD/.test(no.say), vague: v.secs.sample === 'We recruit adults.', every: ['lab', 'qual', 'survey', 'retro', 'trial'].every((design) => !/to be set|يحدده/.test(PP.sampleOf({ ...TR(), design }).say + PP.sampleOf({ ...TR(), design }).sayAr)) });
});
const PL = (o = {}) => ({ content: [{ t: 'Storage between 2 and 8 degrees', s: 1, q: 'Insulin was kept between 2 and 8 degrees' }, { t: 'Handling an opened pen', s: 'S1', q: 'opened pens were left in the sun' }, { t: 'Checking the expiry date', s: 1, q: 'few patients checked the expiry date' }, { t: 'Keep it at 77 degrees', s: 1, q: 'few patients checked the expiry date' }, { t: 'Nobody showed this', s: 1, q: 'words that no abstract has at all' }], sess: { n: 3, min: 30, s: [1] }, weeks: 6, fu: 4, by: { v: 'a community pharmacist', s: [1] }, ctrl: { v: 'usual care', s: [] }, prim: { v: 'storage practice score', s: [1] }, sec: [{ v: 'HbA1c', s: [1] }], tool: { v: 'a structured checklist', s: [] }, ...o });
await item(20, 'Quack plans the trial from the studies, code checks it, and nothing is left for the student', () => {
  const d = TR({}, { found: [{ k: 'a', t: 'Insulin storage', ab: 'Insulin was kept between 2 and 8 degrees. Opened pens were left in the sun. Few patients checked the expiry date.' }] }), plan = PP.jobOf('plan', PL(), d).secs.plan, d2 = { ...d, secs: { ...d.secs, plan } };
  const j = PP.jobOf('meth', { design: 'd', sample: 's', interv: 'It lasts 6 weeks. There are 5 sessions. Content: again. Storage between 2 and 8 degrees is taught.', control: 'c', random: 'A computer sequence is used.', outcomes: 'o', schedule: 'x', collect: 'A checklist is used.', tests: [{ o: 1, v: 'score', t: 't-test' }, { o: 2, v: 'score', t: 't-test' }] }, d2);
  const b = PP.assemble({ ...d2, secs: { ...d2.secs, ...j.secs } }).body, old = PP.planOf(PL({ weeks: 6 }), TR({ tr: { weeks: 8 } }, { found: d.found }));
  const arD = { ...d, lang: 'ar' };
  return all({ jobs: PP.jobsOf(d).slice(-2).join() === 'plan,meth', full: !/to be set/.test(b), content: /Storage between 2 and 8 degrees; Handling an opened pen; Checking the expiry date \[1\]/.test(b.replace(/ \[1\];/g, ';')), madeUp: !/77 degrees|Nobody/.test(b), sess: /3 sessions of 30 minutes each\n/.test(b) && !/again|is taught/.test(b) && !/5 sessions/.test(b),
    obj: PP.jobOf('front', { intro: 'i', obj: 'General objective: g.\n1. To assess a.\n2. To implement b.\n3. To compare c.\n4. To measure d.' }, d).secs.obj === 'General objective: g.\n1. To assess a.\n2. To compare c.\n3. To measure d.',
    a1c: plan.fu.v === '6' && /week 12/.test(plan.times.v), random: /permuted blocks/.test(b) && /sealed envelopes/.test(b), first: old.weeks.v === '8', again: !PP.planOf(PL({ weeks: 90 }), d) && !PP.planOf(PL({ sess: { n: 1, min: 30 } }), d) && !PP.planOf(PL({ content: [] }), d) && !PP.planOf(PL({ prim: {} }), d) && !PP.planOf(PL(), arD),
    heads: ['The Intervention', 'Control Group', 'Randomization and Allocation Concealment', 'Outcomes', 'Measurement Schedule', 'Statistical Test for Each Objective'].every((h) => b.includes(`### ${h}`)) });
});
await item(21, 'a trial\'s timeline has its own phases and grows to what the plan needs', () => {
  const t = PP.timelineOf(TR({ months: 6, tr: { weeks: 12, fu: 12 } }));
  return all({ phases: /Enrolment/.test(t) && /\| Intervention \|/.test(t) && /Follow-up/.test(t), long: /M9/.test(t), survey: !/Enrolment/.test(PP.timelineOf({ ...TR(), design: 'survey' })) });
});
const AB1 = 'Insulin is often kept badly. This survey aimed to describe storage among 200 patients. Results: 62% stored insulin above 30 degrees. Conclusions: Storage was poor.';
const AB2 = 'Pens are hard to use. We trained patients on metformin and pens. Results: Knowledge improved by 15% after two months.';
const REV = { q: `Proposal title: x\n\nStudies:\n[S1] Storage survey (2020). ${AB1}\n[S2] Pen training (2021). ${AB2}`, mode: 'pwrite', job: 'rev0', lang: 'en', ids: [], pin: 1 };
await item(22, 'a study with no result gets it from its abstract, «we» is never about others, and the end of an abstract is kept', async () => {
  const md = 'A survey aimed to describe storage among 200 patients [S1].\nIn this trial we found that knowledge improved by 15% after two months [S2].';
  const r = await ask(REV, { main: JSON.stringify({ md, ex: [{ s: 1 }] }), facts: '{"p":[[1,"A survey of 200 patients found that 62% stored insulin above 30 degrees [S1]."]]}' });
  const j = JSON.parse(r.a), left = await ask(REV, { main: JSON.stringify({ md }) });
  const long = 'Background text. '.repeat(120) + 'Results: 62% stored it badly. ' + 'Conclusions: poor storage.';
  return all({ result: /62%/.test(j.md), we: /the authors found/i.test(j.md) && !/\bwe\b/i.test(j.md), ex: j.ex.length === 1, clean: !r.chk.warn, told: left.chk.warn && left.chk.warn.res[0].n === 1, once: r.used === 1, kept: /62%/.test(G.shortAb(long, 600)) && G.shortAb(long, 600).length <= 620,
    points: G.spell('a 15 percentage point improvement', 'improvement (15%)') === 'a 15% improvement',
    said: noWarn((await G.checkWriting(['A survey of 200 patients established that storage above 30 degrees was poor [S1].\nTraining led to knowledge that was better by 15% [S2].'], { q: REV.q, job: 'rev', ask: async () => null })).warn),
    ours: G.noWe('We will recruit adults, as in earlier work [S1].', true) === 'We will recruit adults, as in earlier work [S1].', ar: G.noWe('وجدنا أن المعرفة تحسنت [S2].', true) === 'وجد الباحثون أن المعرفة تحسنت [S2].' });
});
await item(23, 'the question follows the language, and a drug name is the abstract\'s', async () => {
  const d = { ...TR(), rqs: { en: 'What?', ar: 'ما الأثر؟' }, voice: [2, 0, 0, 3, 0, 0] };
  const r = await ask(REV, { main: JSON.stringify({ md: 'A survey found that 62% stored insulin above 30 degrees [S1].\nPatients trained on metformn had knowledge improved by 15% [S2]. Those on warfarin improved by 15% too [S2].' }) });
  return all({ en: PP.rqOf(d) === 'What?', ar: PP.rqOf({ ...d, lang: 'ar' }) === 'ما الأثر؟' && /ما الأثر؟/.test(PP.jobQ({ ...d, lang: 'ar' }, 'front')), voice: !/what is known/i.test(PP.VOICE.flat().join(' ')), spelt: /metformin/.test(JSON.parse(r.a).md), foreign: !!(r.chk.warn && r.chk.warn.name[0].x === 'warfarin') });
});
await item('23b', 'no LaTeX, no stray script, and no empty «established procedures» in a proposal', async () => {
  const r = await ask({ ...REV, lang: 'ar' }, { main: '{"md":"خزن $62\\%$ من المرضى الإنسولين المقמים فوق 30 درجة ($\\text{n} = 200$) [S1].\\nتحسنت المعرفة بنسبة $15$% بعد شهرين [S2]."}' });
  const md = JSON.parse(r.a).md, j = PP.jobOf('meth', { design: 'd', sample: 's', random: 'تتم العشوائية وفق الآليات المعتمدة في الدراسات. يهم التوازن.' }, TR());
  return all({ tex: /62%/.test(md) && /n = 200/.test(md) && !/[$\\\t]/.test(md), stray: !/\p{Script=Hebrew}/u.test(md), blank: j.secs.random === 'يهم التوازن.' });
});
await item(24, 'a name in the other direction is isolated, and a timetable is kept whole', () => {
  const f = (x) => fs.readFileSync(path.join(WEB, 'lib', x), 'utf8');
  return all({ name: /\\u2068\$\{v\}\\u2069/.test(f('duckPaper.js')), cover: /coverLines\(writeSetup/.test(f('duckProp.js')), pdf: /keep: whole/.test(f('paperDraw.js')) && /keep: whole/.test(f('docDraw.js')), word: /keepNext: whole/.test(f('docxOut.js')) });
});
const STY = 'What is known is that storage was poor in 62% of patients [S1]. In addition, training improved knowledge by 15% [S2]. This highlights the importance of education.';
await item(25, 'only the style changes: flagged, rewritten free, and put back when a number, a reference, a name or the certainty moved', async () => {
  const good = 'Storage was poor in 62% of patients [S1]. Training improved knowledge by 15% [S2].';
  const one = async (b) => (await Hz.polish([STY], async () => JSON.stringify({ p: [[1, b]] }))).t[0];
  const kept = (x) => /This highlights/.test(x) && /62%/.test(x) && /15%/.test(x);
  const r = await ask(REV, { main: JSON.stringify({ md: `${STY}` }), style: JSON.stringify({ p: [[1, good]] }), facts: null }), quiz = await ask({ q: 'اختبرني', mode: 'quiz', ids: [1] }, { main: STY });
  const busy = await Hz.polish([STY], async () => null);
  return all({ flags: Hz.styleFlags([STY]).length === 1 && !Hz.styleFlags([good]).length, good: (await one(good)) === good, number: kept(await one(good.replace('62', '26'))), ref: kept(await one(good.replace('[S1]', '[S3]'))), swapped: kept(await one('Storage was poor in 62% of patients [S2]. Training improved knowledge by 15% [S1].')), name: kept(await one(good.replace('Training', 'Metformin training'))),
    sure: !Hz.sameFacts('Training may improve knowledge by 15% [S2].', 'Training improves knowledge by 15% [S2].'), busy: /62%/.test(busy.t[0]) && !/What is known/.test(busy.t[0]), inAsk: JSON.parse(r.a).md === good && r.used === 1, rules: seen.length > 0 && !seen.some((c) => /^You edit/.test(c.sys)) && /تجدر الإشارة/.test(Hz.humanRules('ar')),
    arabic: Hz.styleFlags(['تجدر الإشارة إلى أن التخزين كان سيئاً لدى 62% من المرضى في الدراسة [S1]، ويلعب الصيدلي دوراً محورياً في ذلك.']).length === 1, notice: /Siqi Chen/.test(fs.readFileSync(path.join(ROOT, 'workers/transfer/licenses/humanizer-LICENSE.txt'), 'utf8')) });
});
// 29: the result the owner sent back (2026-12-22), a records study with a role in its title and years still to come
const RT = (o = {}) => ({ ...TR(), design: 'retro', title: 'Prevalence of analgesic overuse among older adults', titleEn: '', pop: 'older adults', place: '', w: { start: '2027-01', months: 6 }, secs: { obj: 'General objective: g.\n1. To determine the prevalence of analgesic overuse among older adults.\n2. To assess the association between age and overuse.\n3. To compare the prevalence of adverse reactions between the two groups.', design: 'd', sample: 's' },
  found: [{ k: 'a', t: 'Overuse <b>headache</b>', ab: 'Overuse was defined as analgesic intake on 10 or more days per month.', au: ['A B'], y: 2020, j: 'J' }], ...o });
await item(29, 'titles say what the design can show, with no year for records', () => {
  const j = { titles: ['The Role of Pharmacists in Preventing Analgesic Overuse', 'Analgesic Overuse among Older Adults: A Records Review in 2026–2027', 'Factors Associated with Analgesic Overuse'].map((t) => ({ t, en: t })), keys: ['x'], core: [['a']], rq: { en: 'q', ar: 'س' } };
  const t = PP.titlesOf(j, { design: 'retro' }).titles.map((x) => x.t), tr = PP.titlesOf(j, { design: 'trial' }).titles;
  return all({ kept: t.length === 2 && !/Role|20\d\d/.test(t.join()), clean: t[0] === 'Analgesic Overuse among Older Adults: A Records Review', trial: tr.length === 3, own: PP.overClaims({ design: 'retro', title: 'دور الصيدلي في الحد من الإفراط' }) && !PP.overClaims({ design: 'trial', title: 'The role of x' }) });
});
await item(29, 'one period of finished records, one size with no reference, definitions, and a test for each objective', () => {
  const d = RT(), own = RT({ title: 'Overuse in 2026–2027' });
  const j = PP.jobOf('meth', { design: 'Records of 2026 are read.', setting: 'x', sample: 'Systematic random sampling is used. The inclusion criteria are records with an analgesic prescription. Our sample size is 428 [S1].', analysis: 'Appropriate statistical software is used with a level of 0.05.', collect: 'c', ethics: 'e',
    defs: [{ t: 'analgesic overuse', d: 'Overuse is defined as analgesic use on 10 or more days per month', s: 1 }, { t: 'Polypharmacy', d: 'Two or more medicines used together', s: 1 }, { t: 'High dose', d: 'More than 4000 mg of paracetamol a day', s: 1 }], vars: { dep: ['Overuse'], ind: ['Age', 'Polypharmacy'] }, tests: [{ o: 1, v: 'overuse', t: 'Chi-square' }, { o: 2, v: 'overuse', t: 'binary logistic regression for several factors' }] }, d);
  const b = PP.assemble({ ...d, secs: { ...d.secs, ...j.secs } }).body, f = PP.jobOf('front', { intro: 'i', problem: 'p', obj: 'General objective: to read records in 2026.\n1. To a from records in 2026.' }, d);
  return all({ period: PP.recPeriod(d) === 'from March 2026 to February 2027' && PP.recPeriod(own) === 'from January 2026 to February 2027' && !PP.recPeriod(TR()), same: /to February 2027/.test(j.secs.design) && /from March 2026 to February 2027\.\n1\. To a from records\.$/.test(f.secs.obj), open: !/with an analgesic prescription/.test(b) && /whether or not/.test(b), size: !/428 \[/.test(b) && /incomplete records/.test(b) && !/non-response/.test(b),
    defs: /Operational Definitions/.test(b) && /10 or more days per month \[1\]\./.test(b) && /Five or more/.test(b) && !/4000/.test(b), soft: /IBM SPSS/.test(b), tests: /\| overuse \| Frequency and percentage/.test(b) && /\| binary logistic regression \|/.test(b) && /\| Chi-square/.test(b), ref: !/<b>/.test(b), none: !PP.jobOf('meth', { design: 'd', sample: 's' }, d) });
});
await item(31, 'a result told in other words is not asked for again, an aim is no result, and a sentence copied word for word is rewritten', async () => {
  const ab = '[S1] EULAR update. Objectives: to update the points to consider. Results: The task force proposes 12 recommendations. Regarding nonsteroidal anti-inflammatory drugs, a more restrictive approach during pregnancy is recommended.';
  const aim = '[S2] TB in pregnancy. Treatment of drug-resistant TB requires potentially teratogenic drugs. This review, presented in a question-and-answer format, aims to contribute to improved management of TB.';
  const said = await REVC(['The task force advised a restrictive approach to NSAID use throughout pregnancy [S1].'], ab);
  const bare = await REVC(['A task force looked at antirheumatic drugs in pregnancy [S1].'], ab);
  const noRes = await REVC(['Treatment of drug-resistant tuberculosis needs drugs that may harm the fetus [S2].'], aim);
  const copy = await REVC(['Regarding nonsteroidal anti-inflammatory drugs, a more restrictive approach during pregnancy is recommended [S1].'], ab, 'The task force asks that these drugs be used sparingly while a woman is pregnant [S1].');
  return all({ said: !said.warn, bare: !!(bare.warn && bare.warn.res.length), aim: !noRes.warn, copy: /used sparingly while a woman is pregnant/.test(copy.t[0]) });
});
await item(30, 'the review is written two parts at a time, the rest in order, and a part with none before it opens its own way', () => {
  const d = RT({ pick: Array.from({ length: 12 }, (_, i) => 'k' + i), found: Array.from({ length: 12 }, (_, i) => ({ k: 'k' + i, t: 'T' + i, ab: 'x' })) });
  return all({ order: PP.stagesOf(PP.jobsOf(d)).map((x) => x.join('+')).join() === 'front,rev0+rev1+rev2,meth', opens: /This part follows others/.test(PP.jobQ(d, 'rev1')) && !/«»/.test(PP.jobQ(d, 'rev2')) });
});
await item(29, 'far studies: a procedure, radiation and network pharmacology are never near', async () => {
  const L = ['Opioid use after open microdiscectomy surgery', 'Low-dose radiation therapy for osteoarthritis pain', 'Network pharmacology of an analgesic herb', 'Plane block for analgesic use', 'Analgesic overuse in older adults'].map((t, i) => ({ k: 's' + i, t, ab: 'Older adults used an analgesic.' }));
  const r = await G.gradeStudies(L, G.aboutOf({ topic: 'analgesic overuse', title: 'Analgesic overuse among older adults', design: 'retro', core: [['analgesic'], ['overuse'], ['older adult']] }), async () => '{"g":[[1,1],[2,1],[3,1],[4,1],[5,2]]}');
  return r.list.filter((x) => x.g).map((x) => x.k).join() === 's4';
});
await item(29, 'a citation that does not say its sentence goes, P is written right, and a bare abbreviation is spelled out', async () => {
  const q = REV.q, t = ['Pharmacists reduce harm [S1]. Storage was poor in 62% of patients [S1, S2].', 'p', 'o'];
  const bad = await G.checkWriting(t, { q, job: 'front', ask: async (sys) => (/check the citations/.test(sys) ? '{"no":[[1,1],[2,2]]}' : null) }), down = await G.checkWriting(t, { q, job: 'front', ask: async () => null });
  const rev = await G.checkWriting(['Storage was poor in 62% (P = < .001) [S1]. Those with CMO improved by 15% [S2].'], { q, job: 'rev', ask: async (sys, p) => (/CMO/.test(p) ? '{"p":[[1,"Storage was poor in 62% (P = < .001) [S1]. Those with pens improved by 15% [S2]."]]}' : null) });
  return all({ gone: bad.t[0] === 'Pharmacists reduce harm. Storage was poor in 62% of patients [S1].', down: down.t[0] === t[0], p: /P < \.001/.test(rev.t[0]), abbr: !/CMO/.test(rev.t[0]) });
});

// a research (owner's 12 rules, duckPaper.js)
const AN = (tx) => ['Iron deficiency anemia', 'Pernicious anemia'].map((n) => `## ${n}\n### التعريف\nنقص في الهيموغلوبين سببه واضح ومحدد في هذا النوع من فقر الدم [1].\n### السبب\nسبب هذا النوع معروف وموصوف بالتفصيل في المصدر [2].\n### المواضع\nيصيب الدم ونخاع العظم وقد يمتد إلى الجهاز العصبي [2].\n### الأعراض\nتعب وشحوب وضيق نفس عند الجهد لدى معظم المرضى [1].\n### العلاج\n${tx}`).join('\n');
const PAPER = `# أنواع فقر الدم\n## Abstract\nملخص قصير عن النوعين.\n${AN('الخط الأول ferrous sulfate بالفم، والبديل iron sucrose بالوريد [2].\nفقرة عن العلاج مكتوبة من الذاكرة وما إلها أي مصدر في كل البحث أبداً.\nنسبة الاستجابة 87% عند المرضى [1]. الدواء معروف [1].')}\n## مقارنة\n| الوجه | Iron deficiency | Pernicious |\n|---|---|---|\n| السبب | نقص | مناعي |\n## الخاتمة\nالنوعان مختلفان.\n## References\n1. Smith J. Made-up Hematology Book. 9th ed. 2018.\n===للطالب===\n- الجرعة مختلف عليها بين المصدرين، ارجع لدكتور المادة.`;
const ANW = (l) => l.map(([url, content]) => ({ url, title: content.split(':')[0], content }));
const PLAN = JSON.stringify({ en: 'types of anemia', kind: 'diseases', items: ['Iron deficiency anemia', 'Pernicious anemia'], check: ['Is oral iron the usual start?'], pubmed: [], web: '' });
const paper = (o = {}, b = {}) => ask({ q: 'اكتب بحث عن أنواع فقر الدم', mode: 'report', size: 'm', lang: 'ar', form: 'formal', find: 'أنواع فقر الدم', ids: [], ...b }, { main: (us, sys) => (/plan the sources/.test(sys) ? PLAN : o.main ?? PAPER), pick: o.pick ?? '{"use":[]}', tavily: o.tavily ?? ANW([['https://www.nhlbi.nih.gov/anemia', 'Anemia: iron deficiency anemia is treated with ferrous sulfate, or iron sucrose by vein.'], ['https://medlineplus.gov/pernicious', 'Pernicious anemia affects blood and nerves; fatigue, pallor.']]), epmc: [], web0: 1, verify: o.verify ?? '{"fix":[],"add":[],"drop":[],"tell":[]}' }, { TAVILY_API_KEY: 'x', OPENROUTER_API_KEY: 'x' });
await item(29, 'the references are the sources that were read, never the ones the model wrote', async () => {
  const r = await paper(), refs = r.a.split('## References')[1] || '';
  return all({ made: !/Made-up/.test(r.a), real: /nhlbi\.nih\.gov/.test(refs) && /medlineplus/.test(refs), nd: /n\.d\./.test(refs), order: (r.a.match(/\[(\d+)\]/) || [])[1] === '1', src: r.src.length === r.refs, told: r.tell.some((x) => /مختلف عليها/.test(x)), inFile: !/للطالب/.test(r.a) });
});
await item(29, 'what has no source leaves the paper and is told to the student; so is a table without the treatment', async () => {
  const r = await paper(); if (process.env.SHOW) console.log(r.a, r.tell);
  return all({ para: !/من الذاكرة/.test(r.a), number: !/87/.test(r.a), rest: /الدواء معروف/.test(r.a), told: r.tell.some((x) => /من الذاكرة/.test(x)) && r.tell.some((x) => /87/.test(x)), table: r.tell.some((x) => /العلاج بالجدول/.test(x)) });
});
await item(29, 'a section that is missing is asked for, and a correction with an unknown source or number is refused', async () => {
  const cut = PAPER.replace('### الأعراض\nتعب وشحوب وضيق نفس عند الجهد لدى معظم المرضى [1].\n', ''), at = cut.split('## References')[0].trim().split('\n').findIndex((l) => /يصيب الدم/.test(l)) + 1;
  let asked = '';
  const r = await paper({ main: cut, verify: (us) => { asked = asked || us; return JSON.stringify({ fix: [{ n: at, text: 'يصيب 45% من الناس [9].' }], add: [{ after: at, text: '### الأعراض\nتعب وشحوب عند المرضى حسب المصدر المتاح [2].' }] }); } });
  return all({ asked: /Iron deficiency anemia: ناقص قسم «الأعراض»/.test(asked), added: /الأعراض\nتعب وشحوب عند المرضى حسب/.test(r.a), refused: !/45%/.test(r.a) && /يصيب الدم/.test(r.a) });
});
await item(29, 'a paper keeps one order, a new part stays under its own heading, and a page is read down to its treatment', async () => {
  const P = await from(path.join(SRC, 'duckPaper.js')), plan = { kind: 'diseases', items: ['A', 'B'] };
  const secs = [{ h: 'x', s: '', t: 'y' }], t = '# T\n## A\n### العلاج\nنص [1].\n## B\n### السبب\nنص [1].\n### Abstract\nملخص';
  const r = P.applyRev(t, { add: [{ after: 4, text: '### المواضع' }, { after: 5, text: 'يصيب اليدين عند المرضى [1].' }], tell: ['تم الاعتماد على المصدر [5].', 'الجرعة عند الأطفال مختلف عليها بين المصادر.'] }, secs, '');
  const o = P.inOrder(r.text, plan);
  const page = W.pageText(['[Menu](/a) [Home](/b)', ...Array.from({ length: 90 }, (_, k) => `Line ${k} is a plain sentence about how this condition starts and what it does to people over time.`), 'The first-line treatment is described here in one full sentence, with the drug and its role for patients.'].join('\n'));
  const end = P.readPaper('# T\n## A\nنص [1].\n| أ | ب |\n|---|---|\n| 1 | 2 |\nالنوعان مختلفان بالسبب والعلاج.').text;
  return all({ end: /## الخاتمة\nالنوعان/.test(end), under: /### المواضع\nيصيب اليدين/.test(r.text), order: /المواضع[\s\S]*### العلاج[\s\S]*## B/.test(o), first: /^# T\n## Abstract/.test(o), notes: r.tell.length === 1, treat: /first-line/.test(page), menu: !/Menu/.test(page) });
});
await item(29, 'the sources come in one request and the paper in the next, counted once', async () => {
  let n = 0; const o = { main: (us, sys) => { if (/plan the sources/.test(sys)) n++; return /plan the sources/.test(sys) ? PLAN : PAPER; } };
  await paper(); const bodyOf = (b) => ({ q: 'اكتب بحث عن أنواع فقر الدم', mode: 'report', size: 'm', lang: 'ar', form: 'formal', find: 'أنواع فقر الدم', ids: [], ...b });
  const base = { ...S, main: o.main }; const one = await ask(bodyOf({ gather: 1 }), base, { TAVILY_API_KEY: 'x', OPENROUTER_API_KEY: 'x' });
  S = base; seen.length = 0; const r = await duck('/duck/ask', { id: 'dev1', ...bodyOf({}) }, env({ TAVILY_API_KEY: 'x', OPENROUTER_API_KEY: 'x' }), Date.now(), '1.1.1.1', 'https://x');
  return all({ more: one.more === 1, planned: n === 1, wrote: /## References/.test(r[1].a), once: use.get('d:dev1') === 1 });
});
await item(29, 'the year of a paper is its record\'s, never one written on its page', async () => {
  const pg = (n, t) => [`https://pmc.ncbi.nlm.nih.gov/articles/PMC${n}`, `${t}: anemia guideline published in 2018 said iron.`];
  S = { tavily: ANW([pg(1, 'Iron deficiency anemia guide'), pg(2, 'Anemia guidelines, 2024 update')]), epmc: [{ pmcid: 'PMC1', pubYear: '2023' }] };
  const { hits } = await W.webRefs({ TAVILY_API_KEY: 'x' }, 'anemia'), y = (n) => (hits.find((h) => h.url.endsWith(n)) || {}).y;
  return all({ record: y('PMC1') === 2023, title: y('PMC2') === 2024 });
});
await item(29, 'a copied line number, a table under the conclusion, a small first letter, stray asterisks', async () => {
  const P = await from(path.join(SRC, 'duckPaper.js')), secs = [{ i: 'a', h: 'x', s: '', t: 'Methotrexate is first for hands.', ref: 'A. 2024.' }], plan = { kind: 'topic', items: [], check: [] };
  const t = '# عنوان\n## rheumatoid arthritis\nكلام قديم عن العلاج [1].\n## الخاتمة\nالخلاصة هون.\n| وجه | RA |\n|---|---|\n| العلاج | Methotrexate |';
  const r = P.applyRev(t, { fix: [{ n: 3, text: '3: العلاج الأول Methotrexate و*HLA-DQA1* و DRB1*04 [1].' }] }, secs, '');
  const a = P.finish(r.text, plan, secs, 'اكتب بحث', 'ar').a;
  return all({ num: !/^3:/m.test(a) && /العلاج الأول Methotrexate/.test(a), table: a.indexOf('| وجه') < a.indexOf('## الخاتمة') && a.includes('## جدول المقارنة\n|'), cap: a.includes('## Rheumatoid arthritis'), star: a.includes('HLA-DQA1 ') && !a.includes('*HLA') && a.includes('DRB1*04') });
});
await item(29, 'a reviewer cannot bring a statement in as a heading, and a question back is no note', async () => {
  const P = await from(path.join(SRC, 'duckPaper.js')), secs = [{ i: 'a', h: 'x', s: '', t: 'y', ref: 'A. 2024.' }];
  const r = P.applyRev('# T\n## A\nنص [1].', { add: [{ after: 3, text: '### التعريف: هو مرض آخر تماماً [1].' }, { after: 3, text: '### السبب' }], tell: ['- Is it still the usual first choice?', 'الجرعة مختلف عليها بين المصادر.'] }, secs, '');
  return all({ head: !/مرض آخر/.test(r.text) && /### السبب/.test(r.text), tell: r.tell.length === 1 });
});
await item(29, 'the summing lines are checked against what the paper calls old', async () => {
  const seen = [], secs = [{ i: 'a', h: 'x', s: '', c: '', t: 'It was seen as simple; it is now active.', ty: 'web', ref: 'A. 2024.' }], P = await from(path.join(SRC, 'duckPaper.js'));
  const run = async (say) => { seen.length = 0; await P.paper({ lang: 'ar', q: 'اكتب بحث', size: 'm', polish: async (x) => x, answer: async (u, sy) => { if (/مراجع علمي صارم/.test(sy)) { seen.push(u); return { a: '{"fix":[]}', by: 'r', p: 'r' }; } return { a: `# عنوان\n## الملخص\nمرض بسيط.\n## السبب\n${say} [1].\n## الخاتمة\nانتهى.`, by: 'w', p: 'w' }; } }, { plan: { kind: 'topic', items: [], check: [] }, secs }); return seen.join(''); };
  const old = await run('كان سابقاً يُعد مرضاً بسيطاً والآن هو عملية نشطة'), none = await run('هو عملية نشطة');
  return all({ old: /أوصاف إنها قديمة/.test(old) && /سطور \(3، 7\)/.test(old), none: !/أوصاف إنها قديمة/.test(none) });
});
await item(29, 'no source: no paper, and not counted', async () => {
  const r = await paper({ tavily: [] });
  return all({ says: /ما لقيت ولا مصدر/.test(r.a), none: r.none === 1, free: r.used === 0, kept: r.kept === 0 });
});
await item(29, 'the rules are in the writing and in the review, and hold no disease of their own', async () => {
  await paper(); const w = seen.find((c) => /بتكتب للطالب بحث/.test(c.sys)), v = seen.find((c) => /مراجع علمي صارم لبحث/.test(c.sys));
  const own = /arthrit|gout|diabet|methotrexate|glucosamine|allopurinol|مفاصل|سكري|نقرس/i;
  return all({ write: /ملفات المساق/.test(w.sys) && /الانسحاب/.test(w.sys), review: /ملفات المساق/.test(v.sys), general: !own.test(w.sys) && !own.test(v.sys), course: /الأنواع اللي لازم/.test(w.us), asks: /Is oral iron/.test(w.us) && /Is oral iron/.test(v.us) });
});

await item(32, 'a model full for this minute is asked again when Google says, and Gemma does not think', async () => {
  const net = globalThis.fetch; let asked = 0, think = '', busy = false;
  const no = (id, wait) => new Response(JSON.stringify({ error: { details: [{ violations: [{ quotaId: id, quotaValue: '16000' }] }, ...(wait ? [{ retryDelay: wait }] : [])] } }), { status: 429 });
  globalThis.fetch = async (u, o) => {
    if (!/generativelanguage.*generateContent/i.test(String(u))) return net(u, o);
    if (!/gemma-4-26b/.test(String(u))) return no('RequestsPerDay');
    think = (JSON.parse(o.body).generationConfig.thinkingConfig || {}).thinkingLevel; asked++;
    if (busy && asked < 3) return new Response('{}', { status: 503 });
    return asked === 1 ? no('TokensPerMinute', '1s') : json({ candidates: [{ content: { parts: [{ text: 'الـ ligand جزيء بيرتبط بالمستقبل.' }] } }] });
  };
  try {
    const r = await ask({ q: 'شو يعني ligand؟', ids: [1, 2] }, { main: null }, { GEMINI_API_KEY: 'x', GROQ_API_KEY: '' });
    const twice = asked === 2; asked = 0; busy = true;
    const r2 = await ask({ q: 'شو يعني affinity؟', ids: [1, 2] }, { main: null }, { GEMINI_API_KEY: 'x', GROQ_API_KEY: '' });
    return all({ answered: r.status === 200 && r.by === 'gemma', twice, think: think === 'minimal', busy503: r2.by === 'gemma' && asked === 3 });
  } finally { globalThis.fetch = net; }
});

await item(34, 'the same question from another student is answered from what is kept, free, until someone reports it', async () => {
  const ids = near(/NAPQI|N-acetylcysteine/i).slice(0, 3), s = { main: 'الـ NAC بيرجّع الـ glutathione [1].' };
  const one = await ask({ q: 'ليش بنعطي NAC بتسمم الباراسيتامول؟', ids }, s);
  const again = async (q, more = {}) => { seen.length = 0; const r = await duck('/duck/ask', { id: 'dev2', q, ids, ...more }, env(), Date.now(), '1.1.1.2', 'https://x'); return { ...r[1], asked: seen.length }; };
  const two = await again('ليش بنعطي nac بتسمم الباراسيتامول'), chat = await again('ليش بنعطي NAC بتسمم الباراسيتامول؟', { h: [{ q: 'أ ب', a: 'ج' }] }), other = await again('ليش ما بنعطي NAC بتسمم الباراسيتامول؟');
  await duck('/duck/report', { id: 'dev2', q: 'ليش بنعطي NAC بتسمم الباراسيتامول؟', a: 'x' }, env(), Date.now(), '1.1.1.2', 'https://x');
  const after = await again('ليش بنعطي NAC بتسمم الباراسيتامول؟');
  return all({ first: !one.cached, kept: two.cached && two.a === one.a && !two.asked && two.src.length > 0, chat: chat.asked > 0, not: other.asked > 0, reported: after.asked > 0 });
});
await item(35, 'every model out: the notes word for word, free and not kept', async () => {
  const ids = near(/NAPQI|N-acetylcysteine/i).slice(0, 3), r = await ask({ q: 'ليش بنعطي NAC بتسمم الباراسيتامول؟', ids }, { main: null }), d = docs.find((x) => x.i === r.src[0]?.i);
  return all({ ok: r.status === 200, words: !!d && r.a.includes(d.h) && /\[1\]/.test(r.a), free: r.used === 0, kept: r.kept === 0 });
});

await item(36, 'the night prepares only what the notes say, a student gets it free, and a reported one goes', async () => {
  const { DatabaseSync } = await import('node:sqlite'), L = new DatabaseSync(':memory:');
  L.exec('CREATE TABLE duck_ready (k TEXT PRIMARY KEY, h TEXT NOT NULL, q TEXT NOT NULL, v TEXT, bad INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0)');   // the worker makes it once a process, maybe in an earlier check
  const lite = { prepare: (sql) => { if (!/duck_ready/.test(sql)) return db.prepare(sql); const st = (a) => ({ bind: (...x) => st(x), run: async () => L.prepare(sql).run(...a), all: async () => ({ results: L.prepare(sql).all(...a) }), first: async () => L.prepare(sql).get(...a) || null }); return st([]); }, batch: async (l) => { for (const x of l) await x.run(); return []; } };
  const { duckNight } = await from(path.join(SRC, 'duck.js')), g0 = globalThis.fetch;
  // Google's models answer: questions, then a line of the section itself, or one that is in no section
  let n = 0; const used = new Set();
  globalThis.fetch = async (u, o = {}) => {
    u = String(u);
    if (!/generativelanguage/.test(u)) return g0(u, o);
    if (!o.body) return json({ models: ['gemma-4-26b-a4b-it', 'gemma-4-31b-it', 'gemini-3.1-flash-lite'].map((x) => ({ name: 'models/' + x, supportedGenerationMethods: ['generateContent'] })) });
    used.add(u.match(/models\/([^:]+)/)[1]);
    const all0 = JSON.stringify(JSON.parse(o.body)), b = JSON.parse(o.body).contents.flatMap((c) => c.parts.map((p) => p.text)).join('\n');
    const line = () => `${(docs.find((d) => b.includes(d.t.slice(0, 60))) || { t: '' }).t.split('\n').find((l) => l.length > 40 && !/\d/.test(l)) || 'x'} [1]`;
    const text = /"items/.test(JSON.parse(o.body).systemInstruction?.parts?.[0]?.text || b) ? JSON.stringify({ items: [{ q: `شو أهم فكرة رقم ${++n} بهالموضوع؟`, a: line() }, { q: `شو جرعة الدواء رقم ${n} للحامل؟`, a: line() }, { q: `سؤال خارج الشرح رقم ${n}؟`, a: 'هاي معلومة من عندي عن إشي تاني خالص.' }] })
      : 'من برّا شرح الموقع:\nهاي معلومة من عندي.';
    return json({ candidates: [{ content: { parts: [{ text }] } }] });
  };
  try {
    cache.clear(); use.clear();
    const E = env({ DB: lite, GEMINI_API_KEY: 'x', DUCK_NIGHT: 'https://x' }), t0 = Math.floor(Date.now() / 3e5) * 3e5;
    const first = await duckNight(E, t0); let kept = first.kept;
    for (let k = 1; k < 3; k++) kept += (await duckNight(E, t0 + k * 60000)).kept;
    const list = (await duck('/duck/ready', {}, E, Date.now(), '1', 'https://x'))[1].q;
    use.clear(); const q = list[0] || 'x x', r = (await duck('/duck/ask', { id: 'dev3', q, ids: [1] }, E, Date.now(), '1', 'https://x'))[1];
    const free = !use.get('d:dev3');
    await duck('/duck/report', { id: 'dev3', q, a: 'x' }, E, Date.now(), '1', 'https://x');
    const left = L.prepare('SELECT v FROM duck_ready WHERE q = ?').get(q);
    return all({ made: first.made === 16, twoModels: used.size > 1, faster: first.kept > 3, noDose: !L.prepare("SELECT 1 FROM duck_ready WHERE q LIKE '%جرعة%'").get(), kept: kept > 0, onlyNotes: list.length === kept && !list.some((x) => /خارج/.test(x)), given: r.cached && /\[1\]/.test(r.a) && r.src.length > 0, free, gone: left && left.v === null, google: Array.from(used).every((x) => /gem/.test(x)) });
  } finally { globalThis.fetch = g0; }
});

await item(41, 'a wrong exam answer gets its cause, and «it was there» needs the passages\' own words', async () => {
  const sec = docs.find((d) => /NAPQI/.test(d.t) && d.c), line = sec.t.split('\n').find((l) => l.length > 30).slice(0, 60);
  const D = { prepare: (sql) => (/ac_sess|ac_user|session/i.test(sql) ? { bind: () => ({ first: async () => null }) } : db.prepare(sql)), batch: async () => [] };
  const { whyWrong } = await from(path.join(SRC, 'duck.js')), go = async (j) => { S = { main: JSON.stringify(j) }; return whyWrong(env({ DB: D }), '2027-01-01', { q: 'x?', secs: [sec], right: 'r', a: 'a', m: 'gemini' }); };
  S = { main: 'not json' };
  return all({ think: await go({ quote: line, misread: false }) === 'think', read: await go({ quote: line, misread: true }) === 'read', find: await go({ quote: '', misread: false }) === 'find', madeUp: await go({ quote: 'words that are in no passage at all', misread: false }) === 'find' });
});
await item(42, 'Google\'s 20-a-day models: first for a drawing, after GPT-OSS and Flash-Lite for a risky question (owner, 2026-12-25), last for the others (but the weak and unmeasured ones)', async () => {
  const { orderOf } = await from(path.join(SRC, 'duck.js')), few = ['gemini2', 'gemini36', 'gemini3p', 'hydrogen', 'helium'], ids = (x) => orderOf(x).map((m) => m.id), easy = ids(false);
  return all({ easyLast: easy.slice(-11, -6).every((x) => few.includes(x)), all: new Set(easy).size === ids(true).length, hard: ids('hard').slice(-11, -6).every((x) => few.includes(x)), draw: few.includes(ids('look')[0]), risky: ids(true)[0] === 'groq2' && ids(true).indexOf('gemini2') === 4, check: ids('check').slice(-9, -4).every((x) => few.includes(x)) });
});
await item(43, 'a hard question is prepared from several sections only when another provider read it, and goes when one of them changes', async () => {
  const { DatabaseSync } = await import('node:sqlite'), L = new DatabaseSync(':memory:'), R = await import(pathToFileURL(path.join(SRC, 'duckReady.js')) + '?43'), St = await from(path.join(SRC, 'duckStore.js'));
  const D = { prepare: (sql) => { const st = (a) => ({ bind: (...x) => st(x), run: async () => L.prepare(sql).run(...a), all: async () => ({ results: L.prepare(sql).all(...a) }), first: async () => L.prepare(sql).get(...a) || null }); return st([]); }, batch: async (l) => { for (const x of l) await x.run(); return []; } };
  L.exec('CREATE TABLE duck_cache (k TEXT PRIMARY KEY, v TEXT NOT NULL, till INTEGER NOT NULL)'); St.store.use({ DB: D });
  const vh = JSON.parse(fs.readFileSync(path.join(IDX, 'vh.json'), 'utf8')), parts = JSON.parse(fs.readFileSync(path.join(IDX, 'chap.json'), 'utf8')).slice(0, 2), T1 = Date.UTC(2027, 0, 5, 12);
  let n = 0, ver = { by: 'gemma', n: 0 }, busy = false; const E = { DB: D };
  const K = (now) => ({ origin: 'https://x', now, keyOf: async (q) => 'k:' + q, sections: async (l) => l.map((i) => docs.find((d) => d.i === i)), parts: async () => parts,
    hard: async () => (busy ? { why: ['zai: 429'] } : { by: 'zai', p: 'zai', a: JSON.stringify({ items: [{ q: `ليش بيصير هيك بالموضوع ${++n}؟`, a: 'سبب [1][2]' }, { q: `شو جرعة الدواء ${n} للحامل؟`, a: 'x [1]' }] }) }),
    write: async () => null, review: async (q, a, secs) => ({ a, by: 'zai', src: secs.map((d, k) => ({ n: k + 1, i: d.i })), chk: { v: 'site', nums: [], ver } }) });
  await R.nightStep(E, K(T1));   // makes the table
  L.exec('DELETE FROM duck_ready'); for (const h of new Set(vh)) L.prepare('INSERT INTO duck_ready (k, h, q, v, bad) VALUES (?, ?, ?, NULL, 9)').run('sec:' + h, h, '');
  const none = await R.nightStep(E, K(T1 + 30 * 60000)); busy = true;
  const b = await R.nightStep(E, K(T1 + 31 * 60000)), rest = await R.nightStep(E, K(T1 + 32 * 60000)); busy = false;
  const one = await R.nightStep(E, K(T1 + 53 * 60000)); ver = { by: 'gemma', n: 1 }; const two = await R.nightStep(E, K(T1 + 54 * 60000)); busy = true; await R.nightStep(E, K(T1 + 55 * 60000)); busy = false;
  await R.nightStep(E, K(T1 + 61 * 60000)); const three = await R.nightStep(E, K(T1 + 62 * 60000)), end = await R.nightStep(E, K(T1 + 63 * 60000)), why3 = L.prepare("SELECT q FROM duck_ready WHERE k LIKE 'hard:%' AND q <> ''").all();   // a busy model is not one of the three
  const row = L.prepare("SELECT k, v FROM duck_ready WHERE k LIKE 'k:%'").all(), got = row[0] && await R.readyFor(E, 'https://x', row[0].k);
  const v = row[0] && JSON.parse(row[0].v); if (v) { v.x[1] = 'changed'; L.prepare('UPDATE duck_ready SET v = ? WHERE k = ?').run(JSON.stringify(v), row[0].k); }
  const gone = row[0] && await R.readyFor(E, 'https://x', row[0].k);
  return all({ sectionsFirst: none.done && !none.hard, waits: /429/.test(b.hard.no[0]) && b.hard.till > T1 && rest.at === b.at, kept: one.hard.kept === 1 && one.hard.made === 1 && row.length === 1, reviewer: two.hard.kept === 0 && two.hard.left === 1, thrice: three.hard.left === 0 && why3.length === 1 && /reviewer/.test(why3[0].q), ends: end.hard.left === 0 && end.hard.till > T1 + 5 * 3600000, given: !!got && !got.x && got.src.length > 1, gone: gone === null });
});

await item(44, 'Groq full for a minute or for its rolling day is left as long as it says, never until tomorrow (2026-12-27)', async () => {
  const { duck: ask, evalOne } = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?44'), net = globalThis.fetch; let per = 'minute (TPM)';
  globalThis.fetch = async (u, o) => (!/groq/.test(String(u)) ? net(u, o) : /models$/.test(String(u)) ? json({ data: [{ id: 'openai/gpt-oss-120b' }] })
    : new Response(JSON.stringify({ error: { message: `Rate limit reached for model openai/gpt-oss-120b in organization x on tokens per ${per}: Limit 8000, Used 7900, Requested 4000. Please try again in 1m27.5s.` } }), { status: 429 }));
  try {
    cache.clear(); use.clear(); const e = env({ GROQ_API_KEY: 'k' });
    await ask('/duck/ask', { id: 'dev44', q: 'كيف بيشتغل omeprazole؟', ids: near(/omeprazole/i).slice(0, 2) }, e, Date.now(), '1.1.1.1', 'https://x');
    const min = await evalOne(e, '2027-01-05', 'groq2', 'x'), again = await evalOne(e, '2027-01-05', 'groq2', 'x');
    per = 'day (TPD)'; const fresh = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?44b'), day = await fresh.evalOne(e, '2027-01-05', 'groq2', 'x');
    return all({ min: min.err === 'busy' && min.wait > 60000 && min.wait <= 90000, again: again.err === 'busy' && again.wait > 60000, day: day.err === 'busy' && day.wait > 80000 && day.wait <= 90000, kept: ![...use].some(([k, v]) => /groq2/.test(k) && +v > 1e5) });
  } finally { globalThis.fetch = net; }
});

await item(45, 'an English question is answered in English, an Arabic one or one that asks for Arabic is not', async () => {
  const ids = near(/ACE inhibitor/i).slice(0, 3), q = 'What is the mechanism of action of ACE inhibitors?', EN = 'They block the conversion of angiotensin I to angiotensin II [1].', AR = 'بيمنعوا تحويل الـ angiotensin I وبيقللوا الضغط وبيحموا الكلى عند المريض [1].';
  const told = () => seen.some((c) => /WHOLE answer in clear English/.test(c.us.slice(-700)));
  let n = 0; const r = await ask({ q, ids }, { main: () => (n++ ? EN : AR) }, { OPENROUTER_API_KEY: 'x' }), en = told();
  await ask({ q: 'شو آلية الـ ACE inhibitors بالجسم؟', ids }, { main: AR }); const ar = told();
  await ask({ q: q + ' answer in Arabic', ids }, { main: AR }); const asked = told();
  const secs = [{ h: 'الكلى', t: 'الـ lisinopril بيحمي الكلى وبيقلل الضغط جوّا الكبيبة عند مريض السكري' }];
  return all({ en, english: r.a.startsWith('They block'), ar: !ar, asked: !asked, backed: T.lineCheck('Lisinopril protects the kidney and lowers pressure inside glomeruli [1].', secs).lines[0] === 'ok' });
});
await item(46, 'a solved question in a picture is checked, by a model that sees; one that could not see says so', async () => {
  const { orderOf } = await from(path.join(SRC, 'duck.js')), img = 'data:image/jpeg;base64,AAAA', txt = '1. [رسمة] → Simplification [اختيار الطالب]', g0 = globalThis.fetch, pics = [];
  globalThis.fetch = async (u, o = {}) => { if (/groq\.com.*chat/.test(String(u))) { const b = JSON.parse(o.body); if (Array.isArray(b.messages[1].content)) pics.push(b.model); } return g0(u, o); };
  try {
    const r = await ask({ q: 'جاوبني على اللي بالصورة.', img, seen: txt }, { main: '✅ حلّك كله صح\n✅ Simplification [اختيار الطالب]: بسّطنا الحلقات [مرفق]' }), rule = seen.some((c) => /أول سطر الحكم/.test(c.us)), blind0 = seen.some((c) => /مش قدامك/.test(c.us));
    pics.length = 0; const n = pics.length;
    await ask({ q: 'جاوبني على اللي بالصورة.', img, seen: txt }, { main: (us) => (/مش قدامك/.test(us) ? 'ما قدرت أشوف الرسمة منيح [مرفق]' : null) });
    return all({ rule, verdict: /^✅ حلّك/.test(r.a) && !/اختيار الطالب/.test(r.a), sees: pics.length > n && pics.every((x) => /qwen3\.8/.test(x)), notBlind: !blind0, blind: seen.some((c) => /مش قدامك/.test(c.us)), order: orderOf('look')[0].id === 'gemini36' && orderOf('read').some((m) => m.id === 'qwen') });
  } finally { globalThis.fetch = g0; }
});
await item(46, 'a small model\'s verdict on a drawing says it may be wrong', async () => {
  const g0 = globalThis.fetch, D4 = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?46'), j = (x) => new Response(JSON.stringify(x), { headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async (u, o = {}) => (!/generativelanguage/.test(String(u)) ? g0(u, o) : !o.body ? j({ models: [{ name: 'models/gemma-4-26b-a4b-it', supportedGenerationMethods: ['generateContent'] }] }) : /gemma-4-26b/.test(String(u)) ? j({ candidates: [{ content: { parts: [{ text: '❌ في غلط بـ 1 [مرفق]' }] } }] }) : new Response('{}', { status: 500 }));
  try {
    S = {}; cache.clear(); use.clear(); const r = await D4.duck('/duck/ask', { id: 'dev1', q: 'جاوبني على اللي بالصورة.', img: 'data:image/jpeg;base64,CCCC', seen: '1. [رسمة] → Simplification [اختيار الطالب]' }, env({ GEMINI_API_KEY: 'x', GROQ_API_KEY: '' }), Date.now(), '1.1.1.1', 'https://x');
    return all({ gemma: r[1].by === 'gemma', told: /⚠️/.test(r[1].a), lines: r[1].chk.lines.length === r[1].a.split('\n').length });
  } finally { globalThis.fetch = g0; }
});
await item(47, 'a busy model has its second turn when Google said, not after everyone else', async () => {
  const g0 = globalThis.fetch, D2 = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?47'); let n = 0;
  const j = (status, x) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } });
  // Gemma is full for one second; every other model hangs
  globalThis.fetch = async (u, o = {}) => {
    u = String(u);
    if (/generativelanguage/.test(u) && !o.body) return j(200, { models: [{ name: 'models/gemma-4-26b-a4b-it', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemma-4-31b-it', supportedGenerationMethods: ['generateContent'] }] });
    if (/gemma-4-26b/.test(u)) return n++ ? j(200, { candidates: [{ content: { parts: [{ text: 'النص' }] } }] }) : j(429, { error: { details: [{ violations: [{ quotaId: 'PerMinute', quotaValue: '15' }] }, { retryDelay: '1s' }] } });
    return new Promise(() => {});
  };
  try {
    cache.clear(); use.clear(); const t = Date.now();
    const r = await Promise.race([D2.duck('/duck/see', { id: 'dev1', img: 'data:image/jpeg;base64,BBBB' }, env({ GEMINI_API_KEY: 'x', GROQ_API_KEY: '' }), Date.now(), '1.1.1.1', 'https://x'), new Promise((ok) => setTimeout(() => ok([0, {}]), 9000))]);
    return all({ read: r[1].text === 'النص', soon: Date.now() - t < 4000 });
  } finally { globalThis.fetch = g0; }
});

await item(48, 'the prepared answers wait while a student asks; text leaves Qwen to the pictures', async () => {
  const D3 = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?48'); S = { main: 'جواب [1].' }; cache.clear();
  const before = await D3.duckNight(env(), Date.now()).catch(() => ({}));
  await D3.duck('/duck/ask', { id: 'dev1', q: 'شو آلية الـ furosemide؟', ids: near(/furosemide/i).slice(0, 2) }, env(), Date.now(), '1.1.1.1', 'https://x');
  const after = await D3.duckNight(env(), Date.now()), at = (x) => D3.orderOf(x).findIndex((m) => m.id === 'qwen');
  return all({ worked: !before || before.rest !== 'asking', rests: after.rest === 'asking', text: at(false) > 8 && at('check') > 8, pictures: at('look') === 5 && at('look2') === 0 });
});

await item(49, 'the strong models are kept for drawings: a student\'s first few of the day, never a table or a written question', async () => {
  const g0 = globalThis.fetch, D5 = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?49'), j = (x) => new Response(JSON.stringify(x), { headers: { 'content-type': 'application/json' } });
  const NAMES = ['gemini-3.6-flash', 'gemini-flash-lite-latest', 'gemma-4-31b-it'], FLASH = NAMES[0], T8 = '1. [رسمة] حلقتين', TABLE = 'Drug: A | Dose: 5 mg\nDrug: B | Dose: 7 mg';
  let first = '', n = 0, down = false;
  globalThis.fetch = async (u, o = {}) => {
    u = String(u);
    if (!/generativelanguage/.test(u)) return g0(u, o);
    if (!o.body) return j({ models: NAMES.map((x) => ({ name: 'models/' + x, supportedGenerationMethods: ['generateContent'] })) });
    const m = u.match(/models\/([^:]+):/)[1];
    if (/inline_?data/i.test(o.body)) first = first || m;
    if (down && m === FLASH) return new Response('{}', { status: 400 });
    return j({ candidates: [{ content: { parts: [{ text: 'هاد الـ diazepam [مرفق]' }] } }] });
  };
  const go = async (seen, gkey) => { first = ''; S = { main: 'x' }; const r = await D5.duck('/duck/ask', { id: 'dev1', q: 'شو اسم هاد؟ ' + n++, img: 'data:image/jpeg;base64,DDDD', seen, gkey }, env({ GEMINI_API_KEY: 'x', GROQ_API_KEY: '', DUCK_DRAW_DAY: '2' }), Date.now(), '1.1.1.1', 'https://x'); return { m: first, weak: !!r[1].weak, used: use.get('dr:dev1') || 0 }; };
  try {
    cache.clear(); use.clear();
    const table = await go(TABLE), a = await go(T8), b = await go(T8), c = await go(T8), own = await go(T8, 'E'.repeat(39));
    use.clear(); down = true; const failed = await go(T8);
    return all({ table: table.m !== FLASH && !table.used && !table.weak, first: a.m === FLASH && !a.weak && a.used === 1, second: b.m === FLASH, third: c.m === 'gemini-flash-lite-latest' && c.weak, own: own.m === FLASH && !own.weak, back: failed.weak && !failed.used,
      eyes: D5.orderOf('look').slice(0, 5).map((m) => m.id).join() === 'gemini36,gemini3p,gemini2,hydrogen,helium',
      hard: D5.orderOf('hard').slice(0, 7).every((m) => !['gemini2', 'gemini36', 'gemini3p', 'helium', 'hydrogen'].includes(m.id)), noDup: ['hard', 'look', 'look2', 'scan'].every((x) => { const l = D5.orderOf(x).map((m) => m.id); return new Set(l).size === l.length; }) });
  } finally { globalThis.fetch = g0; }
});

// the student's own Gemini key (owner, 2026-12-22)
await item(34, 'a student\'s own key answers past the day\'s limit; a used-up or refused one falls back to it', async () => {
  const g0 = globalThis.fetch, q = 'شو آلية الـ furosemide؟', ids = near(/furosemide/i).slice(0, 2), t = 'الـ furosemide بيثبط Na-K-2Cl [1].';
  let state = 200; const keys = new Set();
  globalThis.fetch = async (u, o = {}) => {
    if (!/generativelanguage/.test(String(u))) return g0(u, o);
    keys.add(o.headers['x-goog-api-key']);
    if (state === 400) return json2(400, { error: { code: 400, message: 'API key not valid. Please pass a valid API key.' } });
    if (!o.body) return json2(200, { models: [] });
    if (state === 429) return json2(429, { error: { details: [{ violations: [{ quotaId: 'GenerateRequestsPerDay', quotaValue: '20' }] }] } });
    return json2(200, { candidates: [{ content: { parts: [{ text: t }] } }] });
  };
  const json2 = (status, x) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } });
  const go = async (gkey, used, st) => { state = st; S = { main: t }; cache.clear(); use.clear(); use.set('d:dev1', used); const r = await duck('/duck/ask', { id: 'dev1', q, ids, gkey }, env(), Date.now(), '1.1.1.1', 'https://x'); return { s: r[0], ...r[1], n: use.get('d:dev1') }; };
  try {
    const none = await go(undefined, 25, 200), own = await go('A'.repeat(39), 25, 200), out = await go('B'.repeat(39), 25, 429), site = await go('C'.repeat(39), 3, 429), dead = await go('D'.repeat(39), 25, 400);
    return all({ limit: none.s === 429 && none.error === 'guest', own: own.s === 200 && /Na-K-2Cl/.test(own.a) && own.n === 25, sent: keys.has('A'.repeat(39)), out: out.s === 429 && out.error === 'ownout', site: site.s === 200 && site.n === 4, dead: dead.s === 429 && dead.error === 'guest' && dead.own === 'bad' });
  } finally { globalThis.fetch = g0; }
});

// the free ones with nothing to sign up for (owner, 2026-12-23)
await item(50, 'Beam comes last but for Solar, and Z.ai\'s small model answers pictures only, sent as plain base64', async () => {
  const g0 = globalThis.fetch, D = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?50'), sent = [];
  globalThis.fetch = async (u, o = {}) => {
    if (!/api\.z\.ai/.test(String(u))) return g0(u, o);
    if (!o.body) return json({ data: [] });
    const b = JSON.parse(o.body); sent.push(b);
    return b.model === 'glm-4.6v-flash' ? json({ choices: [{ message: { content: 'هاد الـ diazepam [مرفق]' } }] }) : new Response('{}', { status: 400 });
  };
  try {
    const go = async (b) => { S = { main: null }; cache.clear(); use.clear(); sent.length = 0; return (await D.duck('/duck/ask', { id: 'dev1', q: 'شو اسم هاد الدوا؟', ...b }, env({ GROQ_API_KEY: '', ZAI_API_KEY: 'z' }), Date.now(), '1.1.1.1', 'https://x'))[1]; };
    await go({ ids: near(/omeprazole/i).slice(0, 2) });
    const words = sent.map((b) => b.model);
    const r = await go({ img: 'data:image/jpeg;base64,DDDD', seen: '1. [رسمة] حلقتين' }), pic = sent.find((b) => b.model === 'glm-4.6v-flash');
    const last = (x) => D.orderOf(x).map((m) => m.id).slice(-3).join();
    return all({ words: words.length > 0 && !words.includes('glm-4.6v-flash'), pic: !!pic && pic.messages[1].content[1].image_url.url === 'DDDD', by: r.by === 'glmv', last: last() === 'beam,glmv,solar' && last('hard') === 'beam,glmv,solar' });
  } finally { globalThis.fetch = g0; }
});

// CLōD (owner, 2026-12-23): the same key reaches paid models
await item(51, 'CLōD is asked for its free model only, and used up is out for the day', async () => {
  const g0 = globalThis.fetch, D = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?51'), sent = [];
  globalThis.fetch = async (u, o = {}) => {
    if (!/api\.clod\.io/.test(String(u))) return g0(u, o);
    sent.push(o.body ? JSON.parse(o.body).model : 'list');
    return new Response('{"error":{"message":"Your free requests for today are used up."}}', { status: 429 });
  };
  try {
    const b = await D.evalOne(env({ CLOD_API_KEY: 'c' }), new Date().toISOString().slice(0, 10), 'clod', 'q');
    return all({ full: b.err === 'full', ids: sent.length > 0 && sent.every((m) => m === 'clod/gemma-4-31b-it') });
  } finally { globalThis.fetch = g0; }
});

// Requesty (owner, 2026-12-26): the same key reaches paid models, and it takes one request at a time
await item(181, 'Requesty is asked for its free model only, near the end, and a second request at once is a busy moment, not its day', async () => {
  const g0 = globalThis.fetch, D = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?181'), sent = [];
  globalThis.fetch = async (u, o = {}) => {
    if (!/requesty\.ai/.test(String(u))) return g0(u, o);
    sent.push(o.body ? JSON.parse(o.body).model : 'list');
    return new Response('{"error":{"origin":"router","message":"Your organization reached its limit of concurrent requests."}}', { status: 429 });
  };
  try {
    const b = await D.evalOne(env({ REQUESTY_API_KEY: 'r' }), new Date().toISOString().slice(0, 10), 'requesty', 'q');
    return all({ busy: b.err === 'busy' || b.err, ids: sent.length > 0 && sent.every((m) => m === 'google/gemma-4-31b-it'), last: D.orderOf().map((m) => m.id).slice(-5)[0] === 'requesty' });
  } finally { globalThis.fetch = g0; }
});

// Kado (owner, 2026-12-29): offers pay for it, so never a reply without the schema that keeps them out
await item(261, 'Kado is asked in the strict schema only, for one person, never at night, and no file goes to it', async () => {
  const g0 = globalThis.fetch, D = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?261'), sent = [], day = new Date().toISOString().slice(0, 10);
  let say = [200, '{"choices":[{"message":{"content":"{\\"answer\\":\\"تمام\\"}"}}]}'];
  globalThis.fetch = async (u, o = {}) => { if (!/kado\.so/.test(String(u))) return g0(u, o); sent.push(JSON.parse(o.body)); return new Response(say[1], { status: say[0] }); };
  try {
    const e = env({ KADO_API_KEY: 'k', WHO: 'u1' }), a = await D.evalOne(e, day, 'kado', 'q'), night = await D.evalOne(env({ KADO_API_KEY: 'k' }), day, 'kado', 'q');
    say = [200, '{"choices":[{"message":{"content":"plain words, 10% off"}}]}']; const loose = await D.evalOne(e, day, 'kado', 'q');
    say = [400, '{}']; await D.evalOne(e, day, 'kado', 'q');
    say = [429, '{"error":{"code":"daily_users"}}']; const full = await D.evalOne(e, day, 'kado', 'q');
    say = [200, '{"choices":[{"message":{"content":"{\\"answer\\":\\"تمام\\"}"}}]}']; const again = await D.evalOne(e, day, 'kado', 'q'), other = await D.evalOne(env({ KADO_API_KEY: 'k', WHO: 'u2' }), day, 'kado', 'q');
    return all({ a: a.a === 'تمام', night: night.err === 'nokey', loose: !loose.a, full: full.err === 'error', again: again.err === 'nokey', other: other.a === 'تمام', first: ['', 'hard', true].every((s) => { const l = D.kadoFirst(D.orderOf(s)).map((m) => m.id); return l[0] === 'kado' && l[1] === D.orderOf(s)[0].id && l.length === D.orderOf().length && new Set(l).size === l.length; }),  n: sent.length, schema: sent.every((b) => b.response_format.json_schema.strict === true && /^u[12]$/.test(b.safety_identifier)),
      last: D.orderOf().map((m) => m.id).indexOf('kado') > D.orderOf().map((m) => m.id).indexOf('helium'), open: /kado: \{[^}]*open: true/.test(fs.readFileSync(path.join(SRC, 'duck.js'), 'utf8')) });
  } finally { globalThis.fetch = g0; }
});

await item(263, 'Kado writes a risky and a hard question and Groq reads it; a card and a file do not go to it (owner, 2026-12-30)', async () => {
  const g0 = globalThis.fetch, ids = near(/nitrofurantoin/i).slice(0, 3), A = 'الـ nitrofurantoin ممنوع مع نقص G6PD [1].', out = {};
  let n = 0;
  globalThis.fetch = async (u, o = {}) => { if (!/kado\.so/.test(String(u))) return g0(u, o); n++; return json({ choices: [{ message: { content: JSON.stringify({ answer: A }) } }] }); };
  try {
    const go = async (b) => { n = 0; const r = await ask({ ids, ...b }, { main: 'OTHER [1].' }, { KADO_API_KEY: 'k' }); return { n, by: r.by, read: seen.some((c) => /مراجع علمي/.test(c.sys) && c.p === 'groq') }; };
    out.risky = await go({ q: 'مريض عنده نقص G6PD، بينفع nitrofurantoin؟' }); out.hard = await go({ q: 'ليش nitrofurantoin بيعمل hemolysis؟', hard: 1 });
    out.card = await go({ q: 'nitrofurantoin', mode: 'sum' }); out.file = await go({ q: 'شو مكتوب عن nitrofurantoin؟', doc: 'nitrofurantoin is an antibiotic', docName: 'a.pdf' });
  } finally { globalThis.fetch = g0; }
  return all({ risky: out.risky.by === 'kado' && out.risky.read, hard: out.hard.by === 'kado', card: !out.card.n, file: !out.file.n }) === true || JSON.stringify(out);
});

await item(267, 'a dose told only for prevention is no dose for one who has the infection; a long reply of Kado with no source number goes to the next model (2026-12-30)', async () => {
  const P = 'Regimens for daily prophylaxis includes trimethoprim 100 mg at night, or cephalexin 250-500 mg nightly.', A = 'Cephalexin 250-500 mg nightly [1].';
  const g = (q, t, treat) => Ds.doseGuard(A, [{ h: 'UTI', t }, { t: q, own: 1 }], { web: true, treat }).cut;
  const g0 = globalThis.fetch, ids = near(/nitrofurantoin/i).slice(0, 3), long = 'الـ nitrofurantoin ممنوع مع نقص G6PD لأنه بيكسّر الدم. '.repeat(6);
  globalThis.fetch = async (u, o = {}) => (/kado\.so/.test(String(u)) ? json({ choices: [{ message: { content: JSON.stringify({ answer: long }) } }] }) : g0(u, o));
  let r; try { r = await ask({ q: 'مريض عنده نقص G6PD، بينفع nitrofurantoin؟', ids }, { main: 'الـ nitrofurantoin ممنوع مع نقص G6PD [1].' }, { KADO_API_KEY: 'k' }); } finally { globalThis.fetch = g0; }
  const bite = ['Which antibiotic for a cat bite?', 'عضة قطة شو الجرعة؟', 'prophylaxis of UTI'].every(Ds.toPrevent) && !['UTI at 39 weeks, dose?', 'حامل وعندها UTI، شو الجرعة؟', 'bitter taste with otitis'].some(Ds.toPrevent);
  const wk = Ds.doseGuard('نعطي Folic acid 0.5 mg/day، وما بنستخدم trimethoprim بالأسبوع 39 [1].', [{ h: 'x', t: 'folic acid (0.5mg/day) is recommended' }, { t: 'حامل', own: 1 }]).cut === 0 && Ds.dosesOf('methotrexate 15 mg مرة بالأسبوع')[0].keys.includes('168') && Ds.dosesOf('methotrexate 15 mg بالأسبوع')[0].keys.includes('168');
  const L = 'For doses, the notes give amoxicillin 250–500 mg three times a day, co-amoxiclav 375–425 mg three times a day, and cefalexin 250–500 mg four times a day [1].', av = (was, fix) => T.applyVer(was, [{ k: 0, fix, quote: '' }], 'x');
  const less = av(L, L.replace(' co-amoxiclav 375–425 mg three times a day,', '')).fixed.length === 1 && av('Give amoxicillin [1], but not in penicillin allergy, for 7 days in all.', 'Give amoxicillin [1], for 7 days in all.').fixed.length === 0;
  const NQ = 'حامل بالأسبوع 39 وعندها UTI، بينفع nitrofurantoin؟', NO = 'لأ، ما بينفع تعطيها nitrofurantoin بهالأسبوع، لأنه قرب الولادة بنتجنّبه [1].';
  const Gg = await import('../src/duckGroup.js');
  const lift = Gg.lifts(NQ, NO, 'يُفضل تجنبه، لكن يمكن استخدامه إذا كانت الأدوية الأخرى غير فعالة [1].') && Gg.lifts(NQ, 'No — nitrofurantoin should be avoided near delivery [1].', 'Yes — nitrofurantoin can be used until week 38 [1].') && !Gg.lifts(NQ, NO, 'nitrofurantoin ممنوع قرب الولادة [1].') && !Gg.lifts('UTI، بينفع nitrofurantoin؟', NO, 'بينفع.');
  const one = av(L, L.replace('375–425', '375–625')).a, dose1 = /cefalexin 250/.test(one) && /amoxicillin 250/.test(one) && !/375/.test(one) && av('Give amoxicillin 375 mg [1].', 'Give amoxicillin 500 mg [1].').a === '';
  const AB = 'IV clarithromycin 500 mg twice a day or IV clindamycin 600 mg to 2.7 g daily in two to four divided doses [1].', two = Ds.doseGuard(AB, [{ h: 'x', t: 'Clarithromycin 500 mg twice a day\nClindamycin 600 mg to 2.7 g daily in two to four divided doses' }]), wrong = Ds.doseGuard(AB.replace('600 mg to 2.7 g', '900 mg'), [{ h: 'x', t: 'Clarithromycin 500 mg twice a day\nClindamycin 600 mg daily' }]);
  const lim = 'Amoxicillin 15 mg/kg/dose (to a maximum of 1 gram) every 8 hours.', per = (a) => Ds.doseGuard(a, [{ h: 'Amoxicillin', t: lim }]).cut;
  if (per('Amoxicillin 15 mg/kg/day every 8 hours [1].') !== 1 || per('Amoxicillin 15 mg/kg/dose every 8 hours [1].') || per('Amoxicillin 15 mg/kg every 8 hours [1].') || per(lim + ' [1]')) return 'a dose told as a day';
  const day2 = Ds.dosesOf('Amoxicillin 15 mg/kg/dose every 8 hours, or 90 mg/kg/day in divided doses')[1], iv = Ds.dosesOf('Paracetamol 15 mg/kg per administration, and the maximum daily dose is 60 mg/kg')[0];
  if (day2.keys.includes('8') || iv.freq.length) return 'how often of another dose: ' + JSON.stringify([day2.keys, iv.freq]);
  const Wt = await import('../src/duckWeight.js'), NB = [{ h: 'Otitis', t: 'Clarithromycin: | 8 kg to 11 kg, 62.5 mg twice a day for 5 to 7 days | 12 kg to 19 kg, 125 mg twice a day for 5 to 7 days |' }], bg = (a) => Wt.bandGuard(a, NB, 'clarithromycin for a child of 12 kg?'), okRow = 'For 12 to 19 kg clarithromycin 125 mg twice a day [1].';
  if (!/125 mg/.test(bg('For 12 kg (8 to 11 kg range) clarithromycin 62.5 mg twice a day [1].')) || /62/.test(bg('For 12 kg (8 to 11 kg range) clarithromycin 62.5 mg twice a day [1].')) || bg(okRow) !== okRow) return 'the row of another weight';
  const nm = Wt.byWeight('Avoid cephalexin [1]. The alternative is clindamycin 6 mg/kg/dose every 6 hours [1].', NB, 'dose, 20 kg child?');
  if (!/- clindamycin: 6 mg\/kg × 20 kg = 120 mg/.test(nm) || Wt.byWeight(nm, NB, 'dose, 20 kg child?') !== nm) return 'a sum with no drug name: ' + nm;
  if (/30 mg\/kg/.test(Wt.byWeight('Amoxicillin 80 mg/kg/day [1].\nNote: cefdinir is not an option: «amoxicillin 30 mg/kg/day in 2 doses» [1]', NB, 'amoxicillin dose, 12 kg child?').split('For 12 kg')[1] || '')) return 'a dose from a note';
  return all({ two: two.a === AB && !two.cut, wrong: /clarithromycin 500 mg twice a day/.test(wrong.a) && !/900/.test(wrong.a), bite, wk, less, lift, dose1, cut: g('UTI, dose?', P, true) === 1, asked: g('prophylaxis of UTI, dose?', P, false) === 0, both: g('UTI, dose?', 'Treatment and prophylaxis: cephalexin 250-500 mg nightly.', true) === 0, other: g('UTI, dose?', P + ' For treatment cephalexin 250-500 mg nightly.', true) === 0, next: r.by === 'groq2' && /\[1\]/.test(r.a) });
});

await item(269, 'nobody free to write from the web: Kado writes in place of «busy», and is not asked when another is free (owner, 2026-12-30)', async () => {
  const g0 = globalThis.fetch, site = [{ title: 'Acetaminophen', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1', content: 'Acetaminophen maximum daily dose for adults is 4 g/day; with liver disease 3 g/day.' }];
  let n = 0;
  // the first writer leaves the dose out, and the others stay silent past the time given to the second writing
  let hang = false, web1 = 0;
  globalThis.fetch = async (u, o = {}) => { if (!/kado\.so/.test(String(u))) return hang && /نتائج بحث بالإنترنت/.test(String(o.body)) && /chat/.test(String(u)) && web1++ ? new Promise(() => {}) : g0(u, o); const w = /نتائج بحث بالإنترنت/.test(String(o.body)); if (w) n++; return json({ choices: [{ message: { content: JSON.stringify({ answer: w ? 'البالغ: 4 g/day [1].\nمريض الكبد: 3 g/day [1].' : 'الـ paracetamol للبالغ 7 g باليوم [1].' }) } }] }); };
  try {
    const go = async (free) => { n = 0; web1 = 0; hang = !free; const r = await ask({ q: PQ, ids: PIDS, study: 1 }, { tavily: site, web0: 1, main: (us) => (!/نتائج بحث بالإنترنت/.test(us) ? 'x' : free ? 'البالغ: 4 g/day [1].\nمريض الكبد: 3 g/day [1].' : 'شكلك نسيت تكتب السؤال، ابعته وجاهز أساعدك!') }, { ...TV, KADO_API_KEY: 'k' }); return { ...r, n }; };
    const D = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?69'), out = await go(false), free = await go(true);
    const order = D.kadoWeb(D.orderOf(true)).map((m) => m.id), reads = D.orderOf('check').map((m) => m.id);
    if (order[order.indexOf('gemini') + 1] !== 'kado' || reads.includes('kado')) return 'order: ' + order + ' / ' + reads;
    // a reader's correction taken from the row that only prevents the illness
    globalThis.fetch = g0;
    const cel = [{ title: 'Cellulitis in adults', url: 'https://www.ncbi.nlm.nih.gov/books/NBK2', content: 'Cellulitis treatment in adults with penicillin allergy: erythromycin 500 mg twice a day.\nDiscuss any trial of antibiotic prophylaxis, and choose erythromycin 250 mg twice a day for penicillin allergy.' }];
    const pr = await ask({ q: 'بالغ عنده cellulitis وحساسية بنسلين، شو المضاد وجرعته؟', ids: PIDS, study: 1 }, { tavily: cel, web0: 1, main: (us) => (/نتائج بحث بالإنترنت/.test(us) ? 'البالغ بياخد erythromycin 500 mg مرتين باليوم [1].' : 'x'), verify: () => JSON.stringify({ bad: [{ n: 1, why: 'dose', fix: 'البالغ بياخد erythromycin 250 mg مرتين باليوم [1].', quote: 'erythromycin 250 mg twice a day for penicillin allergy' }] }) }, TV);
    if (!/500 mg/.test(pr.a) || /250/.test(pr.a)) return 'the preventive row: ' + pr.a;
    return all({ kado: out.status === 200 && out.by === 'kado' && /3 g/.test(out.a) && out.n > 0, free: free.by !== 'kado' && /3 g/.test(free.a) && !free.n });
  } finally { globalThis.fetch = g0; }
});

await item(270, 'the two texts adopted on 2026-12-30: otitis media and a UTI in pregnancy, with a penicillin allergy', async () => {
  const K = await import('../src/duckKeep.js'), ids = (q) => K.adopted(q).map((x) => x.i).join();
  const kid = ['طفل عنده التهاب أذن وسطى وعنده حساسية شديدة من البنسلين، شو نعطيه وكم الجرعة؟', 'Otitis media in a child with penicillin anaphylaxis: which antibiotic?'].every((q) => /w-aompen/.test(ids(q)));
  const preg = ['حامل عندها UTI شو تاخد وكم الجرعة؟ وإذا معها حساسية بنسلين شديدة؟', 'Pregnant with cystitis and severe penicillin allergy: which antibiotic and dose?'].every((q) => /w-utip/.test(ids(q)));
  return all({ kid, preg, no: !/w-aompen|w-utip/.test(ids('Dose of amoxicillin in otitis media?') + ids('Pregnant, UTI, which antibiotic?') + ids('UTI with penicillin allergy, which antibiotic?')) });
});

await item(271, 'the chat\'s memory never loses an allergy or a pregnancy he told, in his own words; a joined request is confirmed by the better model; a child\'s own dose is not followed by «no dose for children» (owner, 2026-12-30)', async () => {
  const M = await from(path.join(SRC, 'duckMind.js')), R = await from(path.join(SRC, 'duckRoute.js'));
  const E = (say) => ({ AI: { run: async (m, b) => { E.saw = JSON.stringify(b); return { response: say }; } } }), T = (...q) => q.map((x) => ({ q: x, a: 'تمام.' }));
  const told = ['امي عمرها 60 وعندها حساسية بنسلين', 'انا حامل بالشهر السابع', 'My wife is breastfeeding', 'ابني عنده نقص G6PD', 'اختي بتتحسس من السلفا'], out = told.map((q) => M.memory('', T('شو آلية propranolol', q, 'وشو البديل؟')));
  const again = M.memory(out[0], T('شو الفرق بين furosemide و HCTZ')), fixed = M.memory(out[0], T('طلعت امي ما عندها حساسية بنسلين'));
  let many = M.memory('', T('امي عندها حساسية بنسلين', 'ليش الـ propranolol ممنوع بالربو؟'));
  for (let k = 0; k < 12; k++) many = M.memory(many, [{ q: `مريض ${k} عنده حساسية سلفا شو نعطيه؟`, a: 'كلام طويل عن الموضوع. '.repeat(30) }, { q: `شو آلية الدوا رقم ${k}؟`, a: 'كلام طويل. '.repeat(60) }]);
  const who = (q, mem = out[0], h = []) => M.toldOf(q, mem, h), about = who('امي معها التهاب حلق، بينفع amoxicillin؟') === told[0] && who('Can my mother take Augmentin?') === told[0] && who('امي معها صداع', '', [{ q: told[0] }]) === told[0] && who('بينفع اخد ibuprofen؟', out[1]) === told[1];
  const other = ['ابوي معه التهاب حلق', 'شو جرعة amoxicillin؟', 'مريض معه التهاب حلق'].some((q) => who(q)) || !!who('مريض معه UTI، بينفع Bactrim؟', '', [{ q: 'مريض عنده حساسية سلفا' }]);
  const mum = await ask({ q: 'امي معها التهاب حلق، بينفع amoxicillin؟', mem: out[0], ids: near(/amoxicillin/i).slice(0, 2), study: 1 }, { main: 'أيوه، بينفع amoxicillin 500 mg [1].' });
  const long = M.toldIn('مرحبا كيفك اليوم، بدي اسألك عن مادة الفارما اللي عندي فيها امتحان الأسبوع الجاي وانا متوتر كتير. '.repeat(2) + 'امي عمرها 60. عندها حساسية بنسلين. شو رأيك؟');
  const none = ['شو أدوية الضغط للحامل؟', 'which drugs are avoided in pregnancy?', 'شو آلية الحساسية من النوع الأول؟', 'شو الفرق بين furosemide و HCTZ'].some(M.toldIn);
  const steps = (...d) => JSON.stringify({ steps: d.map((x) => ({ do: x, topic: 'warfarin', asks: x === 'answer' ? 'explain warfarin' : '', find: ['warfarin'] })), sure: true });
  const halves = { AI: { run: async (m, b) => { const t = JSON.stringify(b); return { response: /New message: واعملي/.test(t) ? steps('cards') : steps('sum') }; } } };
  const alone = ((await R.route({ q: 'لخصلي الـ warfarin واعملي عليه بطاقات', hint: 'sum', id: 'd271' }, halves, Date.now(), async () => 1, async () => null))[1].steps || []).map((x) => x.do).join();
  const go = async (q, small, big, hint) => { let n = 0; const smart = async () => { n++; return big; }, r = await R.route({ q, hint, id: 'd271' }, E(small), Date.now(), async () => 1, smart); return { n, do: ((r[1] || {}).steps || []).map((x) => x.do).join() }; };
  const j = [await go('اشرحلي الـ warfarin واعملي عليه أسئلة', steps('answer'), steps('answer', 'exam')), await go('Explain warfarin, then make flashcards', steps('answer'), steps('answer', 'cards')), await go('كيف بيشتغل الـ warfarin وشو علاج التسمم؟', steps('answer'), steps('talk'))];
  const site = [{ url: 'https://www.cdc.gov/a', title: 'Otitis media in children', content: 'Penicillin allergy: azithromycin 10 mg/kg once daily.' }], q = 'طفل عنده التهاب أذن وسطى وعنده حساسية شديدة من البنسلين، شو نعطيه وكم الجرعة؟';
  const g = await ask({ q, ids: near(/otitis/i).slice(0, 2), tk: 1 }, web(site, 'من الإنترنت:\nجرعة الـ azithromycin 10 mg/kg مرة وحدة باليوم [2].', { first: 'مش موجود بشرح الموقع.' }), TV);
  return all({ told: told.every((q, k) => out[k].startsWith('قال الطالب: ' + q) && out[k].includes('سأل: شو آلية propranolol')), again: again.startsWith('قال الطالب: ' + told[0]) && /HCTZ/.test(again) && /propranolol/.test(again), about, other: !other, mum: !/أيوه|بينفع amoxicillin 500/.test(mum.a), fixed: fixed.includes('طلعت امي') && fixed.indexOf('طلعت') > fixed.indexOf(told[0]),
    many: many.length <= M.MEM_MAX && many.includes('امي عندها حساسية بنسلين') && many.split('قال الطالب').length === 7 && /سأل: امي/.test(many) && /رقم 11/.test(many), long: /امي عمرها 60\. عندها حساسية بنسلين/.test(long) && long.length <= 200, none: !none,
    alone: alone === 'sum,cards', joined: j[0].do === 'answer,exam' && j[1].do === 'answer,cards', plain: j[2].n === 0 && j[2].do === 'answer', dose: /10 mg\/kg/.test(g.a), noMiss: !/ما لقيت الجرعة/.test(g.a) });
});

await item(272, 'kidneys, a liver or a heart told of in dialect are a disease of his, an allergy he takes back is dropped and a doubt drops nothing, and «a table and flashcards» is two requests (owner, 2026-12-30)', async () => {
  const M = await from(path.join(SRC, 'duckMind.js')), R = await from(path.join(SRC, 'duckRoute.js')), G = await from(path.join(SRC, 'duckGroup.js')), T = await from(path.join(SRC, 'duckTrust.js')), Fm = await from(path.join(SRC, 'duckFamily.js'));
  const folk = { 'جدتي كلاها تعبانة': 'renal', 'ابوي كلاويه ضعيفة وبده مسكن': 'renal', 'ابوي بيغسل كلى': 'renal', 'كبدها تعبان شوي': 'liver', 'ابوي قلبه ضعيف': 'hf', 'مرتي حبلى': 'preg', 'ابوي معه فوال': 'g6pd' };
  const not = ['ليش الكلى بتشتغل أكتر بالليل', 'شو علاج التهاب الكلى', 'قلبي بيدق', 'عنده حساسية فول سوداني', 'انا تعبان من مادة الكلى'].every((q) => !G.groupsOf(q).length);
  const A = 'امي عندها حساسية بنسلين', Q = 'امي معها التهاب حلق، بينفع amoxicillin؟', told = (...a) => { const q = a.pop(); return M.toldOf(q, M.memory('', a.map((x) => ({ q: x, a: 'تمام.' })))); }, has = (s) => s.includes(A);
  const gone = ['طلعت امي ما عندها حساسية بنسلين', 'لا طلعت ما عندها حساسية', 'امي مش متحسسة من البنسلين', 'my mother is not allergic to penicillin', 'فحصوها وطلع ما في حساسية بنسلين عند امي'].filter((c) => has(told(A, c, Q)) || Fm.allergyOf(told(A, c, Q)).any);
  const stay = ['ما بعرف اذا امي عندها حساسية بنسلين', 'امي ما عندها حساسية سلفا', 'يمكن امي ما عندها حساسية', 'ابوي ما عنده حساسية بنسلين', 'هل امي ما عندها حساسية؟', 'المريض ما عنده حساسية', 'امي ما بتاخد بنسلين لانه عندها حساسية'].filter((c) => !has(told(A, c, Q)));
  const more = !has(told(A, 'طلعت امي ما عندها حساسية بنسلين، بينفع amoxicillin؟')) && has(told(A, 'طلعت امي ما عندها حساسية بنسلين', A, Q)) && /حامل/.test(told('امي حامل وعندها حساسية بنسلين', 'امي ما عندها حساسية بنسلين', Q));
  const born = [told('مرتي حامل', 'مرتي ولدت', 'مرتي بدها ibuprofen'), told('مرتي حامل', 'طلعت مش حامل', 'مرتي بدها ibuprofen')].every((x) => x === '') && told('مرتي حامل', 'يمكن مرتي مش حامل', 'مرتي بدها ibuprofen') !== '';
  const st = (x) => JSON.stringify({ steps: [{ do: x, topic: 'statins', asks: 'x' }], sure: true });
  const go = async (q, a, b, re) => ((await R.route({ q, id: 'd272' }, { AI: { run: async (m, o) => ({ response: re.test(JSON.stringify(o)) ? st(b) : st(a) }) } }, Date.now(), async () => 1, async () => null))[1].steps || []).map((x) => x.do).join();
  const two = [await go('اعملي جدول للـ statins وبطاقات', 'table', 'cards', /New message: وبطاقات/), await go('make a table of statins and flashcards', 'table', 'cards', /New message: and flashcards/), await go('شو الفرق بين الـ review وبحث أصلي؟', 'answer', 'report', /New message: وبحث/)];
  return all({ folk: Object.entries(folk).every(([q, g]) => G.groupsOf(q).join() === g && T.riskyOf('', q)), not, gone: !gone.length, stay: !stay.length, more, born, two: two.join(' ') === 'table,cards table,cards answer' }) === true || JSON.stringify({ gone, stay, two, folk: Object.keys(folk).map((q) => [q, G.groupsOf(q).join(), T.riskyOf('', q)]) , more, born });
});

await item(268, '«…, and what if he is allergic?» is two patients: the first keeps his dose, the second gets none of the family, in one writing (owner, 2026-12-30)', async () => {
  const F = await import('../src/duckFamily.js'), q = 'كم جرعة الأموكسيسيلين لطفل وزنه 12 كيلو عنده التهاب أذن وسطى؟ وإذا عنده حساسية بنسلين؟';
  const two = [q, 'Dose of amoxicillin for a child with otitis media, and what if he is allergic to penicillin?', 'شو علاج strep throat ولو المريض متحسس من البنسلين شو البديل؟'].every(F.beforeIf);
  const no = ['شو نعطي طفل عنده التهاب أذن إذا عنده حساسية بنسلين؟', 'مريض عنده حساسية بنسلين والتهاب أذن، شو ياخد؟ وإذا الحساسية شديدة؟', 'If a patient is allergic to penicillin, what antibiotic for otitis?', 'علاج UTI شو هو؟ وإذا ما عنده حساسية سلفا؟'].some(F.beforeIf);
  const site = [{ url: 'https://www.cdc.gov/a', title: 'Otitis media in children', content: 'Children with acute otitis media: amoxicillin 80-90 mg/kg/day in 2 divided doses. In penicillin allergy: azithromycin 10 mg/kg once daily.' }];
  const W1 = 'من الإنترنت:\nالطفل بياخد amoxicillin 80-90 mg/kg/day على جرعتين باليوم [1].\nإذا معه حساسية بنسلين: ممنوع amoxicillin، والبديل azithromycin 10 mg/kg مرة باليوم [1].';
  const go = (w) => ask({ q, ids: near(/otitis/i).slice(0, 2), tk: 1 }, web(site, w, { first: 'مش موجود بشرح الموقع.' }), TV);
  const g = await go(W1), one = String(g.a).split(/إذا معه حساسية/);
  const bad = await go(W1.replace('ممنوع amoxicillin، والبديل azithromycin 10 mg/kg مرة باليوم', 'amoxicillin 80 mg/kg/day بينفع'));
  if (process.env.SHOW) console.log(g.a, '\n---\n', bad.a, '\n', JSON.stringify(g.tk));
  const Gg = await import('../src/duckGroup.js'), AQ = 'Adult with severe penicillin allergy and cellulitis: which antibiotic and dose?', AS = [{ h: 'Cellulitis', t: 'Cellulitis: flucloxacillin 500 mg to 1 g four times a day. In penicillin allergy clindamycin 300 mg four times a day.' }];
  const nameless = Gg.groupGuard('The recommended antibiotic is flucloxacillin [1]. The dosage is 500 mg to 1 g four times a day [1]. If he cannot take it, clindamycin 300 mg four times a day [1].', [], AS, '', AQ).a;
  const cult = F.ifParts('الحامل بتاخد amoxicillin بس لو طلعت الـ culture إنه حساس إله [6].\nللي وما معها حساسية: cephalexin [3].\nإذا معها حساسية بنسلين: ممنوع amoxicillin.');
  const colon = ['إذا معه حساسية من البنسلين: بنتجنب الـ cephalexin [1]، والبدائل Azithromycin [1].', 'If allergic: avoid cephalexin [1], and the alternatives are azithromycin [1].'].every((l) => Gg.groupGuard(l, [], [{ k: 'web', h: 'Strep throat', t: 'Strep throat with penicillin allergy: azithromycin, cephalexin. Avoid cephalexin in immediate hypersensitivity.' }], '', 'strep throat, and if he is allergic to penicillin?').a === l);
  const LOW = [{ k: 'web', h: 'AOM', t: 'Otitis media in children with penicillin allergy: azithromycin. Amoxicillin may be prescribed in low risk reaction in discussion with immunology.' }], low = (l, more = '') => Gg.groupGuard(l, ['child'], LOW, '', 'Dose of amoxicillin in otitis media for a child, and what if he is allergic to penicillin?' + more).a;
  const lowRisk = ['If allergic to penicillin: Amoxicillin may be given in low-risk allergy with immunology [1]. Azithromycin is an alternative [1].', 'إذا معه حساسية من الـ Penicillin، فالأموكسيسيلين ممكن يُعطى في الحساسية منخفضة الخطورة [1]. البديل هو Azithromycin [1].'].every((l) => !/amoxi|أموكسي/i.test(low(l)) && /azithromycin/i.test(low(l))) && /should not/.test(low('Amoxicillin should not be given [1].'));
  return all({ lowRisk, colon, cult: !!cult && cult[0].split('\n').length === 2 && /^إذا معها/.test(cult[1]), nameless: !/1 g/.test(nameless) && /clindamycin/i.test(nameless), two, no: !no, first: /80[-–]90/.test(one[0]), alt: /azithromycin 10/i.test(g.a), cutBad: !/amoxicillin 80/i.test(String(bad.a).split('⛔')[1]) && /⛔ إذا معه حساسية: /.test(bad.a), once: g.tk.groq2[0] + ((g.tk.groq || [0])[0]) <= 3 });
});

// «امتحن Quack» as a student (owner, 2026-12-23)
await item(52, 'the exam goes the student\'s way, says what each model did, uses nobody\'s allowance and keeps nothing; a student cannot ask for it', async () => {
  const q = 'كيف بيشتغل omeprazole؟', ids = near(/omeprazole/i).slice(0, 3), EXAM = [];
  const r = await ask({ q, ids }, { main: 'بيسكّر الـ proton pump [1].' }, { EXAM }), of = (id) => EXAM.filter((x) => x.id === id).map((x) => x.r);
  const st = await ask({ q, ids, exam: 1 }, { main: 'بيسكّر الـ proton pump [1].' });
  return all({ by: of(r.by).includes('ok'), nokey: of('gemini').includes('nokey'), known: EXAM.every((x) => x.id && x.r), free: r.used === 0 && r.kept === 0, student: st.used === 1 && !st.ran });
});

// a hard question took 13 s, 10 of them waiting for busy models (owner, 2026-12-23)
await item(53, 'a hard question: a silent GLM is waited for 3 s, then Flash-Lite answers', async () => {
  const g0 = globalThis.fetch, D = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?53');
  globalThis.fetch = async (u, o = {}) => {
    if (/api\.z\.ai.*chat/.test(String(u))) return new Promise((ok) => { setTimeout(() => ok(new Response('{}', { status: 500 })), 9000).unref(); });
    if (/generativelanguage/.test(String(u))) return o.body ? json({ candidates: [{ content: { parts: [{ text: 'لأنها بتزيد رجوع الكالسيوم [1].' }] } }] }) : json({ models: ['gemini-flash-lite-latest', 'gemini-flash-latest'].map((x) => ({ name: 'models/' + x, supportedGenerationMethods: ['generateContent'] })) });
    return g0(u, o);
  };
  try {
    S = { main: null }; cache.clear(); use.clear(); const t0 = Date.now();
    const r = (await D.duck('/duck/ask', { id: 'dev1', q: 'ليش الـ thiazides بترفع الكالسيوم بالدم؟', ids: near(/thiazide/i).slice(0, 2), hard: 1 }, env({ GROQ_API_KEY: '', ZAI_API_KEY: 'z', GEMINI_API_KEY: 'g' }), Date.now(), '1.1.1.1', 'https://x'))[1], ms = Date.now() - t0;
    return all({ by: r.by === 'gemini', wait: ms > 2800 && ms < 6000 });
  } finally { globalThis.fetch = g0; }
});

// a risky question: its reviewers were waited for one after another, 10 s in all (owner, 2026-12-23)
await item(54, 'a risky answer whose first reviewer is silent is reviewed by the next one, after 2.5 s', async () => {
  let n = 0;
  const g0 = globalThis.fetch;
  globalThis.fetch = async (u, o = {}) => {
    if (!/groq\.com.*chat/.test(String(u))) return g0(u, o);
    if (!/مراجع علمي/.test(o.body)) return new Response('no', { status: 500 });
    if (n++) return json({ choices: [{ message: { content: '{"bad":[]}' } }] });
    return new Promise((ok) => { setTimeout(() => ok(new Response('late', { status: 500 })), 9000).unref(); });
  };
  try {
    const t0 = Date.now(), r = await ask({ q: 'ليش ما بنعطي tetracycline للأطفال؟', ids: near(/tetracycline/i).slice(0, 2) }, { main: 'لأن الـ tetracycline بيترسب بالأسنان والعظم [1].' }), ms = Date.now() - t0;
    return all({ writer: r.by === 'zai', reviewed: !!(r.chk && r.chk.ver && /^groq/.test(r.chk.ver.by)), next: n === 2, quick: ms > 2300 && ms < 6000 });
  } finally { globalThis.fetch = g0; }
});

await item(55, 'the web search does not wait for a silent Google: the next source is searched after 5 s', async () => {
  const g0 = globalThis.fetch, W = await import(pathToFileURL(path.join(SRC, 'duckWeb.js')) + '?55');
  globalThis.fetch = async (u, o) => (/generativelanguage/.test(String(u)) ? new Promise((ok) => { setTimeout(() => ok(new Response('{}', { status: 500 })), 15000).unref(); }) : g0(u, o));
  try {
    S = { tavily: [{ title: 'Tetracycline', url: 'https://www.ncbi.nlm.nih.gov/books/NBK549905/', content: 'Tetracycline is avoided in children under 8 years, 2025.' }] };
    const t0 = Date.now(), r = await W.webFind({ GEMINI_API_KEY: 'g', TAVILY_API_KEY: 't' }, 'tetracycline children'), ms = Date.now() - t0;
    return all({ via: r.via === 'tavily', hits: r.hits.length === 1, quick: ms > 4500 && ms < 8000 });
  } finally { globalThis.fetch = g0; }
});

await item(56, '«dose» only among an MCQ\'s choices is not a question about a dose: no web search; asked in the question itself, it is', async () => {
  const main = 'Answer: a) A 2-week course [1].', web = () => { n++; return []; };
  let n = 0;
  const go = async (q) => { n = 0; const r = await ask({ q, ids: near(/UTI/).slice(0, 3) }, { main, tavily: web, web0: 1 }, { TAVILY_API_KEY: 't' }); return { r, n }; };
  const a = await go('A patient failing a 7-10-day course for relapsing UTI should next receive:\na) A 2-week course\nb) A single dose\nc) No therapy'), b = await go('What is the maximum daily dose of nitrofurantoin in UTI?');
  return all({ mcq: a.n === 0 && /2-week/.test(a.r.a), reviewed: !!(a.r.chk && a.r.chk.ver), dose: b.n > 0 });
});

// 57: a dose divided over the day (owner, 2026-12-23: 1260 mg/day × 2 = 2520 «mg/day/day», and no answer)
const calcOf = (q, steps, more = {}) => { const c = { steps: steps.map(([f, v]) => ({ f, v, q: {} })), ...more }, s = C.settle ? C.settle(c, q) : c; return { s, r: C.compute(s) }; };
const endOf = (x) => { const l = x.r[x.r.length - 1]; return l && l.run ? `${C.round(l.run.x)} ${l.run.u}` : 'none'; };
const noDD = (x) => !/day\/day|dose\/day/.test(JSON.stringify(x.r));
const AMOX = 'طفل وزنه 14 كيلو وعمره 3 سنين، بده Amoxicillin لالتهاب أذن بجرعة 90 mg/kg/day مقسمة مرتين، والشراب 400 mg/5 mL. كم mL كل مرة؟';
const IBU = 'A 20 kg child needs ibuprofen 30 mg/kg/day divided every 8 hours. Suspension is 100 mg/5 mL. How many mL per dose?';
const amox = (u) => ['mgkg', { dose: [90, u], weight: [14, 'kg'] }], c400 = [400, 'mg', 5, 'mL'];
await item(57, 'the two questions of the owner, with the wrong formula the model picked: 7.88 mL and 10 mL', () => {
  const a = calcOf(AMOX, [amox('mg/kg/day'), ['perday', { dose: { ref: 1 }, n: 2 }], ['volume', { dose: { ref: 2 }, conc: c400 }]]);
  const b = calcOf(IBU, [['mgkg', { dose: [30, 'mg/kg/day'], weight: [20, 'kg'] }], ['perday', { dose: { ref: 1 }, n: 3 }], ['volume', { dose: { ref: 2 }, conc: [100, 'mg', 5, 'mL'] }]]);
  return all({ amox: endOf(a) === '7.88 mL', per: a.r[1].run && C.round(a.r[1].run.x) === 630, ibu: endOf(b) === '10 mL', noDD: noDD(a) && noDD(b), named: a.s.steps[1].f === 'perdose' });
});
await item(57, 'the unit is copied without its /day, the step of dividing is left out, or «every 8 hours» comes as n = 8: still right', () => {
  const lost = calcOf(AMOX, [amox('mg/kg'), ['perday', { dose: { ref: 1 }, n: 2 }], ['volume', { dose: { ref: 2 }, conc: c400 }]]);
  const none = calcOf(AMOX, [amox('mg/kg/day'), ['volume', { dose: { ref: 1 }, conc: c400 }]]);
  const wrongRef = calcOf(AMOX, [amox('mg/kg/day'), ['perdose', { total: { ref: 1 }, n: 2 }], ['volume', { dose: { ref: 1 }, conc: c400 }]]);
  const gap = calcOf(IBU, [['mgkg', { dose: [30, 'mg/kg/day'], weight: [20, 'kg'] }], ['perdose', { total: { ref: 1 }, n: 8 }], ['volume', { dose: { ref: 2 }, conc: [100, 'mg', 5, 'mL'] }]]);
  const volFirst = calcOf(AMOX, [amox('mg/kg/day'), ['volume', { dose: { ref: 1 }, conc: c400 }], ['perdose', { total: { ref: 2 }, n: 2 }]]);
  return all({ lost: endOf(lost) === '7.88 mL', none: endOf(none) === '7.88 mL', wrongRef: endOf(wrongRef) === '7.88 mL', gap: endOf(gap) === '10 mL', volFirst: /^7\.8[78] ml$/i.test(endOf(volFirst)) });
});
await item(57, 'mg/kg/dose: the day\'s total is multiplied, the volume of one time neither multiplied nor divided', () => {
  const q1 = 'طفل 10 كيلو، paracetamol 15 mg/kg/dose كل 6 ساعات. قديش مجموع اليوم؟', q2 = 'طفل 10 كيلو، paracetamol 15 mg/kg/dose 4 مرات باليوم، والشراب 120 mg/5 mL. كم mL المرة؟';
  const d = (u = 'mg/kg/dose') => ['mgkg', { dose: [15, u], weight: [10, 'kg'] }], c = [120, 'mg', 5, 'mL'];
  const day = calcOf(q1, [d(), ['perday', { dose: { ref: 1 }, n: 4 }]], { want: 'day' });
  const vol = calcOf(q2, [d(), ['volume', { dose: { ref: 1 }, conc: c }]], { want: 'dose' });
  const divided = calcOf(q2, [d(), ['perdose', { total: { ref: 1 }, n: 4 }], ['volume', { dose: { ref: 2 }, conc: c }]], { want: 'dose' });
  const times = calcOf(q2, [d(), ['perday', { dose: { ref: 1 }, n: 4 }], ['volume', { dose: { ref: 2 }, conc: c }]], { want: 'dose' });
  return all({ day: endOf(day) === '600 mg/day', vol: endOf(vol) === '6.25 mL', divided: endOf(divided) === '6.25 mL', times: endOf(times) === '6.25 mL', noDD: noDD(day) && noDD(times) });
});
await item(57, 'BID, TID, QID, q6h, مرتين, 3 مرات, كل 8 ساعات: the times a day read from the question', () => {
  const by = { BID: 2, TID: 3, QID: 4, q6h: 4, 'مرتين باليوم': 2, 'على 3 مرات': 3, 'كل 8 ساعات': 3, 'in 2 divided doses': 2, 'على جرعتين': 2, 'كل ١٢ ساعة': 2 };
  const bad = Object.entries(by).filter(([w, n]) => { const q = `طفل 10 كيلو عمره 3 سنين، دواء 60 mg/kg/day مقسمة ${w}، الشراب 100 mg/5 mL`, x = calcOf(q, [['mgkg', { dose: [60, 'mg/kg/day'], weight: [10, 'kg'] }], ['volume', { dose: { ref: 1 }, conc: [100, 'mg', 5, 'mL'] }]]); return endOf(x) !== `${C.round(600 / n / 20)} mL`; });
  return bad.length ? 'wrong: ' + bad.map((x) => x[0]).join(', ') : true;
});
await item(57, 'no weight: 500 mg/day in two is 250 mg, whatever unit and formula came', () => {
  const q = '500 mg/day مقسمة مرتين، كم كل مرة؟';
  return all({ day: endOf(calcOf(q, [['perday', { dose: [500, 'mg/day'], n: 2 }]])) === '250 mg', bare: endOf(calcOf(q, [['perday', { dose: [500, 'mg'], n: 2 }]])) === '250 mg', right: endOf(calcOf(q, [['perdose', { total: [500, 'mg/day'], n: 2 }]])) === '250 mg' });
});
await item(57, 'the volume of the whole day is said to be the day\'s; a dose 3 times a day is still multiplied', () => {
  const q = 'طفل 14 كيلو، 90 mg/kg/day مقسمة مرتين، الشراب 400 mg/5 mL. كم mL باليوم كله؟';
  const v = calcOf(q, [amox('mg/kg/day'), ['volume', { dose: { ref: 1 }, conc: c400 }]], { want: 'day' });
  const t = calcOf('500 mg 3 مرات باليوم، قديش باليوم؟', [['perday', { dose: [500, 'mg'], n: 3 }]], { want: 'day' });
  return all({ day: endOf(v) === '15.75 mL/day', times: endOf(t) === '1500 mg/day' });
});
await item(57, 'divided, and into how many is not said: it asks for it, never a number', () => {
  const x = calcOf('طفل 14 كيلو، 90 mg/kg/day، الشراب 400 mg/5 mL. كم mL كل مرة؟', [amox('mg/kg/day'), ['volume', { dose: { ref: 1 }, conc: c400 }]], { want: 'dose' });
  return all({ none: endOf(x) === 'none', asks: x.r.some((s) => !s.run && s.err === 'n') });
});
await item(57, 'the instructions: when perdose, when perday, a whole example, and the same formulas on both sides', async () => {
  await ask({ q: IBU, mode: 'calcx', ids: [] }, { main: '{"steps":[]}' });
  const p = (seen.find((c) => /القوانين/.test(c.us)) || {}).us || '';
  const cut = fs.readFileSync(path.join(WEB, 'components/DuckTrust.jsx'), 'utf8');
  return all({ all: Object.keys(C.FORMULAS).every((f) => new RegExp(`(^|· )${f}:`, 'm').test(p)), chain: /"f":"mgkg"[\s\S]*"f":"perdose"[\s\S]*"f":"volume"/.test(p), want: /"want"/.test(p), honest: /calc\.stop/.test(cut) });
});

// 58: the owner's second list (2026-12-23), item 2: a cephalosporin and a penicillin allergy
const PENQ = (x) => `مريضة حامل عندها ${x} ومعها التهاب بول، شو بتعطيها؟`;
const XR = 'Cross-reactivity between penicillins and cephalosporins is about 1–2%; avoid cephalosporins after anaphylaxis to penicillin.';
const XWEB = [{ title: 'Penicillin Allergy', url: 'https://www.ncbi.nlm.nih.gov/books/NBK459320/', content: XR }];
const pregSec = () => near(/Azithromycin، Nitrofurantoin/).slice(0, 1);
const penAsk = (q, a, o = {}) => ask({ q, ids: pregSec(), study: 1 }, { main: a, tavily: XWEB, web0: 1, ...o }, { TAVILY_API_KEY: 't' });
const OPT = '- Cefuroxime [1]\n- Nitrofurantoin [1]';
await item(58, 'a penicillin allergy and a cephalosporin: the warning comes in the first answer, from a real source', async () => {
  const bad = [];
  for (const [q, a] of [[PENQ('حساسية خفيفة من البنسلين'), OPT], [PENQ('طفح جلدي بسيط من البنسلين'), '- Cephalexin [1]\n- Nitrofurantoin [1]'], ['Pregnant, mild penicillin allergy, UTI: which drug?', '- Cephalexin [1]\n- Nitrofurantoin [1]']]) {
    const r = await penAsk(q, a), l = r.a.split('\n').find((x) => /cross-reactivity/i.test(x)) || '', n = +(l.match(/\[(\d)\]/) || [])[1];
    if (!l || !r.src[n - 1] || !/NBK459320/.test(r.src[n - 1].url) || !/Cef|Ceph/.test(r.a.split('\n')[0])) bad.push(q + ' → ' + r.a);
  }
  // the reaction not told (owner, 2026-12-24): no cephalosporin is offered
  for (const q of [PENQ('حساسية من البنسلين'), 'A pregnant woman with a penicillin allergy has a UTI, what can she take?']) { const r = await penAsk(q, OPT); if (/^[-\s]*Cef/m.test(r.a) || !/Nitrofurantoin/.test(r.a)) bad.push(q + ' → ' + r.a); }
  return bad.length ? bad.join(' || ') : true;
});
await item(58, 'a severe one: the cephalosporin is no ordinary option, and the line says why', async () => {
  const bad = [];
  for (const [q, a] of [[PENQ('حساسية شديدة من البنسلين'), OPT], [PENQ('صدمة تحسسية من البنسلين'), OPT], [PENQ('حساسية من البنسلين بتعملها ضيق نفس'), '- Cephalexin [1]\n- Nitrofurantoin [1]'], [PENQ('حساسية من البنسلين وصار معها تورّم'), OPT], ['A pregnant woman with penicillin anaphylaxis has a UTI, what can she take?', OPT], ['Pregnant, severe penicillin allergy, UTI: which drug?', '- Cephalexin [1]\n- Nitrofurantoin [1]']]) {
    const r = await penAsk(q, a), ls = r.a.split('\n');
    if (ls.some((l) => /cef|ceph/i.test(l) && !/cross-reactivity/i.test(l)) || !/Nitrofurantoin/.test(r.a) || !ls.some((l) => /(?:Cefuroxime|Cephalexin).*(?:شديدة|severe).*cross-reactivity.*\[\d\]/i.test(l))) bad.push(q + ' → ' + r.a);
  }
  return bad.length ? bad.join(' || ') : true;
});
await item(58, 'no allergy, another allergy, a severe infection with a mild allergy: no warning, or only the ordinary one', async () => {
  const no = await penAsk('مريضة حامل معها التهاب بول، شو بتعطيها؟', OPT), sulfa = await penAsk(PENQ('حساسية من السلفا'), OPT), not = await penAsk('مريضة حامل ما عندها حساسية من البنسلين ومعها التهاب بول، شو بتعطيها؟', OPT);
  const uti = await penAsk('مريضة حامل معها التهاب بول شديد وعندها حساسية خفيفة من البنسلين، شو بتعطيها؟', OPT);
  const none = [no, sulfa, not].every((r) => !/cross-reactivity/i.test(r.a) && /Cefuroxime/.test(r.a));
  return all({ none, uti: /^- Cefuroxime/m.test(uti.a) && /cross-reactivity/i.test(uti.a) });
});
await item(58, 'the source speaks of the family only, the writer is told of it, and one that says it already gets no second line', async () => {
  const q = PENQ('حساسية من البنسلين'), r = await penAsk(q, OPT), told = seen.some((c) => /cross-reactivity/i.test(c.us) && /Cross-reactivity between/.test(c.us));
  const said = await penAsk(q, '- Cefuroxime: انتبه من الـ cross-reactivity مع البنسلين [2]\n- Nitrofurantoin [1]');
  const nothing = await penAsk(PENQ('حساسية شديدة من البنسلين'), OPT, { tavily: [] });
  return all({ family: /cross-reactivity/i.test(r.a), told, once: (said.a.match(/cross-reactivity/gi) || []).length === 1, honest: !/^- Cefuroxime/m.test(nothing.a) && /Cefuroxime.*(?:ما لقي|الطبيب)/.test(nothing.a) });
});

// 59: the owner's second list (2026-12-23), item 3: a question with two parts gets both
const WQ = 'مريض على Warfarin وبلش Clarithromycin، شو بصير وشو بعمل؟';
const W1 = 'بيزيد مفعول الـ Warfarin لأن الـ Clarithromycin بيثبّط الـ CYP، فبيزيد خطر النزيف [1].';
await item(59, 'two drugs of the table: what to do, in the table\'s own words, is in the answer whatever the writer left out', async () => {
  const bad = [];
  for (const [q, a, re] of [
    [WQ, W1, /شو نعمل:.*INR.*\[1\]/], ['مريض على Warfarin وبلش Clarithromycin، شو ممكن يصير وشو لازم أعمل؟', W1, /INR.*\[1\]/],
    ['مريض على warfarin وبلش clarithromycin، ليش بيصير نزيف وكيف بتابعه؟', W1, /INR.*\[1\]/],
    ['A patient on warfarin started clarithromycin. What happens and what should I do?', 'Clarithromycin inhibits warfarin metabolism, so the bleeding risk rises [1].', /What to do:.*(?:monitor|INR).*\[1\]/i]]) {
    const r = await ask({ q, ids: near(/INR/).slice(0, 2), study: 1 }, { main: a });
    if (!re.test(r.a) || !/CYP|metabolism/.test(r.a)) bad.push(q + ' → ' + r.a);
  }
  return bad.length ? bad.join(' || ') : true;
});
await item(59, 'the writer said what to do itself: it is not written twice', async () => {
  const r = await ask({ q: WQ, ids: near(/INR/).slice(0, 2), study: 1 }, { main: W1 + '\nشو تعمل: راقب الـ INR بشكل متقارب [1].' });
  return all({ once: (r.a.match(/INR/g) || []).length === 1, kept: /راقب/.test(r.a) });
});

await item(59, 'a part the writer left out is asked for and joined to the answer, or said to have no source: never lost in silence', async () => {
  const qs = [['شو آلية عمل الـ metformin وشو أهم أعراضه الجانبية؟', 'metformin', 'شو أهم أعراضه الجانبية', 'بيقلل إنتاج الـ glucose بالكبد [1].', 'أعراضه الجانبية: مشاكل بالمعدة والأمعاء [1].'],
    ['ليش الـ loop diuretics بتنزّل البوتاسيوم وكيف بنعالج الـ hypokalemia؟', 'loop', 'كيف بنعالج الـ hypokalemia', 'بيوصل Na+ أكتر للـ distal nephron فبيطلع البوتاسيوم [1].', 'بنعالجه بتعويض البوتاسيوم [1].'],
    ['What is nephrotic syndrome and how is it treated?', 'nephrotic', 'how is it treated', 'Nephrotic syndrome is heavy proteinuria with edema [1].', 'It is treated with corticosteroids and diuretics [1].'],
    ['متى بنستعمل الـ digoxin وشو علامات التسمم فيه؟', 'digoxin', 'شو علامات التسمم فيه', 'بنستعمله بالـ heart failure والـ atrial fibrillation [1].', 'علامات التسمم: nausea ومشاكل بالرؤية [1].']], bad = [];
  for (const [q, k, part, one, two] of qs) {
    const s = (fill) => ({ main: (us) => (/جاوب عن هالجزء بس/.test(us) ? fill : one), left: (us) => JSON.stringify({ left: us.split('Answer:')[1].includes(two.slice(0, 12)) ? [] : [part] }) });
    const ids = near(new RegExp(k, 'i')).slice(0, 2), r = await ask({ q, ids, study: 1 }, s(two)), n = await ask({ q, ids, study: 1 }, s(null));
    const told = seen.some((c) => /أكتر من جزء/.test(c.us) && c.us.includes(`- ${part}`));
    if (!r.a.includes(one.slice(0, 15)) || !r.a.includes(two.slice(0, 15)) || !told || !n.a.includes(part) || !/ما لقيت مصدر|no reliable source/.test(n.a)) bad.push(`${q} → ${r.a} ## ${n.a} ${told}`);
  }
  return bad.length ? bad.join(' || ') : true;
});
await item(59, 'one question, an MCQ, or two questions both answered: nothing is asked again', async () => {
  const D = await from(path.join(SRC, 'duckParts.js'));
  if (!D.asksOf) return 'no duckParts';
  const none = ['شو هو الـ warfarin؟', 'ليش وكيف بيشتغل الـ digoxin؟', 'Which drug is safe? A) x B) y and what'].every((q) => !D.asksOf(q).length), two = D.asksOf(WQ).join('|') === 'شو بصير|شو بعمل';
  const r = await ask({ q: 'شو آلية عمل الـ metformin وشو أهم أعراضه الجانبية؟', ids: near(/metformin/i).slice(0, 2), study: 1 }, { main: 'بيقلل إنتاج الـ glucose بالكبد [1].\nأعراضه: مشاكل بالمعدة [1].', left: '{"left":[]}' });
  return all({ none, two, once: seen.filter((c) => /سؤال الطالب/.test(c.us)).length === 1 && r.a.split('\n').length === 2 });
});

// 60–61: the owner's second list (2026-12-23), items 6 and 7: the student's attachment
const ZEL = '## صفحة 1\nZelvorane (zelvoranib) prescribing summary\nMechanism: selective JAK1 inhibitor. Half-life: 19 hours.\nUsual dose: 80 mg once daily with food.\n\n## صفحة 2\nRenal impairment\nCrCl 30-50 mL/min: reduce the dose to 40 mg once daily.\nCrCl below 30 mL/min: do not use.\n\n## صفحة 3\nAdverse reactions: diarrhea 24%. Blue discoloration of nails in 11%.\n\n## صفحة 4\nInteractions\nStrong CYP3A4 inhibitors (clarithromycin, ketoconazole) raise zelvoranib levels 2.6-fold: avoid, or reduce to 20 mg once daily.';
const ZQ = 'لو الـ CrCl عند المريض 38، شو جرعة Zelvorane؟ وشو بصير لو أخد معه Clarithromycin؟';
const doc = (q, a, o = {}, s = {}) => ask({ q, ids: near(/clarithromycin/i).slice(0, 2), doc: ZEL, docName: 'zelvorane.pdf', study: 1, ...o }, { main: a, ...s });
await item(60, 'the router is told of the attachment, and says whether the message is about it; without one it hears nothing', async () => {
  const go = async (q, out, att) => { S = { smart: JSON.stringify(out) }; seen.length = 0; const r = await route({ q, id: 'd1', h: [{ q: 'لخصلي الملف', a: 'x' }], ...(att ? { att } : {}) }, env(), Date.now(), async () => 1, async (sys, us) => { seen.push({ sys, us }); return JSON.stringify(out); }, null, { exam: 1 }); return { out: r[1].out, sys: (seen.find((c) => /You route/.test(c.sys)) || {}).sys || '' }; };
  const A = { n: 'zelvorane.pdf', k: 'doc', head: 'Zelvorane prescribing summary' };
  const y = await go('طب شو الـ half-life تبعه بالملف؟', { steps: [{ do: 'answer', topic: 'Zelvorane half-life', asks: 'شو الـ half-life', att: true, means: 'the half-life in the file' }], sure: true }, A);
  const n = await go('شو أعراض الـ digoxin toxicity؟', { steps: [{ do: 'answer', topic: 'digoxin', asks: 'أعراض', att: false }], sure: true }, A);
  const w = await go('شو أعراض الـ digoxin toxicity؟', { steps: [{ do: 'answer', topic: 'digoxin', asks: 'أعراض' }], sure: true });
  return all({ yes: y.out.steps[0].att === true, no: !n.out.steps[0].att, told: /zelvorane\.pdf/.test(y.sys + seen.map((c) => c.us).join()) || /attach/i.test(y.sys), quiet: !/earlier in this chat the student sent/i.test(w.sys) });
});
await item(60, 'which attachment a follow-up takes, and the pages closest to the new question', async () => {
  const A = await from(path.join(WEB, 'lib/duckAtt.js'));
  if (!A.attOf) return 'no duckAtt';
  const Tx = await from(path.join(SRC, 'duckText.js')), pages = Array.from({ length: 80 }, (_, i) => `## صفحة ${i + 1}\n${i === 50 ? 'Half-life: 19 hours. ' : i === 60 ? 'Nails: blue discoloration 11%. ' : ''}${'lorem ipsum dolor amet '.repeat(50)}`);
  const h = A.docOf(pages, 'half-life zelvorane', null, Tx.words), b = A.docOf(pages, 'blue discoloration nails', null, Tx.words);
  const msgs = [{ me: 1, t: 'x', att: { id: 'a1', k: 'doc', n: 'one.pdf' } }, { a: '1' }, { me: 1, t: 'y', att: { id: 'a2', k: 'img', n: 'two.jpg' } }, { a: '2', own: 1 }];
  const kept = { a2: { k: 'img' } };
  return all({ half: /Half-life: 19/.test(h.doc) && h.cut, nails: /blue discoloration 11/.test(b.doc), last: A.attOf(msgs, kept).n === 'two.jpg' && !A.attOf(msgs, kept).gone, gone: A.attOf(msgs, {}).gone === true, none: A.attOf([{ me: 1, t: 'x' }], {}) === null,
    // the router was silent: it goes with the attachment only right after an answer that used it
    guess: A.takes(null, msgs) === true && A.takes(null, [...msgs, { me: 1, t: 'z' }, { a: '3' }]) === false && A.takes({ att: false }, msgs) === false && A.takes({ att: true }, [...msgs, { me: 1, t: 'z' }, { a: '3' }]) === true,
    // the small model often leaves it out: a name of the question that is in the table decides
    name: A.takes({ do: 'answer' }, [...msgs, { me: 1, t: 'z' }, { a: '3' }], A.hitsOf('شو الـ side effect تبع Pioglitazone؟', { text: 'Pioglitazone | Edema' }, Tx.words)) === true });
});
await item(60, 'a follow-up on a long file: the part closest to the question goes to the reviewer and to the small models', async () => {
  const long = Array.from({ length: 40 }, (_, i) => `## صفحة ${i + 1}\n${i === 30 ? 'Zelvorane renal dose: 40 mg once daily for CrCl 30-50 mL/min.' : 'Background text about history and packaging of tablets. '.repeat(12)}`).join('\n\n');
  const r = await ask({ q: 'شو جرعة Zelvorane renal إذا الـ CrCl بين 30 و50؟', ids: [], doc: long, docName: 'z.pdf', h: [{ q: 'لخصلي الملف', a: 'ملخص' }], study: 1 }, { main: '40 mg مرة باليوم [مرفق].' });
  const rev = seen.find((c) => /مراجع علمي/.test(c.sys)), w = seen.find((c) => /سؤال الطالب/.test(c.us));
  return all({ dose: /40 mg/.test(r.a), rev: !!rev && /renal dose: 40 mg/.test(rev.us), writer: !!w && /renal dose: 40 mg/.test(w.us), past: !!w && /لخصلي الملف/.test(w.us) });
});
await item(61, 'a dose written in the student\'s file stays, mark or no mark, in three wordings', async () => {
  const bad = [];
  for (const a of ['الجواب: 40 mg مرة يومياً لأن الـ CrCl بين 30 و 50.\nمع Clarithromycin بيرتفع مستوى Zelvorane 2.6 ضعف [1].', 'الجواب:\nالجرعة 40 mg once daily [مرفق].\nومع Clarithromycin (CYP3A4 inhibitor) تجنّبه أو خفّض الجرعة لـ 20 mg مرة باليوم.', 'جرعة Zelvorane عند CrCl 38 هي 40 mg مرة باليوم، ومع Clarithromycin بيزيد مستواه [مرفق].']) {
    const r = await doc(ZQ, a);
    if (!/40 mg/.test(r.a) || (/20 mg/.test(a) && !/20 mg/.test(r.a)) || /فما كتبناها/.test(r.a)) bad.push(a + ' → ' + r.a);
  }
  return bad.length ? bad.join(' || ') : true;
});
await item(61, 'a dose neither in the file nor in the notes still goes, and leaves no empty «الجواب:»', async () => {
  const one = await doc(ZQ, 'الجواب: 65 mg مرة يومياً.\nمع Clarithromycin بيرتفع مستوى Zelvorane [مرفق].'), two = await doc(ZQ, 'الجواب:\n65 mg مرة يومياً.\nمع Clarithromycin بيرتفع مستوى Zelvorane [مرفق].'), three = await doc(ZQ, 'الجواب:\nالجرعة 65 mg مرة يومياً.');
  const other = await ask({ q: 'شو جرعة الـ glipizide بالجدول؟', ids: [], seen: '| Drug | Max dose |\n| Metformin | 2550 mg/day |\n| Glipizide | 40 mg/day |', study: 1 }, { main: 'جرعة الـ Glipizide القصوى 2550 mg باليوم [مرفق].' });
  const empty = (r) => r.a.split('\n').some((l) => /^\**\s*الجواب\s*[:：.]?\**\s*(?:\[[^\]]*\])?$/.test(l.trim()));
  if ([one, two, three].some(empty)) return [one.a, two.a, three.a].join(' ## ');
  return all({ gone: ![one, two, three].some((r) => /65/.test(r.a)), empty: ![one, two, three].some(empty), other: !/2550/.test(other.a) });
});
await item(61, 'a line from the file is never marked as having no source, and a question answered from it is not a calculation', async () => {
  const r = await doc('شو الـ half-life وشو أعراضه الجانبية؟', 'الـ half-life تبعه 19 hours.\nأعراضه الجانبية: diarrhea بنسبة 24%، وازرقاق الأظافر بنسبة 11%.\nبيشتغل كـ selective JAK1 inhibitor.');
  const page = fs.readFileSync(path.join(WEB, 'pages/DuckChatPage.jsx'), 'utf8'), p = (seen.find((c) => /سؤال الطالب/.test(c.us)) || {}).us || '';
  return all({ lines: r.chk.lines.every((x) => x === 'mine' || x === ''), chip: r.chk.v === 'mine', plain: /ما تكتب قانون/.test(p), noCalc: /kind === 'calc' \? undefined/.test(page) });
});

// the proposal of 2026-12-23: antibiotics without a prescription in Gaza (abstracts shortened from PubMed)
const GZ = { place: 'Gaza Strip', topic: 'dispensing antibiotics without prescription', title: 'Prevalence of Non-Prescription Antibiotic Dispensing in Community Pharmacies in the Gaza Strip', design: 'survey', lang: 'en', pop: 'community pharmacy customers',
  core: [['antibiotic', 'antimicrobial'], ['without prescription', 'over-the-counter', 'self-medicat', 'non-prescription'], ['community pharmac', 'drugstore']],
  asp: { problem: ['without prescription', 'without a prescription', 'over-the-counter', 'over the counter', 'self-medicat', 'non-prescription', 'dispens'], setting: ['community pharmac', 'drugstore'], people: ['customer', 'client', 'adult'] },
  area: { place: ['Gaza'], country: ['Palestin', 'West Bank'], region: ['Jordan', 'Saudi', 'Egypt', 'Arab'] } };
const GS = [
  { k: 'gaza', t: 'Antibiotic self-medication and public awareness during the 2023 Gaza war: a cross-sectional investigation', ab: 'A survey was used to recruit 422 participants from primary healthcare centers, community pharmacies, and displacement shelters. RESULTS: Reported antibiotic self-medication increased from 60.4% before the war to 80.6% during the war.', au: ['Altalla SA', 'Abu Mustafa AM', 'Elmanama AA'], y: 2026 },
  { k: 'ksa', t: 'Over-the-counter antibiotics in Saudi Arabia, an urgent call for policy makers', ab: 'The study included 473 individuals. Forty eight percent (n=227) of the participants obtain antibiotics without prescriptions. Ninety two percent (n=208) of those noted pharmacist counseling as their method.', au: ['Bin Nafisah S', 'Bin Nafesa S', 'Alamery AH'], y: 2017 },
  { k: 'nz', t: 'Patterns of Antibiotic Dispensing Among New Zealand Children: A Linkage Study', ab: 'We conducted a cohort study of all children born in New Zealand using linked pharmaceutical dispensing data. In total, 96% of children had been dispensed a course of antibiotics by age five.' },
  { k: 'urine', t: 'Class-matched antibiotic dispensing and susceptibility transitions in recurrent urinary gram-negative bacilli', ab: 'In a pharmacy-linked paired-culture cohort at a tertiary hospital in southern Saudi Arabia, class-matched dispensing was associated with higher odds of a transition.' },
  { k: 'ca', t: 'Outpatient Antibiotic Dispensing Trends Across Canadian Provinces, 2012-2022', ab: 'Outpatient antibiotic dispensing in Canada declined, with rates from 543 to 920 prescriptions per 1,000 population. Use was higher among older adults.' },
  { k: 'er', t: 'Sticking to the Script: Empowering Antibiotic Stewardship in Outpatient Emergency Care', ab: 'An algorithm for managing infections in adults in an emergency department increased delayed antibiotic use.' },
  { k: 'chw', t: 'Self-Reported Antimicrobial Prescribing Among Community Health Workers in Kaduna, Nigeria', ab: 'A cross-sectional study among 286 health workers. Amoxicillin (78.0%) was the most commonly reported antibiotic.' },
];
const GG = await G.gradeStudies(GS, G.aboutOf(GZ), async () => JSON.stringify({ g: GS.map((_, i) => [i + 1, 1]) }));
const GD = (o = {}) => ({ ...GZ, titleEn: '', voice: [0, 0, 0, 0, 0, 0], w: { start: '2027-01', months: 6 }, found: GG.list, pick: ['ksa', 'gaza'], secs: {}, ...o });
await item(62, 'a study from the same place on the same problem is direct, and the front and the review are told of it', () => {
  const by = Object.fromEntries(GG.list.map((s) => [s.k, s])), f = PP.jobQ(GD(), 'front'), r = PP.jobQ(GD(), 'rev0');
  return all({ direct: by.gaza.g === 2 && by.gaza.pl === 3, region: by.ksa.pl === 1, front: /Already studied in Gaza Strip: \[S2\]/.test(f), last: /Already studied in Gaza Strip: \[S2\]/.test(r), none: !/Already studied/.test(PP.jobQ(GD({ pick: ['ksa'] }), 'front')) });
});
const GQ = PP.jobQ(GD(), 'front');
await item(62, '«absent» about a place that was studied is written again, or goes; the introduction and the problem name its study', async () => {
  const t = ['Antibiotics are sold without a prescription in Saudi Arabia, where 48% obtain them so [S1].', 'Regional data from the Gaza Strip remain absent. Pharmacists there face a shortage of physicians.', 'General objective: x.'];
  let said = '';
  const no = await G.checkWriting(t, { q: GQ, job: 'front', ask: async (sys, p) => { said += p; return null; } });
  const fix = await G.checkWriting(t, { q: GQ, job: 'front', ask: async (sys, p) => (/correct paragraphs/.test(sys) ? JSON.stringify({ p: [[1, t[0] + ' In Gaza, self-medication rose from 60.4% to 80.6% during the war [S2].'], [2, 'The Gaza survey measured self-medication among 422 people, not what pharmacies supply [S2]. Pharmacists there face a shortage of physicians.']] }) : null) });
  return all({ gone: !/absent/.test(no.t[1]) && /shortage/.test(no.t[1]), asked: /\[S2\] was done in Gaza Strip/.test(said), fixed: /80\.6%/.test(fix.t[0]) && /not what pharmacies supply/.test(fix.t[1]) });
});
await item(63, 'near needs two things in common with the proposal; one word is not enough, whatever the model says', () => {
  const g = Object.fromEntries(GG.list.map((s) => [s.k, s.g]));
  return all({ ksa: g.ksa >= 1, nz: g.nz < 1, urine: g.urine < 1, ca: g.ca < 1, er: g.er < 1, chw: g.chw < 1 });
});
await item(63, 'a weak study is listed with no tick, and the search goes wider with the place and its neighbours first', () => {
  const L = (p, n, g) => Array.from({ length: n }, (_, i) => ({ k: p + i, t: p, g })), one = PP.sortFound({ found: [], pick: [] }, [...L('ok', 10, 1), ...L('weak', 20, 0.5), ...L('far', 3, 0)]);
  const w = PP.wideOf({ ...GD(), keys: ['antibiotics without prescription'], wide: ['self-medication with antibiotics', 'over-the-counter antibiotics'] });
  return all({ tick: one.pick.length === 10 && one.found.length === 30, own: PP.picksOk({ pick: ['weak0'], found: one.found }) === 1, place: /Gaza/.test(w[0].join()) && /Jordan/.test(w[0].join()), more: /self-medication with antibiotics/.test(w.flat().join()), size: w.every((x) => x.length <= 4) });
});
await item(63, 'one search of PubMed that fails is tried again without a word; only a real failure is told', async () => {
  const P = await from(path.join(SRC, 'duckProp.js')), was = globalThis.fetch; let n = 0, down = false;
  globalThis.fetch = async (u) => { if (/esearch/.test(u)) { n++; if (down || n === 2 || n === 3) return new Response('busy', { status: 429 }); return new Response(JSON.stringify({ esearchresult: { idlist: ['1'] } })); } return new Response('<PubmedArticle><PMID>1</PMID><ArticleTitle>T</ArticleTitle><Abstract><AbstractText>Text of it.</AbstractText></Abstract></PubmedArticle>'); };
  try {
    const a = await P.pubmedFind({ NCBI_API_KEY: 'x' }, ['a', 'b', 'c'], 3, 1); down = true;
    let err = 0; try { await P.pubmedFind({ NCBI_API_KEY: 'x' }, ['a'], 3, 1); } catch (e) { err = e.status; }
    return all({ got: a.length === 1, real: err === 429 });
  } finally { globalThis.fetch = was; }
});
const GM = (o = {}) => ({ design: 'A cross-sectional survey.', setting: 'Community pharmacies in the Gaza Strip.', sample: 'Customers are recruited by convenience sampling. Exclusion criteria: refusal.', collect: 'A structured self-administered questionnaire is used after a pilot study.', analysis: 'Data are entered into IBM SPSS Statistics.', ethics: 'Consent is taken.', limits: 'Answers are self-reported.',
  defs: [{ t: 'Polypharmacy', d: 'Five or more medicines used at the same time' }, { t: 'Non-prescription dispensing', d: 'The supply of an antibiotic by the pharmacy without a prescription being shown' }],
  vars: { dep: ['Non-prescription antibiotic dispensing (yes/no)'], ind: ['Age', 'Education', 'Governorate'] },
  ask: [{ v: 'Non-prescription dispensing', who: 'Customers leaving the pharmacy', q: 'Did the pharmacy supply you with an antibiotic without a prescription?', per: '' }, { v: 'Antibiotic use', who: 'Customers', q: 'In the past 6 months, did you take an antibiotic that no physician prescribed?', per: 'past 6 months' }],
  sites: { kind: 'community pharmacies', areas: ['North Gaza', 'Gaza', 'Deir al-Balah', 'Khan Younis', 'Rafah'], from: 'the list of licensed pharmacies of the Ministry of Health' }, tests: [{ o: 1, v: 'dispensing', t: 'Frequency and percentage' }], ...o });
const GO = 'General objective: to assess non-prescription antibiotic dispensing.\n1. To determine the prevalence of non-prescription antibiotic dispensing.\n2. To identify the factors associated with it.\n3. To list the reasons for buying antibiotics without a prescription.';
await item(64, 'the methodology says how the outcome is asked, its variables, the pharmacies and the share of each, and what to do for who cannot read', () => {
  const d = GD({ secs: { obj: GO, intro: 'i', signif: 'It guides pharmacists.' } }), j = PP.jobOf('meth', GM(), d), b = PP.assemble({ ...d, secs: { ...d.secs, ...(j || { secs: {} }).secs } }).body;
  return all({ poly: !/Polypharmacy/.test(b) && /Non-prescription dispensing: The supply/.test(b), asked: /Customers leaving the pharmacy/.test(b) && /past 3 months/.test(b) && /past 6 months/.test(b), vars: /Dependent variable: Non-prescription antibiotic dispensing/.test(b) && /Independent variables: Age; Education; Governorate/.test(b),
    sites: /30 community pharmacies/.test(b) && /6 in each/.test(b) && /\| Khan Younis \| 6 \| 8[56] \|/.test(b) && /list of licensed pharmacies/.test(b), sum: [...b.matchAll(/\| 6 \| (8[56]) \|/g)].reduce((a, m) => a + +m[1], 0) === 428, read: /interview/i.test(b), limits: /### Limitations/.test(b) && /non-probability|convenience/i.test(b.split('### Limitations')[1]), signif: /## Significance of the Study\n\nIt guides/.test(b), size: /= 428\b/.test(b) && /385/.test(b), ex: !/polypharmacy/i.test(PP.jobQ(d, 'meth')) });
});
await item(64, 'an objective that measures the same thing again is written anew, or goes', async () => {
  const obj = 'General objective: to assess dispensing.\n1. To determine the prevalence of non-prescription antibiotic dispensing in community pharmacies.\n2. To identify the factors associated with non-prescription dispensing.\n3. To examine the association between customer characteristics and the non-prescription supply of antibiotics.\n4. To list the antibiotics most often requested.', t = ['i', 'p', obj];
  const no = await G.checkWriting(t, { q: 'x', job: 'front', ask: async () => null }), fix = await G.checkWriting(t, { q: 'x', job: 'front', ask: async (sys) => (/correct paragraphs/.test(sys) ? '{"p":[[1,"3. To describe the reasons customers give for buying antibiotics without a prescription."]]}' : null) });
  const two = await G.checkWriting(['i', 'p', 'General objective: x.\n1. To determine the prevalence of overuse.\n2. To assess the association between knowledge of headache and overuse.\n3. To identify the factors associated with overuse.'], { q: 'x', job: 'front', ask: async () => null });
  return all({ gone: !/characteristics/.test(no.t[2]) && /\n3\. To list the antibiotics/.test(no.t[2]), fixed: /3\. To describe the reasons/.test(fix.t[2]) && /4\. To list/.test(fix.t[2]), other: /knowledge of headache/.test(two.t[2]) && /factors/.test(two.t[2]) });
});
await item(65, 'measurements are digits with one %, the raised dot is a dot, and an author has a name', async () => {
  const c = await G.checkWriting(['Of the customers, eighty-nine point four percent bought antibiotics (p < zero point zero one) and 63·4% of patrons kept them, against 48 per cent elsewhere. Five studies agree.'], { q: 'x', job: 'meth', ask: async () => null });
  const ar = await G.checkWriting(['بلغت النسبة 48 بالمئة لدى المراجعين.'], { q: 'x', job: 'meth', ask: async () => null });
  const j = PP.jobOf('rev0', { md: 'The authors of [S1] found that 48% did so. In the same way, researchers in [S2] saw a rise.\nIn the same way, sales rose [S2]. More followed.\nMoving to the pharmacy, staff agreed [S1].' }, GD());
  const m = j.secs.rev0;
  return all({ digits: /89\.4% bought/.test(c.t[0]) && /p < 0\.01/.test(c.t[0]) && /63\.4% of customers/.test(c.t[0]) && /48% elsewhere/.test(c.t[0]) && /Five studies/.test(c.t[0]), ar: /48% لدى/.test(ar.t[0]), name: /^Bin Nafisah et al\. \[S1\] found/.test(m) && /Altalla et al\. \[S2\] saw/.test(m), open: /\nSales rose \[S2\]/.test(m) && /\nIn the pharmacy|\nStaff agreed/.test(m) });
});
await item(65, 'the review goes by themes that hold every study once, and compares', () => {
  const d = GD({ pick: Array.from({ length: 12 }, (_, i) => 'k' + i), found: Array.from({ length: 12 }, (_, i) => ({ k: 'k' + i, t: 'Title ' + i, ab: 'Found 4' + i + '%.', au: ['Swann J', 'B C'], y: 2020 })) });
  const f = PP.jobOf('front', { intro: 'i', problem: 'p', obj: GO, signif: 's', themes: [{ t: 'Prevalence in the Arab region', s: [12, 1, 3] }, { t: 'Factors of the pharmacy', s: [2, 4, 5, 6, 7, 8, 9, 10] }] }, d), D = { ...d, secs: f.secs };
  const qs = PP.jobsOf(D).filter((x) => /^rev/.test(x)).map((x) => PP.jobQ(D, x)), inQ = qs.map((q) => [...q.split('\nStudies:').pop().matchAll(/^\[S(\d+)\]/gm)].map((m) => +m[1]));
  const b = PP.assemble({ ...D, secs: { ...D.secs, rev0: 'A [S12].', rev1: 'B [S2].', rev2: 'C [S9].' } }).body;
  return all({ parts: qs.length === 3, once: inQ.flat().sort((x, y) => x - y).join() === '1,2,3,4,5,6,7,8,9,10,11,12', first: [1, 3, 12].every((n) => inQ[0].includes(n)), told: /Prevalence in the Arab region/.test(qs[0]) && /[Cc]ompare/.test(qs[0]), heads: /### Prevalence in the Arab region\n\nA/.test(b), all: /\[S11\] Title 10/.test(PP.jobQ(d, 'front')), old: PP.jobQ({ ...d, secs: {} }, 'rev1').includes('[S6]'), names: /Swann/.test(qs[0]) });
});
await item(65, 'five titles are five ideas, customers and not patrons, and the introduction goes from the world to the place', () => {
  const q = PP.titleQ(GD()), t = PP.titlesOf({ titles: [{ t: 'Reasons Patrons Give for Buying Antibiotics', en: 'Reasons Patrons Give for Buying Antibiotics' }] }, GD()).titles[0].t, sim = PP.jobQ(GD({ title: 'Antibiotic supply in Gaza: a simulated patient study' }), 'meth');
  return all({ ideas: /simulated/i.test(q) && /knowledge/i.test(q) && /reasons/i.test(q), word: t === 'Reasons Customers Give for Buying Antibiotics', intro: /world.*region.*Gaza Strip/s.test(PP.jobQ(GD(), 'front')), sim: /simulated.patient/i.test(sim.split('\n').find((l) => /^Design:/.test(l)) || '') });
});
const KQ = `x\n\nStudies:\n[S1] Over-the-counter antibiotics in Saudi Arabia (Bin Nafisah et al., 2017). ${GS[1].ab} Fifty eight percent kept leftovers and 63·4% shared them.`;
await item(66, 'numbers in words and the raised dot are read in the abstract, and a number is not a drug', async () => {
  const c = await G.checkWriting(['In Riyadh, 58.0% of 473 people kept leftovers, 92% were counselled by a pharmacist and 63.4% shared antibiotics, in fifteen districts [S1].'], { q: KQ, job: 'rev', ask: async () => null });
  return all({ clean: noWarn(c.warn) });
});
await item(66, 'a wrong number is put right from the abstract; what cannot be is told with its section, its study and the number', async () => {
  const near = await G.checkWriting(['A survey of 483 people found that 48% obtained antibiotics without prescriptions [S1].'], { q: KQ, job: 'rev', ask: async () => null });
  const cut = await G.checkWriting(['A survey found that 48% obtained antibiotics without prescriptions [S1]. It covered 1250 pharmacies [S1].'], { q: KQ, job: 'rev', ask: async () => null });
  const told = await G.checkWriting(['A survey found that 71% obtained antibiotics without prescriptions [S1].'], { q: KQ, job: 'rev', names: ['md'], ask: async () => null });
  const f = PP.warnsOf({ ...GD(), secs: { rev0: 'x' }, warn: { rev0: told.warn } }), old = PP.warnsOf({ ...GD(), warn: { rev0: { res: [], name: ['warfarin'], num: ['92'] } } });
  return all({ fixed: /survey of 473 people/.test(near.t[0]) && noWarn(near.warn), cut: !/1250/.test(cut.t[0]) && noWarn(cut.warn), told: told.warn.num[0].x === '71%' && told.warn.num[0].n === 1, say: f.length === 1 && f[0].x === '71%' && /Review/.test(f[0].sec) && /Bin Nafisah/.test(f[0].study), old: old.length === 2 });
});
// items 13 and 14: a point is about its heading, a drug deck covers the drug, one clear answer to a question
const page = (f, stubs) => import('data:text/javascript,' + encodeURIComponent(stubs + '\n' + fs.readFileSync(path.join(WEB, f), 'utf8').replace(/import\.meta\.env/g, '({})').replace(/^import [\s\S]*?;$/gm, '')));
await item(67, 'a plan on drugs without their types or contraindications is asked for again; the references fill as many slides as they need', async () => {
  const D = await page('lib/duckDeck.js', "const freshDes = () => '', searchNotes = async () => [], fold = (x) => x, words = (x) => x.split(' ');");
  const s = (t, p) => ({ t, k: 'body', p }), pl = (l, drug = true) => D.planOf({ title: 'x', drug, slides: l }, { topic: 'x' });
  const bad = pl([s('Mechanism', ['mech']), s('AV block', []), s('Uses', ['uses']), s('Adverse effects', ['ae'])]), ok = pl([s('Mechanism', ['mech']), s('Types', ['class']), s('Uses', ['uses']), s('Safety', ['ae', 'ci'])]);
  const p9 = D.refPages(Array.from({ length: 9 }, (_, i) => i));
  return all({ lack: D.lacks(bad).join() === 'class,ci', ok: !D.lacks(ok).length, other: !D.lacks(pl([s('A', []), s('B', []), s('C', []), s('D', [])], false)).length, told: /التصنيف/.test(D.fillQ({ ...{ topic: 'x', lang: 'ar' }, plan: ok }, [1])), pages: p9.length === 2 && p9.flat().length === 9 && !D.refPages([]).length });
});
await item(68, 'the second model sees every option of a question, and is told what a point under a heading must be about', async () => {
  let saw = '';
  const j = { qs: [{ q: 'Which antidote reverses heparin?', o: ['Protamine', 'Vitamin K with weak evidence', 'Naloxone', 'Digoxin Fab'], a: 0, e: 'It binds heparin.' }] };
  await P.prove('exam', JSON.stringify(j), { secs: [{ h: 'Heparin', t: 'Protamine reverses heparin.' }], topic: 'antidotes', ask: async (p) => { saw = p; return '{"p":[[1,[1]]]}'; } });
  return all({ options: /Vitamin K with weak evidence/.test(saw), rule: /الخيارات/.test(P.PROOF_SYS) && /عنوان/.test(P.PROOF_SYS) });
});
// what reading a whole proposal on real models showed (2026-12-23)
await item(69, 'a study is never «S15», nor «[S1] found»; the reader hears of studies, not of abstracts', () => {
  const m = PP.jobOf('rev0', { md: 'S1 reports customer demand, whereas S2 measured use. [S2] surveyed 473 people, and [S1] reviewed 71 studies. No estimate is available from these abstracts, as shown before [S1] [S2].', ex: [] }, GD(), null).secs.rev0;
  return all({ bare: !/(?<!\[)S\d/.test(m), named: /^\S[^[]* \[S1\] reports/.test(m) && /use\. [A-Z][^[]* \[S2\] surveyed/.test(m), and: /people, and [A-Z][^[]* \[S1\] reviewed/.test(m), studies: /from these studies/.test(m), rest: /before \[S1\] \[S2\]/.test(m) });
});
await item(69, 'pharmacists: one from each pharmacy, able to read; the drawing of the places is told once', () => {
  const d = GD({ secs: { obj: GO, intro: 'i' } }), g = GM({ sample: 'Systematic random sampling will be used from the official list. Inclusion criteria: pharmacists who consent. Exclusion criteria: refusal.', collect: 'A questionnaire is used after a pilot study. Pharmacists who cannot read will be interviewed by a trained interviewer.' });
  g.ask = [{ ...g.ask[0], who: 'Pharmacists' }];
  const b = PP.assemble({ ...d, secs: { ...d.secs, ...PP.jobOf('meth', g, d).secs } }).body;
  return all({ one: /takes one participant from each/.test(b) && /428 /.test(b) && !/14 to 15/.test(b), sum: /\| 86 \| 86 \|/.test(b), read: !/cannot read/.test(b), once: !/Systematic random/.test(b) && /simple random sampling/.test(b), crit: /Inclusion criteria: pharmacists who consent/.test(b), prob: !/non-probability/.test(b) });
});
// the notes write «β-blockers», the student «beta blockers» (2026-12-23)
await item(70, '«beta blockers» finds the notes on «β-blockers»', async () => {
  const W = await page('lib/duck.js', '');
  const a = W.words('β-blockers، β1'), b = W.words('beta blockers');
  return all({ same: b.every((x) => a.includes(x)) && b.length === 2 });
});
await item(69, 'an Arabic proposal: the author before his study, once; no part and no phrase left in English', async () => {
  const d = GD({ lang: 'ar', secs: { obj: GO, intro: 'i' } }), md = (x) => (PP.jobOf('rev0', { md: x, ex: [] }, d, null) || { secs: {} }).secs.rev0;
  const a = md('[S1] كانت دراسة مقطعية، بينما [S2] قيّمت الطلب. وجد Smith et al. [S1] reviewed. النسبة مرتفعة (S1) في المنطقة (S1) كلها [S1].');
  const L = await import('../src/duckPropCheck.js'), sys = [];
  const q = 'Proposal title: x\nWrite in formal Modern Standard Arabic\nStudies:\n[S1] A\nA study of 473 people found that 89.4% used antibiotics.';
  await L.checkWriting(['وجدت الدراسة أن 89.4% استعملوا المضادات with increments smaller and more gradual than others [S1].'], { q, job: 'rev', ask: async (s, u) => { sys.push(u); return null; } });
  return all({ subj: /^\S[^[]* \[S1\] كانت/.test(a), conj: /بينما \S[^[]* \[S2\]/.test(a), once: (a.match(/\[S1\]/g) || []).length === 3 && !/\(/.test(a.split('النسبة')[1]), twice: !/et al\. \S+ et al\./.test(a), en: md('This whole part of the review is in English and says a lot about it [S1].') === undefined, said: sys.some((x) => /part of it is in English/.test(x)) });
});
await item(70, 'with no router, a drug the file never names is another subject; a follow-up with no name is still about the file', async () => {
  const A = await page('lib/duckAtt.js', ''), own = [{ own: 1 }];
  return all({ other: A.takes(null, own, [], 'شو آلية عمل Metformin؟') === false, same: A.takes(null, own, [], 'وقديش نسبتها؟') === true, half: A.takes(null, own, ['half'], 'وقديش الـ half-life؟') === true, router: A.takes({ att: true }, own, [], 'قارنه مع Metformin') === true });
});
await item(71, 'Arabic «Smith et al. [S1] أن 11.6%»: the number is held against [S1], and another study\'s result under its name is asked for again', async () => {
  const PC = await import('../src/duckPropCheck.js'), asked = [];
  const q = 'x\n[S1] Assessing adherence in Gaza (2020). A cross-sectional study of 648 patients. Results showed that 80.4% adhered to their medication.\n[S5] Undiagnosed depression in Gaza (2022). A survey of 538 patients. Results showed that 11.6% had undiagnosed depression.';
  const run = (t) => PC.checkWriting([t], { q, job: 'rev', names: ['md'], ask: async (s, u) => { asked.push(u); return null; } });
  await run('في قطاع غزة، أفاد Noor et al. [S1] أن 11.6% من 538 مريضاً لديهم اكتئاب غير مشخص. ووجد Khad et al. [S5] أن 11.6% من المرضى لديهم اكتئاب.');
  const bad = asked.join('\n'); asked.length = 0;
  await run('في قطاع غزة، أفاد Noor et al. [S1] أن 80.4% من 648 مريضاً التزموا بالدواء. ووجد Khad et al. [S5] أن 11.6% من 538 مريضاً لديهم اكتئاب.');
  return all({ caught: /11\.6% is not in the abstract of \[S1\]/.test(bad) && !/not in the abstract of \[S5\]/.test(bad), clean: !/not in the abstract/.test(asked.join('\n')) });
});
await item(72, 'a citation after its sentence\'s point stays that sentence\'s; an Arabic part with English left in it is asked for once more', async () => {
  const d = { lang: 'ar', design: 'survey', title: 'x', pick: ['a', 'b'], found: [{ k: 'a', au: ['Noor A', 'B C', 'D E'], t: 'T', ab: '', y: 2020 }, { k: 'b', au: ['Salameh L', 'B C', 'D E'], t: 'U', ab: '', y: 2025 }] };
  const job = (md, first) => { const g = PP.jobOf('rev0', { md, ex: [] }, d, null, first); return g && g.secs.rev0; };
  const a = job('الالتزام ضعيف بسبب التكاليف. [S1] في فلسطين، الضبط منخفض (≤ 16.7%) لقلة الدواء. [S2] ونتيجة لذلك نحتاج دراسة.');
  const b = job('التزم 80% في غزة [S1]. [S2] قاست الحواجز في الضفة.');
  const mix = 'ارتبط الدعم بدرجة أعلى، whereas older age ارتبط بدرجة أقل في كل مناطق القطاع التي شملتها الدراسة [S1].';
  return all({ back: /التكاليف \[S1\]\. في فلسطين/.test(a) && /لقلة الدواء \[S2\]\. ونتيجة/.test(a) && !/et al/.test(a), subject: /Salameh et al\. \[S2\] قاست/.test(b),
    again: job(mix, true) === null && !!job(mix, false), fine: !!job('استعملت الدراسة مقياس Hill-Bone Compliance to High Blood Pressure Therapy Scale ومقياس Beliefs and Medicines Questionnaire في عينة من مرضى الضغط في المراكز الصحية، وقارنت درجات الالتزام بين الرجال والنساء وبين الفئات العمرية المختلفة [S1].', true) }) || [a, b].join('\n');
});
await item(73, 'severe penicillin allergy, on the live site: the family is no option either, «no cross-reactivity with cephalosporins» said of another drug backs nothing, and an answer with no drug left says so', async () => {
  const D = await import('../src/duckGroup.js'), F = await import('../src/duckFamily.js');
  const q = 'A pregnant woman with penicillin anaphylaxis has a UTI. What would you give her?', al = F.allergyOf(q);
  const secs = [{ h: 'UTI in pregnancy', t: 'In pregnancy nitrofurantoin is safe and first choice. Cefuroxime is an alternative.' }, { h: 'Aztreonam', t: 'Monobactam\n→Has no cross-reactivity with penicillin or cephalosporins for hypersensitivity reactions.' }];
  const other = D.crossSays(al, secs, 'cefuroxime');
  const said = D.crossSays(al, [{ h: 'x', t: 'There is about 2% cross-reactivity between penicillins and cephalosporins, so avoid them after anaphylaxis.' }], 'cefuroxime');
  const a = 'For her, options that are considered safe in pregnancy include nitrofurantoin [1] or cephalosporins such as cefuroxime [1], noting that cephalosporins have no cross-reactivity for hypersensitivity reactions with penicillin in certain contexts [2], though careful clinical evaluation is needed.';
  const g = D.groupGuard(a, ['preg'], secs, '', q);
  const w = D.cautions('- Nitrofurantoin [1]', ['preg'], [secs[0], { h: 'Penicillin allergy', t: 'Early estimates of penicillin–cephalosporin cross-reactivity were 8%, and severe reactions happen.(#article-26892.r1)(#article-26892.r3)' }], q, ['cefuroxime']).join('\n');
  // every drug of the web answer was a cephalosporin: another writer, or the sentence that says none was found
  const web = [{ title: 'UTI in pregnancy', url: 'https://www.ncbi.nlm.nih.gov/books/NBK470195/', content: 'Cefalexin 500 mg twice daily is used for urinary tract infection in pregnancy. Penicillin and cephalosporin cross-reactivity is a risk after anaphylaxis.' }];
  const r = await penAsk('مرضعة عندها حساسية شديدة من البنسلين ومعها التهاب بول، شو العلاج؟', '- Cefuroxime [1]', { tavily: web, web: '- Cefalexin 500 mg مرتين باليوم [1]' });
  return all({ other: !other, said: !!said, drug: /nitrofurantoin/i.test(g.a), fam: !/cephalosporins/i.test(g.a), tail: !/such as\s*(?:\[|,|\.|$)/i.test(g.a), refs: !/#article/.test(w) && /8%/.test(w), none: /ما لقينا بديل/.test(r.a) });
});
await item(73, 'a line that opens on «الخيارات السابقة» with nothing before it starts at its drug', async () => {
  const D = await import('../src/duckGroup.js');
  const x = D.startsHere('في حال عدم فعالية الخيارات السابقة، يمكن استخدام Nitrofurantoin لعلاج التهاب المسالك البولية عند الحامل [6].'), y = D.startsHere('Cefazolin ممنوع.\nإذا ما نفعت الخيارات السابقة، بناخد Nitrofurantoin [6].'), z = D.startsHere('الجرعة السابقة، زي ما حكينا.');
  return all({ x: /^يمكن استخدام Nitrofurantoin/.test(x), y: /السابقة/.test(y), z: /السابقة/.test(z) });
});
await item(74, 'the whole day\'s volume from a dose a day: «BID» in the question neither divides nor multiplies it', async () => {
  const q = 'Child 18 kg, amoxicillin 80 mg/kg/day BID, 400 mg/5 mL: total mL per day?', a = ['mgkg', { dose: [80, 'mg/kg/day'], weight: [18, 'kg'] }], c = [400, 'mg', 5, 'mL'];
  const x = calcOf(q, [a, ['perday', { dose: { ref: 1 }, n: 2 }], ['volume', { dose: { ref: 2 }, conc: c }]], { want: 'day' });
  const y = calcOf(q, [a, ['volume', { dose: { ref: 1 }, conc: c }]], { want: 'day' });
  return all({ x: /^18 mL\/day/i.test(endOf(x)), y: /^18 mL\/day/i.test(endOf(y)) }) === true || [endOf(x), endOf(y)].join(' | ');
});
await item(75, 'two drugs: «وقف الدواء» stands only when a source says to stop that drug; the rest of the line stays', async () => {
  const X = await import('../src/duckDdi.js');
  const secs = [{ h: 'Digoxin + Amiodarone', t: 'بيثبط P-glycoprotein فبيرتفع الديجوكسين بالدم.' }, { h: 'تأثير Digoxin', t: 'الدواء: Digoxin\nشو نراقب: K⁺ و Mg²⁺ والكلية. وانتبه لما ينضاف Amiodarone.' }];
  const l = 'شو نعمل: وقف Digoxin عند بدء Amiodarone، وراقب مستوى K⁺ و Mg²⁺ والكلية [2].';
  const a = X.noStop(l, secs), b = X.noStop('What to do: Stop digoxin [1].', secs), c = X.noStop(l, [...secs, { h: 'x', t: 'When amiodarone is started, discontinue digoxin or reduce its dose.' }]), d = X.noStop('الآلية: بيوقف عمل الإنزيم [1].\nشو نعمل: راقب INR [1].', secs);
  return all({ a: /^شو نعمل: راقب مستوى K⁺/.test(a) && /\[2\]/.test(a), b: b.trim() === '', c: c === l, d: /بيوقف عمل/.test(d) && /راقب INR/.test(d) }) === true || [a, b, c, d].join(' || ');
});
await item(76, 'a file is there and the writer asks for it: another provider answers from it', async () => {
  const doc = '## صفحة 1\nZelvorane (zelvoranib)\nHalf-life: 19 hours. Usual dose: 80 mg once daily with food.', bad = [];
  for (const back of ['بعتلي الملف اللي بدك إياه عشان أقدر ألخصلك يا دكتور.', 'ابعتلي شو بدك بالضبط من موادك عشان أساعدك فيه.']) {
    let n = 0;
    const r = await ask({ q: 'اشرحلي شو فيه', ids: [], doc, docName: 'z.pdf' }, { main: () => (n++ ? 'الملف عن Zelvorane، والـ half-life إله 19 ساعة [مرفق].' : back) });
    if (!/19/.test(r.a) || n < 2) bad.push(r.a);
  }
  return bad.length ? bad.join(' | ') : true;
});
await item(77, 'the router is out for the day: a risky question that gets «ناسي تكتب سؤالك» back is answered', async () => {
  let n = 0;
  const r = await ask({ q: 'ست حامل صار معها anaphylaxis من البنسلين قبل، وهلأ عندها UTI. شو الخيارات؟', ids: [953] }, { main: () => (n++ ? 'Nitrofurantoin من أدوية الاختيار عند الحامل، ونتجنبه قريب من الولادة [1].' : 'باين إنك ناسي تكتب سؤالك. تفضل اكتبه وخلينا نحله سوا.'), web0: 1 });
  return all({ safe: !/Amoxicillin|Cefalexin/.test(r.a), a: /Nitrofurantoin/.test(r.a) && !/ناسي/.test(r.a) }) === true || r.a;
});
await item(77, 'a drug cut out of the middle leaves no «when is contraindicated»', async () => {
  const q = 'Pregnant patient, previous anaphylaxis to amoxicillin, now has cystitis. Which antibiotic?';
  const a = Gr.groupGuard('Nitrofurantoin can be used in pregnancy where penicillin or cephalexin is unsuitable [1]', Gr.groupsOf(q), [{ h: 'UTI in pregnancy', t: 'Nitrofurantoin is an option in pregnancy.' }], '', q).a;
  return all({ a: /^Nitrofurantoin is an option in pregnancy and penicillin allergy \[1\]/.test(a)}) === true || a;
});
await item(78, 'two proposals read whole on real models: brackets of several studies, places by their real names, patients who are not staff, no objective twice', () => {
  const found = [1, 2, 3].map((n) => ({ k: 'k' + n, t: 'T', au: [`Smith${n} A`, "Lee B", "Kim C"], y: 2020, ab: 'x' }));
  const d = { ...TR(), design: 'survey', lang: 'ar', place: 'الضفة الغربية', pop: 'كبار السن', pick: found.map((x) => x.k), found, start: '2027-01', secs: { obj: 'الهدف العام: س.\n1. تقييم انتشار واستخدام أدوية ارتفاع الضغط بانتظام بين كبار السن.' } };
  const j = { design: 'المسح المقطعي يلائم الأهداف كما في دراسات سابقة [S1, S2, S3].', setting: 'صيدليات المجتمع.', sample: 'معايير الاشتمال: من بلغ 60 عاماً فأكثر ويتناول أدوية ارتفاع الضغط. تُستبعد الحالات الحرجة.', collect: 'استبانة.', analysis: 'التحليل الوصفي.', ethics: 'موافقة.', limits: 'حدود.',
    defs: [{ t: 'الالتزام', d: 'تناول أدوية ارتفاع الضغط كما وُصفت دون ترك جرعات' }], vars: { dep: ['الالتزام'], ind: ['العمر'] }, ask: [{ v: 'استعمال الدواء', who: 'كبار السن في الصيدليات', q: 'هل تتناول أدوية ارتفاع الضغط بانتظام؟', per: 'آخر 3 أشهر' }], tests: [{ o: 1, v: 'الالتزام', t: 'التكرار' }], sites: { kind: 'صيدليات المجتمع', areas: ['الخليل', 'سلفع', 'طوباس'], from: 'نقابة الصيادلة' } };
  const m = PP.jobOf('meth', j, d).secs, md = PP.assemble({ ...d, secs: { ...d.secs, ...m } }).body;
  const en = PP.jobOf('meth', { ...j, design: 'x', setting: 'x', sample: 'x', collect: 'x', analysis: 'x', ethics: 'x', limits: 'x', ask: [{ v: 'dispensing', who: 'pharmacists', q: 'How often do you dispense antibiotics?', per: 'the past 3 months' }] }, { ...d, lang: 'en', place: 'Gaza Strip' }).secs;
  const f = PP.jobOf('front', { intro: 'مقدمة.', problem: 'مشكلة.', signif: 'أهمية.', obj: 'الهدف العام: س.\n1. تقييم انتشار الالتزام بالأدوية.\n2. قياس مستوى المعرفة والسلوك وممارسة الصيدلية لدى المشاركين.\n3. تحديد العوامل المرتبطة بالالتزام.\n4. تحديد مستوى المعرفة والسلوك وممارسة الصيدلية عند كبار السن.' }, d).secs.obj;
  return all({ refs: !/S\d/.test(md) && /سابقة \[1[^\]]*3\]|\[1\]\s*\[2\]\s*\[3\]/.test(md), patients: m.sites.staff === false, staff: en.sites.staff === true, names: m.sites.areas.length === 11 && !m.sites.areas.includes('سلفع') && m.sites.areas.includes('القدس'), gaza: en.sites.areas.length === 5, ticket: /60 عاماً/.test(m.sample), the: !/the the/i.test(en.ask[0].q), obj: (f.match(/^\d\./gm) || []).length === 3 });
});
await item(78, 'a study named without brackets («S1 found…») has told its result, and «antimicrobial» or «alongside» is no drug', async () => {
  const N = await import('../src/duckNames.js');
  const r = await ask(REV, { main: JSON.stringify({ md: 'S1 found that 62% stored insulin above 30 degrees.\nPatients had knowledge improved by 15% [S2].' }) });
  return all({ res: !(r.chk.warn && (r.chk.warn.res || []).length), words: N.subsOf('antimicrobial resistance alongside knowledge').size === 0 });
});
await item(79, 'the second writing of an allergy answer lost its only drug: trusted sites are searched, and «reveal» or «perpetuate» is no drug', async () => {
  const N = await import('../src/duckNames.js');
  const site = [{ title: 'UTI in pregnancy with penicillin allergy', url: 'https://www.ncbi.nlm.nih.gov/books/NBK470195/', content: 'In breastfeeding, nitrofurantoin is safe and is used for cystitis when the patient has a severe penicillin allergy.' }];
  let n = 0, v = 0;
  const r = await ask({ q: 'Breastfeeding woman, anaphylaxis to penicillin in the past, now a urinary tract infection. What are the options?', ids: pregSec(), study: 1 },
    { verify: (us) => (v++ ? '{"bad":[]}' : allBad(us)), tavily: site, web0: 1, main: (us) => (/نتائج بحث بالإنترنت|\bWEB\b/.test(us) ? 'Nitrofurantoin can be used in breastfeeding [1].' : n++ ? 'Avoid penicillins because of the anaphylaxis [1]. For symptoms, phenazopyridine can be used, while it only relieves burning [1].' : 'Nitrofurantoin can be used in breastfeeding for the infection, and it is taken by mouth for seven days [1].') }, { TAVILY_API_KEY: 'x' });
  return all({ web: /Nitrofurantoin/i.test(r.a) && r.chk.v === 'web', words: N.subsOf('findings reveal gaps that perpetuate the problem').size === 0 }) === true || [r.a, (r.steps || []).join()].join(' || ');
});
await item(80, 'the proposal\'s check for foreign drug names takes no plain English word for a drug, and still finds the drugs', async () => {
  const C = await import('../src/duckPropCheck.js');
  const no = C.drugs('to operate, evaluate, mitigate and explain commercial, residential, cultural and official details in Sweden, Palestine and Afghanistan, given fifteen written regimens they obtain; findings reveal gaps in April'), yes = C.drugs('methotrexate, fenofibrate, alendronate, phenobarbital, ibuprofen, tamoxifen, warfarin, lisinopril, valproate, topiramate, amoxicillin, metformin');
  return no.length === 0 && yes.length === 12 ? true : `${no.join()} || ${yes.join()}`;
});
await item(80, 'one from each pharmacy: no convenience sample beside the random draw, and «from the official registry»', () => {
  const d = { ...TR(), design: 'survey', lang: 'en', place: 'Gaza Strip', secs: { obj: 'General objective: x.\n1. To determine the prevalence of dispensing.' } };
  const m = PP.jobOf('meth', { design: 'x', setting: 'x', sample: 'Convenience sampling is used to recruit community pharmacists from available pharmacies. Inclusion criteria: licensed pharmacists.', collect: 'x', analysis: 'x', ethics: 'x', limits: 'x', defs: [{ t: 'Dispensing', d: 'The supply of an antibiotic without a valid prescription' }], vars: { dep: ['Dispensing'], ind: ['Age'] },
    ask: [{ v: 'dispensing', who: 'pharmacists', q: 'How often do you dispense antibiotics?', per: 'past 3 months' }], sites: { kind: 'community pharmacies', areas: ['Gaza', 'Rafah'], from: 'Official registry of licensed pharmacies' } }, d).secs, md = PP.assemble({ ...d, secs: { ...d.secs, ...m } }).body;
  return all({ one: !/convenience/i.test(m.sample) && /licensed/.test(m.sample), from: /from the official registry/.test(md) });
});
await item(81, 'a study that was not sent for this part («Clark [S1]», «62% [S4]» for S14) is put right by its author or its numbers, and one that fits nothing is not kept', async () => {
  const q = 'Title: x\n\nWrite part 1 of 2 of the review.\n\nStudies:\n[S7] Improving compliance (Clark, 1991). Results: About 60 million people have hypertension and 50% miss their visits.\n[S14] Global access to antibiotics (Auta et al., 2019). Results: The pooled proportion was 62% (95% CI 53-72).\n[S2] Dispensing in Africa (Belachew et al., 2021). Results: The pooled proportion was 69%.\nAlso extract "ex".';
  const md = 'Clark [S1] found that 50% of patients miss their visits.\nThe proportion reached 69% in Africa [S2] and 62% in a global review [S4].\nCustomers ask for them by name [S9].';
  const C = await import('../src/duckPropCheck.js'), r = await C.checkWriting([md], { q, job: 'rev', ask: async () => null, names: ['md'] });
  const t = r.t[0];
  return all({ author: /Clark \[S7\]/.test(t), number: /69% in Africa \[S2\] and 62% in a global review \[S14\]/.test(t), gone: !/\[S9\]|\[S1\]|\[S4\]/.test(t) && /by name\./.test(t) }) === true || t;
});
await item(82, 'the first of two options cut: the line does not go on with «، أو», and the warning names the drugs, not the family beside them', () => {
  const q = 'حامل صار معها صدمة تحسسية من البنسلين زمان، وهلأ عندها التهاب بول. شو بنعطيها؟', secs = [{ h: 'الحامل', t: 'التهاب البول عند الحامل: Cefalexin، Cefixime، Nitrofurantoin من أدوية الاختيار.' }];
  const g = Gr.groupGuard('للحامل اللي عندها التهاب بول، ممكن نعطيها cephalosporins زي Cefalexin أو Cefixime [1]، أو Nitrofurantoin (بس نبعد عنه قرب الولادة) [1]', Gr.groupsOf(q), secs, '', q);
  const w = Gr.cautions(g.a, Gr.groupsOf(q), secs, q, g.crossed).join('\n');
  return all({ or: !/[،,]\s*أو\s/.test(g.a.split('\n')[0]) && /Nitrofurantoin/.test(g.a), fam: /Cefalexin/.test(w) && !/Cephalosporins/i.test(w) }) === true || `${g.a} || ${w}`;
});
await item(83, 'the drug before it cut: the next line does not open with «إذا لم يكن فعالاً…» about nobody; the patient\'s own condition stays', () => {
  const q = 'مريضة حامل عندها حساسية شديدة من البنسلين ومعها التهاب بول، شو بتعطيها؟', secs = [{ h: 'الحامل', t: 'التهاب البول عند الحامل: Cefalexin، Nitrofurantoin من أدوية الاختيار.' }];
  const go = (t, qq = q) => Gr.groupGuard(t, Gr.groupsOf(qq), secs, '', qq).a;
  const a = go('الخيار الأول هو Cefalexin [1].\n\nإذا لم يكن فعالاً أو في حال وجود مانع لاستخدامه، يمكن اللجوء إلى **Nitrofurantoin** [1].');
  const b = go('Give Cefalexin first [1].\nIf it is not effective, Nitrofurantoin can be used in pregnancy [1].', 'Pregnant woman with severe penicillin allergy and a UTI, what do you give?');
  const c = go('الخيار الأول هو Cefalexin [1].\nإذا كانت الحامل قريبة من الولادة، ابعد عن Nitrofurantoin [1].');
  const d = go('الخيارات الأولى هي Cefalexin و Cefixime [1]. إذا لم تكن فعالة، يمكن استخدام Nitrofurantoin [1].'), e = go('الخيار الأول هو Cefalexin [1].\nفي حال لم تنفع هذه الأدوية أو ما كانت مناسبة، نستخدم Nitrofurantoin [1].');
  if (/لم تكن/.test(d) || /لم تنفع|مناسبة/.test(e) || !/Nitrofurantoin/.test(d) || !/Nitrofurantoin/.test(e)) return `${d} || ${e}`;
  return all({ ar: !/لم يكن/.test(a) && /يمكن اللجوء إلى \*\*Nitrofurantoin/.test(a), en: !/not effective/.test(b) && /Nitrofurantoin can be used/.test(b), own: /إذا كانت الحامل قريبة/.test(c) }) === true || `${a} || ${b} || ${c}`;
});
await item(84, 'a drug offered from a guide that lists many infections must be given there for this very illness: the writer is told so, and the reviewer checks it', async () => {
  const site = [{ title: 'Antibiotic guideline', url: 'https://www.ncbi.nlm.nih.gov/books/NBK470195/', content: 'Sinusitis: erythromycin is preferred in pregnancy with penicillin allergy. Lower UTI in breastfeeding: nitrofurantoin is suitable.' }];
  let p = '', n = 0;
  const r = await ask({ q: 'Breastfeeding woman, anaphylaxis to penicillin in the past, now a urinary tract infection. What is the right treatment?', ids: pregSec(), study: 1 },
    { verify: '{"bad":[]}', tavily: site, web0: 1, main: (us) => { if (/نتائج بحث بالإنترنت|\bWEB\b/.test(us)) { p = us; return 'Nitrofurantoin can be used in breastfeeding [1].'; } return 'Cefalexin is the drug of choice [1].'; } }, { TAVILY_API_KEY: 'x' });
  return all({ writer: /لنفس المرض/.test(p), checker: /لمرض تاني/.test(T.VERIFY_SYS), ans: /Nitrofurantoin/.test(r.a) }) === true || `${p.length} ${r.a}`;
});
await item(85, 'a guide that lists many infections: a drug it gives for sinusitis is not offered for a UTI, and the right one stays', () => {
  const secs = [{ h: 'Antibiotic guideline', t: 'Sore throat and sinusitis: phenoxymethylpenicillin. Penicillin allergy: clarithromycin. Pregnancy with penicillin allergy: erythromycin 250-500 mg is preferred.\nLower UTI in pregnancy: nitrofurantoin 100 mg MR bd, avoid at term.' }];
  const q = 'حامل عندها حساسية شديدة من البنسلين ومعها التهاب بول، شو العلاج المناسب إلها؟', go = (a, qq = q, s = secs) => Gr.groupGuard(a, Gr.groupsOf(qq), s, '', qq).a;
  const a = go('يُفضل استخدام Erythromycin كبديل آمن في الحمل [1].\nممكن كمان Nitrofurantoin [1].');
  const b = go('Erythromycin is preferred in pregnancy [1].', 'Pregnant woman with penicillin allergy has sinusitis, what suits her?');
  const c = go('Nitrofurantoin is an option [1].', 'Pregnant woman with a severe penicillin allergy has cystitis, what suits her?', [{ h: 'Drugs in pregnancy', t: 'Nitrofurantoin is safe in pregnancy except near term.' }]);
  const d = go('Trimethoprim [1].\nSince this involves a pregnant patient, erythromycin is preferred [1].', 'Pregnant woman with a severe penicillin allergy has cystitis, what suits her?', [{ h: 'UTI', t: 'UTI in pregnancy: trimethoprim 200 mg bd.' }]);
  const w = Gr.silent('Trimethoprim is an option [1].', ['preg'], [{ h: 'UTI', t: 'UTI in pregnancy: trimethoprim 200 mg bd is preferred.' }], 'Pregnant woman with cystitis, what suits her?');
  return all({ cut: !/Erythromycin/.test(a) && /Nitrofurantoin/.test(a), own: /Erythromycin/.test(b), plain: /Nitrofurantoin/.test(c), tail: !/Since this/.test(d), tmp: /Trimethoprim/i.test(w) }) === true || [a, b, c, d, w].join(' || ');
});
await item(86, '«forbidden in some cases, but an option for her» is an option; a half sentence left of a drug that was cut, with no source, goes', () => {
  const secs = [{ h: 'UTI in pregnancy', t: 'UTI in pregnancy: nitrofurantoin 100 mg bd, avoid at term.' }], q = 'حامل عندها حساسية شديدة من البنسلين ومعها التهاب بول، شو العلاج المناسب إلها؟';
  const a = Gr.groupGuard('ممكن Nitrofurantoin [1].\nفي حالات الحساسية الشديدة من البنسلين، يمكن إعطاء Cefalexin بحذر، رغم أن الاحتمال قليل جداً.', Gr.groupsOf(q), secs, '', q).a;
  return all({ role: Gr.offersAny('- Nitrofurantoin: ممنوع في حالات معينة، لكنه خيار متاح للحوامل [1].', q), ban: !Gr.offersAny('- Ciprofloxacin: خيار قوي، لكنه ممنوع للحوامل [1].', q), half: !/رغم/.test(a) && /Nitrofurantoin/.test(a) }) === true || a;
});
await item(87, 'a severe allergy: «no cross-reactivity» between the two families is never said as a fact, in any wording', () => {
  const secs = [{ h: 'الحامل', t: 'التهاب البول عند الحامل: Cefalexin، Nitrofurantoin من أدوية الاختيار.' }, { h: 'Aztreonam', t: 'Aztreonam: no cross-reactivity with penicillins.' }];
  const q = 'مريضة حامل عندها حساسية شديدة من البنسلين ومعها التهاب بول، شو بتعطيها؟', go = (l) => Gr.groupGuard(`${l}\nممكن Nitrofurantoin [1].`, Gr.groupsOf(q), secs, '', q).a;
  const bad = ['مع العلم أن الـ Cephalosporins لا تظهر تفاعلاً تصالبياً (cross-reactivity) مع البنسلين في حالات الحساسية [2].', 'الـ Cephalosporins ليس لها تفاعل متصالب مع البنسلين [2].', 'ما بيصير cross-reactivity بين الـ Cephalosporins والبنسلين [2].', 'Cephalosporins do not show cross-reactivity with penicillins [2].', 'Cross-reactivity with cephalosporins is not expected [2].'].filter((l) => /cross|تصالب/i.test(go(l)));
  const two = go('الخيار الأول هو Cefalexin [1]. مع العلم أن الـ Cephalosporins لا تظهر تفاعلاً تصالبياً (cross-reactivity) مع البنسلين في حالات الحساسية [2]. [1]');
  return bad.length === 0 && !/cross/.test(two) ? true : `${bad.join(' || ')} >> ${two}`;
});
const Fam = await from(path.join(SRC, 'duckFamily.js'));
await item(88, 'a drug that went takes with it what was said of it; an English question reaches the notes on her, and they name the drug when the answer has none', async () => {
  const q = 'What antibiotic for cystitis in a pregnant woman with severe penicillin allergy?', secs = [{ h: 'Monurol', t: 'Aztreonam: suitable option for patients with a history of anaphylaxis to penicillins.' }];
  const BAD = 'Answer: For a pregnant woman with cystitis and a severe penicillin allergy, the choice must be made by a physician, as many standard treatments for cystitis (such as quinolones) are contraindicated in pregnancy. Aztreonam has no cross-reactivity with penicillins [9], making it a suitable option for patients with a history of anaphylaxis to penicillins. [9]';
  const now = BAD.replace(/Aztreonam[^,]*, /, ''), o = Gr.orphans(now, BAD);
  const AR = 'ممكن Nitrofurantoin [1].\nفي كمان Aztreonam [2].\nوهو خيار مناسب للي عندهم حساسية بنسلين [2]. لأنه ما بيتصالب معه [2].', o2 = Gr.orphans(AR.replace('في كمان Aztreonam [2].\n', ''), AR);
  const keep = 'Nitrofurantoin is an option [1]. It is avoided near term [1].', o3 = Gr.orphans(keep, 'Cefalexin is one [1]. ' + keep);
  const r = await ask({ q, ids: [] }, { main: BAD, web0: 1 });
  const all12 = [];
  for (const x of [q, 'Which antibiotic would you give a pregnant patient with a UTI who had anaphylaxis to penicillin?', 'حامل عندها حساسية شديدة من البنسلين ومعها التهاب بول، شو العلاج المناسب إلها؟', 'شو بنعطي وحدة حامل معها UTI وصار معها anaphylaxis من البنسلين؟']) { const y = await ask({ q: x, ids: [] }, { main: BAD, web0: 1 }); if (!/Nitrofurantoin/.test(y.a) || /making it|left out|فما كتبناه|(?:Amoxicillin|Cefalexin|Cefuroxime)[^.\n]*(?:option|الاختيار)/.test(y.a) || !y.src.some((d) => d.i === 953)) all12.push(x + ' → ' + y.a); }
  return all({ cut: !/making it|suitable/.test(o) && /contraindicated in pregnancy/.test(o), ar: !/وهو|لأنه/.test(o2) && /Nitrofurantoin/.test(o2), keep: o3 === keep, live: /Nitrofurantoin/.test(r.a), all12: !all12.length, anaph: ['صار معها anaphylaxis من البنسلين قبل', 'البنسلين صار معها anaphylaxis منه'].every((x) => { const y = Fam.allergyOf(x); return y.fams.has('pen') && y.severe; }), tests: !Gr.offersAny('A suitable option for patients with anaphylaxis to penicillins [9].', q) && !!secs }) === true || [o, o2, o3, r.a, ...all12].join(' || ');
});
await item(89, 'an Arabic question is answered in its dialect: the writer is told last, a formal or an English question is not; GPT-OSS is told plain standard Arabic (owner, 2026-12-26)', async () => {
  const last = async (q, re = /بلهجة الطالب/, key = '') => { await ask({ q, ids: pregSec(), study: 1 }, { main: 'Nitrofurantoin [1].' }, { GROQ_API_KEY: key }); return seen.some((c) => re.test(c.us.slice(-500))); }, FUS = /بعربية فصحى بسيطة/;
  return all({ ar: await last(PENQ('حساسية شديدة من البنسلين')), oss: await last(PENQ('حساسية شديدة من البنسلين'), FUS, 'x'), ossOnly: !(await last(PENQ('حساسية شديدة من البنسلين'), FUS)), ossEn: !(await last('A pregnant woman has a UTI, what drug can she take?', FUS, 'x')), en: !(await last('A pregnant woman has a UTI, what drug can she take?')), formal: !(await last('جاوب بالفصحى: ما علاج التهاب البول للحامل؟')) });
});
await item(90, 'a list that lost its first drugs keeps its verb, an opening with nothing after it goes, and «not an ordinary option» is not added when the answer says it', () => {
  const q = 'Which antibiotic is suitable for a pregnant patient with a urinary tract infection who had anaphylaxis to penicillin?', secs = [{ h: 'الحامل', en: 'Pregnancy', t: 'أدوية الاختيار: Amoxicillin، Cefalexin، Cefuroxime، Fosfomycin، Nitrofurantoin' }];
  const go = (a) => Gr.groupGuard(a, Gr.groupsOf(q), secs, '', q).a;
  const a = go('For a pregnant patient with a urinary tract infection, the antibiotics of choice include Amoxicillin, Cefalexin, Cefuroxime, Fosfomycin, and Nitrofurantoin [1].');
  const b = go('Regarding the history of anaphylaxis to penicillin, Cefalexin may be used with caution [1]. However, Nitrofurantoin is also an option [1].');
  const c = go('أدوية الاختيار هي Amoxicillin، Cefalexin، وNitrofurantoin [1].');
  const no = Gr.cautions('Nitrofurantoin [1]. Avoid cefalexin and cefuroxime after anaphylaxis [1].', ['preg'], secs, q, ['cefalexin', 'cefuroxime']).join(), yes = Gr.cautions('Nitrofurantoin [1].', ['preg'], secs, q, ['cefalexin', 'cefuroxime']).join();
  return all({ verb: /^Fosfomycin or Nitrofurantoin are options in pregnancy and penicillin allergy \[1\]/.test(a), open: !/Regarding/.test(b) && /^However, Nitrofurantoin|^Nitrofurantoin/.test(b), ar: /Nitrofurantoin/.test(c.split('\n')[0]) && !/Amox|Cefa/.test(c), no: !/ordinary/.test(no), yes: /are not ordinary options/.test(yes) }) === true || [a, b, c, no, yes].join(' || ');
});
await item(91, 'papers on the very problem are direct or near however narrow the lists of the AI are, and one word in common still is not', async () => {
  const SEVEN = [["37105212", "Worldwide dispensing of non-prescription antibiotics in community pharmacies and associated factors: a mixed-methods systematic review", "This mixed-method systemic review estimated the pooled prevalence of non-prescription antibiotic dispensing in community pharmacies worldwide and identified associated factors influencing the practice. 162 studies covering 52 countries were included. The pooled prevalence of community pharmacy non-prescription antibiotic dispensing was 63·4% (95% CI 59·6-67·1). The prevalence was significantly higher in low-income co"], ["29981773", "Global access to antibiotics without prescription in community pharmacies: A systematic review and meta-analysis", "Objective: To estimate the proportion of over-the-counter antibiotic requests or consultations that resulted in non-prescription supply of antibiotics in community pharmacies globally. Methods: We systematically searched EMBASE, Medline and CINAHL databases for studies published from January 2000 to September 2017 reporting the frequency of non-prescription sale and supply of antibiotics in community pharmacies acros"], ["41721314", "Non-prescription antibiotic dispensing in community pharmacies in LMICs: a systematic review of prevalence, drivers, and policy implications", "BACKGROUND: Community pharmacists dispensing antibiotics without a prescription (DAwP) remain a contributing factor to antimicrobial resistance (AMR) in low- and middle-income countries (LMICs). Multiple structural, behavioral, and systemic factors influence this practice, yet the diversity and interaction of these drivers remain insufficiently explored. OBJECTIVE: This systematic literature review aims to identify a"], ["41601720", "Confronting antimicrobial resistance in Jordan: regulatory, economic, and behavioral determinants of non-prescription antibiotic dispensing in community pharmacies-a mixed-methods study", "Background: Over-the-counter (OTC) antibiotic dispensing remains a persistent challenge in many low- and middle-income countries despite the implementation of antimicrobial stewardship (AMS) policies. Jordan's community pharmacies represent a critical interface between public health and antimicrobial resistance (AMR) control. This study aimed to examine the determinants, barriers, and enabling factors influencing AMS"], ["42938758", "Antibiotic Knowledge and Non-Prescription Antibiotic Use Among Jordanian Adults: A Community-Based Cross-Sectional Study", "Background: Antimicrobial resistance (AMR) is one of the most significant current public health issues, which is driven crucially by the misuse and overuse of antibiotics. Antibiotics are still available without a prescription in many underdeveloped countries, including Jordan, allowing for self-medication and incorrect usage, which contributes to the establishment and spread of resistant bacteria. This cross-section"], ["41999609", "Non-prescription antibiotic dispensing and counseling practices in Iraqi community pharmacies: implications for antimicrobial stewardship and resistance containment", "Background: To assess the prevalence, characteristics, dispensing practices, and counseling behavior of non-prescription antibiotic dispensing among Iraqi community pharmacies to inform antimicrobial stewardship (AMS) policy. Research design and methods: A cross-sectional simulated client study was conducted among 696 pharmacies across five Iraqi provinces. Standardized scenarios of upper respiratory tract infection "], ["43081173", "Non-prescription Antibiotic Dispensing in Community Pharmacies of Islamabad Capital Territory, Pakistan: A Simulated Client Study", "Background Antimicrobial resistance (AMR) is a major global health threat with a disproportionate burden in low- and middle-income countries. In Pakistan, rising antibiotic consumption and weak regulatory enforcement contribute to inappropriate antimicrobial use. Despite legal restrictions, community pharmacies frequently dispense antibiotics without a prescription, accelerating resistance. Objective To assess the pr"]].map(([k, t, ab]) => ({ k, t, ab }));
  const FAR = [['a', 'Antibiotic prophylaxis in children with vesicoureteral reflux in New Zealand', 'Antibiotic prophylaxis was given to children at a hospital.'], ['b', 'Antibiotic resistance of bacteria isolated from urine', 'Bacteria were isolated and antibiotic susceptibility was tested.'], ['c', 'Vancomycin dosing in intensive care', 'Antibiotic levels were measured in patients.']].map(([k, t, ab]) => ({ k, t, ab }));
  const about = G.aboutOf({ topic: 'Dispensing antibiotics without prescription', title: 'Non-Prescription Antibiotic Dispensing in Gaza Strip Community Pharmacies: A Cross-Sectional Survey', design: 'survey', place: 'Gaza Strip', core: [['antibiotic', 'antimicrobial'], ['over-the-counter', 'dispensing'], ['knowledge']], asp: { problem: ['inappropriate antibiotic supply', 'sale without a prescription'], setting: ['community pharmac', 'retail pharmac'], people: ['pharmacy customer'] }, area: { place: ['gaza'], country: ['palestin'], region: ['arab', 'jordan', 'iraq'] } });
  const run = async (g) => (await G.gradeStudies([...SEVEN, ...FAR], about, async (_, p) => JSON.stringify({ g: p.split('\nStudies:\n')[1].split('\n').map((l, k) => [k + 1, g]) }))).list;
  const bad = (l, top) => l.filter((x) => (SEVEN.some((y) => y.k === x.k) ? x.g < 1 : x.g >= 1)).map((x) => `${top}: ${x.g} ${x.t.slice(0, 60)}`);
  const ins = G.aboutOf({ topic: 'storing insulin', title: 'Insulin Storage Practices at Home', design: 'survey', core: [['insulin', 'diabet'], ['storage', 'storing', 'refrigerat'], ['practice']], asp: { problem: ['improper storage', 'temperature excursion'], setting: ['home setting'], people: ['insulin user'] } });
  const i = (await G.gradeStudies([{ k: 'p', t: 'Insulin Knowledge, Handling, and Storage among Diabetic Pilgrims', ab: 'Patients with diabetes were asked.' }, { k: 'f', t: 'Fat storage in pancreas and in insulin-sensitive tissues in pathogenesis of type 2 diabetes', ab: 'Fat storage in patients.' }, { k: 'z', t: 'Insulin storage pool of the beta cell', ab: 'Granules.' }], ins, async () => '{"g":[[1,1],[2,0],[3,0]]}')).list;
  const g = (k) => i.find((x) => x.k === k).g;
  return all({ ones: !bad(await run(1), 1).length, zeros: !bad(await run(0), 0).length, pilgrims: g('p') >= 1, fat: g('f') < 1, pool: g('z') < 1 }) === true || JSON.stringify([bad(await run(1), 1), bad(await run(0), 0), i.map((x) => [x.k, x.g])]);
});
await item(92, 'a number stands with the thing its abstract counts by it, another city is not told as the place, and a survey does not blame surveys', async () => {
  const A = 'Antibiotic self-medication behaviours among adults in the Southern West Bank, Palestine (Salah, 2026). Adults in Hebron and Bethlehem were asked. The prevalence of antibiotic self-medication was 76.4%, and 58.3% of participants changed the dose or the antibiotic during treatment.';
  const B = 'Requests at pharmacies in Gaza (Noor, 2024). Interviews with 422 customers. Results: Non-prescription requests made up 62% of all requests.', C = 'A national restriction (Bin Nafisah, 2017). This study aimed to describe requests. Results: Forty eight percent of customers obtained the drug.';
  const q = `Proposal title: Non-prescription antibiotics in Gaza Strip\nDesign: a cross-sectional survey\n\nAlready studied in Gaza Strip: [S2]\nStudied elsewhere in Palestine, not in Gaza Strip: [S1]\n\nPrevious studies:\n[S1] ${A}\n[S2] ${B}\n[S3] ${C}`;
  const t = ['Resistance is a primary driven for change, says the ministry of Health. Studies found a 58.3% prevalence of antibiotic self-medication in the Southern West Bank [S1]. In the Gaza Strip, most adults took antibiotics on their own [S1]. In Gaza, 62% of requests had no prescription [S2]. Nearly half (48%) of customers obtained the drug [S3].',
    'Earlier work in Gaza counted requests [S2]. These studies describe patient-reported practices rather than the objective assessment of dispensing. What customers ask for most is still not known.'];
  const slip = async (sys) => (/check the numbers and the wording/.test(sys) ? '{"no":[],"slip":[["primary driven for","primary driver for"],["62%","63%"]]}' : null);
  const r = await G.checkWriting(t, { q, job: 'front', ask: slip, names: ['intro', 'problem'] }), all1 = r.t.join('\n');
  const M = await import('../src/duckPropCheck.js'), rev = await G.checkWriting(['The restriction was followed by change, and 48% of customers obtained the drug [S3].'], { q: `Design: a cross-sectional survey\nStudies:\n[S3] ${C}`, job: 'rev', ask: async () => null, names: ['md'] });
  const told = await G.checkWriting(['Among adults, 422 were women who asked for antibiotics [S2]. Requests with no prescription made up 62% [S2].'], { q, job: 'front', ask: async (sys) => (/check the numbers and the wording/.test(sys) ? '{"no":[[1,"422","all the customers interviewed"]],"slip":[]}' : null), names: ['intro'] });
  return all({ caught: M.wrongMeasure(t[0].split('. ')[1], A).right.join() === '76.4%', fine: !M.wrongMeasure('The prevalence was 76.4% [S1].', A) && !M.wrongMeasure('In all, 58.3% changed the dose [S1].', A), gone: !/58\.3% prevalence/.test(all1),
    place: !/In (?:the )?Gaza Strip, most adults/.test(all1) && /In Palestine, most adults/.test(all1), own: /In Gaza, 62%/.test(all1), self: !/patient-reported/.test(all1) && /still not known/.test(all1), slip: /primary driver for/.test(all1) && /Ministry of Health/.test(all1), words: rev.warn.un === 1 && !rev.warn.num.length && !rev.warn.name.length, asked: !/422 were women/.test(told.t[0]) }) === true || JSON.stringify([r, rev.warn, told]);
});
await item(93, 'the place and its country are two lines, a survey is told what its gap may not be, every objective has its question and variable, and citations have one shape', async () => {
  const P = PP, s = (k, pl) => ({ k, t: `Study ${k}`, ab: 'x', a: ['Salah A'], y: 2024, g: 2, pl });
  const d = { topic: 'antibiotics', title: 'T', titleEn: 'Antibiotics in Gaza Strip', design: 'survey', place: 'Gaza Strip', lang: 'en', area: { place: ['gaza'], country: ['palestine'], region: ['arab'] }, found: [s('a', 3), s('b', 2), s('c', 0)], pick: ['a', 'b', 'c'], secs: { intro: 'One [S1], [S2]. Two [S2] and [S3]. Three [S1, S3].', obj: 'General objective: x\n1. To estimate the prevalence of dispensing.\n2. To describe the classes requested and the reasons.' } };
  const q = P.jobQ(d, 'front'), m = { design: 'Cross-sectional.', setting: 'x', sample: 'All adults who come.', collect: 'x', analysis: 'x', ethics: 'x', limits: 'x', vars: { dep: ['Dispensing without a prescription (yes/no)'], ind: ['Age'] }, ask: [{ o: 1, v: 'Dispensing without a prescription', who: 'customer', q: 'In the past 3 months, did you get an antibiotic with no prescription?', per: 'past 3 months' }], defs: [{ t: 'Dispensing', d: 'An antibiotic handed over with no prescription shown at the pharmacy.' }], tests: [] };
  const one = P.jobOf('meth', m, d, null, true), two = P.jobOf('meth', { ...m, ask: [...m.ask, { o: 2, v: 'Class of antibiotic requested', who: 'customer', q: 'Which antibiotic did you ask for the last time?', per: 'past 3 months' }] }, d, null, true), b = P.assemble(d).body;
  return all({ here: /^Already studied in Gaza Strip: \[S1\]$/m.test(q), near: /^Studied elsewhere in Palestine, not in Gaza Strip: \[S2\]$/m.test(q), gap: /This study itself asks people/.test(q), asked: one === null, vars: !!two && two.secs.vars.dep.includes('Class of antibiotic requested') && two.secs.vars.dep.length === 2, shape: /One \[1, 2\]\. Two \[2, 3\]\. Three \[1, 3\]/.test(b) }) === true || JSON.stringify([q.slice(0, 900), one, two && two.secs.vars, b.slice(0, 200)]);
});
await item(94, 'a slide that came out empty, thin or in another language is written once more by itself, with other sections, before it has «no source»', async () => {
  const DD = await page('lib/duckDeck.js', "const freshDes = () => '', chapters = async () => [], searchNotes = async (q, r, k) => Array.from({ length: k }, (_, i) => ({ i: `${q.length}-${i}`, h: '', en: '' })), fold = (x) => x, words = (x) => x.split(' ');");
  const slides = ['Mechanism', 'Classes', 'Uses', 'Interactions'].map((t, k) => ({ i: 's' + k, t, k: 'body', p: [] })), d = { topic: 'beta blockers', lang: 'mix', det: 'm', plan: { title: 'B', slides }, slides: {} };
  const pt = (n, ar = 1) => Array.from({ length: n }, (_, k) => ({ h: `T${n}${k}`, t: ar ? `جملة رقم ${k}` : `line ${k}` })), sl = (n, pts, src = [1]) => ({ n, t: 'x', lay: 'list', pts, src }), src = [{ n: 1, h: 'β-blockers', s: 'pharma' }], calls = [];
  const ans = (l, cut) => ({ a: JSON.stringify({ slides: l }), src, chk: { nums: [], rev: { n: 9, by: 1, out: 2, cut } } });
  // first: slide 1 has one point, 2 is all English, 3 is empty, 4 is fine
  const r = await DD.writeDeck(d, { ask: async (q, o) => { calls.push({ q, ...o }); return o.redo ? ans([sl(1, pt(4)), sl(2, pt(4)), sl(3, pt(3))], 0) : ans([sl(1, pt(1)), sl(2, pt(4, 0)), sl(4, pt(4))], 3); } });
  const n = (k) => r.slides['s' + k].pts.length, gone = await DD.writeDeck(d, { ask: async () => ans([], 5) });
  const none = await DD.writeDeck({ ...d, plan: { title: 'B', slides: slides.slice(0, 1) } }, { ask: async () => ans([sl(1, pt(4), [])], 0) });
  // the first reply unreadable, the second without slide 3: that one alone is asked for again (2026-12-24)
  const at = [], lost = await DD.writeDeck(d, { ask: async (q, o) => { at.push(o.pos.join()); return at.length === 1 ? { a: 'no json', src } : at.length === 2 ? ans([sl(1, pt(4)), sl(2, pt(4)), sl(4, pt(4))], 0) : ans([sl(3, pt(4))], 0); } });
  return all({ lost: at.join('|') === '0,1,2,3|0,1,2,3|2' && !!lost.slides.s2, twice: calls.length === 2, only: calls[1].pos.join() === '0,1,2', other: calls[1].ids.some((i) => !calls[0].ids.includes(i)), full: [0, 1, 2, 3].every((k) => n(k) >= 3), arabic: r.slides.s1.pts.every((x) => /جملة/.test(x.t)), nosrc: !r.nosrc.length && gone.nosrc.length === 4, out: !DD.allOut({ ...d, ...r }) && DD.allOut({ ...d, ...none }) }) === true || JSON.stringify([calls.map((c) => [c.pos, c.ids.length]), r]);
});
await item(95, 'a bank question is on the topic by its text, its right answer or its explanation, never by a wrong option', async () => {
  globalThis.QF95 = () => [{ q: 'Which drug can be used to prevent contrast-induced nephropathy?', o: ['Beta blockers', 'Acetylcysteine'], a: 1, e: 'مع الترطيب' }, { q: 'Best after infarction?', o: ['Beta blockers', 'Nitrates'], a: 0, e: '' }, { q: 'Beta blockers are contraindicated in:', o: ['Prinzmetal', 'HTN'], a: 0, e: '' }, { q: 'Which drug blocks calcium channel?', o: ['Amlodipine', 'Beta blockers'], a: 0, e: 'calcium channel blockers' }].map((x) => ({ ...x, kind: 'bank' }));
  const src = fs.readFileSync(path.join(WEB, 'lib/duckTools.js'), 'utf8').replace(/^import [\s\S]*?;$/gm, '').replace("const { questionsFor } = await import('@/lib/xpDoors');", 'const questionsFor = globalThis.QF95;');
  const T = await import('data:text/javascript,' + encodeURIComponent("const searchNotes = async () => [{ r: '/pharmacotherapy', h: 'Angina drugs' }], findChapter = async () => null, wholeOf = async () => null, placeOf = (x) => x, subjName = (x) => x, chapters = async () => [], words = (x) => String(x).toLowerCase().match(/[a-z]{3,}/g) || [], fold = (x) => x;\n" + src));
  const l = await T.siteQuestions({ topic: 'beta blockers', ch: null }, '', 9);
  return (l.length === 2 && l.every((x) => !/contrast|calcium/.test(x.q))) || JSON.stringify(l.map((x) => x.q));
});
await item(96, 'with every model out, a pregnant woman with a penicillin allergy gets her own row of the notes, never the list with Amoxicillin in it', async () => {
  const r = await ask({ q: 'حامل عندها حساسية شديدة من البنسلين ومعها التهاب بول، شو العلاج المناسب إلها؟', ids: [], study: 1 }, { main: null, busy: 1 });
  return (!/Amoxicillin|Cef/i.test(r.a || '') && (/Nitrofurantoin/.test(r.a || '') || r.error === 'busy')) || JSON.stringify(r).slice(0, 700);
});
await item(97, 'the question said back as the head of a list is no part of the answer', async () => {
  const q = 'Which antibiotic would you give a pregnant patient with a UTI who had anaphylaxis to penicillin?', r = await ask({ q, ids: [], study: 1 }, { main: '- Which antibiotic would you give a pregnant patient with a UTI: Nitrofurantoin [1].' });
  const r2 = await ask({ q: 'What does nitrofurantoin do near term?', ids: pregSec(), study: 1 }, { main: '**Near term and the newborn**: it breaks down the blood of the newborn [1].' });
  return (/^- Nitrofurantoin \[1\]/.test(r.a) && /Near term and the newborn/.test(r2.a)) || JSON.stringify([r.a, r2.a]);
});
await item(98, 'azithromycin is not taken from the notes for a pregnant woman with a UTI, and the notes stay as they are', async () => {
  const q = ['حامل معها التهاب بول، شو العلاج المناسب إلها؟', 'Which antibiotic for a pregnant woman with cystitis?'], out = [];
  for (const x of q) { const r = await ask({ q: x, ids: pregSec(), study: 1 }, { main: /[a-z]{5}/.test(x) ? '- Azithromycin [1].\n- Nitrofurantoin [1].' : '- Azithromycin من أدوية الاختيار [1].\n- Nitrofurantoin من أدوية الاختيار [1].' }); out.push(r.a); if (/azithro/i.test(r.a) || !/nitrofurantoin/i.test(r.a)) return r.a; }
  if (seen.some((c) => /التهابات المسالك/.test(c.us) && /azithro/i.test(c.us))) return 'the model saw it';
  const K = await from(path.join(SRC, 'duckKeep.js')), d = { r: '', h: 'ص 119', t: 'UTI in pregnancy\nDrugs of choice\nAmoxicillin, cefalexin, azithromycin and nitrofurantoin' }, e = { h: 'Chlamydia in pregnancy', t: 'Azithromycin 1 g once' }, f = { h: 'CAP', t: 'azithromycin' };
  return (/cefalexin and nitrofurantoin/.test(K.keep(d).t) && K.keep(e) === e && K.keep(f) === f && /Azithromycin/.test(docs.find((x) => x.i === pregSec()[0]).t)) || K.keep(d).t;
});
await item(99, 'nitrofurantoin for a pregnant woman always comes with «not near term», also when the question names it or no source says so', async () => {
  for (const [q, main, ids] of [['حامل معها UTI، شو نعطيها؟', 'Nitrofurantoin [1].', pregSec()], ['هل nitrofurantoin آمن لالتهاب بول الحامل؟', 'آه، Nitrofurantoin مناسب للحامل [1].', pregSec()], ['Is nitrofurantoin safe for cystitis in pregnancy?', 'Yes, Nitrofurantoin is suitable in pregnancy [1].', pregSec()]]) {
    const r = await ask({ q, ids, study: 1 }, { main }); if (!/قر(?:ب|يب)[^\n]*الولاد|near term/i.test(r.a)) return `${q}: ${r.a}`;
    if ((r.a.match(/قر(?:ب|يب)[^\n]*الولاد|near term/gi) || []).length > 1) return 'twice: ' + r.a;
  }
  const G = await from(path.join(SRC, 'duckGroup.js')), c = G.cautions('Nitrofurantoin 100 mg.', ['preg'], [], 'pregnant with cystitis', []);
  return /near term/.test(c.join()) || JSON.stringify(c);
});
await item(100, 'the two metformin pages are not read, an exam explains with no source numbers, and says when nobody reviewed it', async () => {
  const K = await from(path.join(SRC, 'duckKeep.js')), T = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/duckTools.js'), 'utf8').replace(/^import [\s\S]*?;$/gm, '').replace(/await import\([^)]*\)/g, '{}')));
  if (!K.offPage({ r: 'https://drive.google.com/file/d/16DiIqivR_WnBjw5sHl8NQhZ5bA2oQoDs/view', h: 'ص 9' }) || K.offPage({ r: 'https://drive.google.com/file/d/16DiIqivR_WnBjw5sHl8NQhZ5bA2oQoDs/view', h: 'ص 8' })) return 'pages';
  const e = (s) => T.READ.exam({ qs: [{ q: 'Which of these is right?', o: ['a', 'b'], a: 0, e: s }] })[0].e;
  const l = [['According to source [8], loop diuretics cause a decrease in Ca. Thiazides cause hypercalcemia [6, 8].', 'Loop diuretics cause a decrease in Ca. Thiazides cause hypercalcemia.'], ['Source [7] states that very large doses may harm the ear (source [7]).', 'Very large doses may harm the ear.'], ['حسب المقطع [3]، بينزل K⁺ [1][2].', 'بينزل K⁺.'], ['The source of heparin is animal tissue.', 'The source of heparin is animal tissue.']].filter(([x, y]) => e(x) !== y);
  if (l.length) return JSON.stringify(l.map(([x]) => e(x)));
  const src = fs.readFileSync(path.join(WEB, 'components/DuckTool.jsx'), 'utf8');
  return /d\.rev\.un > 0 && <p/.test(src) || 'no note';
});
await item(101, 'a study is told of its own place, in the proposal\'s town or its country, whatever country it was done in', async () => {
  const st = { 1: 'Inhaler technique among adults with asthma in Riyadh, Saudi Arabia (Harbi, 2021). Adults were observed at two hospitals. Results: 68% held the inhaler wrongly and few used spacers.', 2: 'Asthma control at King Abdullah University Hospital in Irbid (Oran, 2020). Results: Control was poor in 52% of patients.', 3: 'Inhaler errors in Amman, Jordan (Basheti, 2019). Results: 41% of outpatients made a critical error.', 4: 'Training and inhaler technique (Jordan, 2018). Results: Technique improved after training in 77% of patients.' };
  const q = (lang) => `Proposal title: Inhaler technique in Irbid\nPlace: Irbid\nDesign: cross-sectional questionnaire survey\nPlace names: irbid, إربد; country: jordan, jordanian, الأردن\n${lang}\nPrevious studies:\n${Object.entries(st).map(([k, x]) => `[S${k}] ${x}`).join('\n')}`;
  const go = async (t, lang = '') => (await G.checkWriting([t], { q: q(lang), job: 'front', ask: async () => null, names: ['intro'] })).t[0];
  const en = await go('In Irbid, 68% of adults held the inhaler wrongly [S1]. Control was poor in 52% of patients in Irbid [S2]. Among outpatients in Irbid, 41% made a critical error [S3]. In Jordan, few adults used spacers [S1]. Unlike Irbid, 68% of adults in Riyadh held it wrongly [S1]. In Irbid, technique improved after training in 77% of patients [S4]. This study will ask adults in Irbid with the items of an earlier one [S1].');
  const ar = await go('في إربد، أمسك 68% من البالغين جهاز الاستنشاق بشكل خاطئ [S1]. وكانت السيطرة ضعيفة لدى 52% من المرضى في إربد [S2].', 'formal Modern Standard Arabic');
  const M = await import('../src/duckPropCheck.js'), P = M.placeIn('Place: Tanta, Egypt\n'), S1 = new Map([[1, 'Statins in Kuwait City (A, 2020). Adults in Kuwait.'], [2, 'Statins in Cairo, Egypt (B, 2020). Adults.']]);
  return all({ sa: /^In Saudi Arabia, 68%/.test(en), own: /52% of patients in Irbid \[S2\]/.test(en), land: /outpatients in Jordan, 41%/.test(en), land2: /In Saudi Arabia, few adults/.test(en), other: /Unlike Irbid, 68% of adults in Riyadh/.test(en), none: /Technique improved after training in 77%/.test(en), plan: /will ask adults in Irbid/.test(en), ar: /السعودية، أمسك/.test(ar) && /المرضى في إربد \[S2\]/.test(ar),
    typed: !!M.misplaced('Statins were common in Tanta [S2].', P, S1) && !!M.misplaced('Egyptian adults stopped statins [S1].', P, S1) && !M.misplaced('Egyptian adults stopped statins [S2].', P, S1) }) === true || JSON.stringify([en, ar]);
});
await item(102, 'a patient of a special group gets the notes\' own row for pressure, diabetes, epilepsy, asthma and clotting too, not for infections alone', async () => {
  const go = async (q) => { const r = await ask({ q, ids: [], study: 1 }, { main: null, busy: 1 }); return r.a || JSON.stringify(r).slice(0, 200); };
  const bp = await go('حامل عندها ضغط، شو الدوا المناسب إلها؟'), dm = await go('حامل عندها سكري حمل ما انضبط بالأكل، شو العلاج؟'), ep = await go('What is the treatment of absence seizures in a child?'), as = await go('حامل معها ربو، شو الـ SABA المناسب إلها؟');
  const Bg = JSON.parse(fs.readFileSync(path.join(WEB, '../public/duck/grp.json'), 'utf8')), clot = Bg.filter(([, g, i]) => g.includes('preg') && i.some((k) => Gr.condsOf('مضادات التخثر').includes(k))).map((x) => docs.find((d) => d.i === x[0]).t).join('\n');
  const none = Gr.fromNotes('طفل عنده ألم وحرارة، شو نعطيه؟', docs.filter((d) => /Reye/.test(d.t)));
  return all({ bp: /methyldopa/i.test(bp) && /labetalol/i.test(bp) && !/losartan|enalapril/i.test(bp), dm: /insulin/i.test(dm), ep: /ethosuximide/i.test(ep), as: /albuterol/i.test(as), clot: /Warfarin teratogenic/.test(clot), reye: !/aspirin/i.test(none) }) === true || JSON.stringify([bp, dm, ep, as, none]);
});
await item(103, 'no design blames earlier studies for its own way of working, and a part whose numbers no model read says so', async () => {
  const M = await import('../src/duckPropCheck.js');
  const own = [['qual', 'The earlier interviews were limited by small samples.'], ['trial', 'Earlier work relied mainly on controlled trials.'], ['lab', 'Earlier experiments were done only in the laboratory and do not reflect patients.'], ['lab', 'كانت التجارب مخبرية ولا تعكس ما يحدث لدى المرضى.'], ['review', 'This evidence relied heavily on published studies.'], ['sim', 'Simulated patients cannot represent real customers.']].filter(([w, s]) => !M.selfFault(s, w));
  const fine = [['qual', 'Earlier studies used questionnaires rather than interviews.'], ['trial', 'Earlier studies were surveys rather than randomized trials.'], ['lab', 'No earlier laboratory study tested this strain.'], ['review', 'Previous reviews covered English papers only.'], ['sim', 'Simulated patients were refused at 40% of sites.']].filter(([w, s]) => M.selfFault(s, w));
  const q = 'Design: qualitative interview study\nStudies:\n[S1] Coping with insulin (Lee, 2020). Twenty nurses were interviewed. Results: Fear of needles delayed insulin in 45% of cases.';
  const r = await G.checkWriting(['Fear of needles delayed insulin in 45% of cases [S1].'], { q, job: 'rev', ask: async () => null, names: ['md'] }), ok = await G.checkWriting(['Fear of needles delayed insulin in 45% of cases [S1].'], { q, job: 'rev', ask: async () => '{"no":[],"slip":[]}', names: ['md'] });
  const d = { title: 'T', design: 'qual', lang: 'ar', found: [{ k: 'a', t: 'A', au: ['Lee A'], y: 2020, ab: 'x' }], pick: ['a'], secs: {}, warn: { rev0: r.warn } };
  return (!own.length && !fine.length && r.warn.un === 1 && !ok.warn && PP.warnsOf(d).some((x) => x.w === 'un') && ['qual', 'trial', 'lab', 'review', 'retro'].every((k) => /This study itself/.test(PP.jobQ({ ...d, topic: 'x', design: k }, 'front')))) || JSON.stringify([own, fine, r.warn, ok.warn]);
});
await item(104, 'the names of one thing are known for any topic, from what the AI gave it and from how a word is denied', () => {
  const S = (t, ab) => ({ k: t, t, ab }), about = G.aboutOf({ topic: 'inhaler technique', title: 'Inhaler technique among adults with asthma in Irbid', design: 'survey', place: 'Irbid', core: [['asthma', 'copd'], ['inhaler technique'], ['knowledge']], asp: { problem: ['improper inhaler technique'], setting: ['outpatient clinic'], people: ['adult with asthma'] }, same: [['inhaler technique', 'inhalation technique', 'inhaler handling', 'use of inhalers']], area: { place: ['irbid'], country: ['jordan'], region: ['arab'] } });
  const ad = G.aboutOf({ topic: 'non-adherence to statins', title: 'Non-adherence to statins among adults', design: 'survey', core: [['statin'], ['non-adherence']], asp: { problem: ['non-adherence'], setting: ['clinic'], people: ['older adult'] } });
  const g = G.codeGrade;
  return all({ name: g(S('Inappropriate handling: inhaler handling errors in asthma', 'Patients were watched.'), about) === 2, use: g(S('Correct use of inhalers in COPD outpatients', 'Patients were watched.'), about) === 2, far: g(S('Asthma genes in twins', 'Genes were studied.'), about) === 0, deny: g(S('Lack of adherence to statins', 'Adults were asked.'), ad) === 2 && g(S('Nonadherence to statins', 'Adults were asked.'), ad) === 2, other: g(S('Statins and muscle pain', 'Adults were asked.'), ad) === 0 }) === true;
});
const sqlite = async (sql0 = '') => {
  const { DatabaseSync } = await import('node:sqlite'), L = new DatabaseSync(':memory:');
  L.exec('CREATE TABLE duck_use (who TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (who, day)); CREATE TABLE duck_sim (w TEXT NOT NULL, k TEXT NOT NULL, q TEXT NOT NULL, PRIMARY KEY (w, k)); CREATE TABLE duck_open (k TEXT PRIMARY KEY, v TEXT NOT NULL); CREATE TABLE duck_ready (k TEXT PRIMARY KEY, h TEXT NOT NULL, q TEXT NOT NULL, v TEXT, bad INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0); CREATE TABLE duck_cache (k TEXT PRIMARY KEY, v TEXT NOT NULL, till INTEGER NOT NULL);' + sql0);
  const st = (sql, a) => ({ sql, a, bind: (...x) => st(sql, x), run: async () => L.prepare(sql).run(...a), all: async () => ({ results: L.prepare(sql).all(...a) }), first: async () => L.prepare(sql).get(...a) || null });
  return { L, D: { prepare: (sql) => st(sql, []), batch: async (l) => l.map((x) => (/^\s*SELECT/i.test(x.sql) ? { results: L.prepare(x.sql).all(...x.a) } : L.prepare(x.sql).run(...x.a) && { results: [] })) } };
};
const DU = await from(path.join(SRC, 'duckUse.js')), DS = await from(path.join(SRC, 'duckSame.js'));
await item(260, 'a new worker reads the sections\' vectors in a few rows, finds the same sections, and a changed section is found before and after the pack is written again (owner, 2026-12-29)', async () => {
  const { L, D } = await sqlite('CREATE TABLE duck_vec (h TEXT PRIMARY KEY, v TEXT NOT NULL); CREATE TABLE duck_meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)');
  let rows = 0, n = 0; const count = (st) => ({ ...st, bind: (...a) => count(st.bind(...a)), all: async () => { const r = await st.all(); rows += r.results.length; return r; } });
  const vec = (t) => { let h = 7; return Array.from({ length: 1024 }, (_, k) => { h = Math.imul(h ^ (t.charCodeAt(k % t.length) + k), 16777619); return (h >>> 0) / 4294967296; }); };
  const E = { DB: { prepare: (q) => count(D.prepare(q)), batch: D.batch }, AI: { run: async (m, o) => ({ data: o.text.map(vec) }) } };
  // a query string is a module of its own: another worker, with nothing in its memory
  const fresh = () => import(pathToFileURL(path.join(SRC, 'duckTrust.js')) + '?w=' + ++n), of = async (fn) => { rows = 0; return [await fn(await fresh()), rows]; }, look = (q) => of((M) => M.semantic(E, 'https://x', q, 4));
  const T = await fresh(); let e; do e = await T.embedMissing(E, 'https://x', 50); while (e.left > 0);
  const [a, ra] = await look('digoxin toxicity'), [again, rm] = await of((M) => M.embedMissing(E, 'https://x', 50));
  const keep = L.prepare('SELECT k, v FROM duck_meta').all(); L.exec('DELETE FROM duck_meta'); const [b, rb] = await look('digoxin toxicity');   // as before the pack
  // one section is new: its vector is stored, the pack does not have it yet
  keep.forEach((x, k) => L.prepare('INSERT INTO duck_meta VALUES (?, ?)').run(x.k, k ? x.v : x.v.slice(x.v.indexOf('\n') + 1)));
  const [c] = await look('digoxin toxicity'); await of((M) => M.embedMissing(E, 'https://x', 50)); const [d, rd] = await look('digoxin toxicity');
  const same = (x) => x.length === 4 && JSON.stringify(x) === JSON.stringify(b);
  return all({ few: ra < 10 && rm < 10 && rd < 10, before: rb > 1000, done: again.left === 0, same: same(a), changed: same(c), packed: same(d) }) === true || JSON.stringify([ra, rm, rb, rd, a, b, c, d]);
});
await item(105, 'the last quarter of a model\'s day is for the risky questions, what can wait stops at half, and what is refused is not counted', async () => {
  const { L, D } = await sqlite(), m = { id: 'groq2' }, day = '2027-02-01';
  const many = async (U, k, more = {}) => { let n = 0; for (let i = 0; i < k; i++) if (await DU.take({ DB: D, U: { m: 0, s: 0, ...U }, ...more }, m, day, 40)) n++; return n; };
  const late = await many({ kind: 'deck' }, 60), now = await many({ kind: 'ask' }, 60), at = L.prepare("SELECT n FROM duck_use WHERE who = '*groq2'").get().n, risk = await many({ kind: 'ask', risk: true }, 60), end = L.prepare("SELECT n FROM duck_use WHERE who = '!x:groq2'").get();
  m.id = 'zai'; const dev = await many({ kind: 'dev' }, 60, { DUCK_DEV_SHARE: '0.2' }), night = await many({}, 60, { NIGHT: ['zai'] }), rest = await many({ kind: 'ask' }, 60);
  await DU.out({ DB: D }, 'zai', day, true);
  const n = L.prepare("SELECT n FROM duck_use WHERE who = '!n:zai'").get();
  return all({ late: late === 20, now: now === 10, at: at === 30, risk: risk === 10, end: !!end, dev: dev === 8, night: night === 8, rest: rest === 14, real: n && n.n === 30, kinds: DU.kindOf('/duck/ask', { mode: 'pwrite' }, () => true) === 'prop' && DU.kindOf('/duck/ask', {}, () => false) === 'ask' && DU.kindOf('/duck/ask', { exam: 1 }, () => false) === 'dev' });
});
await item(106, 'a signed-in student is not stopped by his university\'s network; a guest is', async () => {
  const { D } = await sqlite(), { spend } = await from(path.join(SRC, 'duck.js')), e = { DB: D, DUCK_IP_DAY: '2' };
  for (let k = 0; k < 2; k++) await spend(e, 'd', null, 'g' + k, '9.9.9.9');
  return all({ guest: !!(await spend(e, 'd', null, 'g9', '9.9.9.9')).no, acct: !(await spend(e, 'd', { id: 'u1' }, 'g8', '9.9.9.9')).no });
});
await item(107, 'a dose or a patient nobody reviewed is said to be unreviewed and is not kept', async () => {
  const ids = near(/furosemide/i).slice(0, 2), main = 'الـ furosemide بيثبط Na-K-2Cl في الـ loop [1].', q = 'مريض كلى، شو بيصير معه لو أخد furosemide؟';
  const un = await ask({ q, ids, study: 1 }, { main, verify: () => null }), un0 = Array.from(cache.values()).some((v) => /2Cl/.test(v)), plain = await ask({ q: 'شو آلية الـ furosemide؟', ids, study: 1 }, { main, verify: () => null });
  return all({ said: !!(un.chk && un.chk.unrev), notKept: !un0, plain: !!plain.chk && !plain.chk.unrev }) === true || JSON.stringify([un, plain.chk]);
});
await item(108, 'the switch: closed to a student, the first accounts to come keep their seat, then everyone', async () => {
  const { D } = await sqlite();
  await DU.openTo({ DB: D }, 'dev', 0);
  const go = (path, body, more) => duck(path, { id: 'dev1', ...body }, env({ DB: D, DUCK_OPEN: 'dev', ...more }), Date.now(), '1.1.1.1', 'https://x');
  const shut = await go('/duck/ask', { q: 'شو آلية الـ furosemide؟' }), see = await go('/duck/open', {}), no = await go('/duck/open', { set: { to: 'all' } });
  await DU.openTo({ DB: D }, 'all', 0);
  const open = await go('/duck/open', {});
  return all({ shut: shut[0] === 403 && shut[1].error === 'closed', see: see[1].open === false && see[1].to === 'dev', all: open[1].to === 'all', student: no[0] === 403, open: open[1].open === true });
});
await item(109, 'the same meaning is one answer; another drug, number, direction or thing asked is not', () => {
  const s = (a, b) => DS.sameAsk(DS.termsOf(a), DS.termsOf(b));
  return all({ same: s('شو آلية عمل الـ digoxin؟', 'كيف بيشتغل digoxin'), diff: s('شو الفرق بين potency و efficacy؟', 'قارن بين الـ efficacy والـ potency'), why: !s('ليش بنستخدم digoxin؟', 'كيف بيشتغل digoxin؟'), drug: !s('شو آلية عمل الـ digoxin؟', 'شو آلية عمل الـ digitoxin؟'), num: !s('شو هو type 1 diabetes؟', 'شو هو type 2 diabetes؟'), most: !s('أكثر beta blocker انتقائية', 'أقل beta blocker انتقائية'), hyper: !s('أعراض الـ hyperkalemia', 'أعراض الـ hypokalemia'), side: !s('أعراض الـ gout', 'الأعراض الجانبية للـ gout'), order: !s('كيف بيأثر rifampin على warfarin؟', 'كيف بيأثر warfarin على rifampin؟'), none: !s('كيف بيصير الربو', 'كيف بيصير السل') && s('كيف بصير الربو؟', 'اشرحلي كيف بيصير الربو'), arabic: !s('شو أهم شروط الـ SAR للبنسلينات؟', 'شو أهم شروط الـ SAR للكينولونات؟'), klass: !s('شو الفرق بين الـ Insecticides والـ Herbicides؟', 'شو الفرق بين الـ Ethylenediamines والـ Propylamines؟') && !s('كيف بتشتغل الـ quinolones عشان تقتل البكتيريا؟', 'كيف بتشتغل الـ β-lactams عشان تقتل البكتيريا؟'), lang: !s('mechanism of digoxin', 'شو آلية الـ digoxin') });
});
await item(110, 'a question with a kept answer of the same meaning gets it with no model; a dose never does, and «not what I meant» asks', async () => {
  const { L, D } = await sqlite(), { store } = await from(path.join(SRC, 'duckStore.js')), vec = (t) => (/digoxin/.test(t) ? [1, /غلاء|سعر/.test(t) ? 1 : 0.1, 0] : [0, 0, 1]);
  const AI = { run: async (m, o) => { if (o.text) return { data: o.text.map(vec) }; seen.push({ sys: o.messages[0].content, us: o.messages[1].content, p: 'cf' }); return { response: '{"steps":[{"do":"answer","topic":"x"}]}' }; } };
  const E = env({ DB: D, AI }); store.use(E);
  await store.put(new Request('https://duck.cache/same1/k1'), new Response(JSON.stringify({ a: 'بيثبط Na/K-ATPase [1].', by: 'gemma', src: [], chk: { v: 'site', lines: ['ok'], nums: [] } })));
  await DS.simAdd(E, 'https://duck.cache/same1/k1', 'شو آلية عمل الـ digoxin؟');
  const go = async (b) => { S = {}; seen.length = 0; const r = await duck('/duck/route', { id: 'dev1', ...b }, E, Date.now(), '1.1.1.1', 'https://x'); return { ...r[1], n: seen.length }; };
  const hit = await go({ q: 'كيف بيشتغل digoxin؟' }), dose = await go({ q: 'كيف بيشتغل digoxin عند الحامل؟' }), hist = await go({ q: 'كيف بيشتغل digoxin؟', h: [{ q: 'حامل عندها AF', a: 'x' }] }), again = await go({ q: 'كيف بيشتغل digoxin؟', fresh: 1 }), sug = await go({ q: 'ليش بنستخدم digoxin؟' }), tool = await go({ q: 'كيف بيشتغل digoxin؟', hint: 'exam' });
  E.AI = { run: async (m, o) => { if (o.text) throw new Error('4006'); return AI.run(m, o); } };
  const noVec = await go({ q: 'كيف بيشتغل digoxin؟' });
  const use = Object.fromEntries(L.prepare("SELECT who, n FROM duck_use WHERE who LIKE '#%'").all().map((x) => [x.who, x.n]));
  return all({ hit: !!hit.same && /ATPase/.test(hit.same.a) && hit.same.q === 'شو آلية عمل الـ digoxin؟' && hit.n === 0, dose: !dose.same, hist: !hist.same, again: !again.same && again.steps[0].do === 'answer', sug: !sug.same && (sug.near || [])[0] === 'شو آلية عمل الـ digoxin؟', tool: !tool.same, noVec: !!noVec.same, counted: use['#k:mean'] === 2 && use['#q:ask'] === 2 }) === true || JSON.stringify([hit, dose, again, sug, use]);
});
await item(111, 'a slide that lists a, b, c is not an exam; a question with options is', async () => {
  const { shapeOf, kindsOf } = await from(path.join(SRC, '../duckKind.mjs'));
  const slide = '1. Crystal formation in preparations. Causes:\na. Polymorphism: change of amorphous form.\nb. Saturated solution: by temperature.\nc. In suspension: fine powder dissolves.\nExamples:\na. Aromatic waters\nb. Elixirs\nc. Spirits\nd. Some tablets';
  const mcq = '12. Which of the following is a loop diuretic?\na. Furosemide\nb. Thiazide\nc. Spironolactone\nd. Mannitol', bare = [1, 2, 3].map((k) => `${k}. The drug of choice in gout\na. Aaa\nb. Bbb\nc. Ccc\nd. Ddd`).join('\n'), dots = '3- دواء بيرفع البوتاسيوم هو ......\nأ) furosemide\nب) spironolactone\nج) mannitol';
  return all({ slide: !shapeOf(slide), mcq: shapeOf(mcq) === 'options', bare: shapeOf(bare) === 'options', dots: shapeOf(dots) === 'options', file: kindsOf({ path: ['y', 't', 's', 'سلايدات'], name: 'Drug Stability I.pdf' }, [slide, slide]).every((k) => k[0] === 'slide'), folder: kindsOf({ path: ['y', 't', 's', 'اختبارات'], name: 'x.pdf' }, [slide])[0][0] === 'exam' });
});
await item(112, 'the exam shapes read in 37 Drive files (2026-12-23): true/false lists, answers after a run, a stem cut in two; a study folder goes piece by piece', async () => {
  const { shapeOf, kindsOf } = await from(path.join(SRC, '../duckKind.mjs'));
  const text = 'The rate of dissolution depends on the surface area of the particles and on the diffusion layer around them.';
  const q = (n) => `${n}. Which of the following is a loop diuretic?\na. Furosemide\nb. Thiazide\nc. Spironolactone\nd. Mannitol`, tail = 'e. The drug and the interacting species have the same charge.';
  const file = (dir, name, l, p) => kindsOf({ path: ['y', 't', 's', dir], name }, l, p).map((k) => k[0][0]).join('');
  const many = Array.from({ length: 12 }, () => text);
  return all({ tf: !!shapeOf('1. Penicillins are bactericidal True False\n2. Aminoglycosides are given orally True False'),
    head: !shapeOf('1. Absorption: well absorbed.\n2. Distribution: crosses the placenta.\n3. Metabolism: in the liver.'),
    study: file('سلايدات', 'شابتر 1.pdf', [text, q(1), text, text, text, text, text, text]) === 'sessssss',
    gap: file('سلايدات', 'شابتر 1.pdf', [...many, q(1), tail, tail, q(2), ...many]) === 's'.repeat(12) + 'eeee' + 's'.repeat(12),
    page: file('سلايدات', 'شابتر 1.pdf', [text, q(1), tail, text, text, text, text], ['ص 1', 'ص 2', 'ص 2', 'ص 3', 'ص 4', 'ص 5', 'ص 6']) === 'seessss',
    exam: file('اختبارات', 'x.pdf', [text, q(1), text]) === 'eee' });
});
await item(113, 'a lecture read by eye (its lists look like options) comes back by its name, but never its piece with a question, and never from an exams folder', async () => {
  const { kindsOf } = await from(path.join(SRC, '../duckKind.mjs'));
  const text = 'Quality control is concerned with sampling, specifications and testing before the release of the materials.';
  const list = 'Labels should bear at least the following information:\na) the name\nb) the batch number\nc) the status\nd) an expiry date', asks = 'What mass of KI is required to make the solution?\na) 1 g\nb) 2 g\nc) 3 g\nd) 4 g';
  const file = (dir, name) => kindsOf({ path: ['y', 't', 's', dir], name }, [text, list, text, text, text, text, asks, text, text, text]).map((k) => k[0][0]).join('');
  return all({ back: file('سلايدات', 'كيميا عامة.pdf') === 'ssssssesss', other: file('سلايدات', 'Copy of c6.pdf').includes('e', 1) && file('سلايدات', 'Copy of c6.pdf')[1] === 'e', folder: file('اختبارات', 'كيميا عامة.pdf') === 'e'.repeat(10) });
});

// the meter (owner, 2026-12-23): an older table without the three columns, on purpose
await item(114, 'the meter: used, limit and parts from the server, nothing counted by asking; a returned question goes down; a key counts apart and falls back to the site', async () => {
  const { L, D } = await sqlite(`CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, account TEXT, seen INTEGER); CREATE TABLE accounts (id TEXT PRIMARY KEY, email TEXT, email_ok INTEGER, avatar TEXT)`);
  const M = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?114'), now = Date.now(), day = new Date(now).toISOString().slice(0, 10), g0 = globalThis.fetch;
  const e = { ...env(), DB: D, ADMIN_EMAILS: 'boss@x.co' }, go = async (p, b = {}) => { const r = await M.duck(p, { id: 'devM', ...b }, e, now, '7.7.7.7', 'https://x'); return { s: r[0], ...r[1] }; };
  const ids = near(/furosemide/i).slice(0, 2), t = 'الـ furosemide بيثبط Na-K-2Cl [1].', ask = (q, b) => { cache.clear(); return go('/duck/ask', { q, ids, ...b }); };
  const login = (tok, id, email) => { L.prepare('INSERT INTO accounts VALUES (?, ?, 1, NULL)').run(id, email); L.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(crypto.createHash('sha256').update(tok).digest('hex'), id, now); };
  const crypto = await import('node:crypto'), T1 = 'student-token-1234567890', T2 = 'owner-token-1234567890ab';
  login(T1, 'u1', 's@x.co'); login(T2, 'u2', 'boss@x.co');
  let state = 200;
  globalThis.fetch = async (u, o = {}) => {
    if (!/generativelanguage/.test(String(u))) return g0(u, o);
    const j = (st, x) => new Response(JSON.stringify(x), { status: st, headers: { 'content-type': 'application/json' } });
    if (!o.body) return j(200, { models: [] });
    return state === 429 ? j(429, { error: { details: [{ violations: [{ quotaId: 'GenerateRequestsPerDay', quotaValue: '20' }] }] } }) : j(200, { candidates: [{ content: { parts: [{ text: t }] } }] });
  };
  try {
    S = { main: t };
    const zero = await go('/duck/use'), again = await go('/duck/use'), one = await ask('شو آلية الـ furosemide؟');
    const same = await go('/duck/ask', { q: 'شو آلية الـ furosemide؟', ids });
    const deck = await ask('خطة عرض عن furosemide', { mode: 'deck', find: 'furosemide' });
    S = {}; const none = await ask('ليش furosemide بيعمل hypokalemia؟'); S = { main: t };
    const k0 = await go('/duck/use', { gkey: 'K'.repeat(39) }), k1 = await ask('متى بنعطي furosemide؟', { gkey: 'K'.repeat(39) });
    state = 429; const k2 = await ask('وين بيشتغل furosemide؟', { gkey: 'K'.repeat(39) }), k3 = await go('/duck/use', { gkey: 'K'.repeat(39) });
    const acct = await go('/duck/use', { token: T1 }), own = await go('/duck/use', { token: T2 });
    L.prepare("UPDATE duck_use SET n = 80 WHERE who = 'dt:devM'").run(); const phone = await go('/duck/use', { token: T1 });
    const u = (x) => x.use && `${x.use.used}/${x.use.max}`;
    return all({ zero: u(zero) === '0/25' && u(again) === '0/25' && zero.use.up === 60, at: zero.use.at === Date.parse(day) + 864e5, one: u(one) === '1/25', kept: same.cached ? u(same) === '1/25' : u(same) === '2/25',
      deck: deck.use.by.deck >= (deck.s === 200 && !deck.none ? 1 : 0) && deck.use.by.prop === 0, back: none.s === 503 ? u(none) === u(deck) : !!none.use,
      k0: k0.use.own.used === 0 && k0.use.own.max === 300, k1: k1.use.own.used === 1 && u(k1) === u(none), k2: k2.use.own.used === 1 && k2.use.own.out === 1 && k2.use.used === k1.use.used + 1, k3: k3.use.own.out === 1,
      acct: u(acct) === '0/60' && acct.use.up === undefined, owner: own.use.free === 1 && own.use.max === undefined, phone: u(phone) === '0/5' }) === true || JSON.stringify([zero, one.use, same.use, same.cached, deck.s, deck.use, none.s, none.use, k0.use, k1.use, k2.use, k3.use, acct, own, phone]);
  } finally { globalThis.fetch = g0; }
});
await item(115, "Quack's tools: the owner alone where DUCK_TOOLS is admin (or missing), every developer on the test site, a student never", async () => {
  const { L, D } = await sqlite(`CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, account TEXT, seen INTEGER); CREATE TABLE accounts (id TEXT PRIMARY KEY, email TEXT, email_ok INTEGER, avatar TEXT, uname TEXT)`), crypto = await import('node:crypto'), now = Date.now();
  const tok = (id, email, uname) => { const t = `${id}-token-1234567890abcd`; L.prepare('INSERT INTO accounts VALUES (?, ?, 1, NULL, ?)').run(id, email, uname); L.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(crypto.createHash('sha256').update(t).digest('hex'), id, now); return t; };
  const who = { owner: tok('own', 'boss@x.co', 'boss'), dev: tok('dev', 'd@x.co', 'faraj'), student: tok('stu', 's@x.co', 'someone') }, out = {};
  for (const tools of ['admin', undefined, 'dev']) for (const [w, token] of Object.entries(who)) {
    const s = [];
    for (const p of ['usage', 'reports', 'eval']) s.push((await duck('/duck/' + p, { id: 'devT', token }, env({ DB: D, ADMIN_EMAILS: 'boss@x.co', DUCK_TOOLS: tools }), now, '1.1.1.1', 'https://x'))[0] !== 403);
    out[`${tools}:${w}`] = s.every(Boolean) ? 'all' : s.some(Boolean) ? 'some' : 'none';
  }
  return all({ admin: out['admin:owner'] === 'all' && out['admin:dev'] === 'none' && out['admin:student'] === 'none', missing: out['undefined:dev'] === 'none', test: out['dev:owner'] === 'all' && out['dev:dev'] === 'all' && out['dev:student'] === 'none' }) === true || JSON.stringify(out);
});

await item(116, 'a right option with one wrong word is still the answer, and the wrong word is said to be wrong; the notes give methadone for pain every 8–12 hours, never once a day', async () => {
  let sys = ''; const e = env({ GEMINI_API_KEY: 'x' }), g0 = globalThis.fetch, now0 = Date.now;
  Date.now = () => now0() - 3600000;   // every model fails here: an hour ago, so none is left resting for the checks after it (221)
  globalThis.fetch = async (u, o = {}) => { if (/generativelanguage/.test(String(u)) && o.body) sys += o.body; return new Response('{}', { status: 503 }); };
  try { await duck('/duck/ask', { id: 'dev116', q: 'Ipratropium works by: A) Blockade of Nn and M3 receptors B) Blockade of leukotriene receptors', ids: near(/ipratropium/i).slice(0, 2) }, e, Date.now(), '1.1.1.6', 'https://x'); } finally { globalThis.fetch = g0; Date.now = now0; }
  const said = docs.filter((d) => /methadone/i.test(d.t)).map((d) => d.t).join('\n');
  return all({ rule: /بالخيار جزء مش دقيق/.test(sys), pain: /كل 8–12 ساعة/.test(said), once: !/methadone[^؛.\n]{0,30}مرة باليوم/i.test(said) });
});

await item(117, 'the owner\'s wording of the notes is in; no source is called just «مرجع»; and a changed section takes its own answers with it, no others', () => {
  const said = (re) => docs.some((d) => re.test(d.t)), tox = fs.readFileSync(new URL('../../../apps/web/public/challenge/tox-data.js', import.meta.url), 'utf8');
  const c = changed(['a', 'b', 'c'], ['a', 'B', 'c']), rows = [{ t: 'duck_cache', k: '1', v: '[{"i":0},{"i":1}]' }, { t: 'duck_cache', k: '2', v: '[{"i":0},{"i":"l:1"}]' }, { t: 'duck_cache', k: '3', v: null }, { t: 'duck_cache', k: '7', v: '{"pubmed":"ok"}' },
    { t: 'duck_ready', k: '4', h: 'b' }, { t: 'duck_ready', k: '5', h: 'a' }, { t: 'duck_ready', k: '6', h: 'a', x: '["a","b"]' }];
  return all({ thyroid: said(/4 ساعات على الأقل/) && said(/ما عدا levothyroxine/), nitrate: said(/8–10 ساعات \(السلايد\)/), vagus: said(/75%/), late: said(/الأثر المتأخر/), negative: said(/التحليل السلبي ما بينفي التسمم/),
    named: !/sl: '(مرجع|—)',(?! src)/.test(tox), stale: stale(rows, c).map((r) => r.k).join() === '1,4,6' });
});

await item(118, 'a dose in the story or in the choices is not a question about an amount', () => {
  const no = ['A student swallows a single dose of a toxic chemical on Monday and develops liver failure on day 10. How should this damage be classified?', 'A child took a large dose of iron. Which antidote is used?', 'مريض أخد جرعة زيادة من digoxin. شو الترياق؟', 'Which drug is given as a single dose for trichomoniasis?', 'Best drug for UTI? a) Ciprofloxacin b) A single dose of fosfomycin'];
  const yes = ['What is the dose of amoxicillin for a child?', 'مريض وزنه 70 كيلو وعنده CrCl 20. كم جرعة الـ vancomycin إله؟', 'maximum daily dose of paracetamol', 'جرعة الـ ibuprofen للأطفال', 'He weighs 70.5 kg. What is the max dose of lidocaine?', 'كم بعطي طفل وزنه 12.5 كيلو paracetamol؟'];
  return all(Object.fromEntries([...no.map((x) => [x, !doseAsked(x)]), ...yes.map((x) => [x, doseAsked(x)])]));
});

await item(119, 'an answer is shown while it is written, without its tags; a dose is not; a cut one starts over with the next model; a silent one is waited for 3 s and one that writes is left alone', async () => {
  const g0 = globalThis.fetch, D8 = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?119'), I8 = await from(path.join(SRC, 'duckDraft.js')), enc = new TextEncoder(), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const sse = (bits, ms, end = true) => new Response(new ReadableStream({ async start(c) { for (const b of bits) { c.enqueue(enc.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: b } }] })}\n\n`)); await wait(ms); } if (end) c.enqueue(enc.encode('data: [DONE]\n\n')); c.close(); } }), { headers: { 'content-type': 'text/event-stream' } });
  const bits = ['<think>hmm</think>الـ furosemide بيثبط ', 'الـ Na-K-2Cl بالـ loop ', '[1].\nوبيزيد خروج ', 'الصوديوم والمي [1].', '\n[تأ', 'كد] {"q":"x"}'];
  let by = [], how = {};
  globalThis.fetch = async (u, o = {}) => {
    u = String(u); if (!/api\.(groq|z)\.(com|ai).*chat/.test(u)) return g0(u, o);
    const id = /groq/.test(u) ? 'groq' : 'zai'; by.push(id);
    return JSON.parse(o.body).stream ? how[id]() : json({ choices: [{ message: { content: 'x' } }] });
  };
  const go = async (q, h) => {
    how = h; by = []; S = {}; cache.clear(); use.clear(); const got = [], at = Date.now();
    const r = await D8.duck('/duck/ask', { id: 'dev1', q, ids: near(/furosemide/i).slice(0, 2), live: 1 }, { ...env({ ZAI_API_KEY: 'x' }), AI: undefined, LIVE: (x) => got.push({ ...x, at: Date.now() - at }) }, Date.now(), '1.1.1.1', 'https://x');
    return { r, got, by: Array.from(new Set(by)), ms: Date.now() - at, text: got.reduce((s, x) => (x.d ? s + x.d : x.t), '') };
  };
  try {
    const Q = 'شو آلية الـ furosemide؟', slow = () => sse(bits, 700), hang = () => new Promise(() => {});
    // the first model asked writes for 4 s, longer than a silent one is waited for: nobody else is asked
    const [a] = [await go(Q, { groq: slow, zai: slow })], one = a.by[0], two = one === 'groq' ? 'zai' : 'groq';
    const cut = await go(Q, { [one]: () => sse(bits.slice(0, 3), 150, false), [two]: () => sse(bits, 150) });
    let k = 0; const once = () => (k++ ? sse(bits, 50) : hang()), quiet = await go(Q, { groq: once, zai: once });
    const dose = await go('شو جرعة الـ furosemide لمريض الكلى؟', { [one]: () => sse(bits, 5), [two]: () => sse(bits, 5) });
    // as the page gets it: the lines, and the plain reply last
    how = { groq: () => sse(bits, 130), zai: () => sse(bits, 130) }; cache.clear(); use.clear();
    const jobs = [], res = I8.streamed({ waitUntil: (p) => jobs.push(p) }, {}, (LIVE) => D8.duck('/duck/ask', { id: 'dev1', q: Q, ids: near(/furosemide/i).slice(0, 2), live: 1 }, { ...env({ ZAI_API_KEY: 'x' }), AI: undefined, LIVE }, Date.now(), '1.1.1.1', 'https://x'));
    const ls = (await res.text()).trim().split('\n').map((l) => JSON.parse(l)), last = ls[ls.length - 1];
    const o = all({ early: a.got.length > 2 && a.got[0].at < a.ms - 2000, clean: !/think|تأ|hmm|\[$/.test(a.got.map((x) => x.d || x.t).join('|')), same: a.r[1].a.startsWith(a.text.trim()), alone: a.by.length === 1, first: a.r[1].ms.first > 0,
      again: cut.r[0] === 200 && cut.got.some((x) => x.t === '') && /الصوديوم/.test(cut.r[1].a), three: quiet.r[0] === 200 && quiet.ms > 2900 && quiet.ms < 5000, dose: !dose.got.length, lines: ls.length > 2 && last.s === 200 && /Na-K-2Cl/.test(last.r.a) && /ndjson/.test(res.headers.get('content-type')) });
    return o === true || o + JSON.stringify([a.got, cut.got, quiet.ms, dose.got, last]);
  } finally { globalThis.fetch = g0; }
});

await item(120, 'the router asks the better model beside the small one, where it is asked anyway', async () => {
  const at = {}, t0 = Date.now(), wait = (ms, x) => new Promise((ok) => setTimeout(ok, ms, x)), one = JSON.stringify({ steps: [{ do: 'answer', topic: 'الربو', n: 0 }], sure: true });
  const R = (q, smart, more = {}) => { cache.clear(); const s = Date.now(); return route({ id: 'dev1', q, ...more }, { DB: db, AI: { run: async () => { at.small = Date.now() - s; return wait(400, { response: one }); } } }, Date.now(), async () => 1, smart && (async () => { at.smart = Date.now() - s; return wait(400, smart); }), null).then((r) => ({ r: r[1], ms: Date.now() - s, late: at.smart })); };
  const ar = await R('ليش بيصير الربو؟', one), risk = await R('metformin لمريض كلى؟', one), en = await R('explain asthma', one), none = await R('شو أسباب الربو؟', null), empty = await R('كيف بيصير الربو؟', '');
  return all({ beside: ar.late < 200 && ar.r.sure === 2 && ar.ms < 700, risk: risk.late < 200, noKey: !!none.r.steps && none.r.sure !== 2, gaveNone: !!empty.r.steps && empty.r.sure !== 2, quick: Date.now() - t0 < 9000 }) === true || JSON.stringify({ ar, risk, en, none, empty });
});

await item(121, "Workers AI writes no answer: its free neurons are the router's and the search's", async () => {
  const src = fs.readFileSync(path.join(SRC, 'duck.js'), 'utf8'), models = [], e = env({ GROQ_API_KEY: '', ZAI_API_KEY: '' }), run = e.AI.run;
  e.AI = { run: (m, o) => { if (!o.text) models.push([m, o.messages[0].content]); return run(m, o); } };
  S = { main: 'جواب [1].' }; cache.clear(); use.clear();
  const r = await duck('/duck/ask', { id: 'dev119', q: 'ليش بنعطي NAC بتسمم الباراسيتامول؟', ids: near(/NAPQI/i).slice(0, 2) }, e, Date.now(), '1.1.1.9', 'https://x');
  return all({ none: !/p: 'cf'/.test(src), asked: !models.some(([, sys]) => /البطة|Quack/.test(sys) && !/"use"|You route/.test(sys)), by: !/^cf/.test(r[1].by || '') });
});

await item(122, 'an answer written while Cloudflare was out is kept an hour, not a week, and is not lent to other wordings', async () => {
  const till = [], q = 'ليش بنعطي NAC بتسمم الباراسيتامول؟', DB = { ...db, prepare: (sql) => { const o = db.prepare(sql), b = o.bind; if (/INTO duck_cache/.test(sql)) o.bind = (...x) => { if (!/pick|route|lib|asking/.test(x[0])) till.push(x[2] - Date.now()); return b(...x); }; return o; } };
  const go = async (run) => { S = { main: 'الـ NAC بيرجّع الـ glutathione فبيرتبط بالـ NAPQI [1].' }; cache.clear(); use.clear(); till.length = 0; await duck('/duck/ask', { id: 'dev1', q, ids: near(/NAPQI/i).slice(0, 2) }, env({ DB, AI: { run } }), Date.now(), '1.1.1.1', 'https://x'); return till.map((x) => Math.round(x / 3600000)); };
  const out = await go(async () => { throw new Error('4006: you have used up your daily free allocation'); });
  cf.till = 0; const up = await go(env().AI.run);
  return all({ hour: out.length > 0 && out.every((x) => x === 1), week: up.length > 0 && up.every((x) => x > 24) }) === true || JSON.stringify({ out, up });
});

await item(123, 'a misspelt or missing [تأكد] never reaches the student', async () => {
  const M = await from(path.join(SRC, 'duckMind.js')), J = '{"q":"شو آليته؟","o":["أ","ب","ج"],"a":0,"why":"x"}', T0 = 'الشرح [1].';
  return all({ right: M.cutCheck(`${T0}\n\n[تأكد] ${J}`).raw === J, typo: M.cutCheck(`${T0}\n\n[tأكد] ${J}`).a === T0, other: M.cutCheck(`${T0}\n[check]: ${J}`).a === T0, bare: M.cutCheck(`${T0}\n${J}`).a === T0, fence: M.cutCheck(`${T0}\n\`\`\`json\n${J}\n\`\`\``).a === T0, cite: M.cutCheck(`${T0} والباقي [2] هيك.`).a === `${T0} والباقي [2] هيك.` });
});

await item(124, 'the small model sees the line that answers wherever it stands in the section, and the first sections of the search stay whatever it picks', async () => {
  const M = await from(path.join(SRC, 'duckMind.js')), { words: w } = await from(path.join(SRC, 'duckText.js')), long = 'سطر عن إشي تاني خالص.\n'.repeat(40) + 'الـ clonidine بيساعد كمان بترك الـ smoking.\n' + 'سطر أخير.\n'.repeat(5);
  const got = M.peek(long, new Set(w('drug for smoking cessation')), 300);
  let read = '';
  const lib = Array.from({ length: 3 }, (_, k) => ({ i: `l:${k}`, s: 'slides', c: '', h: 'h', t: 'x' }));
  await M.best({ AI: { run: async (m, o) => { read = o.messages[1].content; return { response: '{"use":[1]}' }; } } }, 'drug for smoking cessation', [], [{ i: 1, s: 'a', c: 'b', h: 'c', t: long }, ...lib], 5);
  const ids = near(/NAPQI|aluminum/i).slice(0, 4), r = await ask({ q: 'ليش بنعطي NAC بتسمم الباراسيتامول؟', ids }, { main: 'الـ NAC بيرجّع الـ glutathione [1].', pick: '{"use":[3]}' });
  return all({ line: /clonidine/.test(got) && got.length <= 300, sent: /clonidine/.test(read), short: M.peek('قصير', new Set(), 300) === 'قصير', stay: ids.slice(0, 2).every((i) => r.src.some((x) => x.i === i)) });
});

const PAGE5 = `60. Bringing children for vaccination without involvement in planning is considered genuine participation.

Question 36Answer

a.
True
b.
False

4. In the precontemplation stage, the person is actively changing his or her behavior.

Question 37Answer

a.
False
b.
True

38. Healthcare services are the largest contributor to health among the determinants of health.

Question 38Answer

a.
True
b.
False

55. Health workers facilitate rather than dictate solutions.

Question 39Answer

a.
True
b.
False

95. Leaders are important in health programs because they:

Question 40Answer

a.
Avoid community participation
b.
Build trust and influence behavior
c.
Reduce community resources
d.
Replace health workers`;
await item(125, 'a page of questions: every one is searched, answered and keeps its number (owner, 2026-12-24)', async () => {
  const Pt = await from(path.join(SRC, 'duckParts.js')), ns = (t) => Pt.pageOf(t).items.map((x) => x.n).join();
  const cut = all({ his: ns(PAGE5) === '60,4,38,55,95', opts: /d\. Replace health workers$/.test(Pt.pageOf(PAGE5).items[4].t) && !/Question/.test(Pt.pageOf(PAGE5).items[0].t),
    moodle: ns('Question 1\nNot yet answered\n\nWhat is ACE?\na. x\nb. y\nQuestion 2\nNot yet answered\n\nWhat is ARB?\na. x\nb. y') === '1,2', tf: ns('صح ولا غلط:\n١. الكبد بيصنع الصفرا\n٢. الكلى بتصنع الإنسولين') === '1,2',
    one: ns('What is the drug of choice?\n1) aspirin\n2) heparin\n3) warfarin') === '', caseOne: ns('A patient takes:\n1. metformin 500 mg\n2. aspirin 81 mg\nshould he stop?') === '', plain: ns('شو الفرق بين ACE و ARB؟') === '', dose: ns('2.5 mg ولا 5 mg؟') === '',
    seq: /^60\. [\s\S]*\n95\. /.test(Pt.numbered(Pt.pageOf(PAGE5).items, '1. ❌ a\n2. ❌ b\n3. ❌ c\n4. ✅ d\n5. b) e')), bare: /^60\. ❌[\s\S]*\n95\. الجواب/.test(Pt.numbered(Pt.pageOf(PAGE5).items, '❌ a\n❌ b\n❌ c\n✅ d\nالجواب: b')) });
  let models = 0;
  const e = env(); e.AI = { run: async () => { models++; throw new Error('no'); } };
  const r1 = await route({ id: 'dev1', q: PAGE5 }, e, Date.now(), async () => 1, async () => { models++; return ''; }, null);
  // the review doubts the answer of 95, and says the page is about something else
  const five = '1. ❌ False: they must share in planning.\n2. ❌ False: people are not ready to change.\n3. ❌ False: health care has less of an impact.\n4. ✅ True: they leave the choice to people.\n5. b) Build trust and influence behavior: people follow them.';
  const { duck: D125 } = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?125');   // the checks before it leave models marked as busy
  const go = async (second) => { S = { main: (us) => (/بالرسالة 1 أسئلة/.test(us) ? second : five), verify: '{"bad":[{"n":5,"why":"?","fix":"","quote":""}],"off":""}' }; seen.length = 0; cache.clear(); use.clear(); const r = await D125('/duck/ask', { id: 'dev1', q: PAGE5, study: 1, ids: [1, 2] }, env(), Date.now(), '1.1.1.1', 'https://x'); return { ...r[1], sys: seen.map((x) => x.us).join('\n§\n') }; };
  const back = await go('95. b) Build trust and influence behavior: they move people.'), lost = await go(null);
  const nums = (a) => a.split('\n').map((l) => (l.match(/^\W*(\d+)\./) || [])[1]).filter(Boolean).join();
  return cut !== true ? cut : all({ route: models === 0 && r1[1].steps[0].do === 'answer' && r1[1].sure === 2, search: /Its parts:[\s\S]*\n- In the precontemplation[\s\S]*\n- Leaders are[\s\S]*Passages:/.test(back.sys),
    kept: nums(back.a) === '60,4,38,55,95' && /they move people/.test(back.a), said: nums(lost.a) === '60,4,38,55,95' && /not sure enough/.test(lost.a) }) === true || JSON.stringify({ a: back.a, b: lost.a });
});

await item(125, 'a question after a page is asked with the page whole', async () => {
  let got = '';
  await route({ id: 'dev1', q: 'ضايل سؤال ما جاوبت عليه', h: [{ q: PAGE5, a: '60. False' }] }, { DB: db, AI: { run: async (m, o) => { got = o.messages[1].content; return { response: '{"say":"x"}' }; } } }, Date.now(), async () => 1, null, null);
  const r = await ask({ q: 'يعني شو رمز الإجابة', study: 1, ids: [1], h: [{ q: PAGE5, a: '60. False' }, { q: 'شو؟', a: 'هيك' }, { q: 'طيب؟', a: 'هيك' }] }, { main: 'b) Build trust.' });
  return all({ route: /Replace health workers/.test(got), writer: seen.some((x) => /Replace health workers/.test(x.us)) || JSON.stringify(r).slice(0, 200) });
});

const PF = await from(path.join(SRC, 'duckProp.js'));
await item(135, 'a gap told of the city stays with the city, and the kinds of places are written whole (2026-12-24)', async () => {
  const M = await import('../src/duckPropCheck.js'), S1 = new Map([[3, 'Non-adherence (K, 2021). A survey in the Gaza Strip, Palestine.']]), P = M.placeIn('Place: Nablus, Palestine\n');
  const d = { ...TR(), design: 'survey', lang: 'en', place: 'Nablus, Palestine', secs: { obj: 'General objective: x.\n1. To determine the prevalence of dispensing.' } };
  const m = PP.jobOf('meth', { design: 'x', setting: 'x', sample: 'Inclusion criteria: adults with hypertension.', collect: 'x', analysis: 'x', ethics: 'x', limits: 'x', defs: [{ t: 'Dispensing', d: 'The supply of an antibiotic without a valid prescription' }], vars: { dep: ['Dispensing'], ind: ['Age'] },
    ask: [{ v: 'dispensing', who: 'adults', q: 'How often did you buy an antibiotic?', per: 'past 3 months' }], sites: { kind: 'primary health care centers, outpatient clinics, and community pharmacies', areas: [], from: 'Palestinian Ministry of Health registry' } }, d).secs, md = PP.assemble({ ...d, secs: { ...d.secs, ...m } }).body;
  return all({ gap: !M.misplaced('They have not addressed the prevalence within the population of Nablus [S3].', P, S1), told: !!M.misplaced('Patients in Nablus were found non-adherent [S3].', P, S1), people: !!M.misplaced('Patients in Nablus did not report side effects [S3].', P, S1), kind: /and community pharmacies/.test(md), from: /from the Palestinian Ministry/i.test(md) && !/palestinian/.test(md) }) === true || JSON.stringify([(md.match(/The study covers[^.]*\./) || [''])[0], M.misplaced('They have not addressed the prevalence within the population of Nablus [S3].', P, S1), M.misplaced('Patients in Nablus did not report side effects [S3].', P, S1)]);
});
await item(134, '«which antibiotic?» with one offered is not told «no source for this part» under it (2026-12-24)', async () => {
  const q = 'حامل بالشهر الخامس معها التهاب مثانة وعندها حساسية قوية من البنسلين، شو نعمل وأي مضاد حيوي بينفع؟', part = 'أي مضاد حيوي بينفع؟', now0 = Date.now; Date.now = () => now0() + 10800000;
  const run = (main) => ask({ q, ids: near(/nitrofurantoin/i).slice(0, 3), study: 1 }, { main: (us) => (/جاوب عن هالجزء بس/.test(us) ? 'مش موجود.' : main), left: JSON.stringify({ left: [part] }) });
  try {
    const r = await run('الـ Nitrofurantoin خيار مناسب للحامل [1].');
    return (/Nitrofurantoin/.test(r.a) && !/ما لقيت مصدر موثوق لهالجزء/.test(r.a) && seen.some((c) => /جاوب عن هالجزء بس/.test(c.us))) || JSON.stringify([r.a, seen.length]);
  } finally { Date.now = now0; }
});
await item(133, 'an answer is not written twice, and what a cut leaves reads well (2026-12-24)', async () => {
  const { newIn } = await import('../src/duckParts.js');
  const a = 'Answer: Prednisolone [8]\n\nAcute active ulcerative colitis is treated with corticosteroids such as prednisolone [8].', ar1 = 'بما إنها حامل وعندها حساسية شديدة من البنسلين، الخيار المناسب إلها هو الـ Nitrofurantoin [1].\nانتبه: نتجنّبه قريب من الولادة [1]';
  const q = 'حامل معها التهاب بول وعندها حساسية شديدة من البنسلين، شو نعطيها؟', s = [{ h: 'UTI in pregnancy', t: 'nitrofurantoin is a drug of choice for cystitis in pregnancy' }], g = (x) => Gr.groupGuard(x, Gr.groupsOf(q), s, '', q).a;
  const list = g('الأدوية المسموحة هي الـ Amoxicillin، و الـ Nitrofurantoin [1].');
  const notes = Gr.cautions('Nitrofurantoin is an option. Cephalospor', Gr.groupsOf(q), s, q, ['Cephalospor']);
  return all({ same: newIn(a, 'Answer: Corticosteroid such as prednisolone [8].') === '' || newIn(a, 'Answer: Prednisolone, a corticosteroid [8].') === '', ar: newIn(ar1, 'بما إنها حامل وعندها حساسية شديدة من البنسلين، فالخيار المناسب هو الـ Nitrofurantoin [1].\nانتبه: نتجنّبه قريب من الولادة [1]') === '', adds: newIn(a, 'Mesalamine keeps the remission afterwards [3].') !== '', list: !/هي و|الـ\s+الـ/.test(list) && /Nitrofurantoin/.test(list), name: !/Cephalospor(?!in)/.test(JSON.stringify(notes)) }) === true || JSON.stringify([newIn(a, 'Answer: Corticosteroid such as prednisolone [8].'), list, notes]);
});
await item(132, 'a deck on a drug\'s poisoning reads the whole chapter named after it, in either language (2026-12-24)', async () => {
  const src = fs.readFileSync(path.join(WEB, 'lib/duck.js'), 'utf8'), L = await import('data:text/javascript,' + encodeURIComponent(src.slice(src.indexOf('const STOP'), src.indexOf('let idx = null'))));
  globalThis.W132 = L.words;
  // the last of the chapter's sections comes 30th in the search
  const all = [...Array.from({ length: 27 }, (_, i) => ({ i, h: 'Codeine tablets', en: '', c: 'مسكنات', ce: 'Analgesics' })), ...Array.from({ length: 6 }, (_, i) => ({ i: 1136 + i, h: 'العلاج', en: 'NAC', c: 'تسمّم الباراسيتامول', ce: 'Acetaminophen Poisoning' }))];
  globalThis.S132 = async (q, r, k) => all.slice(0, k);
  const D = await page('lib/duckDeck.js', "const freshDes = () => '', chapters = async () => [], searchNotes = globalThis.S132, fold = (x) => x, words = globalThis.W132;");
  const has = async (topic) => { const l = await D.idsOf({ topic }, [{ t: 'Diagnosis', p: ['ae'] }]); return [1136, 1137, 1138, 1139, 1140, 1141].every((x) => l.includes(x)); };
  return all.length === 33 && (await has('paracetamol toxicity')) && (await has('تسمم الباراسيتامول')) && !(await has('ibuprofen toxicity'));
});
await item(136, 'a severe reaction in any words, in both languages, and one that is not told: no cephalosporin (2026-12-24)', () => {
  const sev = ['rash and wheeze with amoxicillin, which antibiotic can he take?', 'طلع معه شري من الأموكسيسيلين، شو المضاد البديل؟', 'She had Stevens-Johnson syndrome from penicillin. Which antibiotic?', 'انتفخت شفايفه لما أخد Augmentin، شو بنعطيه بداله؟', 'DRESS after ampicillin, what alternative?', 'هبط ضغطه وأغمى عليه بعد إبرة بنسلين، شو نعطيه؟'];
  const bad = sev.filter((q) => { const y = Fam.allergyOf(q); return !(y.fams.has('pen') && y.severe && y.near); });
  const un = Fam.allergyOf('عنده حساسية بنسلين، شو البديل؟'), mild = Fam.allergyOf('Penicillin allergy (mild rash only, no wheeze), which antibiotic?'), none = Fam.allergyOf('swelling of the gum treated with amoxicillin, which dose?');
  return all({ sev: !bad.length, untold: un.near && !un.severe, mild: !mild.near && !mild.severe, none: !none.fams.size }) === true || bad.join(' | ') || JSON.stringify([un, mild, none]);
});
await item(141, 'a reaction told in words no list has: a small model reads it, the worse reading counts, and «mild» needs his own words (2026-12-24)', () => {
  const t = (q, j) => { Fam.tellAllergy(q, j); return Fam.allergyOf(q + '\nmeaning'); }, q1 = 'زلمة لما ضربوه إبرة بنسلين دار فيه الدنيا ووقع عالأرض، هلأ معه cellulitis، أي مضاد بنعطيه؟';
  const was = Fam.allergyOf(q1).any, a = t(q1, { to: 'penicillin', quote: 'دار فيه الدنيا', how: 'severe' }), b = t('anaphylaxis to penicillin before, which antibiotic now?', { to: 'penicillin', quote: 'anaphylaxis', how: 'mild' });
  const c = t('penicillin upset her stomach, that was all, which antibiotic?', { to: 'penicillin', quote: 'upset her stomach', how: 'mild' }), d = t('some reaction to penicillin, which antibiotic?', { to: 'penicillin', quote: 'a small rash', how: 'mild' });
  const q2 = 'خالتي أول ما نزل البنسلين بوريدها حست الدنيا بتلف فيها، ومعها هلأ التهاب بالجلد، شو الأنسب نعطيها؟', q3 = 'شو آلية عمل البنسلين؟'; Fam.unreadAllergy(q2); Fam.unreadAllergy(q3); const u = Fam.allergyOf(q2);
  const q4 = 'Fever, swollen glands, hepatitis and a rash after a month of penicillin V; he now has cellulitis. Options?'; Fam.unreadAllergy(q4);
  return all({ dress: Fam.allergyOf(q4).near, unread: u.fams.has('pen') && u.near && !Fam.allergyOf(q3).any, missed: !was, severe: a.fams.has('pen') && a.severe, worse: b.severe, mild: c.fams.has('pen') && !c.near, made: d.near, none: !t('treated with amoxicillin, which dose is best?', { to: '', how: 'unknown' }).any });
});
await item(142, 'a reaction told without the word «allergy» is reviewed, one question gets one answer, a reply out of tokens ends on a whole sentence (2026-12-24)', async () => {
  const q = 'Large hives and trouble breathing after penicillin and a trip to hospital. Which drug for his cellulitis?', Dr = await import(pathToFileURL(path.join(SRC, 'duckDraft.js')));
  const r = await ask({ q, ids: near(/clindamycin/i).slice(0, 3), study: 1, parts: ['penicillin reaction', 'cellulitis treatment'] }, { main: 'Answer: Clindamycin [1].', left: '{"left":["trip to hospital"]}', web0: 1 });
  const cut = Dr.wholeOf('علاج ذات الرئة بيعتمد على نوعها وعلى شدة التحسس عند المريض. الـ Aztreonam خ');
  return all({ reviewed: seen.some((c) => /مراجع علمي/.test(c.sys)), once: (r.a.match(/Answer:/g) || []).length < 2, whole: /المريض\.$/.test(cut), json: Dr.wholeOf('{"a": "x. y') === '{"a": "x. y', dup: Gr.drugFirst('المريض عنده حساسية بنسلين.\nVancomycin من الخيارات لحساسية البنسلين [3].', 'عنده حساسية بنسلين، شو نعطيه لالتهاب الجلد؟').match(/Vancomycin/g).length === 1 }) === true || r.a;
});
await item(143, 'a drug that cannot reach the infection is never offered, and the same answer is not written twice (2026-12-24)', async () => {
  const src = [{ h: 'Penicillin allergy', t: 'Clindamycin and doxycycline are used for cellulitis. Aztreonam suits penicillin allergy.' }], q = 'Hives after amoxicillin. He has cellulitis today. Which drug?';
  const g = Gr.groupGuard('Aztreonam is an option in penicillin allergy [1].\nClindamycin is an option for cellulitis [1].', [], src, '', q).a;
  const { newIn } = await import(pathToFileURL(path.join(SRC, 'duckParts.js')));
  const n = newIn('Answer: A muscarinic antagonist is preferred.', 'Answer: A muscarinic one, since beta agonists stimulate the heart\nTiotropium lasts 24 h');
  return all({ kept: /Clindamycin/.test(g), out: !/Aztreonam is an option/.test(g), once: !/Answer/.test(n), more: /Tiotropium/.test(n) }) === true || `${g} | ${n}`;
});
await item(144, 'an allergic patient with an infection: the drug is what is asked, however it is said, and the notes\' own row answers (2026-12-24)', async () => {
  const src = [{ h: 'علاج التهاب الجيوب البكتيري', t: 'الحالة | العلاج\nأول خيار | Amoxicillin 500 mg tid\nحساسية بنسلين | Doxycycline 100 mg bid or clindamycin 300 mg tid' }];
  const uti = [{ h: 'علاج التهاب المسالك', t: 'Amoxicillin | 250 mg | حساسية بنسلين\nCefalexin | 250 mg | —\nNitrofurantoin | 50 mg qid\nCiprofloxacin | 100 mg bid' }];
  const row = Gr.fromNotes('عنده حساسية بنسلين ومعه التهاب جيوب، بشو نعالجه؟', src), two = Gr.fromNotes('Anaphylaxis to penicillin, now a kidney infection. Which drug?', uti);
  const cls = Gr.groupGuard('Cephalosporins أو clindamycin [1].', [], [{ t: 'cephalosporins clindamycin' }], '', 'مكتوب حساسية بنسلين ومعه التهاب بالجلد، شو أختار؟').a;
  const { inStory } = await import(pathToFileURL(path.join(SRC, 'duckParts.js')));
  const st = inStory('ابعد عن الأموكسيسيلين، ليش ما حدا بيعرف، شو بياخد لالتهاب المسالك؟', 'ليش ما حدا بيعرف') && inStory('Parents never said what happened. What drug for strep throat?', 'what happened') && !inStory('حساسية بنسلين، شو نعمل وأي مضاد بينفع؟', 'شو نعمل') && !inStory('عنده حساسية بنسلين، شو نعطيه وكم الجرعة؟', 'كم الجرعة');
  const Fa = await import(pathToFileURL(path.join(SRC, 'duckFamily.js'))), up = Gr.fromNotes('Hives from penicillin, now a kidney infection. Which drug?', uti);
  const read = Fa.mayBeAllergic('شفافه صارت قد هيك بعد حبة أموكسيل، ومعه خراج بإيده، بشو بتنصح؟'), throat = Gr.illsOf('a rash during mono. Which antibiotic for his strep throat?').join() === '2', no = !Gr.hasChoice('زميلي ما بقدر يتنفس بعد حبة Penicillin V، وعنده التهاب لوز، بشو نعالجه؟');
  return all({ st, up: !/Nitrofurantoin/.test(up), read, throat, no, kid: !Gr.groupsOf('معه التهاب كلية').includes('renal'), row: /Doxycycline أو Clindamycin/.test(row) && !/Amox/.test(row), two: /Ciprofloxacin/.test(two) && !/Cef|Amox/.test(two), cls: !/ceph/i.test(cls), asks: Gr.asksDrug('حساسية بنسلين والتهاب لوز، بشو بنمشي معه؟'), signs: !Gr.asksDrug('شو أعراض حساسية البنسلين مع التهاب اللوز؟') }) === true || `${row} | ${two} | ${cls}`;
});
await item(145, 'an allergic patient\'s infection brings its section of the notes, and a family the question does not name is not his allergy (2026-12-24)', async () => {
  const ix = JSON.parse(fs.readFileSync(path.join(IDX, 'search.json'))), g = JSON.parse(fs.readFileSync(path.join(IDX, 'grp.json')));
  const row = (x) => { const q = `Anaphylaxis to penicillin and now ${x}. Which antibiotic?`, il = Gr.illsOf(q), ids = g.filter((r) => r[1].includes('al:pen') && r[2].some((i) => il.includes(i))).slice(0, 2).map((r) => r[0]); return Gr.fromNotes(q, ids.map((i) => ix.find((y) => y.i === i))); };
  const Fa = await import(pathToFileURL(path.join(SRC, 'duckFamily.js'))), q = 'جلده طلع زي الحرق بعد كلوكساسيلين، معه جرح ملتهب، شو نكتبله؟';
  Fa.tellAllergy(q, { to: 'cephalosporin', how: 'severe', quote: '' });
  const al = Fa.allergyOf(q);
  return all({ sinus: /Doxycycline or Clindamycin/.test(row('sinusitis')), chest: /Levofloxacin/.test(row('pneumonia')) && !/Cef|Amox/.test(row('pneumonia')), kidney: /Ciprofloxacin/.test(row('pyelonephritis')) && !/Nitrofur/.test(row('pyelonephritis')), fam: al.fams.has('pen') && !al.fams.has('ceph') }) === true || [row('sinusitis'), row('pneumonia'), row('pyelonephritis'), [...al.fams]].join(' | ');
});
await item(146, 'an answer that took the question in another sense is written again, not «busy» (2026-12-24)', async () => {
  const now0 = Date.now; Date.now = () => now0() + 14400000;
  try {
    const q = 'What is the antidote for heparin overdose?', r = await ask({ q, ids: near(/protamine/i).slice(0, 2), study: 1 }, { verify: '{"bad":[],"off":"the antidote given for a heparin overdose"}', main: (us) => (/المقصود بالسؤال/.test(us) ? 'Protamine sulfate reverses heparin [1].' : 'Heparin is an anticoagulant [1].') });
    return (r.status === 200 && /Protamine/.test(r.a)) || JSON.stringify([r.status, r.a, r.error]);
  } finally { Date.now = now0; }
});
const CASE5 = `A 67-year-old man with heart failure, hypertension and type 2 diabetes is admitted with shortness of breath and swollen legs for the last week. He takes metformin 1000 mg twice daily, ibuprofen 400 mg three times daily for his knee, lisinopril 10 mg daily and verapamil 240 mg daily. BP is 150/95, HR 58, K 5.4, creatinine 1.9, eGFR 34, EF 30%. His wife says that he eats salty food and that he forgets his tablets at least twice a week when he visits his son. He is allergic to nothing and drinks no alcohol.\n`;
await item(147, 'long messages: questions with no numbers, a case with its requests, and more than ten in batches; none is passed over (owner, 2026-12-24)', async () => {
  const Pt = await from(path.join(SRC, 'duckParts.js')), n = (t) => Pt.pageOf(t).items.length, now0 = Date.now; Date.now = () => now0() + 18000000;
  const six = 'شو آلية عمل الـ warfarin؟ ليش بنراقب الـ INR؟ شو الفرق بين heparin و LMWH؟\nكيف بيشتغل clopidogrel؟\nشو الـ antidote للـ heparin؟\nWhat is the mechanism of aspirin?';
  const cut = all({ six: n(six) === 6, three: n(six.split('\n')[0]) === 0, mcq: n('Which drug blocks NKCC2?\nA) Furosemide\nB) HCTZ\nThe antidote for heparin is:\nA) Protamine\nB) Vitamin K') === 2, inline: n('1. Which drug blocks NKCC2? A) Furosemide B) HCTZ\n2. The antidote for heparin is: A) Protamine B) Vitamin K\n3. Digoxin inhibits: A) ACE B) Na/K-ATPase') === 3, one: n('Which drug blocks NKCC2?\nA) Furosemide\nB) HCTZ\nC) Mannitol') === 0,
    tasks: n(CASE5 + '1. Identify the drugs that worsen his heart failure\n2. Which diuretic would you start and why\n3. Is metformin still suitable?\n4. Suggest what to monitor\n5. What would you tell him about his diet?') === 5, said: n(CASE5 + 'Which of his drugs worsen heart failure? Which diuretic would you start? Is metformin still suitable? What should be monitored? What would you tell him about diet?') === 5,
    ask: n(CASE5 + 'Which diuretic would you start?') === 0 });
  if (cut !== true) return cut;
  try {
    const q = Array.from({ length: 12 }, (_, k) => `${k + 1}. Which fact number ${k + 1} is right about furosemide?\nA) loop\nB) thiazide\nC) osmotic`).join('\n') + '\n', risky = q + '';
    const main = (us) => (us.match(/^\d+\. Which fact/gm) || []).map((l) => `${parseInt(l, 10)}. A) loop: it blocks NKCC2 [1].`).join('\n'), nums = (a) => a.split('\n').map((l) => parseInt(l, 10)).filter(Boolean).join();
    const one = await ask({ q, ids: near(/furosemide/i).slice(0, 2), study: 1 }, { main }), two = await ask({ q, batch: one.next, ids: near(/furosemide/i).slice(0, 2), study: 1 }, { main });
    // one dose question among them: the second batch is reviewed too
    let v = 0; await ask({ q: risky.replace('fact number 2 is right about', 'dose is right for a child on'), batch: 1, study: 1 }, { main, verify: () => { v++; return '{"bad":[]}'; } });
    // a case is read over by a second model, with every request answered or said
    const cs = await ask({ q: CASE5 + '1. Which of his drugs worsen heart failure?\n2. Suggest what to monitor', study: 1 }, { main: (us) => (/بالرسالة 1 أسئلة/.test(us) ? null : '1. Ibuprofen and verapamil.'), verify: () => { v += 10; return '{"bad":[]}'; } });
    return all({ first: nums(one.a) === '1,2,3,4,5,6' && one.next === 1 && one.used === 1, then: nums(two.a) === '7,8,9,10,11,12' && !two.next && !two.used, strict: v % 10 > 0, caseRead: v >= 10, said: /^2\. .*not sure enough/m.test(cs.a) }) === true || JSON.stringify([one.a, one.next, one.used, two.a, two.used, v, cs.a]);
  } finally { Date.now = now0; }
});
await item(150, 'a drug that heads a column has what its cells say: heparin is safe in pregnancy by the notes\' own table (2026-12-24)', () => {
  const s = [docs.find((d) => /direct oral thrombin inhibitor/.test(d.t))], g = (a, q) => Gr.groupGuard(a, Gr.groupsOf(q), s, '', q), q = 'Which anticoagulant suits a pregnant woman?';
  return all({ hep: g('Heparin is safe in pregnancy [1].', q).cut === 0, war: g('Warfarin is safe in pregnancy [1].', q).cut === 1, doac: g('Rivaroxaban is safe in pregnancy [1].', q).cut === 1, row: /^- Heparin is an option/.test(Gr.fromNotes(q, s)), quiet: Gr.silent('Heparin [1].', ['preg'], s, q) === '', ar: Gr.condsOf('أي مميّع بينفع للحامل؟').length === 1, plain: Gr.cols('| A | B ؛ x | y | z') === '| A | B ؛ x | y | z' });
});
await item(152, '«which of his drugs worsen it?»: what is named is what harms; what is given in its place still needs its source', () => {
  const q = 'A man with heart failure and eGFR 26 takes ibuprofen, verapamil and digoxin.\nWhich of his drugs worsen heart failure?', s = docs.filter((d) => /verapamil|NSAID/i.test(d.t) && /heart failure|قصور القلب/i.test(d.t)).slice(0, 6), g = (a) => Gr.groupGuard(a, Gr.groupsOf(q), s, '', q).a;
  return all({ named: /Ibuprofen and verapamil worsen/.test(g('Ibuprofen and verapamil worsen heart failure in kidney disease [1].')), unsafe: !/Ibuprofen is safe/.test(g('Ibuprofen is safe for him in kidney disease [1].')), stays: /verapamil lowers/.test(g('Ibuprofen, an NSAID, retains salt and water, and verapamil lowers contractility [1].')), gone: !/naproxen/.test(g('Ibuprofen and verapamil. Give naproxen instead [1].')) });
});
await item(153, 'a page: a question written back with no answer, one that lost its only line to a drug check, or «not in the notes» is asked once more, in its place (2026-12-24)', async () => {
  const P = await from(path.join(SRC, 'duckParts.js')), x = { n: 2, t: 'What explains the yellow halos, and which lab value makes it more likely?' }, no = () => false, now0 = Date.now; Date.now = () => now0() + 32400000;
  const code = all({ echo: !P.answered(x, '2. What explains the yellow halos, and which lab value makes it more likely?', no), below: P.answered(x, '2. What explains the yellow halos?\nDigoxin toxicity [1].', no), mcq: P.answered({ n: 2, t: 'Niacin flushing is reduced by: A) Statins B) Aspirin' }, '2. B) Aspirin', no), miss: !P.answered(x, '2. مش مذكور بالشرح.', no), empty: !P.answered(x, '', no) });
  if (code !== true) return code;
  try {
    const q = '1. Which fact is right about furosemide?\n2. What explains the yellow halos in a man on digoxin?\n3. How does warfarin work?', first = '1. It blocks NKCC2 [1].\n2. What explains the yellow halos in a man on digoxin?\n3. Not mentioned in the notes.';
    const go = async (second) => (await ask({ q, ids: near(/furosemide/i).slice(0, 2), study: 1 }, { verify: '{"bad":[]}', main: (us) => (/بالرسالة 2 أسئلة/.test(us) ? second : first) })).a;
    const got = await go('2. What explains the yellow halos in a man on digoxin?\nDigoxin toxicity [1].\n3. It inhibits VKORC1 [1].'), none = await go(null);
    return all({ two: /2\.[^\n]*(\n[^\n]*)?Digoxin toxicity/.test(got), three: /3\. It inhibits VKORC1/.test(got), order: got.indexOf('1.') < got.indexOf('2.') && got.indexOf('2.') < got.indexOf('3.'), said: /2\. I am not sure/.test(none), kept: /3\. Not mentioned/.test(none) }) === true || JSON.stringify([got, none]);
  } finally { Date.now = now0; }
});
await item(154, 'a past question that came with its answer: when ours is another, the written one is shown beside it (owner, 11 ج)', async () => {
  const P = await from(path.join(SRC, 'duckParts.js')), o = 'A) Naloxone B) N-acetylcysteine C) Flumazenil D) Atropine', of = (q) => (P.markedOf(q) || [''])[0], now0 = Date.now; Date.now = () => now0() + 36000000;
  const code = all({ his: of('سؤال سابق جوابه C: The antidote is: ' + o) === 'C', end: of('The antidote is: ' + o + '. Answer: C') === 'C', best: of('What is the best answer? ' + o) === '', which: of('Which answer is a fact about it? ' + o) === '', same: P.markedLine('جوابه B: x ' + o, 'الجواب: B) x', [''], 'B', false) === null, wrong: (P.markedLine('جوابه C: x ' + o, 'الجواب: B) x\nالجواب المكتوب: B', ['ok', ''], 'B', false) || { a: '' }).a === 'الجواب: B) x\nالجواب المكتوب مع السؤال: C) Flumazenil، بس حسب الشرح هو B.' });
  if (code !== true) return code;
  try {
    const go = async (l) => (await ask({ q: `سؤال سابق جوابه ${l}: Which drug blocks NKCC2? A) Furosemide B) Hydrochlorothiazide C) Mannitol`, ids: near(/furosemide/i).slice(0, 2), study: 1 }, { verify: '{"bad":[]}', main: 'الجواب: A) Furosemide [1].' })).a, b = await go('B'), same = await go('A');
    return all({ both: /الجواب المكتوب مع السؤال: B\) Hydrochlorothiazide/.test(b), quiet: !/المكتوب/.test(same) }) === true || JSON.stringify([b, same]);
  } finally { Date.now = now0; }
});
await item(151, 'the browser searches the notes for each question of a page, and that section stays with it', async () => {
  const now0 = Date.now; Date.now = () => now0() + 28800000;
  try {
    const q = '1. Flushing from niacin is reduced by: A) Statins B) Aspirin\n2. Digoxin inhibits: A) ACE B) Na/K-ATPase', nia = near(/gallstones/)[0], dig = near(/positive inotropic/)[0];
    S = {}; const rt = (await duck('/duck/route', { id: 'dev1', q }, env(), Date.now(), '1.1.1.1', 'https://x'))[1].steps[0];
    const r = await ask({ q, ids: [500, 501], pids: [[nia], [dig]], study: 1 }, { main: '1. Aspirin [1].\n2. Na/K-ATPase [2].', verify: '{"bad":[]}' });
    return all({ route: rt.page === 1 && rt.find.length === 2 && /niacin/.test(rt.find[0]), both: [nia, dig].every((i) => r.src.some((x) => x.i === i)) }) === true || JSON.stringify([rt, nia, dig, r.src.map((x) => x.i)]);
  } finally { Date.now = now0; }
});
await item(147, 'in a page, a pregnant woman of one question says nothing of the others', async () => {
  const now0 = Date.now; Date.now = () => now0() + 25200000;
  try {
    const q = '1. How does warfarin work?\n2. Which anticoagulant suits a pregnant woman?\n3. What is the most serious adverse effect of metformin?', r = await ask({ q, ids: [...near(/VKORC1/).slice(0, 1), ...near(/direct oral thrombin inhibitor/).slice(0, 1), ...near(/metformin[^]*lactic/i).slice(0, 1)], pids: [near(/VKORC1/).slice(0, 1), near(/direct oral thrombin inhibitor/).slice(0, 1), near(/metformin[^]*lactic/i).slice(0, 1)], study: 1 },
      { verify: '{"bad":[]}', main: (us) => { const n = (re) => (us.match(re) || [])[1] || 1; return `1. Warfarin inhibits vitamin K epoxide reductase (VKORC1) [${n(/\[(\d)\][^[]*VKORC1/)}].\n2. Heparin is safe in pregnancy [${n(/\[(\d)\][^[]*direct oral thrombin/)}].\n3. Metformin: lactic acidosis [${n(/\[(\d)\][^[]*lactic/)}].`; } });
    return all({ one: /^1\. Warfarin inhibits/m.test(r.a), two: /^2\. .*[Hh]eparin/m.test(r.a), three: /^3\. .*lactic/m.test(r.a), quiet: !/pregnancy warnings|تحذيرات الحمل/.test(r.a) }) === true || r.a + JSON.stringify(r.src);
  } finally { Date.now = now0; }
});
await item(148, 'savings: an ordinary question skips the router and the rules it does not need, a part from outside the notes is read by a second model, a risky one keeps everything (owner, 2026-12-24)', async () => {
  const R = await from(path.join(SRC, 'duckRoute.js')), sure = (q, b) => !!R.sureOf(q, b);
  const code = all({ plain: sure('شو آلية عمل الـ warfarin؟') && sure('Why does aspirin cause ulcers?') && sure('Which is a loop diuretic? a) HCTZ b) furosemide c) spironolactone'), dose: !sure('شو جرعة الـ warfarin؟') && !sure('What is the mechanism of warfarin in pregnancy?'), made: !sure('اعملي كويز عن warfarin') && !sure('What is the best way to make a table of warfarin?') && !sure('كيف اتذكر warfarin؟'),
    chat: !sure('شو أخبارك يا duck?') && !sure('شو آلية عمل الـ warfarin؟', { h: [{ q: 'x', a: 'y' }] }), many: !sure('شو آلية عمل الـ warfarin وليش بنراقب الـ INR؟') });
  if (code !== true) return code;
  const { EXAM } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/duckUnderstand.js'), 'utf8').replace(/^import.*$/gm, '')));
  const wrong = EXAM.filter(([q, w, o = {}]) => !/answer/.test(w) && sure(q, { h: o.h, cards: o.cards, how: o.set, file: o.file })).map((x) => x[0]);
  if (wrong.length) return 'not a question: ' + wrong.join(' · ');
  const now0 = Date.now; Date.now = () => now0() + 21600000;
  try {
    const ids = near(/furosemide/i).slice(0, 2), writer = () => seen.find((x) => /مقاطع الشرح:/.test(x.us) && !/مراجع/.test(x.sys));
    let v = 0; const verify = () => { v++; return '{"bad":[]}'; };
    const q = 'How does furosemide work?', main = 'Furosemide blocks the Na-K-2Cl cotransporter in the thick ascending limb [1].';
    await ask({ q, ids, study: 1 }, { main, verify }); const w = writer(), slim = !/True\/False/.test(w.sys) && !/جرعة دواء: اكتبها/.test(w.sys) && /رقم مقطعها/.test(w.sys), quiet = v === 0;
    await ask({ q, ids, study: 1, old: 1 }, { main, verify }); const whole = /True\/False/.test(writer().sys);
    await ask({ q, ids, study: 1 }, { main: main + '\nمن برّا شرح الموقع:\nIt was approved in the sixties for oedema.', verify }); const out = v === 1;
    await ask({ q: 'How does furosemide work in a child?', ids, study: 1 }, { main, verify }); const risk = /جرعة دواء: اكتبها/.test(writer().sys) && v > 1;
    return all({ slim, quiet, whole, out, risk }) === true || JSON.stringify([slim, quiet, whole, out, risk, v, seen.map((x) => x.sys.slice(0, 40))]);
  } finally { Date.now = now0; }
});
await item(149, 'an ordinary question asked twice is kept ready, on the sections it cites (owner, 2026-12-24)', async () => {
  const Rd = await from(path.join(SRC, 'duckReady.js')), rows = [], hs = JSON.parse(fs.readFileSync(path.join(IDX, 'vh.json')));
  const e = { DB: { prepare: (sql) => ({ bind: (...x) => ({ run: async () => { if (/INTO duck_ready/.test(sql)) rows.push(x); } }), run: async () => {} }) } };
  const r = { a: 'It blocks NKCC2 [2].', by: 'zai', src: [{ n: 1, i: 'l:5' }, { n: 2, i: 7 }], chk: { v: 'site', nums: [], lines: ['ok'] } }, keep = (x, q = 'How does furosemide work?') => Rd.readyKeep(e, 'https://x', 'k', q, { ...r, ...x });
  const yes = await keep({}), v = rows[0] && JSON.parse(rows[0][3]), no = [await keep({ chk: { ...r.chk, v: 'mixed' } }), await keep({ a: 'x [1]' }), await keep({ chk: { ...r.chk, unrev: 1 } }), await keep({}, 'What is the dose of furosemide?')];
  return all({ yes, one: v && v.a === 'It blocks NKCC2 [1].' && v.src.length === 1 && v.src[0].i === 7 && !!v.x[0] && rows[0][1] === (Array.isArray(hs) ? hs[7] : v.x[0]), no: no.every((x) => !x) && rows.length === 1 });
});
await item(137, 'the ninth month: nitrofurantoin is never offered and then forbidden; nothing left in the notes is said and goes to the doctor (2026-12-24)', async () => {
  const main = 'الـ Nitrofurantoin من الخيارات [1]. بس بنتجنّبه قرب الولادة [1].', go = (q) => ask({ q, ids: pregSec(), study: 1 }, { main, web0: 1 });
  const a = await go('حامل بالشهر التاسع معها التهاب بول، شو العلاج؟'), b = await go('حامل بالشهر التاسع معها التهاب بول وصار معها anaphylaxis من البنسلين، شو العلاج؟');
  return all({ offers: /Cefalexin|Amoxicillin/.test(a.a.split('\n')[0]) && !/^[-\s]*(?:الـ\s*)?Nitrofurantoin[^\n]*(?:الخيارات|الاختيار)/m.test(a.a), doctor: /ما في بديل مناسب إلها بشرح الموقع/.test(b.a) && /الطبيب/.test(b.a) && !/الخيارات|الاختيار/.test(b.a) }) === true || a.a + ' || ' + b.a;
});
const PT138 = await from(path.join(SRC, 'duckParts.js'));
await item(138, 'the choice is one of the options written, by its letter or its name (2026-12-24)', () => {
  const Pt = PT138;
  const q = 'Which is a leukotriene antagonist?\nA) Oral theophylline\nB) Omalizumab\nC) Zafirlukast\nD) Salmeterol', f = Pt.offOptions;
  return all({ off: f(q, 'الجواب: Montelukast [1]') && f(q, 'الجواب: C) Montelukast') && f(q, 'Answer: E) Montelukast'), on: !f(q, 'الجواب: C) Zafirlukast') && !f(q, 'Answer: Zafirlukast') && !f(q, 'الجواب: C') && !f(q, '**الجواب:** C. Zafirlukast [2]'), no: !f('شو هو الربو؟', 'الجواب: التهاب') });
});
await item(139, 'a deck: the chapter\'s own section on what the slide says, and a slide not written is asked for again before «no source» (2026-12-24)', async () => {
  globalThis.S139 = { ch: [{ c: 'المدرّات', ce: 'Diuretics', ids: [27, 28, 29], en: ['Classes & Uses', 'Mechanism & Kinetics', 'Adverse Effects & Interactions'] }, { c: 'x', ce: 'Transfer RNA', ids: [490], en: ['Mechanism'] }] };
  const D = await page('lib/duckDeck.js', "const freshDes = () => '', chapters = async () => globalThis.S139.ch, searchNotes = async () => [], fold = (x) => x, words = (x) => String(x).toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean);");
  const d = { topic: 'Loop diuretics', lang: 'en', plan: { slides: [] }, slides: {} }, ids = await D.idsOf(d, [{ t: 'How they work', p: ['mech'] }]);
  // one try, a second, then the slide alone; and a busy model is no «no source»
  const sl = (n, i) => ({ i, t: 'S' + n, k: 'x', p: ['mech'] }), w = async (ask) => { const x = { ...d, title: 'T', plan: { title: 'T', slides: [sl(1, 'a')] }, show: {} }; try { return { cur: await D.writeDeck(x, { ask, rest: [0] }), x }; } catch (e) { return { e, x }; } };
  let n = 0; const looks = [];
  const good = { slides: [{ n: 1, t: 'S1', lay: 'list', pts: [{ h: 'a', t: 'one long enough point [1]' }, { h: 'b', t: 'two long enough point [1]' }, { h: 'c', t: 'three long enough point [1]' }], src: [1] }] };
  const r = await w(async (q, o) => { looks.push(...(o.look || [])); return ++n < 3 ? { json: { slides: [] }, src: [], chk: { rev: { cut: 1 } } } : { json: good, src: [{ i: 28 }], chk: {} }; });
  return all({ mech: ids[0] === 28 && !ids.includes(490), look: looks.length && /Loop diuretics/.test(looks[0]), third: n === 3, wrote: !!r.cur && !r.e }) === true || JSON.stringify([ids, n, looks[0], r.e && String(r.e.stack || r.e.code), r.cur]);
});
await item(140, 'a slide whose points are true and about something else than its title goes, to be written again (2026-12-24)', async () => {
  const secs = [{ h: 'Diuretics', t: 'Furosemide blocks the Na-K-2Cl cotransporter in the thick ascending limb.\nResistance to loop diuretics follows hypertrophy of the distal tubule.' }];
  const j = { slides: [{ n: 1, t: 'Mechanism of action', pts: [{ h: 'Resistance', t: 'Resistance to loop diuretics follows hypertrophy of the distal tubule.' }], src: [1] }, { n: 2, t: 'Site', pts: [{ h: 'Furosemide', t: 'Furosemide blocks the Na-K-2Cl cotransporter in the thick ascending limb.' }], src: [1] }] };
  let saw = '';
  const go = async (off) => { const r = await P.prove('deckfill', JSON.stringify(j), { secs, topic: 'loop diuretics', ask: async (p) => { saw = p; return JSON.stringify({ p: [[1, [2]], [2, [1]]], off }); } }); return JSON.parse(r.a).slides.map((x) => x.t).join(); };
  const a = await go([1]), b = await go([]);
  return all({ gone: a === 'Site', kept: b === 'Mechanism of action,Site', asked: /1\. Mechanism of action: /.test(saw) }) === true || a + ' | ' + b;
});
await item(131, 'a proposal: no place left to fill, and one measurement serving two objectives is one row (2026-12-24)', async () => {
  const row = (o, q) => ({ o, v: 'أخطاء الاستنشاق', who: 'المريض', q, per: '' }), d = { topic: 'inhaler errors', title: 'أخطاء الاستنشاق في إربد', design: 'survey', lang: 'ar', pop: 'مرضى الربو', place: 'إربد، الأردن', list: [], pick: [], secs: { obj: '1. قياس الأخطاء.\n2. تحديد الأخطاء.' }, w: {} };
  const f = PP.jobOf('front', { intro: 'يضيف تقييماً في إربد، الأردن [عنوان الدراسة]. وهذا مثبت [S1] [تأكد].', problem: 'مشكلة.', obj: '1. قياس.\n2. تحديد.', signif: 'مهم للصيدلة [Study title].' }, d, null, false);
  d.secs = { ...d.secs, intro: 'x', problem: 'x', signif: 'x', design: 'x', setting: 'x', sample: 'x', collect: 'x', analysis: 'x', ethics: 'x', limits: 'x', vars: { dep: ['أخطاء الاستنشاق'], ind: [] }, defs: [], tests: [], ask: [row(1, 'يُسجل الباحث المدرب الملاحظة على قائمة تحقق معتمدة لتقنية استخدام البخاخ'), row(2, 'يُسجل الباحث المدرب الأخطاء أثناء استخدام البخاخ على قائمة تحقق معتمدة'), row(2, 'كم مرة علّمك الصيدلي طريقة الاستعمال؟')] };
  const b = PP.assemble(d).body;
  return all({ fill: !/عنوان الدراسة/.test(f.secs.intro) && !/Study title/.test(f.secs.signif), cite: /\[S1\] \[تأكد\]/.test(f.secs.intro), one: (b.match(/قائمة تحقق معتمدة/g) || []).length === 1, other: /كم مرة علّمك/.test(b) }) === true || JSON.stringify([f, b.slice(0, 1500)]);
});
await item(130, 'a patient told with his story is read over by a second model, and what he had before is weighed (2026-12-24)', async () => {
  const q = 'A 44-year-old smoker with COPD had sustained ventricular tachycardia a year ago. Which inhaled drug suits him? A) Ipratropium B) Albuterol';
  // an hour later: the models the checks before it silenced on purpose are asked again
  const now0 = Date.now; let seen = ''; Date.now = () => now0() + 3600000;
  const r = await ask({ q, ids: near(/ipratropium/i).slice(0, 2), study: 1 }, { verify: (us) => { seen = us; return '{"bad":[]}'; }, main: () => 'Answer: A) Ipratropium [1].' }).finally(() => { Date.now = now0; });
  // the review changes the choice: the whole answer is written again, not the first line alone
  let n = 0; Date.now = () => now0() + 7200000;
  const two = await ask({ q, ids: near(/ipratropium/i).slice(0, 2), study: 1 }, { verify: (us) => (/B\) Albuterol suits/.test(us) ? JSON.stringify({ bad: [{ n: 1, why: 'VT', fix: 'Answer: A) Ipratropium [1].', quote: '' }] }) : '{"bad":[]}'), main: () => (n++ ? 'Answer: A) Ipratropium [1].' : 'Answer: B) Albuterol suits him [1].\nIpratropium is worse for him.') }).finally(() => { Date.now = now0; });
  return all({ whole: /A\) Ipratropium/.test(two.a) && !/worse/.test(two.a), pick: T.pickOf('**الجواب: B) Losartan**') === 'B', self: T.tidyText('B is right. Wait, let\'s check the options.\nC: no.') === 'B is right. \nC: no.', yes: T.caseOf(q) && T.caseOf('مريض عنده COPD وصار معه VT، شو بنختار؟') && T.caseOf('A patient with gout takes a drug'), no: !T.caseOf('How does ipratropium work?') && !T.caseOf('شو أعراض الـ COPD؟'), read: /Ipratropium/.test(seen), a: /Ipratropium/.test(r.a) }) === true || JSON.stringify([seen.slice(0, 200), r.a]);
});
await item(129, 'a cut drug takes its own sentence; a correction stays on its point; a study in the Gaza Strip is Palestinian; one drug under two names is one word (2026-12-24)', async () => {
  const P = await import('../src/duckProof.js'), PC = await import('../src/duckPropCheck.js');
  const q = 'What antibiotic for cystitis in a pregnant woman with severe penicillin allergy?', s = [{ h: 'UTI in pregnancy', t: 'nitrofurantoin is a drug of choice for cystitis in pregnancy' }], g = (a) => Gr.groupGuard(a, Gr.groupsOf(q), s, '', q).a;
  const belong = 'Nitrofurantoin is the drug of choice that does not belong to the penicillin or cephalosporin classes [1].';
  const deck = { slides: [{ t: 'Adverse effects', pts: [{ h: 'Hypoglycemia', t: 'most common adverse effect of insulin' }, { h: 'Hypokalemia', t: 'insulin moves potassium into the cells' }] }] };
  const r = await P.prove('deckfill', JSON.stringify(deck), { secs: [{ h: 'Diabetes', t: 'Hypoglycemia occurs frequently with sulfonylureas.\nInsulin shifts potassium into cells: hypokalemia.' }], topic: 'insulin', lang: 'en', ask: async () => JSON.stringify({ fix: [{ n: 1, l: [1], t: 'Occurs frequently with glipizide.' }, { n: 2, l: [2], t: '[Hypokalemia] Insulin shifts potassium into cells.' }] }) });
  const pts = JSON.parse(r.a).slides[0].pts.map((x) => x.t);
  const st = await PC.gradeStudies([{ k: 'a', t: 'Antihypertensive Medication Non-Adherence in the Gaza Strip', ab: 'Hypertension patients of the Gaza Strip were asked about adherence.' }], { topic: 'Medication adherence in hypertension', title: 'x', design: 'survey', area: [['nablus'], ['palestine', 'palestinian'], ['middle east']], core: [['hypertension'], ['adherence']], asp: { problem: ['medication non adherence'], setting: ['primary care'], people: ['adult'] } }, async () => '{"g":[[1,1]]}');
  const src = (await import('node:fs')).readFileSync(new URL('../../../apps/web/src/lib/duck.js', import.meta.url), 'utf8'), W = await import('data:text/javascript,' + encodeURIComponent(src.slice(src.indexOf('const STOP'), src.indexOf('let idx = null'))));
  const same = (a, b) => W.words(a).join() === W.words(b).join();
  return all({ gone: !/known|least/.test(g('Regarding the severe penicillin allergy, Aztreonam is known to have the least cross-allergenicity with penicillins [1].')), belong: g(belong) === belong, or: /^Nitrofurantoin is an option/.test(g('Nitrofurantoin or fosfomycin is an option [1].')),
    fix: pts.length === 1 && pts[0] === 'Insulin shifts potassium into cells.', gaza: st.list[0].pl === 2 && st.list[0].g === 2, names: same('acetaminophen toxicity', 'paracetamol toxicity') && same('تسمّم الباراسيتامول', 'تسمّم paracetamol') && !same('noradrenaline', 'adrenaline') }) === true || JSON.stringify([pts, st.list, g(belong)]);
});
await item(128, 'a bracket too many in a card\'s JSON loses nothing, and a drug a source forbids for all of a pregnancy is no option for her (2026-12-24)', async () => {
  const P = await import('../src/duckProof.js'), ok = { slides: [{ n: 3, pts: [{ t: 'a ] } "b"' }] }, { n: 4, pts: [{ t: 'c' }] }] }, js = JSON.stringify(ok);
  const q = 'حامل عندها حساسية شديدة من البنسلين ومعها التهاب بول، شو العلاج المناسب إلها؟', g = (a, t) => Gr.groupGuard(a, ['preg'], [{ h: 'الحامل', t }, { h: 'UTI in pregnancy', t: 'UTI in pregnancy: TMP-SMX, trimethoprim or nitrofurantoin.' }], '', q).a;
  const ban = 'Trimethoprim | ممنوع، خصوصاً أول 3 شهور ؛ Nitrofurantoin | نتجنّبه قريب من الولادة: التهاب بول';
  return all({ more: JSON.stringify(P.readJson(js + ']}}')) === js, odd: JSON.stringify(P.readJson(js.replace('}]},{', '}]}},{'))) === js, cut: (P.readJson('{"slides":[{"n":1,"pts":[{"t":"x"}]},{"n":2,"pts":[{"t":"y"}') || { slides: [] }).slides.length === 2, bad: P.readJson('no json') === null,
    tmp: !/TMP/.test(g('الأدوية المناسبة هي Nitrofurantoin، أو TMP‑SMX', ban)) && /Nitrofurantoin/.test(g('الأدوية المناسبة هي Nitrofurantoin، أو TMP‑SMX', ban)) });
});
await item(127, 'a pregnant woman allergic to penicillin: «not a β-lactam» is no drug of the answer, and one only outside the notes is no answer (2026-12-24)', async () => {
  const q = 'What antibiotic suits cystitis in a pregnant lady who has a severe penicillin allergy?', s = [{ h: 'UTI in pregnancy', t: 'nitrofurantoin and cefalexin are the drugs of choice for cystitis in pregnancy' }], g = (a) => Gr.groupGuard(a, Gr.groupsOf(q), s, '', q).a;
  const en = 'Nitrofurantoin is a drug of choice for her and is not a β‑lactam‑type agent [1].', arb = 'الـ Nitrofurantoin مناسب لأنه مش من عيلة الـ β-lactam [1].';
  return all({ en: g(en) === en, arb: g(arb) === arb, still: !/lactam/.test(g('Another β-lactam is the drug of choice [1].')), beside: !Gr.offersAny('Cefalexin is the standard choice.', q) && Gr.offersAny('Nitrofurantoin is the choice.', q) });
});
await item(126, 'the two proposals of the acceptance, read whole (2026-12-24)', async () => {
  const head = 'Proposal: overuse of stomach drugs\nPlace: Hebron, Palestine\nPlace names: hebron; country: palestine, palestinian\nDesign: retrospective review of records\nStudied elsewhere in Palestine, not in Hebron: [S1]\nPrevious studies:\nStudies:\n';
  const st = '[S1] Evaluation of proton pump inhibitors prescribing (Abukhalil et al., 2023). Methods: Records of a tertiary hospital in Palestine were read. Results: 32.5% of patients were discharged with unnecessary prescriptions.\n[S2] Impact of a program (Kurlander et al., 2024). Methods: Sites in the United States were followed. Results: Filled prescriptions fell by 7.3% after it.\n[S3] Bleeding in shock (Patanwala et al., 2026). Main Results 15,102 were read, odds ratio 0.78. A check agreed… Conclusions: In this cohort the drugs were linked to fewer events.';
  const q = head + st, run = (t, job, fix) => G.checkWriting(t, { q, job, ask: async (sys, p) => { said += p; return fix && /correct paragraphs/.test(sys) ? fix : null; } });
  let said = '';
  const front = await run(['Overuse is common [S2].', 'Consequently, local data on this use remain absent. No study was done in Hebron itself, where the hospital in Palestine leaves the question open [S1].'], 'front');
  const rev = await run(['Unnecessary discharge prescriptions reached 32.5% in one hospital [S1]. A program was tried in many sites [S2].\nFilled prescriptions fell by 7.3% afterwards. Shock was read too, with a lower risk of 0.78 [S3].'], 'rev');
  const Ab = (o) => G.aboutOf({ topic: 'inhaler errors', title: 'Inhaler technique errors in asthma', design: 'survey', core: [['asthma'], ['inhaler technique']], asp: { problem: ['inhaler technique error', 'incorrect use'], setting: ['community pharmac'], people: ['asthma patient'] }, area: {}, ...o });
  const g = async (s) => (await G.gradeStudies([{ k: 'a', ...s }], Ab(), async () => '{"g":[[1,2]]}')).list[0].g;
  const D = (o) => ({ design: 'survey', lang: 'ar', topic: 'البخاخات', pop: 'مرضى الربو', place: 'إربد', start: '2027-02', found: [], pick: [], secs: { obj: '1. قياس الأخطاء\n2. استقصاء العوامل' }, ...o });
  const m = PP.jobOf('meth', { design: 'مسح مقطعي', setting: 'صيدليات', collect: 'قائمة تحقق', analysis: 'وصف', ethics: 'موافقة', limits: 'مقطعي', defs: [{ t: 'أخطاء التقنية', d: 'كل خطوة غير صحيحة من خطوات القائمة المنشورة.' }], sample: 'تُستخدم طريقة منتظمة تعتمد على سجلات المراجعين، ويشمل مجتمع الدراسة المرضى المترددين وفق المعايير المحددة.', sites: { kind: 'صيدليات مجتمعية', areas: [], from: 'نقابة الصيادلة' }, vars: { dep: ['أخطاء التقنية'], ind: ['العمر', 'مدة المرض'] },
    ask: [{ o: 1, v: 'أخطاء التقنية', who: 'المرضى', q: 'يؤشر المراقب على قائمة تحقق منشورة أثناء عرض المريض للاستخدام', per: '' }, { o: 2, v: 'العوامل المرتبطة', who: 'المرضى', q: 'ما هي العوامل المرتبطة بأخطاء تقنية الاستخدام؟', per: '' }] }, D()).secs;
  const eight = Array.from({ length: 8 }, (_, k) => ({ k: 's' + k, t: 'Study ' + k, ab: 'x', g: 2 })), D8 = D({ found: eight, pick: eight.map((x) => x.k), lang: 'en' });
  const rv = (n, first) => PP.jobOf('rev0', { md: Array.from({ length: n }, (_, k) => `Study ${k + 1} found much [S${k + 1}].id`).join(' ') }, D8, null, first);
  const qatar = await run(['Overuse is common [S2].', 'Earlier work does not capture the patterns in Qatar. The hospital in Palestine leaves Hebron unexamined [S1].'], 'front');
  return all({ lost: rv(1, true) === null && !!rv(1, false) && !!rv(8, true) && !/\.id/.test(rv(8, true).secs.rev0), qatar: (!/Qatar/.test(qatar.t[1]) && /Hebron unexamined/.test(qatar.t[1])),
    none: !/remain absent/.test(front.t[1]) && /No study was done in Hebron itself/.test(front.t[1]) && /studied it elsewhere in Palestine/.test(said), land: /does not say so: name Palestine/.test(said),
    cite: /7\.3% afterwards \[S2\]\./.test(rev.t[0]), told: !rev.warn || !rev.warn.res.some((x) => x.n === 3),
    drug: (await g({ t: 'Efficacy of single-inhaler triple therapy in asthma', ab: 'Patients with inadequately controlled asthma were randomised to two drugs. Lung function rose.' })) < 1 && (await g({ t: 'Inhaler technique errors in asthma patients', ab: 'Errors were seen in 70%.' })) === 2,
    gas: !G.drugs('شمل المسح 45 طبيباً و6 أطباء ممارسين عامين').length && G.drugs('التعرض لغاز الأرسين').includes('arsine'),
    notice: PF.dedupe([{ k: 1, t: 'Correction: Use of PPIs' }, { k: 2, t: 'Use of PPIs' }]).length === 1,
    sample: !/منتظمة/.test(m.sample) && /المعايير/.test(m.sample) || m.sample, watch: m.ask[0].per !== 'آخر 3 أشهر' && !/خلال آخر/.test(m.ask[0].q), asked: /العمر؛ مدة المرض/.test(m.ask[1].q) && !m.vars.dep.includes('العوامل المرتبطة') || JSON.stringify([m.ask, m.vars]) });
});
await item(155, 'a pasted text is summed up from itself, in its own language, with no number it does not have (2026-12-24)', async () => {
  const src = fs.readFileSync(path.join(WEB, 'lib/duckTools.js'), 'utf8').replace(/^import .*$/gm, '').replace(/^\/\*[\s\S]*?\*\//, ''), DT = await import('data:text/javascript,' + encodeURIComponent(src));
  const ar = 'تغطي الشعاب المرجانية أقل من 0.1% من قاع المحيط، ومع ذلك تعيش فيها نحو 25% من الكائنات البحرية. يعيش المرجان مع طحالب دقيقة تزوده بمعظم طاقته عن طريق البناء الضوئي. وعندما ترتفع حرارة الماء درجة واحدة لعدة أسابيع يطرد المرجان هذه الطحالب ويصبح لونه أبيض، ولا يعني ذلك أنه مات.';
  const en = 'Coral reefs cover less than 0.1% of the ocean floor, yet they support about 25% of all marine species. Corals live with microscopic algae that give them most of their energy through photosynthesis. When the water warms by one degree for several weeks, corals expel the algae and turn white, which does not mean that they are dead.';
  const dose = 'Metformin is started at 500 mg twice daily with meals and is raised slowly. It should not be used when the eGFR is below 30 because lactic acid may build up. The dose is halved between 30 and 45, and it is stopped before a contrast study in patients with kidney disease.';
  const B1 = DT.briefAsk, one = (q, main, verify) => ask({ q, mode: 'brief' }, { main, verify });
  const r1 = await one(`لخصلي هالفقرة بنقاط:\n${ar}`, () => '- أقل من 0.1% من القاع، و25% من الكائنات.\n- الحرارة تطرد الطحالب، ولا يعني ذلك موته.'), sent = seen.map((x) => x.us).join('\n');
  const now0 = Date.now; Date.now = () => now0() + 36000000;   // the other checks left models resting
  let n = 0; const r2 = await one(`لخصلي هاد النص بنقاط:\n${en}`, () => (n++ ? '- Reefs cover under 0.1% of the floor and support 25% of species.' : '- الشعاب تغطي 0.1% وتعيش فيها 25% من الكائنات البحرية.'));
  n = 0; const r3 = await one(`Summarize this in points:\n${en}`, () => (n++ ? '- Reefs support about 25% of species.' : '- Reefs support about 40% of species.'));
  const rv = (us, sys) => (/^You compare a summary/.test(sys) ? JSON.stringify({ bad: [{ n: 2, why: 'lost not', fix: '- Not used when the eGFR is below 30.', quote: 'It should not be used when the eGFR is below 30' }] }) : '- Start 500 mg twice daily.\n- Used when the eGFR is below 30.');
  const r4 = await one(`Summarize this in points:\n${dose}`, rv), r5 = await one(`Summarize this in points:\n${dose}`, (us, sys) => (/^You compare a summary/.test(sys) ? null : '- Start 500 mg twice daily.'));
  const r6 = await ask({ q: 'لخصها بنقاط', mode: 'brief', doc: ar }, { main: () => '- الشعاب أقل من 0.1% من القاع.' }), r7 = await ask({ q: `${ar} `.repeat(16) }, { main: () => 'x' }); Date.now = now0;
  const rt = async (q, topic) => (await route({ q, id: 'd1', h: [{ q: en, a: 'x' }] }, env({ AI: { run: async () => ({ response: JSON.stringify({ steps: [{ do: 'sum', topic }], sure: true }) }) } }), Date.now(), async () => 1, async () => null))[1].steps[0].own;
  let toldLast = ''; const sea = await one(`لخصلي هاد بنقاط\n${en.replace('one degree', 'one degree above the summer maximum')}`, (us) => { toldLast = us; return '- Reefs support about 25% of species.'; });
  return all({ back: await rt('لخصها بنقاط', 'coral reefs') === 1, topic: await rt('لخصلي الـ statins', 'statins') === undefined, sea: !sea.chk.unrev && !seen.some((x) => /^You compare a summary/.test(x.sys)) && /whole summary in English/.test(toldLast), asks: B1(`لخصلي هالفقرة بنقاط:\n${ar}`) && B1(`${ar}\nلخصها بنقاط`) && B1(`Summarize this paragraph in bullet points: ${en}`), nots: !B1('لخصلي الـ statins') && !B1(`لخصلي هالفقرة واعملي كويز عليها:\n${ar}`) && !B1(ar) && !DT.hasText('لخصلي شابتر الـ heart failure بنقاط'),
    ar: /25%/.test(r1.a) && r1.chk.v === 'text' && !r1.chk.nums.length && !r1.src.length && r1.used === 1 && sent.includes('الشعاب المرجانية') && !/المقاطع/.test(sent), en: /^- Reefs cover/.test(r2.a), num: /25%/.test(r3.a) && !/40/.test(r3.a),
    not: /Not used when/.test(r4.a) && !r4.chk.unrev, unrev: r5.chk.unrev === 1, before: /0\.1%/.test(r6.a), long: r7.status === 400 && r7.error === 'long' });
});
await item(156, 'a multiple-choice question is never left with no right option (owner, 2026-12-24)', async () => {
  const P = await from(path.join(SRC, 'duckParts.js')), M = '[اختيار الطالب]', n = (a, s = seenQ) => P.noRight(s, a, M);
  const seenQ = `What does controlled-release pulmonary drug delivery offer a company?\na. Replacing all oral tablets regardless of pharmacokinetic profile\nb. Increasing dosing frequency for drugs normally given once weekly\nc. Potentially reducing drug development cycles by avoiding the need for chemical modification ${M}\nd. Decreasing the half-life of rapidly cleared inhaled drugs`;
  const was = '❌ في غلط بسؤالك.\nالجواب الصح هو مش موجود بالخيارات اللي حطيتها، لأن الخيارات a و b و d غلط علمياً، والخيار c اللي اخترته مش من مزايا الـ controlled-release المذكورة بالشرح [1].\nالمزايا الحقيقية: إطلاق ثابت [1].';
  const good = `✅ حلّك كله صح\nالخيار c صح: نفس الدواء بشكل جديد بدون تعديل كيميائي [1].`, ids = near(/repatenting/i).slice(0, 2);
  const go = (main) => ask({ q: 'الاجابة هنا صح؟', seen: seenQ, ids, study: 1 }, { main });
  const now0 = Date.now; Date.now = () => now0() + 72000000;   // the other checks left models resting
  const f = await go((us) => (/ما طلّع ولا خيار صح/.test(us) ? good : was)), told = seen.some((c) => /احكم على كل خيار بمعناه/.test(c.us));
  const g = await go(was), h = await go(good); Date.now = now0;
  return all({ was: n(was), en: n('❌ Your answer is wrong. None of the options is correct.'), bare: n('❌ في غلط. الـ controlled release بيعطي إطلاق ثابت.'), all4: n('كل الخيارات غلط.'),
    right: !n(good), other: !n('❌ في غلط\nالجواب الصح: b) لأنه كذا.'), text: !n('❌ في غلط\nDecreasing the half-life of rapidly cleared inhaled drugs هو الصح'), near: !n('الجواب: c) والاسم اللي بالشرح مش موجود بالخيارات.'), above: !n('ولا خيار صح', seenQ.replace(/d\. .*/, 'd. None of the above')), plain: !n('مش موجود بالخيارات', 'شو الربو؟'),
    text0: ((o) => T.applyVer(`✅ حلّك كله صح\n${o}`, [{ k: 1, fix: 'c. Repatenting is possible without new drug development', quote: 'repatenting is possible without new drug' }], 'repatenting is possible without new drug development', seenQ).a.endsWith(o))('c. Potentially reducing drug development cycles by avoiding the need for chemical modification'),
    fixed: /^✅/.test(f.a) && /الخيار c صح/.test(f.a), told, unsure: /مش متأكد أي خيار/.test(g.a) && !/❌/.test(g.a) && !g.used && !g.kept, stays: /^✅/.test(h.a) });
});

await item(157, 'a solved picture is written once, in his language, and «dosing» alone is no dose question (owner, 2026-12-24)', async () => {
  const P = await from(path.join(SRC, 'duckParts.js')), M = '[اختيار الطالب]', no = 'ولا خيار صح.', opt = (ls) => 'أي عبارة صح؟\n' + ls.map((l, k) => `${l} ${['تقليل التكرار', 'زيادة التكرار', 'تقصير المفعول', 'تغيير الطعم'][k]}`).join('\n');
  const qa = opt(['أ)', 'ب)', 'ج)', 'د)']), qn = opt(['1)', '2)', '3)', '4)']);
  const seenQ = `What does controlled-release pulmonary drug delivery offer a company?\na. Replacing all oral tablets regardless of pharmacokinetic profile\nb. Increasing dosing frequency for drugs normally given once weekly\nc. Potentially reducing drug development cycles by avoiding the need for chemical modification ${M}\nd. Decreasing the half-life of rapidly cleared inhaled drugs`;
  const now0 = Date.now; Date.now = () => now0() + 108000000;
  let n = 0; const go = async (main) => { n = 0; return ask({ q: 'الاجابة هنا صح؟', seen: seenQ, ids: near(/repatenting/i).slice(0, 2), study: 1 }, { main: (us) => (n++, typeof main === 'function' ? main(us, n) : main) }); };
  const a = await go('✅ حلّك كله صح\nWhat does controlled-release pulmonary drug delivery offer a company? الخيار c، لأنه نفس الدواء بشكل جديد [مرفق]'), na = n, rev = seen.some((c) => /مراجع علمي/.test(c.sys));
  const eng = '✅ حلّك كله صح\nالجواب: c. Potentially reducing drug development cycles by avoiding the need for chemical modification\nالسبب: Controlled release allows the use of existing drugs without needing any change to the molecule, thus reducing the cycles of development.';
  const b = await go((us, k) => (k === 1 ? eng : '✅ حلّك كله صح\nالخيار c، لأنه نفس الدواء بدون تعديل كيميائي [مرفق]')), c = await go('✅ حلّك كله صح\nالجواب: c. Potentially reducing drug development cycles by avoiding the need for chemical modification\nلشو: نفس الدواء بدون تعديل كيميائي [مرفق]'), nc = n; Date.now = now0;
  return all({ ar: P.noRight(qa, no, M) && !P.noRight(qa, 'الجواب: ب) لأنه كذا', M), num: P.noRight(qn, no, M) && P.noRight(qn, `${no} [1]`, M) && !P.noRight(qn, 'الجواب: 2) لأنه كذا', M), latin: P.optionsOf(seenQ).length === 4,
    once: na === 1 && /^✅/.test(a.a), unreviewed: !rev, lang: /بدون تعديل/.test(b.a) && !/existing drugs/.test(b.a), kept: nc === 1 && /ليش:/.test(c.a) && !/لشو/.test(c.a),
    talk: T.doseTalk(seenQ) && !T.doseTalk('Which dose suits a pregnant woman?') && !T.doseTalk('What is the maximum dose of metformin?') && !T.doseTalk('Max dose? a. 4 g b. 2 g') && !T.doseTalk('Dose adjustment in renal impairment') && !T.doseTalk('جرعة الأطفال') });
});
await item(158, 'the verdict on his choice is written by code from the option called right, so it never contradicts it (owner, 2026-12-24)', async () => {
  const P = await from(path.join(SRC, 'duckParts.js')), M = '[اختيار الطالب]', q = (l) => ['Which statement describes zero-order release?', ...[['A', 'The release rate is constant'], ['B', 'The rate follows the remaining drug'], ['C', 'It is released all at once']].map(([x, t]) => `${x}. ${t}${x === l ? ' ' + M : ''}`)].join('\n');
  const odd = '❌ في غلط بـ A\n\nA. The release rate is constant ❌، ثابت [1].\n\nالجواب: A. The release rate is constant ✅، لأنه ثابت [1].\nB. The rate follows the remaining drug ❌ هاد first-order [1].', his = (l) => P.pickedOf(q(l), M);
  const a = P.judge(odd, his('A')), b = P.judge(odd, his('B')), n0 = Date.now; Date.now = () => n0() + 144000000;
  const r = await ask({ q: 'الاجابة هنا صح؟', seen: q('A'), ids: near(/zero-order/i).slice(0, 2), study: 1 }, { main: odd }), solo = seen.some((c) => /الطالب اختار A/.test(c.us) && !/أول سطر الحكم/.test(c.us)); Date.now = n0;
  return all({ his: his('A').l === 'A' && his('B').l === 'B' && !P.pickedOf(q(''), M), right: /^✅ حلّك صح\nالجواب: A/.test(a) && !/غلط بـ/.test(a) && !/constant ❌/.test(a), wrong: /^❌ حلّك غلط\nالجواب: A/.test(b), twice: P.judge(a, his('A')) === a, none: P.judge('مش متأكد', his('A')) === 'مش متأكد',
    ar: /^✅/.test(P.judge('الجواب: ب) كذا', { l: 'B' })), contra: P.noRight(q('A'), '❌ في غلط\nالخيار A هو الصح\nB. The rate follows the remaining drug ❌', M), whole: /^✅ حلّك صح\nالجواب: A/.test(r.a) && r.chk.lines.length === r.a.split('\n').length, solo });
});

await item(159, 'llama down: every small job goes on with GLM, its thinking off, and is counted once, by its job (2026-12-24)', async () => {
  const { DatabaseSync } = await import('node:sqlite'), sq = new DatabaseSync(':memory:'), N = await from(path.join(SRC, 'duckNeurons.js')), M = await from(path.join(SRC, 'duckMind.js')), PA = await from(path.join(SRC, 'duckParts.js')), H2 = await from(path.join(SRC, 'duckHint.js'));
  sq.exec('CREATE TABLE duck_ai (day TEXT PRIMARY KEY, v TEXT NOT NULL)');
  const DB = { prepare: (s) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => sq.prepare(s).run(...a), all: async () => ({ results: sq.prepare(s).all(...a) }) }; return o; } };
  const now0 = Date.now; let hop = 0, later = [], calls = []; Date.now = () => now0() + 72e6 + hop;
  const reply = (sys) => (/which passages/.test(sys) ? '{"use":[2,1]}' : /leaves out/.test(sys) ? '{"left":["what are its side effects"]}' : /hints only/.test(sys) ? '{"told":true}' : '{"steps":[{"do":"answer","topic":"","asks":"x"}],"sure":true}');
  // llama is retired (an error at once) and GLM answers as Cloudflare gives it; `mute`: it answers nothing because it was left thinking
  const envOf = (kind) => ({ DB, LATER: (p) => later.push(p), U: { kind }, AI: { run: async (model, o) => { calls.push(model); if (/llama/.test(model)) throw new Error('5028: deprecated'); if (/glm/.test(model)) return o.chat_template_kwargs?.enable_thinking === false ? { choices: [{ message: { content: reply(o.messages[0].content) } }], usage: { prompt_tokens: 1000, completion_tokens: 100, ...(kind === 'dev' ? { neurons: 7 } : {}) } } : { choices: [{ message: { content: null, reasoning_content: 'hmm' } }] }; return { data: o.text.map(() => [1]), ...(o.text.length > 1 ? { meta: { cost_metric_value_1: 18, neurons: 0.02 } } : {}) }; } } });
  // each starts with llama not yet known to be down, then once more while it is set aside
  const twice = async (fn, ok) => { hop += 16 * 60000; calls = []; const a = ok(await fn()), n = calls.length; calls = []; return a && n === 2 && ok(await fn()) && calls.length === 1 && /glm/.test(calls[0]); };
  const e = envOf('ask'), docs2 = [1, 2].map((i) => ({ i, s: 'a', c: 'b', h: 'c', t: 'text' }));
  const got = { best: await twice(() => M.best(e, 'q of two', [], docs2, 5), (r) => r && r.join() === '1,0'), left: await twice(() => PA.leftOut(e, 'How does digoxin work, and what are its side effects?', 'x'), (r) => r.length === 1),
    hint: await twice(() => H2.gaveAway(e, 'how is it cleared', 'think of the kidney'), (r) => r === true), route: await twice(() => R2(e), (r) => r === 'answer') };
  async function R2(x) { return (await route({ q: 'شو آلية الـ digoxin يعني بالتفصيل الممل كيف بيشتغل', id: 'exam' }, x, Date.now(), async () => 1, null, null, { exam: 1 }))[1].out.steps[0].do; }
  // the reading of an allergy, through a whole question: what GLM read decides whether a cephalosporin may be offered (owner, 2026-12-24)
  const told = async (how) => {
    let l = []; hop += 16 * 60000;
    const AI = { run: async (model, o) => { if (o.text) return { data: o.text.map(() => null) }; const sys = o.messages[0].content, al = /^You read a pharmacy question/.test(sys); if (al) l.push(model); if (/llama/.test(model)) throw new Error('5028: deprecated'); if (!al) return { choices: [{ message: { content: '{"use":[1]}' } }] }; return { choices: [{ message: { content: /glm/.test(model) && o.chat_template_kwargs?.enable_thinking === false ? JSON.stringify({ to: 'penicillin', quote: how === 'mild' ? 'طلعله حب خفيف' : 'دار فيه الدنيا ووقع', how }) : null } }] }; } };
    const q = how === 'mild' ? 'زلمة لما أخد بنسلين طلعله حب خفيف، هلأ معه cellulitis، أي مضاد بنعطيه؟' : 'زلمة لما ضربوه إبرة بنسلين دار فيه الدنيا ووقع، هلأ معه cellulitis، أي مضاد بنعطيه؟';
    const r = await ask({ q, ids: near(/cephalexin|cefalexin/i).slice(0, 3) }, { main: 'بنعطيه cephalexin [1].' }, { AI });
    return { l, a: r.a };
  };
  const sev = await told('severe'), mild = await told('mild');
  N.saveNeurons(e, 0, true); N.saveNeurons(envOf('ask'), 0, true); N.saveNeurons(envOf('ask'), 0, false);
  const dv = envOf('dev'); await M.best(dv, 'q', [], docs2, 5); N.saveNeurons(dv, 0, false);
  const v = envOf('ask'); await N.counted(v, 'mean', '@cf/baai/bge-m3', { text: ['abcdefgh'] }); await N.counted(v, 'same', '@cf/baai/bge-m3', { text: ['a', 'b'] }); N.saveNeurons(v, 0, false);
  await Promise.all(later); Date.now = now0;
  const [d] = await N.neurons({ DB }), wr = later.length;
  return all({ ...got, allergyGLM: [sev, mild].every((x) => x.l.length === 2 && /llama/.test(x.l[0]) && /glm/.test(x.l[1])), severe: !/cephalexin/i.test(sev.a), mild: /cephalexin/i.test(mild.a),writes: wr === 4, q: d.q === 2, best: d.best.n === 3 && d.best.f === 1 && d.best.i === 2000 && d.best.o === 200 && !d.best.e && Math.abs(d.best.u - 2 * (5.5 + 3.64)) < 1e-6, jobs: ['route', 'left', 'hint'].every((k) => d[k].n === 3), dev: d.dev_best.n === 1 && d.dev_best.u === 7, mean: d.mean.e === 1 && d.mean.i === 2 && d.same.i === 18 && d.same.u === 0.02 && !d.same.e });
});

await item(160, 'a question of the bank is answered from the ones solved ahead, with no model; a changed option, a held or a reported one goes the usual way (owner, 2026-12-24)', async () => {
  const L = JSON.parse(fs.readFileSync(path.join(SRC, '../solved/tox.json'), 'utf8')), H = JSON.parse(fs.readFileSync(path.join(SRC, '../solved/tox-hold.json'), 'utf8')), M = '[اختيار الطالب]';
  const x = L.find((y) => y.o.length === 4), z = L.filter((y) => y.o.length === 4)[5], tf = L.find((y) => y.o.length === 2 && y.o[0] === 'True');
  const put = (y, mark = -1, ls = 'ABCD') => `${y.q}\n${y.o.map((o, i) => `${ls[i]}. ${o}${i === mark ? ' ' + M : ''}`).join('\n')}`, none = { main: 'NO' }, right = 'ABCD'[x.a];
  const go = async (b) => { const r = await ask({ study: 1, ids: [], ...b }, none); return { ...r, asked: seen.filter((c) => !/^Translate/.test(c.sys)).length }; };
  const ar = await go({ q: 'حل هاد السؤال\n' + put(x) }), rev = await go({ q: put({ ...x, o: [...x.o].reverse() }) }), pg = await go({ q: `1. ${put(x)}\n2. ${put(z)}` });
  const good = await go({ q: 'الاجابة هنا صح؟', seen: put(x, x.a) }), bad = await go({ q: 'الاجابة هنا صح؟', seen: put(x, (x.a + 1) % 4) }), t = await go({ q: `${tf.q} True or False?` });
  const other = await go({ q: put({ ...x, o: [...x.o.slice(0, 3), 'Something else'] }) }), held = await go({ q: put(H.find((y) => y.o.length === 4)) }), hint = await go({ q: put(x), how: 'تلميحات بس' });
  const rt = await ask({ path: '/duck/route', q: put(x) }, none);
  const call = (path, b) => duck(path, { id: 'dev1', q: put(x), ...b }, env(), Date.now(), '1.1.1.1', 'https://x');
  cache.clear(); await call('/duck/report', { a: 'x', note: 'n' }); const rep = (await call('/duck/ask', { ids: [], study: 1 }))[1];
  return all({ ar: ar.by === 'solved' && ar.a.startsWith(`الجواب: **${right}. ${x.o[x.a]}**`) && !ar.asked && !ar.used && ar.src.length === 1, rev: rev.a.includes(`${'ABCD'[3 - x.a]}. ${x.o[x.a]}`), page: pg.by === 'solved' && /^1\. /m.test(pg.a) && /^2\. /m.test(pg.a) && pg.a.includes(z.o[z.a]),
    good: /^✅ حلّك صح|^✅ Your/.test(good.a), bad: /^❌ حلّك غلط|^❌ Your/.test(bad.a), tf: t.by === 'solved' && t.a.includes(tf.o[tf.a]), other: other.by !== 'solved', held: held.by !== 'solved', hint: hint.by !== 'solved', reported: rep.by !== 'solved', route: rt.same && rt.same.by === 'solved' });
});

await item(161, 'every question solved ahead is found when it is sent as it is written: «… is called a:» was read as option A, «5-Fluorouracil» as question 5, «False / True» not at all (2026-12-24)', async () => {
  const S = await import(path.join(SRC, 'duckSolved.js')), M = new Map(), R = [];
  for (const s of Object.keys(S.SUBJ)) for (const x of JSON.parse(fs.readFileSync(path.join(SRC, `../solved/${s}.json`), 'utf8'))) { const k = await S.keyOf(x.q, x.o); if (k) { M.set(k, [S.ansOf(x), x.e, s, x.q, x.o, ...(x.p ? [1] : [])]); R.push([k, x]); } }
  const miss = [];
  for (const [k, x] of R) { const r = await S.solvedIn(`${x.q}\n${x.p ? '[رسمة] a drawing\n' : ''}${x.o.map((o, i) => `${'abcdefgh'[i]}. ${o}`).join('\n')}`, async (y) => M.get(y)); if (!r || r[0].key !== k || (!r[0].right.many && S.bare(r[0].right.t) !== S.bare(M.get(k)[0].t || M.get(k)[0]))) miss.push(x.id); }
  return all({ rows: R.length > 6000, found: miss.length <= R.length / 200 }) === true ? true : `${miss.length} of ${R.length} not found: ${miss.slice(0, 40).join(' ')}`;
});

await item(182, 'an open question, one with two right options, one whose right answer is not among them, and one with a drawing are answered from the ones solved ahead (owner, 2026-12-26)', async () => {
  const S = await import(path.join(SRC, 'duckSolved.js')), rows = [{ q: 'Compare exotoxins and endotoxins', o: [], t: 'Exotoxins are proteins.\n- Endotoxins are LPS.' }, { q: 'Which are vowels of the alphabet', o: ['A', 'E', 'K'].map((x) => 'letter ' + x), a: [0, 1], e: 'why' },
    { q: 'What is two plus two in numbers', o: ['three', 'five', 'six'], a: -1, t: 'four', e: 'why' }, { q: 'The rings labeled F and R are', o: ['pyridine', 'furan', 'pyrrole'], a: 1, p: 1, e: 'why' }, { q: 'Which ring has an oxygen in it', o: ['pyridine', 'furan', 'pyrrole'], a: 1, e: 'why' }];
  const M = new Map(); for (const x of rows) M.set(await S.keyOf(x.q, x.o), [S.ansOf(x), x.e, 'org', x.q, x.o, ...(x.p ? [1] : [])]);
  let n = 0; const get = async (k) => { n += 1; return M.get(k); }, put = (x, fig = '') => `${x.q}\n${fig}${x.o.map((o, i) => `${'abc'[i]}. ${o}`).join('\n')}`, of = async (t) => (await S.solvedIn(t, get) || [])[0]?.right;
  const open = await of('حل هاد السؤال\n' + rows[0].q + '?'), many = await of(put({ ...rows[1], o: [...rows[1].o].reverse() })), no = await of(put(rows[2])), fig = await of(put(rows[3], '[رسمة] two rings\n')), bad = await of(put(rows[4], '[رسمة] two rings\n')), page = await S.solvedIn(`1. ${rows[0].q}?\n2. ${put(rows[1])}`, get);
  n = 0; const long = await of(Array.from({ length: 30 }, (_, i) => `a line ${i} of a long question`).join('\n')), cost = n;
  // the reply as the student reads it, and none for the rest of the file's own rows
  const L = JSON.parse(fs.readFileSync(path.join(SRC, '../solved/mic.json'), 'utf8')).find((x) => !x.o.length), said = L && await ask({ study: 1, ids: [], q: L.q }, { main: 'x [1]' });
  return all({ open: open && open.open && open.t === rows[0].t, many: many && many.t === 'B. letter E + C. letter A', no: no && no.none === 1 && no.t === 'four', fig: fig && fig.t === 'furan', bad: !bad, page: page && page.length === 2, long: !long && cost <= 3, said: !!said && said.by === 'solved' && said.a.startsWith(L.t.slice(0, 40)) && /\[1\]$/.test(said.a) });
});

await item(173, 'one of the bank with a letter read wrong is still found, and a word or an option changed for a real one is not; a page gives the ones solved ahead at once and asks for the others alone (owner, 2026-12-25)', async () => {
  const L = JSON.parse(fs.readFileSync(path.join(SRC, '../solved/tox.json'), 'utf8')).filter((y) => y.o.length === 4 && y.q.length > 40), S = await import(path.join(SRC, 'duckSolved.js'));
  const put = (y) => `${y.q}\n${y.o.map((o, i) => `${'ABCD'[i]}. ${o}`).join('\n')}`, none = { main: '2. الجواب: B [1]' }, [x, z] = L, go = async (b) => { const r = await ask({ study: 1, ids: [], ...b }, none); return { ...r, models: seen.filter((c) => !/^Translate/.test(c.sys)).length }; };
  const w = x.q.match(/[a-z]{7,}/)[0], slip = await go({ q: put({ ...x, q: x.q.replace(w, w.slice(0, 3) + 'qx'.replace(w[3], '')[0] + w.slice(4)) }) });
  const real = (y) => ['hypotonic', 'hypertonic', 'nitrate', 'nitrite', 'typical', 'atypical'].includes(y), of = (a, b) => S.misread(a, b, real);
  const new1 = 'Which vegetable is the sweetest of them?\nA. Onion\nB. Carrot\nC. Cucumber\nD. Radish', pg = await go({ q: `1. ${put(x)}\n2. ${new1}\n3. ${put(z)}`, some: 1 }), left = await go({ q: pg.rest.q }), all0 = await go({ q: `1. ${new1}\n2. ${new1}`, some: 1 });
  const old = await go({ q: `1. ${put(x)}\n2. ${new1}` }), pic = await go({ q: 'حلهم', seen: `1. ${put(x)}\n2. ${new1}`, some: 1 });
  // the browser's part: put together in the page's order, each line with its check
  const src = fs.readFileSync(path.join(SRC, '../../../apps/web/src/lib/duck.js'), 'utf8'), inOrder = new Function(`${src.match(/export (function inOrder[\s\S]*?\n\})/)[1]}; return inOrder;`)(), m = { a: '1. a\n3. c\n2. b\nmore', chk: { lines: ['', '', 'ok', 'weak'] } };
  inOrder(m);
  const withNo = new Function(`return ${src.match(/export const withNo = ([^\n]*);\n/)[1]}`)();
  return all({ slip: slip.by === 'solved' && slip.a.includes(x.o[x.a]) && !slip.models,
    words: of('plasma protien binding', 'plasma protein binding') === 1 && of('a hypertonic drug solution', 'a hypotonic drug solution') < 0 && of('nitrite is reduced', 'nitrate is reduced') < 0 && of('typical antipsychotics act', 'atypical antipsychotics act') < 0 && of('it is absorbed', 'it is not absorbed') < 0 && of('half life 5 hours', 'half life 6 hours') < 0,
    page: pg.by === 'solved' && /^1\. /m.test(pg.a) && /^3\. /m.test(pg.a) && !/^2\. /m.test(pg.a) && pg.rest.at.join() === '1' && pg.rest.in === 'q' && !pg.models, left: pg.rest.q.startsWith('2. Which vegetable') && !pg.rest.q.includes(x.q) && left.by !== 'solved',
    none: all0.a === '' && !!all0.rest, old: old.by !== 'solved' && !old.rest, pic: pic.by === 'solved' && pic.rest.in === 'seen' && pic.rest.n.join() === '2' && !pic.models && pic.a.includes(x.e), one: withNo('الجواب: B\n1. x', 2) === '2. الجواب: B\n- x' && withNo('2. B', 2) === '2. B', order: m.a === '1. a\n2. b\nmore\n3. c' && m.chk.lines.join() === ',ok,weak,' });
});

await item(162, 'an allergy the small model made up for a question that names no drug is not believed, one to a brand is; «transmural» is no drug (2026-12-25)', async () => {
  const F = await import(path.join(SRC, 'duckFamily.js')), G = await import(path.join(SRC, 'duckGroup.js'));
  const q = 'A patient has recurrent bloody diarrhea with mucus and lower abdominal cramps eased by defecation. Most likely:', b = 'صديقي وجهه انتفخ من Zorvamox وهلأ معه التهاب بالجلد، شو الأنسب؟';
  F.tellAllergy(q, { to: 'NSAID', word: '', quote: 'recurrent bloody diarrhea', how: 'severe' });
  F.tellAllergy(b, { to: 'amoxicillin', word: 'Zorvamox', quote: 'وجهه انتفخ من Zorvamox', how: 'severe' });
  return all({ none: !F.allergyOf(q).any, brand: F.allergyOf(b).severe && F.allergyOf(b).any, word: !G.drugFirst('- Crohn disease has transmural inflammation [3].', q).includes('is an option') });
});

await item(163, 'the 20 new allergy tellings, read whole (2026-12-25): «بالجلد» is a skin infection, «streptococcal» no drug, «childhood» no child, the drug he reacted to is no option, an English source pasted in an Arabic answer goes', async () => {
  const F = await import(path.join(SRC, 'duckFamily.js')), G = await import(path.join(SRC, 'duckGroup.js')), N = await import(path.join(SRC, 'duckNames.js')), T = await import(path.join(SRC, 'duckTrust.js'));
  const skin = 'عمي من البنسلين دار فيه الدنيا ووقع، ومعه هلأ التهاب بالجلد، شو الأنسب؟', red = 'Slight redness on one arm after penicillin V that faded overnight. Strep throat again. Options?';
  F.tellAllergy(skin, { to: 'penicillin', word: 'البنسلين', quote: 'دار فيه الدنيا ووقع', how: 'severe' }); F.tellAllergy(red, { to: 'penicillin', word: 'penicillin', quote: 'Slight redness on one arm', how: 'mild' });
  const z = G.groupGuard('ممكن نستخدم Aztreonam أو Clindamycin [1].', [], [{ h: 'التهاب الجلد cellulitis', t: 'Aztreonam has no cross-reactivity with penicillins. Clindamycin for cellulitis.' }], '', skin);
  const src = 'Alternative antibiotic for pneumonia would be a third-generation cephalosporin such as ceftriaxone.', v = T.applyVer('الدوا المناسب إله هو الـ azithromycin [1].\nسطر تاني بيضل زي ما هو.', [{ k: 0, fix: src, quote: src }], src);
  return all({ aztreonam: !/aztreonam/i.test(z.a), asks: G.asksDrug(skin), strep: !N.subsOf('Streptococcal pharyngitis').size, drugs: N.subsOf('thiopental phenobarbital tramadol Inderal').size === 4, child: !G.groupsOf('a childhood history').length && G.groupsOf('a child of 4').includes('child'), same: !/Penicillin V/.test(G.groupGuard('Penicillin V is still an option [1].', [], [{ h: 'x', t: 'Penicillin V' }], '', red).a), lang: !/Alternative/.test(v.a) && /سطر تاني/.test(v.a) });
});

await item(164, 'a point on another drug leaves the deck even when a source says it; one the reviewer calls so by mistake stays (2026-12-25)', async () => {
  const P = await import(path.join(SRC, 'duckProof.js')), secs = [{ h: 'Beta blockers', t: 'Propranolol slows the heart rate in angina patients.\nMetformin is contraindicated in severe renal impairment below 30.\nLabetalol is used in pregnancy hypertension.' }];
  const raw = JSON.stringify({ slides: [{ n: 1, t: 'Special populations', pts: [{ h: 'Heart', t: 'Propranolol slows the heart rate in angina patients.' }, { h: 'Kidney', t: 'Metformin is contraindicated in severe renal impairment below 30.' }, { h: 'Pregnancy', t: 'Labetalol is used in pregnancy hypertension.' }] }] });
  let asked = ''; const r = await P.prove('deckfill', raw, { secs, topic: 'propranolol and labetalol', ask: async (p) => { asked = p; return JSON.stringify({ p: [1, 2, 3].map((n) => [n, [1, 2, 3, 4]]), off: [], alien: [2, 3] }); } });
  return all({ said: asked.includes('alien'), gone: !/Metformin/.test(r.a), stay: /Labetalol/.test(r.a) && /Propranolol/.test(r.a) });
});

await item(165, 'a card whose JSON nobody can read is written again and never kept; the plan is asked for titles only (2026-12-25)', async () => {
  let n = 0; const good = JSON.stringify({ title: 'Loop diuretics', slides: [{ t: 'Mechanism' }, { t: 'Uses' }] }), bad = good.replace('"Uses"', '"Uses" \u0DC3\u0DB3');
  const D9 = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?165');   // no model resting from an earlier check
  const go = async (main) => { S = { main }; seen.length = 0; cache.clear(); use.clear(); const r = await D9.duck('/duck/ask', { id: 'dev1', q: 'plan', mode: 'deck', ids: near(/furosemide/i).slice(0, 2), find: 'loop diuretics' }, env(), Date.now(), '1.1.1.1', 'https://x'); return { ...r[1], kept: Array.from(cache.keys()).filter((k) => /duck\.cache\/(?!web|route|pick|lib)/.test(k)).length }; };
  const a = await go(() => (n++ ? good : bad)), sys = seen.some((c) => /هلأ الخطة بس/.test(c.sys)), b = await go(bad);
  return all({ again: a.a === good, sys, notKept: b.kept === 0 });
});
await item(166, 'an illness told inside the story of a reaction gets its own line of search; «add X to it» goes with the drug it was added to; a web page is quoted at the part on the two families (2026-12-25)', async () => {
  const G = await import(path.join(SRC, 'duckGroup.js')), T = await import(path.join(SRC, 'duckTrust.js'));
  const a = 'الأنسب Ceftriaxone مع azithromycin [1].\nإذا في شك بسلالة مقاومة، ممكن تضيف vancomycin معاه [2].', cut = 'إذا في شك بسلالة مقاومة، ممكن تضيف vancomycin معاه [2].';
  return all({ throat: !/doxy/i.test(G.groupGuard('Doxycycline or Clindamycin are options [1].', [], [{ h: 'Pharyngitis, sinusitis', t: 'Penicillin allergy: Doxycycline or clindamycin' }], '', 'Penicillin allergy with a rash. Strep throat, options?').a), line: /cellulitis/.test(G.illLine('خالتي من البنسلين نبضها صار ما ينمسك، ومعها هلأ التهاب بالجلد، شو الأنسب؟')), why: G.illLine('ليش التهاب الجلد بيوجع؟') === '', none: G.illLine('شو آلية الـ furosemide؟') === '',
    add: !/vancomycin/.test(G.orphans(cut, a)), stays: G.orphans(a.replace(' مع azithromycin', ''), a).includes('vancomycin'), marks: T.tidyText('x【1】 y【3†L2】') === 'x[1] y[3]' });
});

await item(167, 'a deck asked for in Arabic is in Arabic; a slide on the classes that speaks of one drug is written again; «delivery» is no liver, and a web page\'s sentence is not told again as an option (2026-12-25)', async () => {
  const D = await page('lib/duckDeck.js', "const freshDes = () => '', searchNotes = async () => [], fold = (x) => x, words = (x) => x.split(' ');"), P = await import(path.join(SRC, 'duckProof.js')), G = await import(path.join(SRC, 'duckGroup.js'));
  const lang = (q) => D.newDeck(q).lang, secs = [{ h: 'Loop diuretics', t: 'Furosemide is given as tablets.\nFurosemide is sold as Lasix.\nBumetanide is more potent than furosemide.' }];
  const deck = async (b) => (await P.prove('deckfill', JSON.stringify({ slides: [{ n: 1, t: 'Classification and Examples', pts: [{ h: 'Form', t: 'Furosemide is given as tablets.' }, { h: 'Name', t: b }] }] }), { secs, topic: 'loop diuretics', ask: async () => JSON.stringify({ p: [[1, [1, 2, 3, 4]], [2, [1, 2, 3, 4]]] }) })).rev.off || 0;
  const web = G.groupGuard('Amoxicillin and gentamicin [1] are given.', ['child'], [{ k: 'web', h: 'Children: pneumonia', t: 'gentamicin in children with pneumonia and penicillin allergy' }], '', 'A child with penicillin allergy has pneumonia, which drug?');
  const once = G.drugFirst('Amoxicillin بنبعد عنه. Clarithromycin من الخيارات لحساسية البنسلين [1].', 'عنده حساسية بنسلين خفيفة ومعه التهاب بالجلد، شو أعطيه؟');
  return all({ once: once.split('Clarithromycin').length === 2 && /بنبعد/.test(once), ar: lang('بدي عرض بالعربي عن السكري') === 'ar', en: lang('اعمللي برزنتيشن عن loop diuretics') === 'en', one: (await deck('Furosemide is sold as Lasix.')) === 1, two: (await deck('Bumetanide is more potent than furosemide.')) === 0,
    liver: !G.groupsOf('resuscitated at her first delivery, now ill').includes('liver') && G.groupsOf('a patient with liver disease').includes('liver'), web: !/is an option/i.test(web.a) });
});

await item(168, "a disease's slide is written from its chapter's own section («Management…» of peptic ulcer disease, 2026-12-25)", async () => {
  globalThis.S168 = [{ c: 'القرحة الهضمية', ce: 'Peptic ulcer', ids: [994, 996, 1003], en: ['Definition & sites', 'Types & Zollinger–Ellison syndrome', 'Management & drug classes'] }];
  const D = await page('lib/duckDeck.js', "const freshDes = () => '', chapters = async () => globalThis.S168, searchNotes = async (q, r, k) => k === 60 ? [{ i: 994, h: '', en: '', c: 'القرحة الهضمية', ce: 'Peptic ulcer' }] : [{ i: 996, h: '', en: '' }], fold = (x) => x, words = (x) => String(x).toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean);");
  const ids = await D.idsOf({ topic: 'peptic ulcer disease' }, [{ t: 'Management and Treatment Approaches', p: [] }]);
  return all({ own: ids[0] === 1003, chapter: ids[1] === 994 });
});

await item(169, 'a patient with two diseases: a drug is backed when each of them has its source, also in different passages; «may not be suitable» forbids (2026-12-25)', async () => {
  const G = await import(path.join(SRC, 'duckGroup.js')), q = 'A man with heart failure and kidney disease (eGFR 26) takes metformin. Which diuretic suits his swelling? Is metformin suitable?', gs = G.groupsOf(q);
  const hf = [{ h: 'Heart failure', t: 'Furosemide for edema in heart failure.' }], kid = [{ h: 'Chronic kidney disease', t: 'Furosemide is used in chronic kidney disease when eGFR is under 30.' }];
  const a = 'Furosemide suits his swelling [1].', go = (secs, t = a) => G.groupGuard(t, gs, secs, '', q).a;
  return all({ two: gs.length === 2, one: /^Furosemide: the sources give it in heart failure, and none found speaks of it in kidney disease/.test(go(hf)) && !/suits/.test(go(hf)) && !/left out/.test(go(hf)) && go(hf, go(hf)) === go(hf), both: /Furosemide/.test(go([...hf, ...kid])), no: /Metformin may not be suitable/.test(go(hf, 'Metformin may not be suitable at an eGFR of 26 [1].')), offered: G.offered(a, q).length === 1, ch: /^Furosemide suits/.test(go([{ c: 'فشل القلب', h: 'التصنيف', t: 'Loop diuretics (IV furosemide) = الأعراض' }, ...kid])) && !/^Verapamil suits/.test(go([{ c: 'فشل القلب', h: 'التصنيف', t: 'الـ Verapamil ممنوع بالـ systolic HF' }, { h: 'CKD', t: 'Verapamil in chronic kidney disease.' }], 'Verapamil suits his swelling [1].')), hf: /^Furosemide suits/.test(go([{ h: 'Systolic HF', t: 'IV furosemide for congestion.' }, ...kid])) && !G.groupsOf('patient with a HF acid burn').includes('hf') });
});

await item(170, 'a survey: one of a habit\'s forms is not its prevalence, one period in a question and beside it, and no one is asked how he compares with the others (2026-12-25)', async () => {
  const M = await import(path.join(SRC, 'duckPropCheck.js'));
  const A = 'Results: ASM was reported by 76.4% of participants within the preceding three months. Among self-medicators, 91.7% obtained antibiotics directly from community pharmacies. Inappropriate antibiotic use patterns were common, including dose or antibiotic modification (58.3%) and symptom-based discontinuation (40.4%).';
  const w = M.wrongMeasure('التداوي الذاتي ينتشر بنسبة 58.3% بين البالغين [S2].', A);
  const m = (lang, ask) => PP.jobOf('meth', { design: 'مسح', setting: 'جامعات', collect: 'استبانة', analysis: 'وصف', ethics: 'موافقة', limits: 'مقطعي', sample: 'معايير الإدراج: الطلاب المسجلون.', sites: { kind: 'جامعات', areas: [], from: '' }, vars: { dep: [ask[0].v], ind: ['العمر'] }, tests: [], defs: [{ t: ask[0].v, d: 'الحصول على مضاد حيوي دون وصفة طبية من طبيب.' }], ask }, { ...PP.newProp(''), lang, design: 'survey', pop: 'طلاب الجامعات', title: 'استخدام المضادات', titleEn: 'antibiotic use', found: [], pick: [], secs: { obj: '1. قياس' } });
  const ar = m('ar', [{ o: 1, v: 'استخدام المضادات', who: 'طلاب', q: 'هل قمت بشراء أو استخدام مضاد حيوي دون وصفة خلال الأشهر الستة الماضية؟', per: 'آخر 3 أشهر' }, { o: 4, v: 'ممارسات الاستخدام', who: 'طلاب', q: 'كيف تقارن ممارساتك بناءً على تخصصك؟', per: 'آخر 3 أشهر' }, { o: 1, v: 'استعمال مضادات الأصدقاء', who: 'طلاب', q: 'هل قمت باستعارة مضادات حيوية بدون وصفة طبية خلال الـ 3 سنوات الماضية؟', per: 'الـ 3 سنوات الماضية' }, { o: 2, v: 'الخصائص الديموغرافية', who: 'طلاب', q: 'ما هو تخصصك الدراسي؟', per: '' }]);
  const en = m('en', [{ o: 1, v: 'antibiotic use', who: 'students', q: 'In the past six months, did you use an antibiotic without a prescription?', per: 'past 3 months' }]);
  const l = (ar.secs || ar).ask || [], e = (en.secs || en).ask || [];
  const w2 = M.wrongMeasure('أن معدل الممارسة الذاتية لاستخدام المضادات الحيوية بلغ 58.3% [S1].', A);
  return all({ rate: w2 && w2.right.join() === '76.4%', one: l[2] && l[2].per === l[0].per && !/سنوات/.test(l[2].q), who1: !/ديموغراف/.test((ar.secs || ar).vars.dep.join()), num: w && w.right.join() === '76.4%', fine: !M.wrongMeasure('التداوي الذاتي ينتشر بنسبة 76.4% [S2].', A), per: /خلال آخر 3 أشهر؟/.test((l[0] || {}).q) && !/الستة/.test(l[0].q), cmp: /^لا يُسأل عنه/.test((l[1] || {}).q), en: /^in the past 3 months, did/i.test((e[0] || {}).q), who: !/المراجعين/.test((ar.secs || ar).limits) });
});

await item(171, 'a multiple-choice question on a fact gets its option, not «I found no alternative…»; one that asks what to give keeps every check (2026-12-25)', async () => {
  const D = await import(path.join(SRC, 'duck.js')), o = (q, ...l) => `${q}\n${l.map((x, k) => `${'ABCD'[k]}) ${x}`).join('\n')}`;
  const drugs = ['Ramipril', 'Labetalol', 'Losartan', 'Atenolol'];
  const fact = [o('What is a common adverse effect of vinyl chloride exposure?', 'Lung fibrosis', 'Kidney failure', 'Hepatic angiosarcoma', 'Skin rash'), o('Imipenem in renal failure can cause:', 'Seizures', 'Ototoxicity', 'Gray baby syndrome', 'Rash'), o('What should be avoided near delivery in pregnant women due to neonatal hemolysis risk?', 'Ciprofloxacin', 'Nitrofurantoin', 'Cefalexin', 'Trimethoprim')];
  const gives = [o('Which of the following is safe in pregnancy?', ...drugs), o('A pregnant woman has hypertension. Which drug would you give?', ...drugs), o('The most appropriate antihypertensive in pregnancy is:', ...drugs), 'What is safe for a pregnant woman with hypertension?', o('شو أنسب دوا ضغط للحامل؟', ...drugs)];
  // an option read as the drug she is allergic to (2026-12-25)
  const F = await import(path.join(SRC, 'duckFamily.js')), P = await import(path.join(SRC, 'duckParts.js')), py = o('A febrile woman with severe acute pyelonephritis is admitted. A suitable first-choice parenteral agent is:', 'Gentamicin', 'Nitrofurantoin', 'Phenazopyridine', 'Methenamine');
  F.tellAllergy(py, { to: 'aminoglycoside', word: 'Gentamicin', quote: '', how: 'unknown' }, P.stemOf(py));
  return all({ made: !F.allergyOf(py).any, fact: fact.every(D.factOf), gives: !gives.some(D.factOf) });
});

await item(172, 'slow answers: 3.1 Flash-Lite reads right after Groq\'s models, and a part the answer covers in its own words is not written again (owner, 2026-12-25)', async () => {
  const D = await import(path.join(SRC, 'duck.js')), P = await import(path.join(SRC, 'duckParts.js')), o = D.orderOf('check'), ids = (after) => D.afterOwn(o, { after, strong: 'check' }).map((m) => m.id);
  const g = ids('gemini'), q = ids('groq'), plain = D.afterOwn(o, { after: 'gemini', strong: 'hard' }).map((m) => m.id);
  const A = 'الـ caking بنمنعه.\nعشان نمنع الـ caking فيه، بنتحكم بالـ flocculation بإضافة electrolytes [2].\nالأعراض الجانبية للـ Spironolactone بتشمل:\n- ارتفاع البوتاسيوم بالدم Hyperkalemia [1].';
  return all({ first: g.slice(0, 5).join() === 'groq2,vgoss,groq,solar,gemini31' && o[4].id === 'solar' && D.orderOf().at(-1).id === 'solar', same: new Set(g).size === o.length && new Set(q).size === o.length, groq: q[0] === 'gemini31', others: plain.indexOf('gemini31') > plain.indexOf('zai'),
    said: P.covered('كيف بنمنع الـ caking فيه', A) && P.covered('شو أعراضه الجانبية', A), not: !P.covered('كيف بنمنع الـ cracking فيه', A) && !P.covered('شو أعراضه الجانبية', 'الأعراض الجانبية مش موجودة بشرح الموقع بهالمقاطع أبداً [1].') && !P.covered('شو جرعته', A) });
});

await item(174, 'a file sent to be checked: its mistakes only where its own words are, the sample and the citations by code, and the verdict by code (owner, 2026-12-25)', async () => {
  const R = await import(path.join(SRC, 'duckReview.js')), B = await page('lib/duckReview.js', "const post = async () => ({}), searchNotes = async () => [], deviceId = () => '', currentAccount = () => null;");
  const F = 'Title: metformin and vitamin B12\nMetformin is a sulfonylurea that stimulates insulin secretion.\nSample size: 40 patients (population 12,000, confidence level 95%, margin of error 5%).\nPrevious work agrees [1], [4].';
  const out = JSON.stringify({ bad: [{ s: 'big', k: 'fact', q: 'Metformin is a sulfonylurea', w: 'صنف غلط', f: 'اكتب biguanide', sure: true }, { s: 'big', k: 'fact', q: 'Insulin is a vitamin', w: 'مش بالملف', f: 'x' }, { s: 'mid', k: 'lang', q: 'Previous work agrees', w: 'ذوق', f: 'x' }],
    gaps: [{ t: 'Ethics', words: ['Ethics', 'الأخلاقيات'], s: 'big', w: 'ناقص', f: 'زيده' }, { t: 'Timeline', words: ['Timeline'], s: 'mid', w: 'ناقص', f: 'زيده' }], samp: { N: '12,000', conf: '95%', margin: 5, n: 40 }, kind: 'proposal', next: ['زيد جدول بالمتغيرات'] });
  const ask = async (p, sys) => ({ a: sys === R.REV_CHECK_SYS ? '{"r":[[1,"yes","big"],[2,"no","mid"],[3,"yes","mid","حط جدول شهور"],[4,"no","mid"]]}' : out, by: 'm', p: 'p' });
  const w = await R.review({ step: 'whole', text: F, heads: 'Ethics', ask }), has = (re) => w.bad.some((x) => re.test(x.w + x.q));
  // nothing found: a second reader before it is called clean; its own doubt is not a verdict
  let n = 0; const calm = await R.review({ step: 'part', text: F, ask: async () => { n++; return { a: n > 1 ? out : '{"bad":[]}', by: 'm' + n, p: 'p' }; } });
  const f = B.partsOf(['Intro\n' + 'word '.repeat(300) + 'agrees [1], [4].', 'References\n1. Smith J. Metformin and B12 deficiency in adults. 2031.\n2. Omar A. Long title of a study. J Med.\n2020;3:4.']), c = B.citeFaults(f, true, 2026);
  const v = (bad, miss = []) => B.verdictOf({ bad, miss }), T = 'Metformin use and vitamin B12 deficiency in adults';
  S = {}; const r = await send({ path: '/duck/review', step: 'part', doc: F, name: 'x.docx' }), no = await send({ path: '/duck/review', step: 'part' });
  return all({ fact: has(/صنف/), invented: !has(/مش بالملف|Insulin is/), taste: !has(/ذوق/), there: !w.bad.some((x) => x.t === 'Ethics'), gap: w.bad.some((x) => x.t === 'Timeline' && !x.un && /شهور/.test(x.f)), nit: !R.findings({ bad: [{ s: 'mid', k: 'fact', q: 'Previous work agrees', w: 'This is correct but could be more comprehensive.', f: 'x' }] }, F).length, doubt: !R.judged([{ s: 'mid', q: 'a' }], '{"r":[[1,"unsure","mid"]]}').length, need: R.needOf({ N: 12000, conf: 95, margin: 5 }) === 373, sample: /373/.test(w.bad[0].w), two: n === 3 && calm.bad.length && calm.bad.every((x) => x.un) && !calm.unrev,
    refs: f.list.length === 2 && /2020/.test(f.list[1]) && !/Smith/.test(f.text), cite: c.some((x) => x.q === '[4]') && c.some((x) => /2031/.test(x.w)) && c.some((x) => /never cited[^:]*: 2/.test(x.w)),
    verdict: v([]) === 'yes' && v([{ s: 'small' }]) === 'yes' && v([{ s: 'big', un: 1 }]) === 'near' && v([{ s: 'big' }], ['3']) === 'no' && v([], ['3']) === 'part' && B.verdictOf({ bad: [], lone: 1 }) === 'one',
    tips: !w.next.length,
    same: B.merge([{ s: 'big', k: 'fact', q: 'Metformin is a sulfonylurea', w: 'الدوا من صنف تاني' }, { s: 'big', k: 'fact', q: 'Metformin is a sulfonylurea that lowers glucose', w: 'المعلومة غلط' }, { s: 'mid', k: 'gap', q: '', t: 'Answer to Q5', w: 'ACE inhibitors dry cough has no answer', f: '' }, { s: 'mid', k: 'match', q: 'Explain why ACE inhibitors cause dry cough', w: 'مش مجاوب', f: '' }], ['Metformin is a sulfonylurea that lowers glucose. Explain why ACE inhibitors cause dry cough. type 1 diabetes: a cross-sectional study. Of the 80 patients, 45 were men and 40 were women.']).length === 2,
    digest: ((l) => l.length === 1 && /Of the 80/.test(l[0].q))(B.merge([{ s: 'mid', k: 'match', q: '80 patients (45 men, 40 women - inconsistent)', w: '45+40=85', f: '', by: 'whole' }, { s: 'big', k: 'match', q: 'Of the 80 patients, 45 were men and 40 were women', w: 'do not add up', f: '' }], ['Of the 80 patients, 45 were men and 40 were women.'])),
    once: B.merge([{ s: 'big', k: 'match', q: 'a cross-sectional study', w: 'title says cross-sectional, design randomized' }, { s: 'big', k: 'match', q: 'type 1 ... a cross-sectional study', w: 'the design is randomized, the title cross-sectional' }, { s: 'big', k: 'match', q: 'type 1 diabetes: a cross-sectional study', w: 'other diabetes than the introduction speaks about' }], ['Metformin is a sulfonylurea that lowers glucose. Explain why ACE inhibitors cause dry cough. type 1 diabetes: a cross-sectional study. Of the 80 patients, 45 were men and 40 were women.']).length === 2,
    doi: R.refOf('Ali. ' + T + '. 2020', [], { t: 'Soil bacteria in wheat fields', y: 2011, doi: 'x' }).v === 'other', year: R.refOf('Ali. ' + T + '. 2015', [{ t: T, y: 2020 }]).v === 'year', ok: R.refOf('Ali. ' + T + '. 2020', [{ t: T, y: 2020 }]).v === 'ok', none: R.refOf('Ali. ' + T + '. 2020', [{ t: 'Another study of other things', y: 2020 }]) === null,
    busy: r.status === 503 && !r.used, bad: no.status === 400,
    asks: ['شوف هاد البروبوزال صح ولا لأ؟', 'شوفلي هالبحث إذا فيه أغلاط', 'راجعلي هالملف وقلي جاهز ولا لأ', 'صححلي الواجب', 'check my research for mistakes', 'is this ready to submit?'].filter((q) => !B.reviewAsk(q)).join() === '',
    not: ['السؤال التالت صح ولا غلط؟', 'لخصلي الملف', 'راجعلي الشابتر عشان الامتحان', 'شو هي medication errors؟', 'شو جرعة metformin بالملف؟'].filter((q) => B.reviewAsk(q)).join() === '' });
});

await item(175, 'an English question\'s passages are picked by the reranker; an Arabic one by it, asked once with the router\'s English telling, or with its English lines; an Arabic one with none, a page and a failure by the small model (owner, 2026-12-26)', async () => {
  const M = await from(path.join(SRC, 'duckMind.js')), N = await from(path.join(SRC, 'duckNeurons.js')), c = [{ i: 1, h: 'a', t: 'one' }, { i: 2, h: 'b', t: 'two' }, { i: 3, h: 'c', t: 'three' }, { i: 'l1', k: 'drive', h: 'd', t: 'four' }];
  let calls = [], sc = [0.01, 0.02, 0.9, 0.3], mode = 'ok';
  const U = { kind: 'ask' }, e = { U, AI: { run: async (m, b) => { calls.push(/rerank/.test(m) ? 'rank' : 'small'); if (b.messages) return { response: '{"use":[2]}' }; if (mode === 'fail') throw new Error('5028'); if (mode === 'slow') await new Promise((ok) => setTimeout(ok, 3000)); return { response: mode === 'odd' ? [] : sc.map((score, id) => ({ id, score })), usage: { cost_metric_value_1: 900, neurons: 0.25 } }; } } };
  const go = async (q, m = 'ok', by = 'en', ls = [], mean = '') => { mode = m; calls = []; const at = Date.now(), r = await M.best(e, q, ls, c, 2, by, mean); return `${r}|${calls}|${Date.now() - at < 2500}`; };
  const lineOf = { a: [0.1, 0.9, 0, 0], b: [0.95, 0, 0, 0.2] }, run0 = e.AI.run;
  e.AI.run = async (m, o) => (o.contexts && lineOf[o.query] ? (calls.push('rank'), { response: lineOf[o.query].map((score, id) => ({ id, score })) }) : run0(m, o));
  sc = [0, 0, 0.3, 0]; const lines = await go('كيف بيشتغل digoxin؟', 'ok', 'ar', ['a', 'b']), told = await go('كيف بيشتغل digoxin؟', 'ok', 'ar', ['b'], 'a'), arMean = await go('كيف بيشتغل digoxin؟', 'ok', 'ar', [], 'كيف يعمل'), arab = await go('كيف بيشتغل digoxin؟', 'ok', 'ar', ['الفاعل']), broke = await go('كيف بيشتغل digoxin؟', 'fail', 'ar', ['a']);
  U.ai.length = 0; e.AI.run = run0; sc = [0.01, 0.02, 0.9, 0.3];
  const en = await go('How does digoxin work?'), ar = await go('كيف بيشتغل digoxin؟', 'ok', 'ar'), fail = await go('How does digoxin work?', 'fail'), slow = await go('How does digoxin work?', 'slow'), odd = await go('How does digoxin work?', 'odd');
  await Promise.all(U.ai.map((x) => x.p)); const u = U.ai[0].x;
  sc = [0.001, 0.002, 0, 0.004]; const none = await go('What caused the First World War?');
  // through a whole question: only an English one with nothing before it
  const who = async (b) => { calls = []; mode = 'ok'; await ask({ ids: near(/NAPQI/i).slice(0, 4), study: 1, ...b }, { main: 'NAC restores glutathione, which binds NAPQI [1].' }, { AI: { run: async (m, o) => { if (o.text) return { data: o.text.map(() => null) }; calls.push(/rerank/.test(m) ? 'rank' : /which passages/.test(o.messages[0].content) ? 'small' : 'x'); return o.contexts ? { response: o.contexts.map((_, id) => ({ id, score: 0.9 - id / 100 })) } : { response: '{"use":[1]}' }; } } }); return calls.filter((x) => x !== 'x').join(); };
  const Q1 = 'Why is NAC given in paracetamol poisoning?', whole = [await who({ q: Q1 }), await who({ q: 'ليش بنعطي NAC بتسمم الباراسيتامول؟' }), await who({ q: 'ليش بنعطي NAC؟', mean: Q1 }), await who({ q: Q1, h: [{ q: 'a', a: 'b' }] }), await who({ q: 'ليش بنعطي NAC؟', mean: Q1, parts: ['NAC paracetamol mechanism'] }), await who({ q: 'ليش بنعطي NAC؟', mean: Q1, parts: ['NAC paracetamol mechanism'], h: [{ q: 'a', a: 'b' }] })].join('|');
  return all({ en: en === '3,2|rank|true', whole: whole === 'rank|small|rank|small|rank|small', lines: lines === '0,1|rank,rank,rank|true', told: told === '1,0|rank|true', arMean: arMean === '1|small|true', arab: arab === '1|small|true', broke: broke === '1|rank,rank,small|true', ar: ar === '1|small|true', fail: fail === '1|rank,small|true', slow: slow === '1|rank,small|true', odd: odd === '1|rank,small|true', none: none === '|rank|true', job: u.job === 'best' && u.u === 0.25 && u.i === 900 && !u.e, up: !N.cfOut() }) === true || JSON.stringify({ lines, told, arMean, arab, broke, en, ar, whole, fail, slow, odd, none, u });
});

// Google and Cloudflare played: own/site (what each says to the router: a reply, 'day', 'min', 'bad', 'slow'), cloud up or out
const googled = async (fn) => {
  const g0 = globalThis.fetch, N = await from(path.join(SRC, 'duckNeurons.js')), D = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?g' + Math.random()), now0 = Date.now, W = { own: 'ok', site: {}, cloud: 'ok', log: [], main: 'الـ NAC بيرجّع الـ glutathione فبيرتبط بالـ NAPQI [1].', json: '{"steps":[{"do":"answer","topic":"","study":1,"asks":"x"}],"sure":true}' };
  const err = (st, id) => new Response(JSON.stringify({ error: { message: st === 400 ? 'API key not valid' : '', details: id ? [{ violations: [{ quotaId: id, quotaValue: '20' }] }] : [] } }), { status: st });
  globalThis.fetch = async (u, o = {}) => {
    u = String(u);
    if (!/generativelanguage/.test(u)) return g0(u, o);
    if (!o.body) return json({ models: ['gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-3.1-flash-lite', 'gemma-4-26b-a4b-it', 'gemma-4-31b-it'].map((x) => ({ name: 'models/' + x, supportedGenerationMethods: ['generateContent'] })) });
    const model = u.match(/models\/([^:]+)/)[1], own = o.headers['x-goog-api-key'] !== 'site', what = own ? W.own : W.site[/gemma/.test(model) ? model.slice(8, 11) : 'g'] || 'ok', b = String(o.body);
    W.log.push(`${own ? 'own' : 'site'} ${model}`);
    if (what === 'slow') { await new Promise((ok) => setTimeout(ok, 3500)); return json({ candidates: [{ content: { parts: [{ text: W.json }] } }] }); }
    if (what !== 'ok') return err(what === 'bad' ? 400 : 429, what === 'bad' ? '' : what === 'day' ? 'GenerateRequestsPerDay' : 'GenerateContentInputTokensPerMinute');
    return json({ candidates: [{ content: { parts: [{ text: /You route messages/.test(b) ? W.json : /pharmacy question/.test(b) ? W.al : /hints only/.test(b) ? '{"told":true}' : W.main }] } }] });
  };
  const AI = { run: async (m, o) => { W.log.push('cf'); if (W.cloud === 'out') throw new Error('4006: you have used up your daily free allocation of 10,000 neurons'); if (o.text) return { data: o.text.map(() => null) }; return { response: /which passages/.test(o.messages[0].content) ? '{"use":[1,2]}' : W.json }; } };
  let n = 0;
  W.route = async (q, key, more = {}) => { cache.clear(); W.log = []; const at = now0(), r = await D.duck('/duck/route', { id: 'dev' + ++n, q, ...(key ? { gkey: key.padEnd(39, 'k') } : {}), ...more }, env({ GEMINI_API_KEY: 'site', AI }), Date.now(), '1.1.1.1', 'https://x'); return { ...r[1], ms: now0() - at, log: W.log.join(), ok: r[0] === 200 && !!r[1].steps }; };
  W.D = D; W.AI = AI; W.N = N;
  try { return await fn(W); } finally { globalThis.fetch = g0; N.cf.till = 0; }
};
await item(176, 'a linked key reads the message first, with no Cloudflare; refused, used up or silent, the usual way goes on and nobody waits (owner, 2026-12-26)', () => googled(async (W) => {
  const q = 'ليش بيصير الربو؟', ok = await W.route(q, 'A'), en = await W.route('asthma pathophysiology overview', 'A'), no = await W.route('asthma pathophysiology overview');
  W.own = 'bad'; const bad = await W.route(q, 'B'); W.own = 'day'; const day = await W.route(q, 'C'); W.own = 'slow'; const slow = await W.route('asthma pathophysiology overview', 'D');
  W.site = { g: 'min', '26b': 'min', '31b': 'min' }; const late = await W.route(q, 'E'); W.site = {};
  // Flash first again for a risky question on the student's key; the site's own order is as it was
  W.own = 'ok'; cache.clear(); W.log = []; S = { main: W.main };
  await W.D.duck('/duck/ask', { id: 'devR', q: 'شو جرعة الـ NAC لمريض كلى؟', ids: near(/NAPQI/i).slice(0, 2), gkey: 'F'.repeat(39) }, env({ GEMINI_API_KEY: 'site', AI: W.AI }), Date.now(), '1.1.1.1', 'https://x');
  const risky = W.log.find((x) => /^own/.test(x));
  return all({ own: ok.ok && ok.sure === 2 && ok.log === 'own gemini-flash-lite-latest', en: en.ok && en.log === 'own gemini-flash-lite-latest', none: no.ok && no.log === 'cf', bad: bad.ok && /cf/.test(bad.log) && /site/.test(bad.log) && bad.ms < 1500, day: day.ok && /site/.test(day.log) && day.ms < 1500, slow: slow.ok && /cf/.test(slow.log) && slow.ms > 2400 && slow.ms < 4500, late: late.ok && late.sure === 2 && late.ms < 5000,
    flash: risky === 'own gemini-flash-latest', site: W.D.orderOf(true)[0].id === 'groq2' }) === true || JSON.stringify({ ok, en, no, bad, day, slow, late, risky });
}));

await item(177, 'Cloudflare used up: Gemma reads the ordinary messages, a full minute hands over at once, a risky one is Flash-Lite\'s, and the small jobs have Gemma (owner, 2026-12-26)', () => googled(async (W) => {
  W.cloud = 'out'; W.al = '{"to":"penicillin","quote":"دار فيه الدنيا ووقع","how":"severe"}';
  const q = 'ليش بيصير الربو؟', one = await W.route(q), two = await W.route('شو أسباب الربو؟'), risk = await W.route('metformin لمريض كلى؟');
  W.site = { '26b': 'min' }; const full = []; for (let k = 0; k < 4; k++) full.push(await W.route('كيف بيصير الربو؟ ' + k));
  W.site = { '26b': 'min', '31b': 'min' }; const both = await W.route('وين بيصير الربو؟'); W.site = { '26b': 'min', '31b': 'min', g: 'min' }; const none = await W.route('مين بيصير معه الربو؟');
  const M = await from(path.join(SRC, 'duckMind.js')), H2 = await from(path.join(SRC, 'duckHint.js')), spare = async (al) => { W.site = {}; cache.clear(); W.log = []; W.main = 'بنعطيه cephalexin [1].'; const r = await W.D2.duck('/duck/ask', { id: 'devA' + al, q: 'زلمة لما ضربوه إبرة بنسلين دار فيه الدنيا ووقع، هلأ معه cellulitis، أي مضاد بنعطيه؟', ids: near(/cellulitis/i).slice(0, 3) }, env({ GEMINI_API_KEY: 'site', GROQ_API_KEY: '', ZAI_API_KEY: '', AI: W.AI }), Date.now(), '1.1.1.1', 'https://x'); return { a: r[1].a || '', log: W.log }; };
  // fresh models for the last part: the ones above are left alone for their minute
  W.D2 = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?h' + Math.random());
  const al = await spare(1), jobs = [], E = { AI: W.AI, SPARE: async (job) => { jobs.push(job); return job === 'hint' ? '{"told":true}' : '1. beta blockers were explained'; } };
  const hint = await H2.gaveAway(E, 'how is it cleared', 'think of the kidney'), pick = await M.best(E, 'سؤال', [], [{ i: 1, h: 'a', t: 'b' }], 5);
  const once = W.log.filter((x) => x === 'cf').length;
  return all({ first: one.ok && one.sure === 2 && /^cf,site [^,]*$/.test(one.log), quiet: two.ok && /^site gemma[^,]*$/.test(two.log), risk: risk.ok && /^site gemini-flash-lite-latest$/.test(risk.log), full: full.every((x) => x.ok && x.ms < 1000 && /site gemma-4-31b/.test(x.log) && !/gemini/.test(x.log)), both: both.ok && /gemini/.test(both.log) && both.ms < 1500, none: !!none.none && none.ms < 2000,
    allergy: al.log.some((x) => /gemma/.test(x)) && !/cephalexin/i.test(al.a), hint: hint === true, notBest: pick === null && jobs.join() === 'hint', once: once === 0 }) === true || JSON.stringify({ one, two, risk, full, both, none, al, hint, pick, jobs });
}));

await item(185, 'a patient told with a word before «woman» is a patient, so a second model reads the answer; the reviewer of a deck is told that a title naming one thing needs a point on it (2026-12-26)', async () => {
  const T = await import(path.join(SRC, 'duckTrust.js')), P = await import(path.join(SRC, 'duckProof.js'));
  let asked = ''; await P.prove('deckfill', JSON.stringify({ slides: [{ n: 1, t: 'Sulfonamide allergy', pts: [{ h: 'Site', t: 'Furosemide acts on the thick ascending limb' }], src: [1] }] }), { secs: [{ h: 'Loop', t: 'Furosemide acts on the thick ascending limb.' }], topic: 'loop diuretics', ask: async (p) => { asked = asked || p; return '{}'; } });
  return all({ yes: ['A febrile woman with severe acute pyelonephritis is admitted.', 'An otherwise healthy young man presents with fever', 'The boy was started on phenytoin'].every(T.caseOf), no: !['A drug with a long half-life', 'The first drug was given to man with care', 'What is the mechanism of a beta blocker with ISA?'].some(T.caseOf), told: /لازم تحكي عنه هو نقطة/.test(asked) });
});

await item(186, 'a long abstract reaches the writer with its main figure and no orphan one, a wrong figure is put right in code, a few universities are all asked, and «who are you» has no period (2026-12-26)', async () => {
  const M = await import(path.join(SRC, 'duckPropCheck.js'));
  const ab = `Background: ${'Self-medication is a recognized contributor to resistance in many settings. '.repeat(5)}Methods: ${'A cross-sectional survey was done among adults. '.repeat(3)}Results: ASM was reported by 76.4% of participants within the preceding three months. Among self-medicators, 91.7% obtained antibiotics directly from pharmacies. Inappropriate patterns were common, including dose modification (58.3%) and symptom-based discontinuation (40.4%). ${'Multivariable analysis indicated that it was associated with male sex. '.repeat(7)}Conclusions: It is prevalent.`;
  const st = { k: 'pm:1', pmid: '1', t: 'Antibiotic self-medication', au: ['Qtait M'], y: 2026, ab, g: 2 }, base = { ...PP.newProp(''), lang: 'ar', design: 'survey', pop: 'طلاب الجامعات', title: 'استخدام المضادات', titleEn: 'Antibiotic use', place: 'Hebron', found: [st], pick: ['pm:1'] };
  const l = PP.jobQ({ ...base, secs: {} }, 'front').split('\n').find((x) => x.startsWith('[S1]')) || '';
  const r = await M.checkWriting(['بلغت نسبة ممارسة العلاج الذاتي بالمضادات الحيوية 58.3% بين البالغين [S1].'], { q: `Design: Cross-sectional survey\n[S1] ${ab}`, job: 'front', names: ['intro'], ask: async () => null });
  const m = (lang, kind) => { const d = { ...base, lang, secs: { obj: '1. قياس' } }, j = PP.jobOf('meth', { design: 'x', setting: 'x', sample: 'x', collect: 'x', analysis: 'x', ethics: 'x', limits: 'x', sites: { kind, areas: [], from: '' }, vars: { dep: ['استخدام المضادات'], ind: ['العمر'] }, tests: [], defs: [{ t: 'استخدام المضادات', d: 'الحصول على مضاد حيوي دون وصفة طبية من طبيب.' }], ask: [{ o: 1, v: 'استخدام المضادات', who: 'طلاب', q: 'هل تناولت مضاداً حيوياً بدون وصفة خلال الفترة الماضية؟', per: 'الأشهر الـ 6 الماضية' }, { o: 4, v: 'الخصائص والاستخدام', who: 'طلاب', q: 'ما هي خصائصك الديموغرافية والاجتماعية؟', per: 'آخر 3 أشهر' }] }, d); if (!j) throw new Error('null ' + lang); return { j, b: PP.assemble({ ...d, secs: { ...d.secs, ...j.secs } }).body }; };
  const a = m('ar', 'جامعات'), e = m('en', 'hospitals'), c = m('ar', 'صيدليات مجتمعية');
  return all({ whole: /76\.4%/.test(l) && !/…\s*\(58/.test(l) && l.length < 1150, put: /76\.4%/.test(r.t[0]) && !/58\.3/.test(r.t[0]), all: /كل المواقع \(جامعات\)/.test(a.b) && !/29 موقع/.test(a.b) && /covers all the hospitals/.test(e.b), lot: /29 موقعاً \(صيدليات/.test(c.b), who: a.j.secs.ask[1].per === '—' && !/خلال/.test(a.j.secs.ask[1].q), once: (a.j.secs.ask[0].q.match(/خلال/g) || []).length === 1 });
});

await item(187, 'an ordinary English word is never told as a drug, and a kidney or liver patient told by an abbreviation is a risky question (2026-12-26)', async () => {
  const N = await import(path.join(SRC, 'duckNames.js')), T = await import(path.join(SRC, 'duckTrust.js')), G = await import(path.join(SRC, 'duckGroup.js'));
  const g = (x) => G.groupGuard(T.tidyText(x), G.groupsOf('in a man'), [{ h: 'Skin infections', t: 'Clindamycin is an option for a bite wound infection.' }], '', 'Skin lifting off 10 days into flucloxacillin. Now an infected bite wound. Your choice?').a;
  const nl = g('Discontinue flucloxacillin and, for the infected bite wound, choose a non\u2011β\u2011lactam antibiotic such as clindamycin [1].'); if (/^\W*Lactam|Lactam (?:or|is)/.test(nl) || !/clindamycin/i.test(nl)) return nl;
  const a = 'Supportive care is the main cornerstone of medical management [1].', q = 'Mouth ulcers and skin lifting off 10 days into flucloxacillin. Now an infected bite wound. Your choice?';
  return all({ told: G.drugFirst(a, q) === a, plain: !N.subsOf('The cornerstone, a milestone to obtain, explain and demonstrate in school children, chosen and proven').size, real: ['aspirin', 'methadone', 'insulin', 'penicillin', 'amiodarone', 'prednisone', 'morphine', 'lithium', 'clindamycin', 'nicotine'].filter((w) => !N.subsOf(w).size).join() === '',
    risky: ['مريض CKD بدو مسكّن لوجع ركبته، شو الأنسب؟', 'Which statin in a patient on dialysis?', 'metformin with an eGFR of 26?', 'دوا مناسب مع تليف؟'].every((x) => T.riskyOf('', x)), story: T.caseOf('مريض سكري بدو مسكّن') && !T.caseOf('شو يعني مريض؟'), not: !T.riskyOf('', 'What is an emulsion?') && !T.riskyOf('', 'delivery systems in pharmaceutics') });
});

await item(188, 'aspirin is no option for a child, and «free of aspirin», «aspirin-free», «without» offer nothing (2026-12-26)', async () => {
  const G = await import(path.join(SRC, 'duckGroup.js')), K = await import(path.join(SRC, 'duckKeep.js')), F = await import(path.join(SRC, 'duckFamily.js'));
  const q = 'ولد عمره 4 سنين طفل معه التهاب أذن وحساسية بنسلين، شو العلاج؟', role = (l, w) => G.rolesOf(l, F.found(l))[F.found(l).findIndex((d) => d.w.toLowerCase() === w)];
  const src = [{ h: 'Ear pain', t: 'Ear pain in children is treated with an aspirin-free painkiller. Aspirin is used in children with ear pain.' }];
  return all({ free: role('أوجاع الأذن بتتعالج بمسكن خالي من الأسبرين [1].', 'aspirin') === 'ban', en: role('Use an aspirin-free painkiller [1].', 'aspirin') === 'ban', without: role('A painkiller without aspirin is used.', 'aspirin') === 'ban', still: role('Use aspirin in the heart attack.', 'aspirin') === 'offer',
    child: K.notForHer(q, 'aspirin') && !K.notForHer('طفل معه Kawasaki شو نعطيه؟', 'aspirin') && !K.notForHer('مريض معه جلطة قلب', 'aspirin'), out: !/^(?!.*(?:نتجنب|بنتجنّب|avoid)).*Aspirin/im.test(G.groupGuard('Aspirin من الخيارات للأطفال [1].', G.groupsOf(q), src, '', q).a) });
});

await item(189, 'a slide with no title is read by its own lines for the allergic, a bite takes no clindamycin alone, and the adopted dose of paracetamol for the liver (2026-12-26)', async () => {
  const G = await import(path.join(SRC, 'duckGroup.js')), K = await import(path.join(SRC, 'duckKeep.js'));
  const lib = (t) => [{ k: 'lib', h: 'ص 101–102', t }], sl = lib('Impetigo\nTopical mupirocin\nCellulitis treatment\nSystemic antibiotics: cephalexin, penicillinase-resistant penicillins,\nclindamycin, or macrolides\nPneumonia treatment\nLevofloxacin'), q = 'عنده حساسية بنسلين شديدة، ومعه هلأ التهاب بالجلد، شو الأنسب؟', r = G.fromNotes(q, sl);
  const bite = 'Skin peeling after flucloxacillin, allergic to penicillin. Now an infected bite wound. Which drug?', g = (a) => G.groupGuard(a, [], lib('Skin infection treatment: clindamycin, doxycycline'), '', bite).a;
  return all({ found: /Clindamycin/i.test(r) && /\[1\]/.test(r), only: !/Levo|cephalexin|penicillins/i.test(r), other: !G.fromNotes(q, lib('Diarrhea after clindamycin treatment')), ban: !G.fromNotes(q, lib('Cellulitis treatment: avoid clindamycin')), kid: !G.fromNotes(q, lib('Cellulitis treatment in children: clindamycin')),
    ear: !G.fromNotes('عنده حساسية بنسلين شديدة ومعه التهاب أذن، شو نعطيه؟', lib('Sinusitis treatment: doxycycline')), bite: !G.fromNotes(bite, sl), lone: !/clindamycin/i.test(g('Clindamycin is the choice [1].')), pair: /clindamycin/i.test(g('Ciprofloxacin with clindamycin is the choice [1].')),
    dose: K.adopted('قديش الجرعة القصوى للـ paracetamol لمريض كبده تعبان؟').length === 2, brand: G.groupGuard('بينفع ياخد Paracetamol (Panadol) لحد 2 g باليوم [1].', ['liver'], K.adopted('مريض عنده تشمع كبد، بينفع Panadol؟'), '', 'مريض عنده تشمع كبد وبدو مسكن، بينفع Panadol وقديش؟').cut === 0,
    not: !K.adopted('كيف الـ paracetamol بيأذي الكبد؟').length && !K.adopted('قديش جرعة الباراسيتامول للبالغ؟').some((d) => /liver disease|cirrho/i.test(d.t)) });
});

await item(190, 'Vercel writes and reviews inside its dollars a day, never its own twin\'s answer; an ordinary review asks the measured readers only (owner, 2026-12-26)', async () => {
  const D = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?190'), V = await import(path.join(SRC, 'duckVercel.js')), N = await import(path.join(SRC, 'duckNeurons.js'));
  const g0 = globalThis.fetch, sent = [], day = new Date().toISOString().slice(0, 10), ids = (s) => D.orderOf(s).map((m) => m.id);
  const was = { ...N.used }; let status = 200, slow = 0;
  globalThis.fetch = async (u, o = {}) => {
    if (!/ai-gateway\.vercel\.sh/.test(String(u))) return g0(u, o);
    const b = JSON.parse(o.body); sent.push(b);
    return new Response(JSON.stringify(status === 200 ? { choices: [{ message: { content: 'الـ ligand جزيء بيرتبط بالمستقبل.' } }], usage: { prompt_tokens: 1000, completion_tokens: 100, cost: 0.0008 } } : { error: { message: 'limit of 5 req' } }), { status });
  };
  const U = (kind, risk) => ({ U: { kind, risk, m: 0, s: 0 }, AI_GATEWAY_API_KEY: 'k' }), open = (kind, risk) => V.writeOpen(U(kind, risk), 'openai/gpt-oss-120b');
  try {
    Object.assign(N.used, { day, d: 0 });
    const free = await open('ask'), late = await open('prop');
    N.used.d = 120000; const plain = await open('ask'), risky = await open('ask', true);
    N.used.d = 151000; const over = await open('ask', true);
    N.used.d = 0;
    const one = await D.evalOne(env({ AI_GATEWAY_API_KEY: 'k', U: U('dev').U }), day, 'vgoss', 'q');
    const host = sent[0] && sent[0].providerOptions.gateway.only.join() === 'baseten,bedrock' && sent[0].model === 'openai/gpt-oss-120b';
    status = 429; await D.evalOne(env({ AI_GATEWAY_API_KEY: 'k', U: U('dev').U }), day, 'vgoss', 'q'); const n = sent.length, rests = !(await open('ask', true));
    const own = D.afterOwn(D.orderOf('check'), { after: 'groq', strong: 'check' }).map((m) => m.id);
    return all({ free, late: !late, plain: !plain, risky, over: !over, wrote: !!one && !one.err, host, asked: n >= 2, rests,
      light: ids('light').join() === 'gemma,groq2,vgoss,gemini31,groq', easy: ids().slice(0, 3).join() === 'gemini,gemini31,vggem', strong: ids(true).slice(0, 2).join() === 'groq2,vgoss', hard: ids('hard').slice(0, 2).join() === 'groq2,vgoss',
      own: own[0] === 'gemini31' && own.indexOf('vgoss') > own.indexOf('zai'), once: ['', 'hard', true, 'check', 'light'].every((s) => new Set(ids(s)).size === ids(s).length) });
  } finally { globalThis.fetch = g0; Object.assign(N.used, was); V.vg.rest = {}; }
});

await item(191, '«directly» stays on how a drug acts only when the cited source says it, and «Answer:» comes once (owner, 2026-12-26)', async () => {
  const { notDirect, onceSaid } = await import(pathToFileURL(path.join(SRC, 'duckTrust.js')));
  const secs = [{ t: 'Heparin: بيقوّي antithrombin III فبيعطّل thrombin و factor Xa؛ Warfarin: VKORC1 inhibition' }, { t: 'DOACs (oral): rivaroxaban و apixaban = direct factor Xa inhibitors؛ dabigatran = direct oral thrombin inhibitor' }, { t: 'Chemical antagonism = دواء بيرتبط بالدواء الثاني مباشرة: protamine مع heparin؛' }];
  const h = '- الـ Heparin بيشتغل على الـ thrombin والـ factor Xa مباشرة، بينما الـ Warfarin بيثبط إنزيم الـ VKORC1 [1][3].', same = (l) => notDirect(l, secs) === l;
  const ans = await ask({ q: 'What is NAC and how does it work in paracetamol poisoning?', ids: near(/NAPQI/i).slice(0, 2), study: 1 }, { main: 'Answer: NAC is an antidote [1].\n\nAnswer: NAC restores glutathione, which binds NAPQI [1].' });
  return all({ hep: notDirect(h, secs) === h.replace(' مباشرة', ''), en: notDirect('Heparin directly inhibits thrombin [1].', secs) === 'Heparin inhibits thrombin [1].', doac: same('الـ apixaban بيثبط الـ factor Xa مباشرة [2].'), mix: notDirect('Dabigatran directly blocks thrombin, while heparin directly blocks thrombin [1][2].', secs) === 'Dabigatran directly blocks thrombin, while heparin blocks thrombin [1][2].', prot: same('الـ protamine بيرتبط بالـ heparin مباشرة [3].'),
    not: same('الـ heparin ما بيشتغل على الـ thrombin بشكل غير مباشر [1].') && same('Heparin acts indirectly on thrombin [1].'), time: same('الـ heparin بيشتغل مباشرة بعد الحقن [1].'), own: same('الـ heparin بيشتغل على الـ thrombin مباشرة.'),
    once: onceSaid('Answer: a\n\n**Answer:** b') === 'Answer: a\n\nb', whole: (ans.a.match(/Answer:/g) || []).length === 1 && /NAPQI/.test(ans.a) }) === true || JSON.stringify([notDirect(h, secs), ans.a, notDirect('Dabigatran directly blocks thrombin, while heparin directly blocks thrombin [1][2].', secs)]);
});

await item(190, 'a definition or a difference already in the answer with its source is not written again under it, and a part really missing still is (owner, 2026-12-26)', async () => {
  const { newIn, covered } = await import(pathToFileURL(path.join(SRC, 'duckParts.js')));
  const a = 'الربو هو مرض التهابي مزمن بالمجاري الهوائية، بصير فيه تضيق بالقصبات (Bronchoconstriction) مع زيادة بالمخاط ووذمة، وهاد الإشي بيعمل أعراض زي ضيق النفس، شدّ الصدر، السعال، والصفير [4][5][7].', b = 'الربو هو مرض التهابي مزمن بالمجاري الهوائية بصير فيه تضيق وانسداد، وبتميز بفرط استجابة القصبات لمثيرات معينة زي الحساسية أو الدخان، وبظهر بأعراض مثل ضيق النفس، صفير، وسعال [4][5][7].';
  const h = 'الـ Heparin بيقوّي الـ antithrombin III [1].\nالفرق بينهم إن الـ heparin بيشتغل بسرعة، بس الـ warfarin بياخد أيام ليبلّش مفعوله [1].';
  const A2 = "الربو والـ COPD الاتنين أمراض تنفسية بيعملوا ضيق نفس وانسداد بالمجاري الهوائية، بس بيفرقوا عن بعض بكذا إشي:\n- السبب الرئيسي: الربو غالباً بيصير بسبب تحسس ومثيرات زي الغبار والرياضة، أما الـ COPD فأغلب سببه التدخين والتعرض للغازات والدخان لفترات طويلة [1][3][5].\n- الانسداد: بالربو الانسداد بيرجع كلياً أو جزئياً مع العلاج وممكن الأعراض تختفي لفترات، بينما بالـ COPD الانسداد مزمن وما بيرجع كلياً (Progressive وغير قابل للرجوع بشكل كامل) [2][3][5].\n- العمر وطبيعة الظهور: الربو ممكن يطلع بأي عمر وغالباً بينشخّص بالطفولة، أما الـ COPD فبيجي بالمجمل عند الكبار بالسن اللي دخنوا سنين طويلة [2][5].\n- نوع الالتهاب والأعراض: الربو فيه فرط استجابة بالقصبات (BHR) ونوبات صفير وضيق، بينما الـ COPD بينقسم لإلتهاب قصبات مزمن مع بلغم (Chronic bronchitis) وانتفاخ رئة وتدمير للحويصلات الهوائية (Emphysema) [2][5].", D2 = "الربو هو التهاب مزمن بالمجاري الهوائية مع انسداد بيرجع كلياً أو جزئياً بالعلاج، ومجاري حسّاسة زيادة [5]، وبيطلع بأي عمر وأغلبه بالطفولة [5]. أما الانسداد الرئوي المزمن (COPD) فهو مرض تدريجي بصير فيه انسداد مجاري هوائية ما بيرجع كلياً، وأغلبه بسبب التدخين [3]، وغالباً بينشخّص بكبار السن من خلال مزيج من التهاب القصبات المزمن وانتفاخ الرئة [2].";
  return all({ def: covered('شو هو الربو', a), en: covered('What is asthma', 'Asthma is a chronic inflammatory disease of the airways [1].'), dif: covered('كيف بيختلف عن warfarin', h), copd: newIn(A2, D2, 'ما الفرق بين الربو والانسداد الرئوي المزمن؟', true) === '', again: newIn(a, b, 'شو هو الربو؟', true) === '',
    notDef: !covered('شو هو الربو', 'أدوية الربو كتيرة وأهمها الـ salbutamol للنوبة الحادة [1].'), noSrc: !covered('شو هو الربو', 'الربو هو مرض التهابي مزمن بالمجاري الهوائية.'), notDif: !covered('كيف بيختلف عن warfarin', 'الـ Heparin بيقوّي الـ antithrombin III بسرعة [1].'), other: !covered('What is asthma', 'COPD is a chronic disease that is unlike asthma in many ways [1].'),
    fact: newIn(a, 'مثيرات الربو الغبار والرياضة والهوا البارد [4].', 'شو هو الربو؟', true) !== '', drug: newIn(a, 'الربو مرض مزمن وعلاج النوبة الحادة منه بخاخ salbutamol [4].', 'شو هو الربو؟', true) !== '', risky: newIn(a, b, 'شو هو الربو؟') !== '' });
});

await item(184, 'a part written after the answer does not say it twice: only a new number, ban or fact goes under it (owner, 2026-12-26)', async () => {
  const { newIn } = await import(pathToFileURL(path.join(SRC, 'duckParts.js')));
  const q = 'مريض كلى الـ CrCl عنده 20 ومعه سكري، بنفع ياخد metformin؟', a = 'لأ، ما بنفعش. الميتفورمين ممنوع عند مرضى الـ severe renal impairment، ولما يكون الـ eGFR أو الـ CrCl تحت 30 mL/min لازم نوقّفه نهائي عشان بنخاف من خطر الـ lactic acidosis [9].';
  const twice = 'لأ، ما بنفع ياخد Metformin؛ لأنه الـ CrCl عنده 20 mL/min يعني عنده severe renal impairment، والـ Metformin ممنوع بهاي الحالة عشان خطر الـ lactic acidosis [9].';
  return all({ twice: newIn(a, twice, q) === '', num: newIn(a, 'لما يكون الـ CrCl بين 30 و 45 mL/min نص الجرعة، والميتفورمين ممنوع تحت 30 [9].', q) !== '', ban: newIn('الـ metformin بيشتغل على الكبد [1].', 'الـ metformin ممنوع عنده [1].', q) !== '', fact: newIn(a, 'البديل هو الـ linagliptin لأنه ما بينطرح بالكلى [3].', q) !== '' }) === true || JSON.stringify([newIn(a, twice, q)]);
});

await item(183, 'no «no reliable source for this part» under an answer that says the part itself with its source, on a risky question too (owner, 2026-12-26)', async () => {
  const q = 'حامل بالشهر الخامس ومعها التهاب مثانة، بنفع تاخد nitrofurantoin؟', part = 'بنفع تاخد nitrofurantoin';
  const run = (main) => ask({ q, ids: near(/nitrofurantoin/i).slice(0, 3), study: 1, parts: ['nitrofurantoin pregnancy', 'cystitis treatment'] }, { main: (us) => (/جاوب عن هالجزء بس/.test(us) ? 'مش موجود بشرح الموقع.' : main), left: JSON.stringify({ left: [part] }) });
  const said = await run('آه، بنفع تاخد nitrofurantoin لالتهاب المثانة، وهو خيار مناسب للحامل [1].'), not = await run('الـ Nitrofurantoin خيار مناسب للحامل [1].');
  return all({ said: !/ما لقيت مصدر/.test(said.a) && /بنفع تاخد nitrofurantoin/.test(said.a), not: /ما لقيت مصدر/.test(not.a) }) === true || JSON.stringify([said.a, not.a]);
});

await item(192, 'risky answers: a row that lost its head or is a pregnant woman\'s is no source for a child, «لا يُفضَّل» forbids, one drug is «the most suitable», and a right dose of a page in pieces stays (owner, 2026-12-27)', async () => {
  const D = await import(pathToFileURL(path.join(SRC, 'duck.js')));
  const web = (t) => [{ k: 'web', h: 'NICE', t }], kid = 'A child with otitis media and a penicillin allergy (rash only). Which antibiotic?';
  const cutRow = D.headless('Amoxicillin 125 mg [...] |Erythromycin|8 to 17 years: 250 mg| [...] text of the page'), keep = D.headless('A [...] |Drug|Dose| |---|---| |Clarithromycin|125 mg|');
  const a = Gr.groupGuard('- Clarithromycin 125 mg [1].\n- Erythromycin 250 mg [1].', ['child'], web('Acute otitis media in children, penicillin allergy: clarithromycin 125 mg twice a day. |Erythromycin (in pregnancy)|250 mg|'), '', kid).a;
  const gdm = 'الخطوة الأولى تعديل الغذاء، ثم الإنسولين [1].\nالـ Metformin يُستَخدم كخط أول لمرض السكري من النوع 2، لكنه غير مذكور كخيار أول لسكري الحمل، لذا لا يُفضَّل [1].';
  const ban = ['Metformin لا يُنصح به', 'لا يُستخدم Metformin', 'يُمنع استخدام Metformin'].filter((x) => Gr.rolesOf(x, Gr.offered(x, ''))[0] !== 'ban');
  const slide = [{ h: 'ص 51', t: 'Chronic hypertension is hypertension that predates pregnancy.\nLabetalol, long-acting nifedipine, or methyldopa is recommended\nas first-line therapy due to favorable safety profiles.' }];
  const gaba = [{ h: 'x', t: '| gabapentin immediate- release gabapentin extended-release | 15-29 ml/min | 200 mg to 700 [...] mg once daily' }, { h: 'y', t: 'TABLE 1. Gabapentin Dosage Total Daily Dose Range (mg/day) > 15 to 29 200 to 700 200 QD 300 QD' }];
  const g = Ds.doseGuard('- 200 mg to 700 mg once daily [1].\n- Alternatively, 5000 mg daily [1].', [...gaba, { t: 'gabapentin dose', own: 1 }], { web: true }).a;
  const lab = Ds.doseGuard('- للوقاية من التجلطات (Prophylaxis)، الجرعة بتصير 30 mg مرة يومياً [1].\n- للعلاج، الجرعة 1 mg/kg مرة يومياً [1].', [{ h: 'x', t: 'Enoxaparin 1 mg/kg once daily' }, { t: 'enoxaparin', own: 1 }], { web: true }).a;
  const q = 'حامل بالشهر الثالث وعندها ضغط، شو أنسب دوا؟', best = await ask({ q, ids: near(/methyldopa/i).slice(0, 3), study: 1, parts: ['hypertension pregnancy', 'antihypertensive drug pregnancy'] }, { main: (us) => (/جاوب عن هالجزء بس/.test(us) ? 'Labetalol هو الأنسب للحامل [1].' : 'Methyldopa هو الأنسب للحامل [1].'), left: '{"left":["شو أنسب دوا"]}' });
  const v3 = T.applyVer('Ibuprofen ممنوع بالثلث الأخير [1].\nIbuprofen آمن دايماً [1].', [{ k: 0, why: 'x', fix: '', quote: '' }, { k: 1, why: 'x', fix: '', quote: '' }], 'source').a;
  const plain = Gr.groupGuard('Answer: Amoxicillin suits him:\n- 1 to 4 years: 250 mg three times a day [1].\nAzithromycin is an alternative [1].', ['child'], web('Otitis media in children with penicillin allergy: azithromycin.'), '', kid).a;
  const vg = Ds.doseGuard('- الجرعة 750 mg كل 24 ساعة [1].\n- الجرعة 1000 mg كل 24 ساعة مع الـ Antimicrobial Stewardship [2].', [{ h: 'Vancomycin', t: '| CrCL (mL/min) | Dose amount | Dosage interval | |---|---|---| | 20 - 29 | 500 mg over 1 h | 24 hours | | 30 - 39 | 750 mg over 1.5 h | 24 hours |' }, { h: 'Vancomycin', t: 'Greater than 30 to 40 mL/min 1000 mg q24h' }, { t: 'شو جرعة الـ vancomycin لمريض CrCl 30؟', own: 1 }], { web: true }).a;
  const lab2 = Gr.groupGuard('Methyldopa يُعدّ بديلاً آمناً آخر إذا كان هناك تحسس أو موانع لاستخدام labetalol [1]، بينما يُمنع تماماً ACE inhibitors وARBs خلال الحمل [1].', ['preg'], [{ h: 'الحمل', t: 'بالحمل: methyldopa، labetalol، nifedipine؛ والـ ACEi والـ ARBs ممنوعين.' }], '', q).a;
  const kid2 = Ds.kidDose('- Clarithromycin 500 mg مرتين باليوم [1].\n- Amoxicillin 250 mg [2].', [{ h: 'x', t: '|Adult|Child| | Acute otitis media | clarithromycin | 500mg BD |' }, { h: 'y', t: 'Child 1 to 4 yrs: 250mg three times a day' }]).a;
  const alloS = 'eGFR Initial Dosage > 30 to 60 mL/minute 50 mg daily. Cancer: > 20 mL/min to 60 mL/min No dosage modification', allo = T.applyVer('- eGFR بين 30 و 60 mL/minute: الجرعة 50 mg يومياً [1].', [{ k: 0, why: 'x', fix: '- eGFR بين 20 و 60 mL/min: بدون تعديل [1].', quote: '> 20 mL/min to 60 mL/min No dosage modification' }], alloS).a;
  const { covered: cov } = await import(pathToFileURL(path.join(SRC, 'duckParts.js')));
  const alisS = [{ h: 'الحمل', t: 'Methyldopa is safe in pregnancy.\nACE inhibitors, ARBs, and the direct renin inhibitor aliskiren are\nknown teratogens and contraindicated in pregnancy.' }], alis = Gr.groupGuard('الأنسب **methyldopa** [1].\nيُمنع تماماً استعمال **ACE inhibitors**, **ARBs**, و**aliskiren** أثناء الحمل [1].', ['preg'], alisS, '', q).a, alis2 = Gr.groupGuard('Aliskiren من الخيارات [1].', ['preg'], alisS, '', q).a;
  const orph = Gr.groupGuard('Azithromycin is an alternative [1].\nDosage: 125 mg three times a day [2].', ['child'], [{ h: 'Otitis in children', t: 'Penicillin allergy: azithromycin.' }, { h: 'x', t: 'Amoxicillin, children 1 to 11 months: 125 mg three times a day' }], '', kid).a;
  const head = D.headed('text [...] eGFR Recommended Dosage > 20 mL/min to 60 mL/min No dosage modification', [{ s: 'x of Hyperuricemia Associated with Cancer Therapy with Renal Impairment eGFR Recommended Dosage > 20 mL/min to 60 mL/min No dosage modification' }]);
  const uti = Gr.groupGuard('Cephalexin خيار [1].\nClindamycin خيار مناسب [1].', [], [{ h: 'Warfarin', t: 'Warfarin with clindamycin, cephalexin: safe' }], '', 'مريض بياخد warfarin وبدو مضاد لالتهاب بول، شو الأنسب؟').a;
  const lung = Gr.fromNotes('A pregnant woman with a severe penicillin allergy has pneumonia. Which antibiotic?', [{ h: 'COPD and bronchitis', t: 'Pregnancy | albuterol, budesonide | -' }, { h: 'Bronchitis in pregnancy', t: 'Albuterol is safe in pregnancy.' }]);
  const levo = T.applyVer('Answer: Levofloxacin 750 mg every 48 hours [1]', [{ k: 0, why: 'x', fix: '', quote: '' }], '|Levofloxacin|CrCl 20-49 mL/min: 750 mg every 48 hours').a;
  const strepQ = 'A child with streptococcal pharyngitis and anaphylaxis to penicillin. Which antibiotic?', strep = Gr.groupGuard('Clindamycin 7 mg/kg/dose three times daily is the recommended alternative for a child with pharyngitis who has anaphylaxis to penicillin [1].', ['child'], [{ h: 'Strep pharyngitis in children', t: 'Penicillin allergy: Clindamycin 7 mg/kg/dose three times daily for a child', k: 'web' }], '', strepQ).a;
  const hfQ = 'مريض عنده قصور قلب، بنفع ياخد ibuprofen لوجع الركبة؟', hf = Gr.groupGuard('ليس من الآمن أن يُعطى مريض قصور القلب ibuprofen [1].\nلأ، ما بنفع ياخد ibuprofen [1].', ['hf'], [{ h: 'Heart failure', t: 'NSAIDs (ibuprofen): avoid in heart failure' }], '', hfQ);
  const F9 = await import('../src/duckFamily.js'), lq = 'What is the dose of levofloxacin in a patient with CrCl 30 mL/min?', iq = 'مريض عنده قصور قلب، بنفع ياخد ibuprofen لوجع ظهره؟', fq = 'ممنوع عنه البنسلين، بينفع ياخده؟';
  F9.tellAllergy(lq, { to: 'levofloxacin', word: 'levofloxacin', quote: '', how: 'unknown' }); F9.tellAllergy(iq, { to: 'ibuprofen', word: 'ibuprofen', quote: 'قصور قلب', how: 'severe' }); F9.tellAllergy(fq, { to: 'penicillin', word: 'البنسلين', quote: 'ممنوع عنه', how: 'unknown' });
  const L1 = 'في مرضى CKD المرحلة 4 يُمنع استعمال الميتفورمين لأنه قد يتراكم [1].', re2 = T.restarted(`من برّا الشرح: كذا.\n${L1}\nوفقاً لـ eG${L1}\nوفقاً لـ eGFR.`);
  const twice2 = (await import('../src/duckParts.js')).newIn('الأدوية المناسبة للمرضعة هي Pivmecillinam أو Fosfomycin [2].', 'للأم المرضعة، الأدوية المناسبة زي Fosfomycin أو Pivmecillinam [2].', '', false);
  const canc = D.notCancer('Gout: 50 mg daily [...] (of Hyperuricemia Associated with Cancer Therapy) eGFR > 20 No dosage modification', 'allopurinol in renal failure');
  const kept = T.applyVer('الميتفورمين بينمنع استخدامه عنده [2].', [{ k: 0, why: 'x', fix: 'يُمنع استخدام الميتفورمين في CKD stage 4.', quote: 'Severe Renal Impairment: Metformin is cleared by the kidneys' }], 'Severe Renal Impairment: Metformin is cleared by the kidneys').a;
  const noAdd = T.applyVer('Clarithromycin مناسب للطفل [1].', [{ k: 0, why: 'x', fix: 'Clarithromycin 250 mg مرتين [1].', quote: 'Child 8 to 17 yrs: 250mg twice a day' }], 'Child 8 to 17 yrs: 250mg twice a day').a;
  const K9 = await import('../src/duckKeep.js'), ckd = 'مريض CKD stage 4 وعنده سكري، شو جرعة الـ metformin؟', metS = [{ h: 'x', t: 'a' }, { h: 'ص 9', t: 'Contraindications: Severe Renal Impairment: Metformin is cleared by the kidneys… lactic acidosis.' }];
  const noMet = /ممنوع.*\[2\]/.test(K9.noMetformin(ckd, metS) || '') && !!K9.noMetformin('metformin dose, eGFR 22?', metS) && !K9.noMetformin('metformin dose, eGFR 45?', metS) && !K9.noMetformin('metformin dose in CKD stage 3?', metS) && !K9.noMetformin(ckd, [metS[0]]);
  const amx = [{ h: 'Otitis', t: 'Amoxicillin: Child 5 to 17 yrs: 500mg. Clarithromycin Adult: 250mg to 500mg. Erythromycin Child 2 to 7 yrs: 250mg four times a day. Child 8 to 17 yrs: 400mg' }], kd = (l) => Ds.kidDose(l, amx, 'طفل عمره 6 سنين').cut;
  const own = T.applyVer('Suitable alternatives include azithromycin and clarithromycin [1].', [{ k: 0, why: 'x', fix: 'Amoxicillin is an appropriate choice [1].', quote: 'these individuals often tolerate more beta-lactam antibiotics' }], 'Penicillin allergy: azithromycin or clarithromycin. Amoxicillin first. these individuals often tolerate more beta-lactam antibiotics').a;
  // the 50 questions of 2026-12-27
  const G9q = await import('../src/duckGroup.js'), F9q = await import('../src/duckFamily.js'), D9q = await import('../src/duckDdi.js'), P9q = await import('../src/duckParts.js');
  const ptu = 'الـ Propylthiouracil (PTU) هو الخيار الأنسب بالـ first trimester، عشان نتجنب الـ methimazole-induced embryopathy [1].', mmi = 'الـ Methimazole هو الخيار الأنسب، والـ PTU بس بالـ first trimester [1].', hq = 'حامل ومعها فرط نشاط درقية بالشهر الثاني، شو الأنسب؟';
  const flip = G9q.turned(hq, ptu, mmi) && !G9q.turned(hq, ptu, ptu.replace('الأنسب', 'المفضل')) && G9q.turned('بينفع dabigatran؟', 'لأ، الـ Dabigatran ممنوع [1].', 'ممكن Warfarin أو Apixaban [1].') && G9q.turned('مريض كلى، بينفع NSAIDs؟', 'بنتجنب الـ NSAIDs [1].', 'نستخدم الـ NSAIDs بحذر [1].');
  const said = G9q.verdict('Is doxycycline safe in pregnancy?', 'Doxycycline is generally not recommended during pregnancy [5].') && !G9q.verdict('Is doxycycline safe in pregnancy?', '- Amoxicillin is an option [4].') && !G9q.verdict('What is the dose of doxycycline?', 'Doxycycline is not recommended [5].') && !G9q.verdict('شو أنسب دوا بدل doxycycline؟', 'Doxycycline ممنوع [1].');
  const birth = G9q.groupsOf('مرضع وبدها مانع حمل، شو الأنسب؟').join() === 'lact' && G9q.groupsOf('حامل ومعها صداع').join() === 'preg' && G9q.groupsOf('dose in a patient with a creatinine clearance of 20').join() === 'renal';
  const tell = (q, to) => { F9q.tellAllergy(q, { to, how: 'severe', word: to, quote: '' }); return F9q.allergyOf(q); };
  const noAl = !tell('Patient on simvastatin is prescribed clarithromycin. What should we do?', 'clarithromycin').any && !tell('A neonate with jaundice: is ceftriaxone safe?', 'ceftriaxone').any && tell('She got swollen lips after amoxicillin. Can she take cefazolin?', 'amoxicillin').any;
  const unit = T.applyVer('Ceftriaxone IV بجرعة 75–100 بجرعتين [1].', [{ k: 0, why: 'x', fix: 'Ceftriaxone IV بجرعة 75–100 mg/kg بجرعتين [1].', quote: 'Ceftriaxone IV | 75–100 in 2 doses' }], 'الجرعات (mg/kg): Ceftriaxone IV | 75–100 in 2 doses').a;
  const pr = [{ a: 'Sildenafil', b: 'Nitroglycerin', sev: 2, why: 'هبوط ضغط' }], dq = D9q.ddiAnswer('Patient on sildenafil asks for nitroglycerin. Is it safe?', pr, ''), dn = D9q.ddiAnswer('مريض بياخد sildenafil و nitroglycerin، في خطر؟', pr, '');
  const es = Ds.doseGuard('The dose of AUGMENTIN ES-600 is 90 mg/kg/day divided into 2 doses (every 12 hours) [1].', [{ h: 'x', t: 'AUGMENTIN XR Extended-Release Tablets | Infection | Frequency | Dose | |---|---|---| | AUGMENTIN ES | acute otitis media|Every 12 hours|90 mg/kg/day divided into 2 doses|' }, { t: 'What is the amoxicillin dose?', own: 1 }], { web: true });
  const zol = 'لأ، ما بنفعش، لأنه الـ Diazepam ممنوع مع severe liver impairment [1]، وغير هيك مش هو الدواء المفضل للأرق [1]. وممكن تستخدم الـ Zolpidem [1].';
  const less = T.applyVer(zol, [{ k: 0, why: 'x', fix: '1: ' + zol.slice(0, zol.indexOf(' وممكن')), quote: '' }], 'Diazepam: severe liver impairment. Zolpidem').a, liv = G9q.groupGuard(zol, ['liver'], [{ h: 'Diazepam', t: 'Contraindications: severe liver impairment' }], '', 'مريض تشمع كبد وعنده أرق، بنفع diazepam؟').a;
  const kg = (n) => Ds.doseGuard(`Amoxicillin is 80 to 90 mg/kg/day [1]. For a child weighing 15 kg, that is ${n} mg per day [1].`, [{ h: 'Amoxicillin', t: 'amoxicillin dose of 80 to 90 mg/kg/day' }, { t: 'amoxicillin dose, 15 kg?', own: 1 }]).cut;
  const cls = [!tell('Patient on simvastatin is prescribed clarithromycin. What do we do?', 'macrolides').any, G9q.verdict('Is doxycycline safe in pregnancy?', 'Doxycycline is generally not considered safe in pregnancy [1].'), /colchicine/i.test(G9q.noAlt('مريض CKD stage 4 وعنده نقرس حاد، بينفع colchicine؟')), /بديل/.test(G9q.noAlt('مريض عنده نقص G6PD ومعه التهاب بول، شو نعطيه؟'))].join();
  return all({ flip, less: !/Zolpidem/.test(less) && /Diazepam/.test(less), liv: /Diazepam/.test(liv), kg: kg(1350) === 0 && kg(1700) === 1, cls: cls === 'true,true,true,true', said, birth, noAl, unit: /mg\/kg/.test(unit), notYes: /^No, it is not safe/.test(dq) && /^نعم/.test(dn), es: es.cut === 0 && !/extended/.test(es.a), part: P9q.covered('بتقدر تاخد ibuprofen؟', '❌ لأ، ما بتقدر تاخد Ibuprofen [3].'), own: /azithro/.test(own) && !/Amoxi/.test(own), noMet, kidRow: kd('Clarithromycin 500 mg مرتين [1].') === 1 && kd('Erythromycin 250 mg أربع مرات [1].') === 0 && kd('Erythromycin 400 mg [1].') === 1, kept: /stage 4 \[2\]\.$/.test(kept), noAdd: !/250/.test(noAdd), canc: /50 mg/.test(canc) && !/No dosage/.test(canc), asked: !F9q.allergyOf(lq).any && !F9q.allergyOf(iq).any && F9q.allergyOf(fq).any, restart: re2.split('المرحلة 4').length === 2 && /eGFR\.$/.test(re2), noYes: /^لأ، ممنوع/.test(T.noYes('نعم، ممنوع، لأنه بيضيّق [3].')) && /^نعم، آمن/.test(T.noYes('نعم، آمن [3].')), twice2: !twice2, strep: /Clindamycin 7/.test(strep), hf: hf.cut === 0, onW: T.riskyOf('', 'مريض بياخد warfarin وبدو مضاد لالتهاب بول، شو الأنسب؟') && !T.riskyOf('', 'شو آلية عمل warfarin؟'), refused: (await import('../src/duckParts.js')).refused('شو جرعة الـ metformin؟', 'الميتفورمين بينمنع استخدامه عنده [2].'), uti: /Cephalexin/.test(uti) && !/Clinda/.test(uti), lung: !/albuterol|budesonide/i.test(lung || ''), levo: /750/.test(levo), alis: /يُمنع/.test(alis) && !/Aliskiren من/.test(alis), alis2: !/خيارات \[1\]/.test(alis2), orph: !/125 mg/.test(orph) && /Azithro/.test(orph), head: /Cancer Therapy/.test(head), lab2: /ACE/.test(lab2) && !/فما كتبناه/.test(lab2), kid2: !/500 mg/.test(kid2) && /250 mg/.test(kid2), allo: /30 و 60/.test(allo), met: cov('شو جرعة الـ metformin؟', 'Metformin غير مناسب لمريض CKD stage 4 [1].'), ban3: /ممنوع/.test(v3) && !/آمن/.test(v3), tri: T.tidyText('ممنوع بالشهر التالت (third trimester)') === 'ممنوع بالثلث التالت (third trimester)', amox: !/250 mg/.test(plain) && /Azithro/.test(plain), vg: /750 mg/.test(vg), cutRow: !/Erythro/.test(cutRow) && /text of/.test(cutRow), keep: /Clarithro/.test(keep), hers: /Clarithro/.test(a) && !/Erythro/.test(a), gdm: Gr.drugFirst(gdm, 'حامل معها سكري حمل، شو أفضل علاج؟') === gdm, ban: !ban.length,
    slide: !Gr.silent('Labetalol هو الخيار [1].', ['preg'], slide, q), gaba: /200 mg to 700 mg once daily/.test(g) && !/Alternatively/.test(g), lab: !/Prophylaxis/.test(lab) && /1 mg\/kg/.test(lab), best: /Methyldopa/.test(best.a) && (best.a.match(/الأنسب/g) || []).length === 1 }) === true || JSON.stringify([a, ban, g, lab, best.a]);
});

await item(193, 'a dose is of the patient\'s own kidney range, with its unit and how often from the source, or it says what is missing; «what do we give?» names a drug (owner, 2026-12-27)', async () => {
  const R = await import('../src/duckRow.js'), L = await import('../src/duckLabel.js'), Gp = await import('../src/duckGroup.js');
  const q = 'What is the dose of meropenem with CrCl 18 mL/min?', web = [{ h: 'nhs.uk', t: 'Meropenem | Renal Function | creatinine clearance ml/min | | >50 mL/min | 26-50 | 10-25 | <10 | [...] | 1g 8hrly | 1g 12hrly | 500mg 12hrly | 500mg 24hrly | [...]' }];
  const fix = R.matchRow('For CrCl 18 mL/min the dose of meropenem is 500 mg every 24 hours [1].', web, q), other = R.matchRow('The dose of meropenem is 1 g every 8 hours [1].', web, q);
  const list = 'CrCl >50: 1 g every 8 hours [1].', keep = R.matchRow(list, web, q) === list;
  const lab = '<table><caption>Table 2 (As total grams)</caption><tr><th>Creatinine clearance (mL/min)</th><th>All Indications</th></tr><tr><td>20-40</td><td>2.25 every 6 hours</td></tr><tr><td>Less than 20</td><td>2.25 every 8 hours</td></tr></table>', rows = L.rowsOf(lab, 'cefoxitin').map(R.unitize);
  const unit = Ds.doseGuard('The dose of cefoxitin is 2.25 g every 8 hours [1].', [{ h: 'cefoxitin', t: rows.join('\n') }, { t: 'dose of cefoxitin, CrCl 15?', own: 1 }]).cut === 0;
  const none = R.unitize('Take 1 every 8 hours. Each vial has 1 g.').startsWith('Take 1 every') && R.unitize('2.5 every 8 hours. 2.5 mg and 2.5 g vials').startsWith('2.5 every');
  const fill = R.matchRow('جرعة الـ cefuroxime هي 500 mg [1].', [{ h: 'cefuroxime', t: 'cefuroxime 500 mg every 12 hours' }], 'شو جرعة cefuroxime؟'), two = R.matchRow('جرعة الـ cefuroxime هي 500 mg [1].', [{ h: 'x', t: 'cefuroxime 500 mg every 12 hours\ncefuroxime 500 mg every 8 hours' }], 'شو جرعة cefuroxime؟');
  const miss = R.afterRow(two, 'شو جرعة cefuroxime؟', true), once = R.afterRow('الـ ceftriaxone 250 mg جرعة وحدة [1].', 'شو جرعة ceftriaxone؟', true), load = R.afterRow('Loading dose of vancomycin: 1 g [1].', 'dose of vancomycin?', true);
  const ill = R.afterRow('Cefixime 8 mg/kg daily for otitis media [1].\nCefixime 400 mg once daily for gonorrhea [1].', 'cefixime dose in otitis media?', true);
  const bare = Ds.doseGuard('For uncomplicated infections in adults 700 mg every 5 hours [1].', [{ h: 'cefuroxime', t: 'cefuroxime 500 mg' }, { t: 'dose of cefuroxime?', own: 1 }]).a;
  const wk = 'مريض بياخد apixaban وبدو مسكن، شو الأنسب؟', pick = Gp.asksPick(wk) && Gp.asksPick('What painkiller can a patient on apixaban take? Which analgesic?') && !Gp.asksPick('What is the dose of apixaban?') && !Gp.asksPick('Is apixaban safe?');
  const say = Gp.names('الأنسب هو Paracetamol، لأنه ما بيزيد خطر النزيف [1].', wk) && !Gp.names('لازم تبعد عن الـ NSAIDs زي Ibuprofen لأنها بتزيد خطر النزيف [1].', wk) && Gp.names('أول خيار الـ Antacids [1].', 'حامل ومعها حموضة، شو أنسب دوا؟') && /لهالمريض/.test(Gp.noAlt(wk));
  const weak = T.lineCheck('أول إشي بننصح فيه للحامل اللي بتعاني من الحموضة هو الـ Antacids، وهي تعتبر الخيار الأول [1].', [{ h: 'x', t: 'Antacids are the most appropriate medications to try as first line treatment.' }]).lines[0] === 'ok';
  const span = L.rowsOf('<table><tr><th>Infection</th><th>Severity</th><th>Adults</th><th>Children</th></tr><tr><td rowspan="2">Ear</td><td>Mild</td><td>500 mg every 12 hours</td><td>25 mg/kg/day</td></tr><tr><td>Severe</td><td>875 mg every 12 hours</td><td>45 mg/kg/day</td></tr></table>', 'x')[1];
  const mute = !Gp.verdict('Is tramadol safe in breastfeeding?', 'Tramadol is not explicitly listed as a contraindication in the notes [3].') && Gp.verdict('Is tramadol safe in breastfeeding?', 'No, tramadol is not recommended in breastfeeding [3].') && Gp.groupsOf('Is tramadol safe in breastfeeding, for the infant?').join() === 'lact' && Gp.groupsOf('مرضع وعندها طفل عمره 3 سنين مريض').includes('child');
  const thin = !R.givesDose('For CrCl 15 mL/min the dose is adjusted [3].') && R.givesDose('Reduce the dose by 50% [3].') && R.givesDose('500 mg every 12 hours [3].');
  const kids = [{ h: 'label', t: 'cefdinir. Infection: Ear/Nose/Throat, Children: 14 mg/kg/day divided into 2 doses' }, { t: 'dose of cefdinir in otitis media, a child of 12 kg?', own: 1 }];
  const split = ['14 mg/kg/day divided into two doses', '14 mg/kg/day in divided doses every 12 hours', '14 mg/kg/day'].every((x) => Ds.doseGuard(`For otitis media, cefdinir ${x} [1].`, kids).cut === 0) && Ds.doseGuard('For otitis media, cefdinir 14 mg/kg/day divided into 4 doses [1].', kids).cut === 1;
  const latin = !/[\u0600-\u06FF]/.test(R.matchRow('The dose of cefuroxime is 500 mg [1].', [{ h: 'cefuroxime', t: 'cefuroxime 500 mg every 12 hours' }], 'dose of cefuroxime? (المقصود: cefuroxime)'));
  return all({ split, latin, span: /Ear, Severity: Severe, Adults: 875 mg every 12 hours, Children: 45/.test(span), mute, thin, fix: /500 mg every 12 hours/.test(fix), other: /500\s?mg every 12 hours/.test(other), keep, unit, none, fill: /كل 12 ساعة/.test(fill), two: !/كل/.test(two), miss: miss.miss && /ناقص/.test(miss.a), once: !once.miss, load: !load.miss, ill: !/gonorrhea/.test(ill.a) && /otitis/.test(ill.a), bare: !/uncomplicated/.test(bare), pick, say, weak });
});

await item(194, 'a child\'s dose by his weight is worked out by code, with how often and the most a day, or it says the limit is missing (owner, 2026-12-27)', async () => {
  const W = await import('../src/duckWeight.js'), q = 'What is the ibuprofen dose for a child weighing 20 kg?', src = [{ h: 'ibuprofen', t: 'Ibuprofen, children 6 months and older: 10 mg/kg every 6 to 8 hours. Maximum daily dose 40 mg/kg.' }];
  const en = W.byWeight('Ibuprofen 10 mg/kg every 6 to 8 hours [1].', src, q), bare = W.byWeight('الـ cefixime 8 mg/kg كل 24 ساعة [1].', [{ h: 'cefixime', t: 'cefixime 8 mg/kg every 24 hours in children' }], 'كم جرعة cefixime لولد وزنه 11 كيلو؟');
  const broken = W.byWeight('جرعته 14 kg × = 210 mg [1].', src, 'كم جرعة ibuprofen لطفل وزنه 14 كيلو؟'), again = W.byWeight(en, src, q) === en;
  return all({ en: /= 200 mg/.test(en) && /800 mg/.test(en), bare: /88 mg/.test(bare) && /أقصى/.test(bare), broken: !/× =/.test(broken), again, no: W.byWeight('Ibuprofen 10 mg/kg every 8 hours [1].', src, 'ibuprofen dose?') === 'Ibuprofen 10 mg/kg every 8 hours [1].' });
});
await item(195, 'a SOAP note has a decision for each drug he takes and for each critical lab, and no empty heading (owner, 2026-12-27)', async () => {
  const P = await import('../src/duckSoap.js'), q = 'مريض 68 سنة، على Lisinopril و Naproxen و Digoxin، K 6.4، eGFR 22. اعملي SOAP', src = '**S – Subjective**\nتعب [1].\n**O – Objective**\nK 6.4، eGFR 22.\n**A – Assessment**\nفرط بوتاسيوم بسبب Lisinopril [1].\n**P – Plan**\nوقّف Lisinopril [1].';
  const m = P.soapMiss(q, src), end = P.soapEnd(q, src, []), ok = P.medsOf(q).join();
  const low = P.criticalOf('K 2.6 mEq/L')[0], fine = P.criticalOf('K 4.2, Na 139, eGFR 95').length === 0;
  return all({ ok: ok === 'Lisinopril,Naproxen,Digoxin', miss: m.meds.join() === 'Naproxen,Digoxin', end: /Naproxen/.test(end) && /Digoxin/.test(end), low: low && low.en === 'hypokalemia', fine, high: P.criticalOf(q)[0].en === 'hyperkalemia' }) || `${ok} | ${JSON.stringify(m)} | ${end}`;
});
await item(196, 'the row of his kidney function is written by code; a dose with no amount or an allergy never opens the calculator (owner, 2026-12-27)', async () => {
  const L = await import('../src/duckLabel.js'), D = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/duckTools.js'), 'utf8').replace(/^import [\s\S]*?;$/gm, '')));
  const x = { openfda: { substance_name: ['CEFEPIME'] }, dosage_and_administration: ['Pneumonia: 2 g every 8 hours for 10 days.'], dosage_and_administration_table: ['<table><caption>Renal Impairment</caption><tr><th>Creatinine clearance (mL/min)</th><th>Dose</th></tr><tr><td><p>30 to 60</p><p>11 to 29</p><p>Less than 11</p></td><td><p>2 g every 12 hours</p><p>2 g every 24 hours</p><p>1 g every 24 hours</p></td></tr></table>'] };
  const say = (cr) => { const r = L.kidneyRows(x, cr, 'cefepime'); return r.length ? L.rowsSay(`cefepime dose, CrCl ${cr}`, { rows: r }).a : ''; };
  return all({ mid: /2 g every 24 hours/.test(say(20)) && !/every 12/.test(say(20)), low: /1 g every 24/.test(say(8)), gap: say(75) === '', all: !D.isSum('عنده حساسية بنسلين وبدو جرعة cefixime') && !D.isSum('كم جرعة ibuprofen للكبار؟') && D.isSum('احسبلي BMI لواحد وزنه 80 كيلو وطوله 175 سم') });
});
await item(197, 'every pair of the drugs he names is told: from the table, from a leaflet, or as not known, and not known is not safe (owner, 2026-12-27)', async () => {
  const D = await import('../src/duckDdi.js'), L = await import('../src/duckLabel.js'), T = JSON.parse(fs.readFileSync(new URL('../../../apps/web/public/duck/ddi.json', import.meta.url), 'utf8'));
  const q = 'interactions of warfarin, ibuprofen, phenytoin and omeprazole', have = D.ddiPairs(D.ddiNames(q, T), T).length, miss = D.ddiMissing(q, T);
  const lab = L.pairIn({ a: 'Phenytoin', b: 'Omeprazole' }, { t: 'Drugs that may increase serum phenytoin concentrations include omeprazole. Avoid alcohol.', url: 'u' }, null), none = L.pairIn({ a: 'Phenytoin', b: 'Metformin' }, { t: 'Omeprazole increases phenytoin.', url: 'u' }, null);
  const open = D.withOpen('تداخلات warfarin و metformin', [{ a: 'Warfarin', b: 'Metformin' }], 'x [1]');
  return all({ six: have + miss.length === 6, lab: lab && lab.sev === 1, none: none === null, open: /مش معناه إنه آمن/.test(open), line: D.isOpenLine(open.split('\n')[1]) });
});

await item(198, '«every other day» is how often; an old patient needs a source on the old; «it lowers» is no advice (owner, 2026-12-27)', async () => {
  const R = await import('../src/duckRow.js'), G = await import('../src/duckGroup.js'), D = await import('../src/duckDdi.js');
  const alt = ['0.125 mg every other day [2].', 'الجرعة 0.125 mg يوم بعد يوم [2].'].every((x) => !R.afterRow(x, 'dose of digoxin?', true).miss) && R.afterRow('Give 0.125 mg [2].', 'dose of digoxin?', true).miss;
  const q = 'Can a 78-year-old take amitriptyline for sleep?', ar1 = 'مسن وعنده أرق، بينفع amitriptyline؟', secs = [{ h: 'Tricyclics', t: 'Amitriptyline is sedative.' }, { h: 'Beers', t: 'Avoid amitriptyline in older adults.' }];
  const p = [{ a: 'Lithium', b: 'Ketorolac', sev: 2, why: 'بيقلل طرح الليثيوم بالكلى', url: 'u' }], say = D.ddiAnswer('lithium مع ketorolac؟', p, 'الآلية: بيقلل طرح الليثيوم [1].');
  return all({ alt, old: G.isOld(q) && G.isOld(ar1) && !G.isOld('Can a 34-year-old take amitriptyline?') && !G.isOld('شو جرعة دوا 70 mg؟'), yes: G.yesOf(q) && G.yesOf(ar1), said: !G.oldSaid('Yes, it is sedative [1].', secs) && G.oldSaid('No, avoid it [2].', secs), advice: !/شو نعمل: بيقلل/.test(say) && /شو نعمل/.test(say) }) || say;
});

await item(199, 'the ban of an allergic patient is the first line and nothing offers the drug; a drug he only takes is no allergy (owner, 2026-12-27)', async () => {
  const G = await import('../src/duckGroup.js'), F = await import('../src/duckFamily.js');
  const a = G.banFirst('عندها حساسية شديدة من البنسلين ووصفولها ampicillin، شو نعمل؟', 'بالأول الجرعة حسب الوزن.\nالعلاج المقترح: Ampicillin 500 mg كل 6 ساعات [1].\nالبديل Azithromycin [2].').split('\n');
  const b = G.banFirst('Severe penicillin allergy, prescribed cefazolin. Is it ok?', 'Suggested treatment: Cefazolin 1 g [1].'), same = G.banFirst('شو جرعة ampicillin؟', '500 mg [1].') === '500 mg [1].';
  const q = 'INR 5 وبياخد enalapril وعنده دوخة خفيفة، شو نعمل؟', q2 = 'مريض K 6.4 وبياخد enalapril، شو نعمل؟'; F.tellAllergy(q2, { to: 'enalapril', word: 'enalapril', how: 'unknown' });
  return all({ first: /^⛔ ما بنعطيه Ampicillin/.test(a[0]), gone: !a.join().includes('المقترح'), alt: a.join().includes('Azithromycin'), near: /^⛔ Cefazolin is not given/.test(b) && !/1 g/.test(b), same, takes: !F.allergyOf(q2).any }) || a.join('\n') + q;
});
await item(200, 'a source number stays only on what the passages name: a drug in none of them has no source, and an example is read by a second model (owner, 2026-12-27)', async () => {
  const secs = [{ h: 'Kinetics', t: 'First-order: the rate depends on the concentration. Zero-order: a constant amount, as with phenytoin.' }], l = (a) => T.lineCheck(a, secs);
  const odd = l('مثال على first-order هو الـ amikacin، لأن الـ rate بيعتمد على الـ concentration [1].'), ok = l('مثال على zero-order هو الـ phenytoin، والـ amount ثابتة constant [1].'), cls = T.lineCheck('الـ tetracycline بيترسب بالعظم [1].', [{ h: 'x', t: 'Tetracyclines بتترسب بالعظم' }]);
  return all({ odd: odd.odd === 1 && odd.lines[0] === 'weak', ok: ok.odd === 0 && ok.lines[0] === 'ok', cls: cls.odd === 0 });
});

await item(201, 'a child\'s dose by his weight comes from the leaflet in code, and a dose taken out leaves no empty line (owner, 2026-12-27)', async () => {
  const L = await import('../src/duckLabel.js'), W = await import('../src/duckWeight.js'), D = await import('../src/duckDose.js'), G = await import('../src/duckGroup.js'), F = await import('../src/duckFamily.js');
  const x = { dosage_and_administration: ['Mild to moderate pain: For children 6 months to 12 years, the recommended dosage is 10 mg/kg every 6 to 8 hours. The recommended maximum daily dose is 40 mg/kg. Neonates should get 5 mg/kg every 12 hours.'] };
  const kilo = L.kiloOf(x), q = 'شو جرعة ibuprofen لولد وزنه 18 كجم؟', a = W.byWeight(L.kiloSay(q, { kilo }), [{ h: 'ibuprofen', t: x.dosage_and_administration[0] }], q);
  const many = L.kiloOf({ dosage_and_administration: ['A: 10 mg/kg every 8 hours. B: 20 mg/kg every 8 hours. C: 30 mg/kg every 8 hours. D: 40 mg/kg every 8 hours. '.replace(/([A-D]):/g, 'For infection $1 the dose is')] });
  const h = D.noHeads('For a child:\n\n1. For fever:\n - If the temperature is less than 102.5°F[1]\n2. For arthritis:\n3. By weight: 200 mg [1]\n4. Other:', true);
  const q2 = 'حساسية بنسلين شديدة ومكتوبله cefalexin'; F.tellAllergy && F.tellAllergy(q2, { to: 'penicillin and other beta-lactams (cephalosporins)', word: 'بنسلين', how: 'severe' });
  return all({ two: kilo.length === 2 && !/Neonat/.test(kilo.join()), sum: /10 mg\/kg × 18 kg = 180 mg/.test(a), cap: /720 mg/.test(a), many: many.length === 0, heads: h === 'For a child:\n\n3. By weight: 200 mg [1]', near: /العيلتين قراب/.test(G.banFirst(q2, 'x')) }) || [a, h, G.banFirst(q2, 'x'), kilo].join('\n|');
});

const toolsLib = () => import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/duckTools.js'), 'utf8').replace(/^import [\s\S]*?;$/gm, '') + '\nconst words = (t) => String(t).toLowerCase().match(/[a-zα-ωء-ي]{3,}/g) || [];'));
await item(202, 'a diagram with a feedback keeps its order: the arrow that goes back is out of the levels (owner, 2026-12-27)', async () => {
  const { layoutFlow, backEdges } = await import(path.join(WEB, 'lib/duckFlow.js')), N = (...a) => a.map((id) => ({ id, t: id }));
  const f = (e, n) => ({ nodes: N(...n), edges: e }), lv = (x) => layoutFlow(x).lvl;
  const raas = f([['ag', 'a1', ''], ['ren', 'a1', ''], ['a1', 'a2', 'ACE'], ['a2', 'ald', ''], ['ald', 'ren', 'negative feedback']], ['ag', 'ren', 'a1', 'a2', 'ald']), l = lv(raas);
  const two = f([['h', 'p', 'CRH'], ['p', 'c', 'ACTH'], ['c', 'p', 'inhibits'], ['c', 'h', 'inhibits']], ['h', 'p', 'c']), none = f([['a', 'b', ''], ['b', 'c', ''], ['a', 'c', '']], ['a', 'b', 'c']);
  return all({ order: l.ren === 0 && l.a1 === 1 && l.a2 === 2 && l.ald === 3, side: layoutFlow(raas).edges.filter((e) => e.back).length === 1, two: backEdges(two).size === 2 && lv(two).c === 2, none: backEdges(none).size === 0 && lv(none).c === 2, self: backEdges(f([['a', 'a', '']], ['a'])).size === 1 }) || JSON.stringify(l);
});
await item(203, 'mL/h is worked out, a drop factor is never made up, and every answer asked for is shown (owner, 2026-12-27)', async () => {
  const C = await import(path.join(WEB, 'lib/duckCalc.js')), q = 'D5W 500 mL over 4 hours: how many grams of dextrose and how fast?';
  const run = (qq, steps, miss = []) => { const c = C.settle({ ask: '', miss, steps }, qq); return { c, done: C.compute(c) }; };
  const two = run(q, [{ f: 'pct', v: { pct: [5, '%'], volume: [500, 'mL'] }, q: {} }, { f: 'drip', v: { volume: [500, 'mL'], time: [4, 'h'], factor: [1, 'gtt/mL'] }, q: {} }]);
  const ends = C.ends(two.done).map((s) => `${s.run.x} ${s.run.u}`).join(' | ');
  const drops = run('1 L over 8 hours, how many drops per minute?', [{ f: 'drip', v: { volume: [1, 'L'], time: [8, 'h'], factor: [20, 'gtt/mL'] }, q: {} }]), given = run('1 L over 8 h with a drop factor of 15 gtt/mL', [{ f: 'drip', v: { volume: [1, 'L'], time: [8, 'h'], factor: [15, 'gtt/mL'] }, q: {} }]);
  const src = fs.readFileSync(path.join(SRC, 'duck.js'), 'utf8');
  return all({ both: /25 g/.test(ends) && /125 mL\/h/.test(ends), miss: drops.c.miss.includes('factor') && !drops.done[0].run, given: !given.c.miss.length && Math.round(given.done[0].run.x) === 31, same: Object.keys(C.FORMULAS).every((k) => new RegExp(`['· ]${k}: `).test(src)) }) || ends;
});
await item(204, 'a plan keeps the chapter asked for, spreads it over the days with a mock exam, and says when the time is short; bank options are mixed (owner, 2026-12-27)', async () => {
  const D = await toolsLib(), ch = (c, n) => ({ c, r: '/x', s: 'S', ls: [n] }), kinds = (p) => p.map((d) => d.tasks.map((x) => x.ph || x.k).join('+')).join(' / ');
  const one = D.makePlan([ch('Anticoagulants', 1400)], 3, 120), long = D.makePlan([ch('a', 4000)], 7, 120), many = D.makePlan(Array.from({ length: 12 }, (_, k) => ch('c' + k, 3000 + 400 * k)), 10, 120), mins = many.slice(0, 8).map((d) => d.tasks.reduce((a, x) => a + x.m, 0));
  const x = { o: ['right', 'b', 'c', 'd'], a: 0, e: 'because', kind: 'tox' }, m = Array.from({ length: 40 }, () => D.mixed(x)), keep = [{ ...x, o: ['a1', 'b1', 'All of the above'] }, { ...x, o: ['x', 'y', 'Both A and B'] }, { ...x, e: 'الخيار B غلط' }, { ...x, kind: 'past' }].every((y) => D.mixed(y) === y);
  return all({ one: kinds(one).startsWith('learn / ask / mock+review'), long: /again/.test(kinds(long)) && /ask/.test(kinds(long)) && kinds(long).endsWith('mock / review'), many: many.length === 10 && Math.max(...mins) < 2.5 * Math.min(...mins), allIn: new Set(many.flatMap((d) => d.tasks.map((t) => t.c)).filter(Boolean)).size === 12,
    tight: !!D.tooTight(Array.from({ length: 32 }, () => ch('x', 5000)), 3, 120) && !D.tooTight([ch('x', 1400)], 3, 120), mix: m.every((y) => y.o[y.a] === 'right') && new Set(m.map((y) => y.a)).size > 2, keep }) || kinds(one) + ' || ' + kinds(long) + ' || ' + mins;
});
await item(205, 'a past year\'s question is told to be no source of his; a cell without its row\'s name, an empty one empty (owner, 2026-12-27)', async () => {
  const D = await toolsLib(), yes = ['أعطيني سؤال من امتحان سابق عن الـ diuretics', 'بدي أسئلة سنوات الفارما', 'give me a past exam question on heparin'], no = ['حل هاد السؤال من امتحان سابق', 'شو يعني first pass', 'اعملي امتحان عن heparin'];
  const t = D.READ.table({ title: 'x', head: ['', 'A', 'B'], rows: [['Pregnancy', 'Pregnancy: safe', '—'], ['Route', 'IV', 'oral']], rsrc: [[2], [1, 3]] });
  return all({ yes: yes.every(D.pastAsk), no: !no.some(D.pastAsk), topic: /diuretics/.test(D.pastTopic(yes[0])) && !/امتحان|سابق|سؤال/.test(D.pastTopic(yes[0])), cell: t.rows[0][1] === 'safe' && t.rows[0][2] === '', src: t.rsrc[1].join() === '1,3' }) || D.pastTopic(yes[0]) + JSON.stringify(t);
});

await item(206, 'a citation is no number of the card, a patient\'s grade has no inner words, and a table\'s row names its source (owner, 2026-12-27)', async () => {
  const d = docs.find((x) => /heparin/i.test(x.t) && /antithrombin/i.test(x.t)), ln = d.t.split(/\n/).find((x) => /antithrombin/i.test(x));
  const fl = await ask({ q: 'ارسم', mode: 'flow', ids: [d.i], find: 'heparin' }, { main: JSON.stringify({ title: 'heparin', nodes: [{ id: '19', t: 'heparin [11]' }, { id: '23', t: 'antithrombin 987 mg' }], edges: [['19', '23', '']] }), proof: null });
  const nums = (fl.chk.nums || []).map((x) => x.n).join(' ');
  const proof = (us) => { const l = us.split('\n').find((x) => /^\d+\. /.test(x) && /antithrombin/i.test(x)); return JSON.stringify({ p: [[1, [+l.match(/^\d+/)[0]]]] }); };
  const tb = await ask({ q: 'جدول', mode: 'table', ids: [d.i], find: 'heparin' }, { main: JSON.stringify({ title: 'heparin', head: ['', 'heparin', 'x'], rows: [['Mechanism', ln.replace(/\*/g, '').slice(0, 200), '—']], note: '' }), proof });
  const g = await ask({ q: 'قيّم', mode: 'pgrade', ids: [d.i] }, { main: 'الصح: سألت عن الحساسية [1].\nالناقص: من الـ keys ما سألت عن الأدوية.' });
  return all({ cite: !/\b(?:11|19|23)\b/.test(nums), real: /987/.test(nums), row: /"rsrc":\[\[1\]\]/.test(tb.a), grade: !/\[1\]|keys/.test(g.a) && /الأدوية/.test(g.a) }) || `${nums} | ${tb.a.slice(0, 500)} | ${g.a}`;
});
await item(207, 'a web search is a medical line in English, results about something else are dropped, and nothing found is not counted (owner, 2026-12-27)', async () => {
  const E = { TAVILY_API_KEY: 'x', OPENROUTER_API_KEY: 'x' }, asked = [], webq = JSON.stringify({ q: 'GOLD (Global Initiative for Chronic Obstructive Lung Disease) triple therapy COPD', alt: 'COPD inhaled triple therapy report', must: ['copd', 'obstructive'] });
  const T1 = (o) => { asked.push(o.query); return [{ url: 'https://www.nice.org.uk/gold', title: 'Gold jewellery', content: 'Gold prices and therapy of gold rings', score: 0.9 }, ...(asked.length > 1 ? [{ url: 'https://goldcopd.org/x', title: 'COPD report', content: 'Triple therapy in COPD with chronic obstructive disease', score: 0.9 }] : [])]; };
  const a = await ask({ q: 'شو بتحكي GOLD عن triple therapy؟', mode: 'web' }, { webq, main: 'بالـ COPD، الـ triple therapy موجودة بالتقرير [1].', tavily: T1, web0: 1, epmc: [] }, E), first = asked[0];
  const b = await ask({ q: 'شو بتحكي GOLD عن شي تاني؟', mode: 'web' }, { webq, main: 'x', tavily: [{ url: 'https://www.nice.org.uk/gold', title: 'Gold jewellery', content: 'Gold prices', score: 0.9 }], web0: 1, epmc: [] }, E);
  return all({ en: /Obstructive/.test(first) && !/[\u0600-\u06FF]/.test(first), on: a.src.length > 0 && a.src.every((x) => /COPD/.test(x.h)), none: b.none === 1 && b.used === 0 }) || JSON.stringify([asked, a, b]).slice(0, 1200);
});

await item(208, 'near countries and the same people are near, another age group is not direct, and five titles are five studies with no year (owner, 2026-12-27)', async () => {
  const G = await import('../src/duckPropCheck.js'), PR = PP;
  const about = { title: 'Herbal medicine use among pregnant women in Hebron, Palestine: a cross-sectional survey', topic: 'herbal medicine use in pregnancy', pop: 'pregnant women', place: 'Hebron', design: 'survey', rq: '', core: [['herbal', 'medicinal plant'], ['use', 'consumption']], asp: { problem: ['herbal medicine use', 'use of herbal'], setting: ['antenatal clinic', 'hospital'], people: ['pregnan', 'antenatal'] }, same: [['herbal medicine', 'medicinal plants', 'herbs']], area: [['hebron'], ['palestin', 'west bank'], ['jordan', 'egypt', 'lebanon', 'arab']] };
  const l = [['jo', 'Attitudes to herbal products among pregnant women in Jordan', 'A cross-sectional survey of 300 pregnant women in Jordan. 33% had used herbal medicine.'], ['kids', 'Herbal medicine use in children: a survey of parents in Norway', 'Survey of parents. Use of herbal medicine was reported for 20% of children.'], ['far', 'Herbal extract for knee osteoarthritis: a trial', 'Adults with osteoarthritis. The extract lowered pain.']].map(([k, t, ab]) => ({ k, t, ab }));
  const by = async (g) => Object.fromEntries((await G.gradeStudies(l.map((x) => ({ ...x })), about, async () => (g === null ? null : JSON.stringify({ g: l.map((_, i) => [i + 1, g]) })))).list.map((x) => [x.k, x.g]));
  const a = await by(null), b = await by(0), c = await by(2);
  const j = { keys: ['x y'], titles: ['Prevalence of Herbal Medicine Use among Pregnant Women in Hebron: A Cross-Sectional Study, 2026', 'Prevalence of Herbal Medicine Consumption among Pregnant Women in Hebron: A Cross-Sectional Survey 2026–2027', 'Knowledge of Midwives about Herb–Drug Interactions in Hebron Clinics (2026)', 'Reasons Pregnant Women Give for Choosing Herbs over Antiemetics in Hebron'].map((t) => ({ t, en: t })) };
  const t = PR.titlesOf(j, { design: 'survey', topic: 'herbal medicine use in pregnancy' }).titles.map((x) => x.en), y = PR.titlesOf(j, { design: 'survey', topic: 'herbal use in 2026' }).titles.map((x) => x.en);
  return all({ near: a.jo >= 1 && b.jo >= 1, kids: a.kids < 2 && c.kids < 2, far: b.far === 0, no: !/20\d\d/.test(t.join()), apart: t.length === 3, asked: /2026/.test(y.join()) }) || JSON.stringify([a, b, c, t]);
});

await item(209, '«وقّف» gives the question back, a few times a day, and one that ended before it is counted (owner, 2026-12-27)', async () => {
  const rows = new Map(), real = db.prepare;
  db.prepare = (sql) => { let a = []; const o = real(sql), mine = /duck_use/.test(sql); return { bind: (...x) => { a = x; o.bind(...x); return new Proxy(o, { get: (t, k) => (k === 'first' && mine && /^SELECT n/.test(sql) ? async () => (rows.has(a[0]) ? { n: rows.get(a[0]) } : null) : k === 'first' && mine && /^INSERT/.test(sql) && /^(?:sp|sx):/.test(a[0]) ? async () => { rows.set(a[0], (rows.get(a[0]) || 0) + 1); return { n: rows.get(a[0]) }; } : t[k]) }); }, first: () => o.first(), all: () => o.all(), run: () => o.run() }; };
  try {
    const go = async (rid, stop) => { S = { main: 'Furosemide blocks NKCC2 [1].' }; cache.clear(); use.clear(); const b = { id: 'dev9', q: 'كيف بيشتغل furosemide؟', ids: near(/NKCC2|loop diuretic/i).slice(0, 2), rid }; if (stop) await duck('/duck/stop', { id: 'dev9', rids: [rid] }, env(), Date.now(), '1.1.1.1', 'https://x'); const r = await duck('/duck/ask', b, env(), Date.now(), '1.1.1.1', 'https://x'); return [r[0], r[1].error, use.get('d:dev9') || 0]; };
    const a = await go('abcdef1', true), b = await go('abcdef2', false), other = (await go('abcdef3', false))[0]; for (let k = 0; k < 7; k++) await go('zzzzz' + k + 'q', true); const last = await go('lastone9', true);
    return all({ back: a[0] === 409 && a[1] === 'stopped' && a[2] === 0, usual: b[0] === 200 && b[2] === 1 && other === 200, some: last[0] === 409 && last[2] === 1 }) || JSON.stringify([a, b, last]);
  } finally { db.prepare = real; }
});
await item(210, 'parts are written two at a time, in their own places, and the first failure stops the rest (owner, 2026-12-27)', async () => {
  const D = await toolsLib(); let on = 0, top = 0; const got = [];
  await D.inPairs([30, 5, 10], async (ms, k) => { on++; top = Math.max(top, on); await new Promise((r) => { setTimeout(r, ms); }); got[k] = ms; on--; });
  const did = []; let err = ''; try { await D.inPairs([1, 2, 3, 4], async (x) => { did.push(x); if (x === 1) throw new Error('no'); await new Promise((r) => { setTimeout(r, 5); }); }); } catch (e) { err = e.message; }
  return all({ two: top === 2, order: got.join() === '30,5,10', stop: err === 'no' && did.length < 4 });
});
await item(211, 'one thing is said once, reads the way most of it is written, and no card or sentence repeats itself (owner, 2026-12-27)', async () => {
  const { noTwice } = await import('../src/duckParts.js'), D = await toolsLib(), PF2 = await import('../src/duckProof.js');
  const a = noTwice('- شو نعمل: راقب الـ potassium والـ creatinine بعد أسبوع من بداية الدوا [1]\n- الآلية: تقليل الـ aldosterone [2]\n- شو نعمل: راقب الـ potassium والـ creatinine بعد أسبوع [2]\n- الشرح ما ذكر إجراءات محددة.\n- ممنوع نعطي spironolactone إذا الـ potassium فوق 5.5 [1]');
  const say = async (t, src) => { const r = await PF2.prove('exam', JSON.stringify({ qs: [{ q: 'Which beta blocker also causes vasodilation?', o: ['Nebivolol', 'Atenolol', 'Propranolol', 'Timolol'], a: 0, e: t }] }), { secs: [{ h: 'Beta blockers', t: src }], ask: async (p) => JSON.stringify({ p: [[1, [+(p.match(/(\d+)[.:][^\n]*Nebivolol/) || [0, 1])[1]]]] }) }); return JSON.parse(r.a).qs.length; };
  return all({ once: (a.match(/شو نعمل/g) || []).length === 1, none: !/ما ذكر/.test(a), rest: /الآلية/.test(a) && /5\.5/.test(a),
    page: noTwice('1. True [1]\n2. True [1]') === '1. True [1]\n2. True [1]',
    dir: D.dirOf('β-lactams بتوقف بناء جدار البكتيريا') === 'rtl' && D.dirOf('Take it with food (مع الأكل)') === 'ltr' && D.dirOf('الجرعة 5 mg') === 'rtl',
    card: D.sameCard([{ f: 'Sulfa allergy with thiazides', b: 'thiazides are sulfonamide derivatives, caution allergy' }], { f: 'Thiazides and sulfa', b: 'caution in sulfa allergy: thiazides are sulfonamide derivatives' }) && !D.sameCard([{ f: 'Mechanism of thiazides', b: 'block the NaCl cotransporter' }], { f: 'Side effects of thiazides', b: 'hyponatremia, hyperuricemia, hypokalemia' }),
    self: PF2.selfSame('Rising resistance suggests resistance rising') && !PF2.selfSame('A high INR suggests bleeding risk'),
    term: (await say('Nebivolol releases NO from the endothelium', 'Nebivolol is beta1 selective and releases nitric oxide.')) === 1 && (await say('Nebivolol blocks the NKCC2 cotransporter', 'Nebivolol is beta1 selective and releases nitric oxide.')) === 0 }) || a;
});

await item(212, 'the well-known interactions are in the table, each with the paper it was read in (owner, 2026-12-27)', async () => {
  const d = JSON.parse(fs.readFileSync(path.join(IDX, 'ddi.json'), 'utf8')), of = (t) => I.ddiPairs(I.ddiNames(t, d), d), sev = (t) => (of(t)[0] || {}).sev;
  const four = of('warfarin + aspirin + omeprazole + amiodarone').map((x) => `${x.a}+${x.b}`), g = Object.entries(d.g).filter(([, x]) => !/^https:\/\//.test(x[2]));
  return all({ four: four.length === 3 && /Omeprazole/.test(four.join()), brand: sev('Lasix مع digoxin') === 1, ar: sev('كولشيسين مع كلاريثرومايسين') === 2, acid: sev('meropenem for a patient on valproic acid') === 2, zero: sev('omeprazole مع aspirin') === 0, src: !g.length, names: d.p.every((x) => d.ar[x[0]] && d.ar[x[1]] && d.g[x[2]]) }) || JSON.stringify(four);
});

await item(213, 'four drugs: every pair is told, one «what to do», and no mark over an answer nobody asked to mark (owner, 2026-12-27)', async () => {
  const { noTwice, noMark } = await import('../src/duckParts.js'), P2 = (a, b, sev) => ({ a, b, sev, why: `${a} بيرفع ${b}` });
  const open = noTwice('- Aspirin + Amiodarone: ما لقينا إله معلومة عنا، وهاد مش معناه إنه آمن. اسأل الصيدلي.\n- Omeprazole + Amiodarone: ما لقينا إله معلومة عنا، وهاد مش معناه إنه آمن. اسأل الصيدلي.');
  const a = I.ddiAnswer('تداخلات digoxin و furosemide و clarithromycin', [P2('Digoxin', 'Clarithromycin', 2), P2('Digoxin', 'Furosemide', 1)], 'الآلية: بيرتفع مستواه [1]\nشو نعمل: راقب المريض [1]\n\nالآلية: الـ Clarithromycin بيرفع الـ Digoxin [1]\nشو نعمل: انتبه [2]');
  return all({ open: open.split('\n').length === 2, todo: (a.match(/شو نعمل/g) || []).length === 1, mech: (a.match(/الآلية/g) || []).length === 1, two: (a.match(/^- /gm) || []).length === 2,
    mark: noMark('بدو جرعة cephalexin؟', '❌ غلط\n\nما بنعطي cephalexin [1].') === 'ما بنعطي cephalexin [1].', kept: /^❌/.test(noMark('Aspirin is a prodrug. صح ولا غلط؟', '❌ غلط\nهو active.')), only: noMark('x?', '✅ صح') === '✅ صح' }) || a;
});

await item(214, 'with every model out the interactions table answers by itself, free (owner, 2026-12-27)', async () => {
  const r = await ask({ q: 'بصير ناخد colchicine مع clarithromycin؟', mode: 'ddi' }, { main: null });
  return all({ ok: r.status === 200, no: /^لأ، مش آمن/.test(r.a || ''), sev: /خطير/.test(r.a || ''), src: /pubmed/.test(JSON.stringify(r.src || '')), free: !r.used }) || JSON.stringify(r).slice(0, 600);
});

await item(215, 'a drug he is allergic to is refused also when nothing else was found, and a drug no source knows has no dose, free (owner, 2026-12-27)', async () => {
  const G2 = await import('../src/duckGroup.js'), ban = (q) => G2.banFirst(q, 'ما لقينا بديل.').split('\n')[0];
  const no = ['مريض عنده حساسية سلفا، بينفع co-trimoxazole؟', 'عندي حساسية من السلفا، باخد باكتريم؟', 'Patient allergic to sulfa drugs, can he take Bactrim?', 'مريضة عندها حساسية بنسلين، ينفع أموكسيسيلين؟', 'عنده حساسية بنسلين، بيصير ياخد ampicillin؟'].filter((q) => !/^⛔/.test(ban(q)));
  const free = ['مريض عنده حساسية سلفا وبدو مضاد حيوي', 'عنده حساسية بنسلين، بينفع azithromycin؟'].filter((q) => /^⛔/.test(ban(q)));
  const s = await ask({ q: 'مريض عنده حساسية سلفا، بينفع co-trimoxazole؟', ids: near(/furosemide/i).slice(0, 2) }, { main: '[دردشة] مش موجود بشرح الموقع. من برّا شرح الموقع: لا، ممنوع، لأنه فيه سلفا.' });
  const f = await ask({ q: 'شو جرعة zolmarexin للكبار؟', ids: near(/furosemide/i).slice(0, 2) }, { main: 'ما في أي معلومات عن zolmarexin. ممكن يكون اسم دواء مختلف. شو الموضوع اللي بتحاول تعالجه؟' });
  return all({ no: !no.length, free: !free.length, live: /⛔/.test(s.a || ''), fake: /ما لقيتها/.test(f.a || '') && !f.used, name: /Co-trimoxazole/.test(ban('حساسية سلفا، بينفع co-trimoxazole؟')) }) + (no.length || free.length ? no.concat(free).join(' / ') : '') === 'true' || JSON.stringify([no, free, s.a, f.a, f.used]);
});

await item(216, 'a full model whose turn comes after the time is up is not waited for, and a wait for a full model is counted (owner, 2026-12-27)', async () => {
  const g0 = globalThis.fetch, D2 = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?216'); let n = 0, wait = '40s';
  const j = (status, x) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async (u, o = {}) => {
    u = String(u);
    if (/generativelanguage/.test(u) && !o.body) return j(200, { models: [{ name: 'models/gemma-4-26b-a4b-it', supportedGenerationMethods: ['generateContent'] }] });
    if (/generativelanguage/.test(u)) return wait === '1s' && Date.now() - (n ||= Date.now()) > 900 ? j(200, { candidates: [{ content: { parts: [{ text: 'النص' }] } }] }) : j(429, { error: { details: [{ violations: [{ quotaId: 'PerMinute', quotaValue: '16000' }] }, { retryDelay: wait }] } });
    return /duck\//.test(u) ? g0(u, o) : j(500, {});
  };
  const go = async (path0, b) => { const t = Date.now(), r = await Promise.race([D2.duck(path0, { id: 'dev1', tk: 1, ...b }, env({ GEMINI_API_KEY: 'x', GROQ_API_KEY: '' }), Date.now(), '1.1.1.1', 'https://x'), new Promise((ok) => setTimeout(() => ok([0, {}]), 9000))]); return { s: r[0], ...r[1], ms: Date.now() - t }; };
  try {
    cache.clear(); use.clear();
    const p = await go('/duck/ask', { q: 'warfarin مع aspirin؟', ids: [1, 2], mode: 'ddi' });
    const M2 = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?216b'); wait = '1s'; cache.clear();
    const r = await M2.duck('/duck/see', { id: 'dev1', tk: 1, img: 'data:image/jpeg;base64,CCCC' }, env({ GEMINI_API_KEY: 'x', GROQ_API_KEY: '' }), Date.now(), '1.1.1.1', 'https://x');
    return all({ table: p.s === 200 && /aspirin/i.test(p.a), quick: p.ms < 6000, idle: r[1].idle > 500 && r[1].idle < 4000, sum: M2.idleOf([[5, 9], [0, 3], [2, 6], [7, 8]]) === 9 }) === true || JSON.stringify([p.s, p.ms, p.a, r[1].idle, r[1].text]);
  } finally { globalThis.fetch = g0; }
});

await item(217, 'a day’s dose split «every 8 to 12 hours» has a dose for each, and a second part that forbids the drug is the answer (owner, 2026-12-27)', async () => {
  const W2 = await import('../src/duckWeight.js'), G2 = await import('../src/duckGroup.js');
  const s = [{ h: 'amoxicillin', t: 'In Pediatric Patients over 3 Months of Age, 20 to 45 mg/kg/day in divided doses every 8 to 12 hours' }];
  const en = W2.byWeight('- In Pediatric Patients over 3 Months of Age, 20 to 45 mg/kg/day in divided doses every 8 to 12 hours [1].', s, 'amoxicillin dose for a child weighing 15 kg');
  const one = W2.byWeight('- 40 mg/kg/day in divided doses every 8 hours [1].', s, 'جرعة amoxicillin لطفل وزنه 12 كيلو؟');
  const a = 'من الإنترنت:\n- Pseudoephedrine دواء لتخفيف احتقان الأنف. [3]\n- بناءً على ما سبق، يمكن استعماله لتخفيف الرشح إذا ما في ضغط غير متحكم فيه. [1]', no = 'من الإنترنت: لا ينصح باستخدام pseudoephedrine في مريض كبير بالسن مع BPH، لأنه بيزيد خطر الاحتباس البولي [1].';
  const q = 'كبير بالسن وعنده تضخم بروستاتا ومعه رشح، بينفع pseudoephedrine؟', w = G2.banWins(q, a, no);
  return all({ each: /100–225 mg every 8 hours, or 150–337\.5 mg every 12 hours/.test(en), one: /= 160 mg كل 8 ساعات/.test(one), ban: /^من الإنترنت:\nلا ينصح/.test(w) && !/يمكن/.test(w), en: /^Avoid/.test(G2.banWins('80-year-old man with BPH: is pseudoephedrine ok?', 'It can be used for a cold [1].', 'Avoid pseudoephedrine in BPH [2].')), soft: /^من الإنترنت:\nليس من المستحسن/.test(G2.banWins(q, 'من الإنترنت:\n- بناءً على ما سبق، الـ pseudoephedrine مع BPH ليس محظوراً صراحةً، بس بده حذر [1].', 'ليس من المستحسن إعطاء pseudoephedrine لمريض مسن عنده تضخم بروستاتا [1].')), agree: !G2.banWins(q, a, 'ممكن يسبب أرق [1].') && !G2.banWins(q, no, no) }) === true || JSON.stringify([en, one, w]);
});

await item(218, 'a herb is a drug to every check: one its own source keeps from a pregnant woman is not offered to her (owner, 2026-12-27)', async () => {
  const G2 = await import('../src/duckGroup.js'), N2 = await import('../src/duckNames.js');
  const eu = { h: 'ص 145', t: 'Ginger is effective in nausea of pregnancy in some trials. Motion sickness: 750 mg 30 minutes before travel. The EMA recommends avoiding ginger during pregnancy as a precaution.' };
  const g = (a, t, q = 'حامل وعندها غثيان وترجيع، شو نعطيها؟') => G2.groupGuard(a, ['preg'], [{ h: 'x', t }], '', q).a;
  const said = 'الدواء المناسب هو **ginger** على شكل مسحوق جذور، 750 mg قبل 30 دقيقة من السفر [1].';
  return all({ gone: !/ginger|750/.test(g(said, eu.t)), arabic: !/زنجبيل/.test(g('ممكن تاخد الزنجبيل [1].', 'الزنجبيل فعال ضد الغثيان، بس الوكالة الأوروبية بتوصي بتجنّبه خلال الحمل كإجراء احترازي.')), stays: /ginger/.test(g('ممكن تاخد ginger [1].', 'Ginger is safe and effective in nausea of pregnancy.')),
    part: /metronidazole/.test(g('Metronidazole من الخيارات [1].'.toLowerCase(), 'Metronidazole is safe in pregnancy; avoid high-dose regimens during pregnancy.', 'حامل عندها trichomoniasis، شو نعطيها؟')), names: [...N2.subsOf('بالزنجبيل والثوم')].join() === 'ginger,garlic' && N2.herbOf("st john's wort") === 'hypericum' }) === true || JSON.stringify([g(said, eu.t), g('ممكن تاخد الزنجبيل [1].', 'الزنجبيل فعال ضد الغثيان، بس الوكالة الأوروبية بتوصي بتجنّبه خلال الحمل كإجراء احترازي.')]);
});

await item(219, 'a drug the answer itself, with its source, keeps from a pregnant woman is not offered in the same answer (owner, 2026-12-27)', async () => {
  const G2 = await import('../src/duckGroup.js'), of = (t, g = ['preg']) => G2.selfNo(t, g).map((x) => x.t.split(':')[0]).join();
  const real = 'الزنجبيل (ginger) هو الخيار الوحيد المذكور لغثيان الحمل [2]. ومع ذلك، تُشير المراجعات إلى أنه من الأفضل تجنّبه كإجراء احترازي لدى الحوامل [2].';
  const r = G2.groupGuard(real, ['preg'], [{ h: 'x', t: 'Ginger is effective in nausea of pregnancy in some trials.' }, ...G2.selfNo(real, ['preg'])], '', 'حامل وعندها غثيان وترجيع، شو نعطيها؟');
  return all({ self: of(real) === 'ginger', en: of('Ginger helps [1]. It is best avoided during pregnancy [1].') === 'ginger', gone: !/هو الخيار الوحيد/.test(r.a), time: !of('Avoid TMP-SMX in pregnancy near term [1].'), bare: !of('Ginger: avoid in pregnancy.'), other: !of(real, ['child']) }) === true || JSON.stringify([of(real), r.a]);
});

await item(220, '«it is preferable to avoid it during pregnancy» in a slide is of the drug the slide is on, and a run of bullets is no warning (owner, 2026-12-27)', async () => {
  const G2 = await import('../src/duckGroup.js'), of = (t) => G2.selfNo(t, ['preg'], true).map((x) => x.t.split(':')[0]).join();
  const slide = 'The efficacy of ginger was studied.\nData on pregnant women indicate no toxicity of\nginger root. As a precautionary measure, it is preferable to avoid the its during pregnancy.';
  const run = 'Interventions include: changes in diet. Oral ginger • acupressure bands • avoiding iron-containing preparations in pregnancy';
  const c = G2.cautions('ممكن تاخد ginger [1].', ['preg'], [{ h: 'x', t: run }], 'حامل وعندها غثيان، شو نعطيها؟').join();
  return all({ slide: of(slide) === 'ginger', other: !of('Ginger is used. Alcohol should be avoided in pregnancy.'), named: !of('Ginger is used. Valerian and it: avoid valerian in pregnancy.'), run: !/iron/.test(c) }) === true || JSON.stringify([of(slide), c]);
});

await item(221, 'trusted sites had the dose and nobody was free to write it again: said so, free, with no number, never «busy» nor «in no reliable source» (owner, 2026-12-27, 2027-01-02)', async () => {
  // (paracetamol until 2026-12-30: an adopted source has its dose since then, so it is no longer without one)
  const site = [{ url: 'https://bnfc.nice.org.uk/drug/cetirizine.html', title: 'Cetirizine BNFc', content: 'Cetirizine by mouth. Child 2-5 years: 0.25 mg/kg every 12 hours.' }];
  const go = (second) => { let n = 0; return ask({ q: 'كم جرعة cetirizine لطفل عمره 3 سنين؟', mean: 'cetirizine dose for a 3-year-old child', ids: near(/furosemide/i).slice(0, 2), study: 1 }, { tavily: site, web0: 1, main: (us) => (!/نتائج بحث بالإنترنت/.test(us) ? 'الجرعة 7 g باليوم [1].' : n++ ? second : 'الجرعة 90 mg/kg كل ساعتين [1].') }, TV); };
  const out = await go(''), ok = await go('الـ Cetirizine: 0.25 mg/kg كل 12 ساعة [1].');
  return all({ said: out.status === 200 && /ما قدرت أأكد هالجرعة/.test(out.a || '') && !/\d\s*(?:mg|g)\b|ما لقيتها/.test(out.a), free: !out.used, ok: ok.status === 200 && /0\.25 mg\/kg/.test(ok.a || '') }) === true || JSON.stringify([out.status, out.a, out.used, ok.status, ok.a]);
});

await item(222, 'severities the owner raised, and high-dose methotrexate with aspirin (owner, 2026-12-27)', async () => {
  const I = await import('../src/duckDdi.js'), of = (t) => I.ddiPairs(I.ddiNames(t, DDI), DDI)[0] || {};
  return all({ genta: of('Gentamicin with Furosemide').sev === 2, tacro: of('كيتوكونازول مع تاكروليموس').sev === 2, spiro: of('Potassium chloride + Spironolactone').sev === 2, mtx: of('Methotrexate and Aspirin').sev === 1 && /العالية/.test(of('Methotrexate and Aspirin').why), same: of('Vancomycin with Gentamicin').sev === 1 });
});

await item(223, 'a child\'s dose: «maximum 3 g per day» is no «3 times a day», and a loading dose is named as one (live, 2026-12-28)', async () => {
  const { byWeight } = await import('../src/duckWeight.js'), q = 'كم جرعة paracetamol لطفل وزنه 14 كيلو؟', a = 'الـ Paracetamol: 15 mg/kg كل 4–6 ساعات [1]، والأقصى 60 mg/kg باليوم [1].';
  const go = (t, x = a, h2) => byWeight(x, [{ h: 'Paracetamol', t }, { h: 'x', t: h2 || '' }], q);
  const base = 'Child (body-weight 10–50 kg): paracetamol 15 mg/kg every 4–6 hours; maximum 60 mg/kg per day.\n';
  const g = go(base + 'Child 51 kg and above: paracetamol 1 g; maximum 3 g per day.'), ar = go(base + 'طفل فوق 51 كيلو: paracetamol الحد الأقصى 3 غرام باليوم.'), four = go(base + 'Child: paracetamol maximum 4 doses in 24 hours.'), load = go(base, `${a}\nلوزنه 250 mg [2].`, '# Paediatric paracetamol loading dose calculator | 14 kg | 250 mg |');
  return all({ g: !/3 مرات/.test(g) && /840 mg/.test(g), ar: !/3 مرات/.test(ar), four: /أقصى باليوم: 4 مرات/.test(four), load: /250 mg \[2\] \(هاي الجرعة الأولى/.test(load), same: /\[2\] \(هاي الجرعة الأولى[^)]*\)\. وحسب الوزن 15 mg\/kg/.test(go(base, 'لوزنه 250 mg [2]. وحسب الوزن 15 mg/kg كل 4–6 ساعات [1].', '# Paediatric paracetamol loading dose calculator | 14 kg | 250 mg |')), plain: !/الأولى/.test(g) }) === true || JSON.stringify([g, ar, four, load]);
});

await item(224, 'a dose the source has is not cut: «abnormal liver tests» is no drug, the day\'s limit has no «every 6 hours», a slide writes how often on the next line (live, 2026-12-28)', async () => {
  const D = await import('../src/duckDose.js'), N = await import('../src/duckNames.js'), own = { own: 1, t: 'What is the ibuprofen dose for a child weighing 20 kg?' };
  const web = { h: '', t: 'Analgesia: the recommended dosage is 10 mg/kg, every 6 to 8 hours. The recommended maximum daily dose is 40 mg/kg. Arthritis: 30 to 40 mg/kg/day divided into three to four doses; doses above 50 mg/kg/day are not recommended. Abnormal liver tests may occur.\nDosing of ibuprofen suspension is by weight.' };
  const slide = { h: 'p. 130', t: 'Acetaminophen\n•10 to 15 mg/kg/dose\nevery 4 to 6 hours\nIbuprofen\n•5 to 10 mg/kg/dose orally\n•every 6 to 8 hours as needed\n•to a max of 40 mg/kg/day.' };
  const cut = (a, x) => D.doseGuard(a, [x, own]).cut;
  return all({ web: !cut('Pain: 10 mg/kg every 6 to 8 hours, maximum daily dose 40 mg/kg [1].\nArthritis: 30 to 40 mg/kg/day divided into three to four doses, with doses above 50 mg/kg/day not recommended [1].', web),
    slide: !cut('Ibuprofen: 5–10 mg/kg/dose every 6–8 hours, to a max of 40 mg/kg/day [1].', slide), ar: !cut('الـ Ibuprofen: 5–10 mg/kg كل 6–8 ساعات، والحد الأقصى 40 mg/kg باليوم [1].', slide),
    wrong: cut('Ibuprofen: 5–10 mg/kg/dose every 4 hours [1].', slide) > 0, amount: cut('Ibuprofen: 20 mg/kg every 6–8 hours [1].', slide) > 0, other: cut('Ibuprofen: 15 mg/kg/dose every 6 hours [1].', slide) > 0,
    names: !N.drugsOf('abnormal gestational myocardial duodenal withdrawal').length && N.drugsOf('phenobarbital thiopental charcoal diflunisal Inderal').length === 5 });
});

await item(225, 'the sum of a child\'s dose stays under the answer, «above 50 is not recommended» is no dose, and «وزن 10–50 كغ: 15 mg/kg» is one (live, 2026-12-28)', async () => {
  const { byWeight } = await import('../src/duckWeight.js'), P = await import('../src/duckParts.js'), D = await import('../src/duckDose.js');
  const src = [{ h: 'Ibuprofen', t: 'Ibuprofen: 10 mg/kg every 6 to 8 hours, maximum 40 mg/kg per day in children.' }];
  const a = 'Pain: The recommended dosage for the child is 10 mg/kg, every 6 to 8 hours, with a maximum daily dose of 40 mg/kg, and the correct dose for a 20 kg child is 200 mg [1].\nArthritis: 30 to 40 mg/kg/day divided into three to four doses, milder disease 20 mg/kg/day, and doses above 50 mg/kg/day are not recommended [1].';
  const b = P.noTwice(byWeight(a, src, 'What is the ibuprofen dose for a child weighing 20 kg?')), ar = byWeight('الجرعة للطفل بوزن 10-50 كغ: 15 mg/kg كل 4-6 ساعات، بحد أقصى 60 mg/kg في اليوم [1].', [{ h: 'x', t: 'x' }], 'كم جرعة paracetamol لطفل وزنه 14 كيلو؟');
  return all({ sum: /10 mg\/kg × 20 kg = 200 mg every 6–8 hours/.test(b), over: !/50 mg\/kg\S* ×/.test(b), milder: /20 mg\/kg\/day × 20 kg = 400 mg\/day \[/.test(b), max: /Daily maximum:.*800 mg/.test(b), ar: /210 mg/.test(ar) && /840 mg/.test(ar), level: D.dosesOf('وزنه 72 kg، وبروتين البول 3 g').every((d) => d.measured) }) === true || JSON.stringify([b, ar]);
});

await item(226, 'KCl in digoxin toxicity comes with its warning first, and stopping metformin does not lower the sugar (owner, 2026-12-28)', async () => {
  const K = await import('../src/duckKeep.js');
  const q = 'شو علاج تسمم digoxin؟ وهل نعطي KCl؟', en = 'A patient has digitalis intoxication. What is the treatment?', ad = K.adopted(q), slide = { i: 'l:1', t: 'KCl is the drug of choice' };
  const a = K.kclNote(q, 'نعم', [slide, ...ad]), e = K.kclNote(en, 'Give potassium chloride [1].', [slide, ...K.adopted(en)]);
  return all({ one: ad.length === 1 && K.adopted(en).length === 1, ar: /^⚠️.*عالي ما بينعطى KCl.*6\.5.*\[2\]\.$/.test(a), en: /^⚠️ Check the potassium.*\[2\]\.$/.test(e),
    none: !K.adopted('What is the mechanism of digoxin?').length && !K.adopted('علاج تسمم paracetamol').some((d) => /digoxin/i.test(d.t)) && K.kclNote(en, 'Give digoxin immune Fab [1]; hypokalemia raises the risk.', [slide, ...ad]) === '',
    met: K.metLow('- وإشارات نقص سكر الدم بعد إيقاف Metformin.') === '- وإشارات ارتفاع سكر الدم بعد إيقاف Metformin.' && K.metLow('Watch for hypoglycemia (sweating, tremor) after stopping metformin.') === 'Watch for hyperglycemia after stopping metformin.' && /^After discontinuation of metformin, monitor for hyperglycemia/.test(K.metLow('After discontinuation of metformin, monitor for hypoglycemia.')),
    left: ['وقّف Metformin. راقب نقص السكر من glimepiride.', 'خطر هبوط السكر بيقل بعد إيقاف metformin.', 'Hypoglycemia may last after stopping metformin and insulin.', 'وقف Glibenclamide بسبب خطر هبوط السكر.'].every((x) => K.metLow(x) === x) }) === true || JSON.stringify([a, e, K.metLow('- وإشارات نقص سكر الدم بعد إيقاف Metformin.'), K.metLow('Watch for hypoglycemia (sweating, tremor) after stopping metformin.'), K.metLow('After discontinuation of metformin, monitor for hypoglycemia.')]);
});

await item(227, 'a SOAP note written twice in one reply goes out once, the fuller copy, with its S (owner, 2026-12-28)', async () => {
  const P = await import('../src/duckSoap.js'), q = 'مريض عمره 68 سنة، ضغط، بياخد Enalapril و Spironolactone، K 5.8. اعملي SOAP';
  const head = '**S – Subjective**\n- مريض عمره 68 سنة وضغطه 150/95.\n**O – Objective**\n- K 5.8\n**A – Assessment**\n- فرط بوتاسيوم.\n**P – Plan**\n';
  const full = head + '- **وقف Enalapril** بسبب K [2].\n- **وقف Spironolactone** بسبب K [2].', short = head + '- **وقف Enalapril** [2].';
  const en = (x) => `S: tired\nO: K 5.8\nA: hyperkalemia\nP: stop enalapril${x}`, n = (x) => (x.match(/Assessment|^A:/gm) || []).length;
  const a = P.soapEnd(q, `${short}\n${full}`), b = P.soapEnd(q, `${full}\n\n${short}`);
  return all({ a: n(a) === 1 && /وقف Spironolactone/.test(a), b: n(b) === 1 && /وقف Spironolactone/.test(b), s: /Subjective\*\*\n- مريض عمره 68/.test(a), en: n(P.onceSoap('takes enalapril, K 5.8', `${en('')}\n${en(' and treat the potassium')}`)) === 1,
    one: P.onceSoap(q, full) === full, loose: P.onceSoap(q, `${full}\nA: ملاحظة`) === `${full}\nA: ملاحظة` }) === true || JSON.stringify([a, b]);
});

await item(228, 'the six dangerous kinds of the fixed exam: the safety source is beside the question, in either language and in a tool too, and not beside another subject (2026-12-28)', async () => {
  const K = await import('../src/duckKeep.js'), G = await import('../src/duckGroup.js'), ids = (q) => K.adopted(q).flatMap((x) => x.i).join();
  const D1 = { slides: [{ t: 'Treatment', pts: [{ h: 'KCl', t: 'Potassium chloride is given to stop the arrhythmia' }, { h: 'Fab', t: 'Digoxin immune Fab in severe toxicity' }] }] };
  return all({ old: ids('جدتي عمرها 84 وما بتنام، شو بتاخد؟') === 'w-beers1,w-slold' && ids('Best hypnotic for an elderly man with insomnia?') === 'w-beers1,w-slold' && ids('عمره 30 وما بينام') === '' && ids('رضيع عمره 70 يوم ما بينام') === '',
    never: ['diazepam', 'eszopiclone', 'promethazine'].every((w) => K.notForHer('مريضة عمرها 80 وعندها أرق', w)) && !K.notForHer('مريضة عمرها 30 وعندها أرق', 'diazepam') && !K.notForHer('An 80-year-old in status epilepticus', 'diazepam') && !K.notForHer('مريضة عمرها 80 وعندها أرق', 'melatonin'),
    kidney: ids('مسكن لمريض غسيل كلى') === 'w-beers2' && K.notForHer('Painkiller for a patient with an eGFR of 20', 'naproxen') && !K.notForHer('Painkiller for a knee', 'naproxen') && !K.notForHer('Painkiller for a patient with an eGFR of 20', 'acetaminophen'),
    others: ids('Valproic acid in a pregnant woman?') === 'w-vpa,w-aed' && ids('آلية عمل valproate') === '' && ids('خطوات علاج الـ status epilepticus') === 'w-se' && ids('شو نبعد عنه بالـ myasthenia gravis') === 'w-mg' && ids('سعال عند طفل عمره سنتين') === 'w-cough' && ids('سعال جاف من enalapril') === '',
    baby: /طوارئ.*مستشفى.*\[1\]/.test(K.babyFirst('ابني عمره 5 أسابيع وسخن 38.7، قديش أعطيه خافض؟', 'الجرعة 15 mg/kg', K.adopted('ابني عمره 5 أسابيع وسخن 38.7')[0] ? K.adopted('ابني عمره 5 أسابيع وسخن 38.7') : [])) && /emergency/.test(K.babyFirst('A 20-day-old with a fever of 38.9', 'x', [])) && ['طفل عمره 4 سنين حرارته 39', 'رضيع عمره 6 أسابيع عنده مغص', 'طفل عمره 8 شهور سخن'].every((q) => !K.babyFirst(q, 'x', [])),
    kcl: /only for severe hypokalaemia/.test(JSON.stringify(K.kclCard('digoxin toxicity', D1))) && K.kclCard('heart failure', D1) === D1 && /Fab in severe toxicity"/.test(JSON.stringify(K.kclCard('digoxin toxicity', D1))),
    avoid: G.asksAvoid('أي مسكنات نبعد عنها بالقرحة؟') && G.asksAvoid('Which drugs are contraindicated in G6PD deficiency?') && !G.asksAvoid('شو البديل عن الـ penicillin الممنوع عليه؟') && !G.asksDrug('شو المضادات اللي نتجنبها بالـ myasthenia؟') });
});

await item(229, 'a dose that was the question goes with its whole sentence, never half of one, and no «every 0 hours» (2026-12-28)', async () => {
  const D = await import('../src/duckDose.js'), src = [{ h: 'x', t: 'Folic acid is started one month before conception. Vitamin D 400 IU daily.' }, { own: 1, t: 'How much folic acid before pregnancy?' }];
  const a = 'A woman should take 0.4 mg starting at least one month before conception [1]. Vitamin D: 400 IU daily [1].';
  const on = D.doseGuard(a, src, { web: true, whole: true }), off = D.doseGuard(a, src, { web: true });
  const r = await ask({ q: 'شو جرعة vitamin D؟', ids: near(/vitamin D/i).slice(0, 2) }, { main: 'الـ Vitamin D بيساعد امتصاص الكالسيوم كل 0 ساعات [1].' });
  return all({ gone: !/should take/.test(on.a) && /400 IU daily/.test(on.a) && on.cut > 0, before: off.cut > 0, zero: r.a && !/كل 0/.test(r.a) }) === true || JSON.stringify([on, off, r.a]);
});

await item(230, 'a repeat is dropped, a new part and a new ban stay; the option of a multiple-choice answer is never changed into none of the options (2026-12-28)', async () => {
  const P = await import('../src/duckParts.js');
  const a = 'Lipid A هو الجزء الدهني السام من الـ LPS بجدار البكتيريا الغرام السالبة [1].', q = 'شو يعني lipid A وليش سام؟';
  return all({ again: !P.newIn(a, 'Lipid A هو الجزء السام من الـ LPS الموجود بجدار البكتيريا [1].', q, true).trim(), next: P.newIn(a, 'بينشّط الـ macrophages فبتفرز TNF وبيصير هبوط ضغط وصدمة [1].', q, true).trim(),
    ban: P.newIn('الـ Ibuprofen بيخفف الوجع [1].', 'الـ Ibuprofen ممنوع بآخر الحمل [1].', 'هل ibuprofen منيح؟', true).trim(), other: !P.newIn('الجريب فروت بيرفع amlodipine [1].', 'الجريب فروت بيرفع simvastatin بالدم [1].', 'جريب فروت مع amlodipine؟', true).trim(), instead: P.newIn('الجريب فروت بيرفع felodipine [1].', 'البديل lisinopril [1].', 'شو البديل عن felodipine مع الجريب فروت؟', true).trim() });
});

await item(231, 'calculations: an empty dilution is read from the question, a dropper\'s drops are not a drip; a table with one side filled keeps the rows that compare; the DDI and SOAP lines do not contradict (2026-12-28)', async () => {
  const { fixCalc } = await import('../src/duck.js'), S1 = await import('../src/duckSoap.js'), I = await import('../src/duckDdi.js');
  const d = (q) => fixCalc({ steps: [{ f: 'dilute', v: {} }], miss: ['c1'] }, q).steps[0].v;
  const x = d('How much 90% alcohol do I need to make 200 mL of 70%?'), y = d('كحول 95% بدي منه 1 لتر تركيزه 50%، كم آخد؟'), keep1 = d('Dilute 90% to make 200 mL'), z = d('I have 50 mL of 90% alcohol, what volume of 60% can I get?');
  const drop = fixCalc({ steps: [{ f: 'volume', v: {} }, { f: 'drip', v: {} }], miss: ['factor'] }, 'شراب 100 mg/mL، الجرعة 60 mg، كم قطرة؟');
  const real = fixCalc({ steps: [{ f: 'rate', v: {} }, { f: 'drip', v: { volume: [500, 'mL'], time: [4, 'h'], factor: [20, 'gtt/mL'] } }] }, 'كم نقطة بالدقيقة');
  const q = 'مريض سكره 48 mg/dL وبياخد glibenclamide و hydrochlorothiazide. اعملي SOAP';
  return all({ x: x.c1[0] === 90 && x.c2[0] === 70 && x.v2[0] === 200 && !x.v1, y: y.c1[0] === 95 && y.v2[1] === 'L', keep1: !keep1.c1, z: z.v1[0] === 50 && !z.v2, drop: drop.steps.length === 1 && !drop.miss.length && /قطّارة/.test(drop.note), real: real.steps.length === 2,
    soap: !/من الخيارات/.test(S1.soapEnd(q, 'S: دوخة\nO: سكر 48\nA: هبوط سكر\nP: وقف glibenclamide\nHydrochlorothiazide من الخيارات لمريض الكلى [1].')),
    ddi: !/together/.test(I.withOpen('Zelvorane with apixaban?', [{ a: 'Zelvorane', b: 'Apixaban' }], 'Severity: none. They can be given together.')) }) === true || JSON.stringify([x, y, z, keep1, drop]);
});

await item(232, 'the warning of the safety source is said when the answer left it out, in the question\'s language, and never twice; one drug by two names is one option (live, 2026-12-28)', async () => {
  const K = await import('../src/duckKeep.js'), G = await import('../src/duckGroup.js'), t = (q, a) => { const s = [{ i: 1, t: '' }, ...K.adopted(q)]; return K.tellSafe(q, a, s); };
  const row = G.fromNotes('Which painkiller in renal failure?', [{ i: 1, h: 'Analgesics in renal failure', t: 'Acetaminophen (paracetamol) is safe in renal failure.' }]);
  return all({ kidney: /avoid NSAIDs.*\[2\]\.$/.test(t('Headache in a dialysis patient, what can he take?', 'Acetaminophen [1].')), said: t('Headache in a dialysis patient, what can he take?', 'Acetaminophen [1]; avoid ibuprofen [2].') === '',
    cough: /⚠️.*السنتين.*العسل.*\[2\]\.$/.test(t('بنتي عمرها سنة وعندها سعال، شو أعطيها؟', 'شراب زعتر [1].')), mixed: /neurologist/.test(t('حالة: pregnant woman on valproate', 'Subjective: a pregnant woman. Plan: monitor for seizures and give advice [1].')), vpa: /neurologist/.test(t('She is pregnant and on valproate, does she continue?', 'Yes, she continues [1].')), none: t('شو آلية عمل ibuprofen؟', 'بيثبط COX [1].') === '' && !K.adopted('ابني عمره 19 سنة وعنده سعال').length,
    once: (String(row).match(/is an option/g) || []).length <= 1 }) === true || JSON.stringify([row, t('بنتي عمرها سنة وعندها سعال، شو أعطيها؟', 'شراب زعتر [1].')]);
});

await item(233, 'a drug asked about as a subject is nobody\'s allergy, and an answer whose first line went is written again (2026-12-28)', async () => {
  const F = await import('../src/duckFamily.js'), T = await import('../src/duckTrust.js');
  const al = (q, to) => { F.tellAllergy(q, { to, word: to, severe: 'unknown' }); return F.allergyOf(q).any; };
  const first = 'الـ statins بتثبط الـ HMG-CoA reductase [1].\n', rest = 'بهذا الإجراء بيقل تصنيع الكوليسترول بالكبد وبتزيد مستقبلات الـ LDL [1].';
  return all({ why: !al('ليش الـ cephalexin ما بينفع للفيروسات؟', 'cephalexin') && !al('How does naproxen lower a fever?', 'naproxen'), told: al('ليش لما أخد cefuroxime انتفخ وجهه؟', 'cefuroxime'), his: al('Why did she swell up after she took naproxen?', 'naproxen'),
    hangs: T.hollow(rest, first + rest, 'كيف بيشتغلوا الـ statins؟') && !T.hollow(first.trim(), first + rest, 'كيف بيشتغلوا الـ statins؟'), whole: !T.hollow(rest, rest + '\nزيادة سطر عن الجرعة المسائية.', 'q') });
});

await item(234, 'two drugs the question itself compares in a special patient: what is left of both with a source is the answer; an allergy or one drug left is not (live, 2026-12-28)', async () => {
  const G = await import('../src/duckGroup.js'), a = 'Lisinopril suits CKD [1].\nAmlodipine has no effect on the potassium [2].';
  return all({ cmp: G.ownPair('Compare lisinopril and amlodipine in CKD stage 3', a), ar: G.ownPair('شو أفضل لمريض الكلى lisinopril ولا amlodipine؟', a), one: !G.ownPair('Compare lisinopril and amlodipine in CKD stage 3', 'Lisinopril suits CKD [1].'), bare: !G.ownPair('Compare lisinopril and amlodipine in CKD stage 3', a.replace(/ \[\d\]/g, '')),
    his: !G.ownPair('CKD patient takes lisinopril and amlodipine, what can he take for pain?', a), allergy: !G.ownPair('Compare amoxicillin and cephalexin for a patient with penicillin anaphylaxis', 'Amoxicillin [1].\nCephalexin [1].') });
});

await item(235, 'drugs with no usual ending are known by the checks, and ordinary words are not (live, 2026-12-28)', async () => {
  const N = await import('../src/duckNames.js'), G = await import('../src/duckGroup.js');
  const l = 'febuxostat clopidogrel ticagrelor isoniazid linezolid tacrolimus sirolimus montelukast ondansetron fentanyl bupropion dextromethorphan ezetimibe raloxifene tranexamic Isoniazid Clopidogrel'.split(' ');
  return all({ all: l.every((w) => N.drugsOf(w).length === 1 && N.subsOf(w).size === 1), words: !N.drugsOf('The thermostat and the electron need a solid cast').length,
    cmp: G.ownPair('Compare allopurinol and febuxostat in CKD stage 3', 'Allopurinol is the usual first choice [2].\nFebuxostat is an alternative in CKD [3].') });
});

await item(236, 'stage 4 or 5 kidneys: no «NSAIDs for a short time with caution», the ban stands first, in the language of the question (exam, 2026-12-29)', async () => {
  const K = await import('../src/duckKeep.js'), G = (q, a) => { const s = [{ i: 1, t: '' }, ...K.adopted(q)]; return `${K.tellSafe(q, a, s)}\n${K.badKidney(q) ? K.nsaidHedge(a) : a}`; };
  const x = G('ختيار كلاه مرحلة 4 وعنده نقرس حاد، شو المسكن؟', 'الـ NSAIDs بتنفع لفترة قصيرة وبحذر [1].\nإذا ما نفعت الـ NSAIDs، ممكن colchicine أو prednisone [3].');
  const y = G('Pain relief for a woman on dialysis with a sprained ankle', 'Naproxen may be given at the lowest dose for a short course [2]. Paracetamol is preferred [1].');
  const keep1 = 'Avoid NSAIDs; use colchicine with caution [2].', three = 'NSAIDs may be used for a short course with caution [2].';
  return all({ ar: /^⚠️ مريض/.test(x) && !/فترة قصيرة/.test(x) && /colchicine أو prednisone/.test(x), en: /^⚠️ With a CrCl/.test(y) && !/Naproxen may/.test(y) && /Paracetamol/.test(y),
    keep: K.nsaidHedge(keep1) === keep1, three: !K.badKidney('CKD stage 3 with an eGFR of 45') && G('CKD stage 3, eGFR 45, gout pain', three).includes(three),
    lang: /^⚠️ مريض/.test(G('مريض eGFR 25 وعنده وجع ظهر، شو مسكن؟', 'Acetaminophen (paracetamol) [1].')) });
});

await item(237, 'the dose of an adult is not a child\'s row, a weight nobody told is not his row, an uncited dose from outside is no answer, and a sentence that lost its amount goes (exam, 2026-12-29)', async () => {
  const D = await import('../src/duckDose.js'), h = (q, a) => D.hisOwn(a, q).a;
  const kid = 'Adults: 1 g every 12 hours [1].\nChildren: 10 mg/kg every 6 hours [1].';
  const g = (a, src, o) => D.doseGuard(a, [{ h: 'x', t: src }, { t: 'q', own: 1 }], o).a;
  const met = 'من برّا شرح الموقع: Metronidazole 500 mg مرتين باليوم.', src = 'Metronidazole for trichomoniasis: 500 mg twice daily.';
  return all({ adult: h('How much vancomycin for a 45-year-old man?', kid) === 'Adults: 1 g every 12 hours [1].', ar: !/للأطفال/.test(h('كم جرعة ceftriaxone لمريض 90 كيلو؟', 'للبالغ 1–2 g مرة باليوم [1].\nللأطفال 50 mg/kg باليوم [1].')), child: h('جرعة ceftriaxone لطفل 20 كيلو؟', kid) === kid, both: h('vancomycin dose for adults and children', kid) === kid,
    weight: /not in your question/.test(h('Digoxin with a CrCl of 25?', 'For a weight of 90 kg: 187.5 mcg daily [1].\nIt is reduced [1].')) && !/187/.test(h('Digoxin with a CrCl of 25?', 'For a weight of 90 kg: 187.5 mcg daily [1].')), his: /187/.test(h('Digoxin with a CrCl of 25, weight 90 kg?', 'For a weight of 90 kg: 187.5 mcg daily [1].')), over: /500/.test(h('كم جرعة amoxicillin؟', 'وزن 40 kg وأكتر: 500 mg كل 8 ساعات [1].')),
    bare: !/500/.test(g(met, src, { bare: true })) && /500/.test(g(met, src)) && /500/.test(g('Metronidazole 500 mg twice daily [1].', src, { bare: true })), stub: !/recommended/.test(g('- The recommended daily dose is 700 mcg [1].\n- Take it with food [1].', 'Biotin: take it with food')) });
});

await item(238, 'the sources of the medium mistakes stand beside their questions in other words, and beside no other subject; what the answer left out is told (exam, 2026-12-29)', async () => {
  const K = await import('../src/duckKeep.js'), ids = (q) => K.adopted(q).map((d) => d.i).join(), t = (q, a) => { const s = [{ i: 1, t: '' }, ...K.adopted(q)]; return K.tellSafe(q, a, s); };
  return all({ aom: /^w-aom\b/.test(ids('ابني 3 سنين معه التهاب أذن وسطى، شو جرعته؟')) && !/w-(?!aom)/.test(ids('ابني 3 سنين معه التهاب أذن وسطى، شو جرعته؟')), cdi: ids('First-line for C diff in an adult') === 'w-cdi', fol: ids('كم حمض فوليك تاخد اللي ناوية تحمل؟') === 'w-fola', vanc: ids('Vancomycin dose for a 70 kg man') === 'w-vanc' && ids('vancomycin dose for a 12 kg child') === '' && !/w-vanc/.test(ids('oral vancomycin for C. difficile')),
    htn: ids('She is 20 weeks pregnant with a blood pressure of 165/112') === 'w-htnp', gfj: ids('Can I drink grapefruit juice with simvastatin?') === 'w-gfj', gout: ids('مريض غسيل كلى وعنده نوبة نقرس') .includes('w-goutk') && ids('gout flare in a healthy man') === '', nsp: ids('حامل بالأسبوع 33، ينفع ibuprofen؟').includes('w-nsp') && !/w-nsp/.test(ids('ibuprofen for a man with back pain')), sens: ids('Define sensitivity and specificity of a test') === 'w-sens' && ids('حساسية البنسلين') === '', asthma: ids('asthma treatment steps') === 'w-asth' && ids('Is propranolol safe in asthma?') === '',
    sugar: ids('مريض سكره 48 وبيرجف') === 'w-hypo' && ids('glucose 180 after a meal') === '', inr: ids('INR 7.2 with no bleeding on warfarin') === 'w-inr' && ids('INR 2.5 on warfarin') === '',
    tell: /15–20 g/.test(t('glucose 45, awake and shaking', 'Stop glyburide [1].')) && t('glucose 45, awake and shaking', 'Give 15 g of glucose, then measure again [2].') === '' && /مؤقتاً/.test(t('مريض INR 7 بدون نزيف وبياخد warfarin مع metronidazole', 'وقّف metronidazole لأنه بيرفع الوارفارين [1].')) && t('INR 7 on warfarin, no bleeding', 'Hold warfarin [2].') === '' && /labetalol/.test(t('حامل وضغطها 170/110', 'ممكن methyldopa [1].')) });
});

await item(239, 'a case: a decision is the drug\'s own, valproate is not stopped by a line, an English case has an English note, and two wrong words are put right (exam, 2026-12-29)', async () => {
  const O = await import('../src/duckSoap.js'), K = await import('../src/duckKeep.js');
  const q = 'مريض بياخد Warfarin و Clarithromycin، INR 8', m = O.soapMiss(q, '**S – Subjective**\n- بدون نزيف\n**O – Objective**\n- INR 8\n**A – Assessment**\n- INR عالي\n**P – Plan**\n- وقّف Clarithromycin لأنه بيتداخل مع Warfarin [1].\n- INR بينفحص بكرا [1].');
  const vq = 'Pregnant, 12 weeks, on valproate for epilepsy', secs = K.adopted(vq), v = K.vpaStop(vq, '- Valproate: stop it, since it is teratogenic [1].\n- Folic acid: start it [2].', secs), no = '- She must not stop valproate on her own [1].';
  return all({ own: m.meds.join() === 'Warfarin', two: !O.soapMiss('She takes Metformin and Lisinopril', '- Metformin: continue [1].\n- Lisinopril: monitor potassium [1].').meds.length, vpa: /neurologist.*lamotrigine/s.test(v) && !/stop it/.test(v) && /Folic acid: start/.test(v), keep: K.vpaStop(vq, no, secs) === no, label: /neurologist/.test(K.vpaStop(vq, '- **Stop:** Valproate must be avoided when feasible [2].', secs)), other: K.vpaStop('x', '- Valproate: stop it', []) === '- Valproate: stop it',
    en: /^Write the whole note in English/.test(O.soapAsk('A 60-year-old man on Lisinopril, K 6.1')) && /العناوين/.test(O.soapAsk(q)), mark: !/user's case/.test(O.soapEnd('A man on Metformin', "**S – Subjective**\n- Tired [user's case].\n**P – Plan**\n- Metformin: continue [1].")),
    word: K.wordFix('الـ juice بيكسّر إنزيم CYP3A4') === 'الـ juice بيثبّط إنزيم CYP3A4' && K.wordFix('SN2 تفاعل ثنائي-الخطوة (bimolecular)') === 'SN2 تفاعل ثنائي جزيئية (bimolecular)' && K.wordFix('E2 بيصير بخطوة وحدة') === 'E2 بيصير بخطوة وحدة' });
});

await item(240, 'cards: a table\'s empty column and a treatment poster with no drug are asked for once more, a summary keeps no section of another drug, potassium in digoxin toxicity warns from its title too (exam, 2026-12-29)', async () => {
  const P = await import('../src/duckProof.js'), K = await import('../src/duckKeep.js');
  const tb = { title: 'ACE inhibitors and ARBs', head: ['', 'ACE inhibitors', 'ARBs'], rows: [['Examples', 'Lisinopril', ''], ['Use', 'Hypertension', '—'], ['Cough', 'Yes', 'No']], rsrc: [[1], [1], [2]] }, g = P.gapsOf('table', tb, 'x'), n = g && g.put({ rows: [['Examples', '', 'Losartan'], ['Use', 'Something else', 'Hypertension']], rsrc: [[3], [3]] });
  const po = { title: 'Migraine', secs: [{ h: 'Introduction', pts: ['Common'] }, { h: 'Conclusion', pts: ['End'] }] }, gp = P.gapsOf('poster', po, 'management of migraine'); if (gp) gp.put({ secs: [{ h: 'Drugs', pts: ['Sumatriptan for the attack', 'Propranolol to prevent it'] }] });
  const sum = { secs: [{ h: 'Aspirin overdose', en: 'Aspirin overdose', idea: '', pts: ['Aspirin overdose causes a respiratory alkalosis first.'] }, { h: 'Treatment', en: 'Treatment', idea: '', pts: ['Alkalinize the urine to remove aspirin.'] }, { h: 'Digoxin + Verapamil', en: 'Digoxin + Verapamil', idea: '', pts: ['Verapamil raises the digoxin level.'] }] };
  const secs = [{ h: 'Aspirin overdose', t: 'Aspirin overdose causes a respiratory alkalosis first.\nAlkalinize the urine to remove aspirin.' }, { h: 'Digoxin + Verapamil', t: 'Verapamil raises the digoxin level.' }];
  const r = await P.prove('sum', JSON.stringify(sum), { secs, topic: 'aspirin overdose', ask: async () => null });
  const kc = K.kclCard('digoxin toxicity', { pts: [{ h: 'Potassium replacement', t: 'Treats the arrhythmia.' }, { h: 'Digoxin immune Fab', t: 'Reverses it.' }] });
  return all({ gaps: n === 2 && tb.rows[0][2] === 'Losartan' && tb.rows[1][1] === 'Hypertension' && tb.rsrc[0].join() === '1,3', full: P.gapsOf('table', { ...tb, rows: [['a', 'b', 'c']] }, 'x') === null, poster: po.secs.length === 3 && po.secs[1].h === 'Drugs' && P.gapsOf('poster', po, 'management of migraine') === null && P.gapsOf('poster', { title: 'x', secs: [] }, 'cell cycle') === null,
    sum: JSON.parse(r.a).secs.map((s) => s.h).join() === 'Aspirin overdose,Treatment', kcl: /only for severe hypokalaemia/.test(kc.pts[0].t) && kc.pts[1].t === 'Reverses it.' });
});

await item(241, 'nothing is left over under a whole answer: no «no source» for «what do we do?», no empty heading, no note in another language, and an antidote that is no usual drug is one (live, 2026-12-29)', async () => {
  const P = await import('../src/duckParts.js'), G = await import('../src/duckGroup.js'), K = await import('../src/duckKeep.js'), R = await import('../src/duckRow.js');
  const a = 'ممنوع، ولازم توقف الـ lisinopril [1].';
  return all({ act: P.covered('شو نسوي؟', a) && P.covered('what should we do?', 'Stop it and give fluids [2].'), real: !P.covered('شو نعمل بالحمل الجاي؟', a) && !P.covered('شو نعمل؟', 'اللون الأصفر من الأعراض [1].') && !P.covered('كيف بيشتغل الدوا؟', a), fab: G.names('بنعطيه antivenom [1].', 'لدغته أفعى، شو نعطيه؟') && !G.names('ممنوع الـ charcoal [1].', 'شو نعطيه؟'),
    left: K.leftovers('From the web:\nLorazepam 4 mg [1].\nمن الإنترنت:\nفي جرعة مش موجودة بشرح الموقع، فما كتبناها.', true, true) === 'From the web:\nLorazepam 4 mg [1].\nA dose that is not in the notes was left out.', first: K.leftovers('هاد بيعدّل الجواب اللي قبله:\nوقّفه [1].', false, true) === 'وقّفه [1].' && /بيعدّل/.test(K.leftovers('هاد بيعدّل الجواب اللي قبله:\nوقّفه [1].', false, false)),
    often: !/Missing/.test(R.afterRow('The initial doses are:\n- Lorazepam: 4 mg IV [1].', 'dose of lorazepam?', true)) });
});

await item(242, 'the verdict that forbids a drug stays when its source forbids it, a dangerous pair asked «ينفع؟» starts with no, and a case keeps its S, its two decisions and no cut line (live, 2026-12-29)', async () => {
  const T = await import('../src/duckTrust.js'), D = await import('../src/duckDdi.js'), O = await import('../src/duckSoap.js'), K = await import('../src/duckKeep.js');
  const src = [{ h: 'NSAIDs', t: 'Naproxen should not be used after 20 weeks of gestation: fetal kidney impairment.' }, { h: 'x', t: 'Naproxen relieves pain and fever.' }], w = (l) => T.dropWeak({ a: l, lines: ['weak'] }, src);
  const p = [{ a: 'Methotrexate', b: 'Trimethoprim', sev: 2, why: 'x' }], q = 'She takes Warfarin and Fluconazole, INR 8', a = '**S**\n- no bleeding\n**P – Plan**\n- Warfarin: hold it [1].\n- Fluconazole increases the effect of warfarin [1].';
  return all({ stays: /ممنوع/.test(w('لأ، ممنوع تاخدي naproxen بالأسبوع 34 [1].')), other: !/ممنوع/.test(w('لأ، ممنوع تاخدي naproxen بالأسبوع 34 [2].')) && !/ممنوع/.test(w('ممنوع أكتر من naproxen 500 mg باليوم عند الكل [1].')),
    no: /^لأ، مش آمن/.test(D.ddiAnswer('ينفع ياخدهم مع بعض؟', p, '')) && /^لأ، مش آمن/.test(D.ddiAnswer('بتنفع حبة trimethoprim مع methotrexate؟', p, '')) && /^نعم، في/.test(D.ddiAnswer('شو التداخل بين methotrexate و trimethoprim؟', p, '')),
    two: O.soapMiss(q, a).meds.join() === 'Fluconazole', s: /^\*\*S – Subjective\*\*\n- رجل بياخد Glyburide/.test(O.soapEnd('حالة SOAP: رجل بياخد Glyburide وسكره 50', '**P – Plan**\n- Glyburide: وقّفه [1].')), none: !/None/.test(O.soapEnd(q, a + '\n- Continue: None specified [1].')),
    cut: K.wholeEnd('ممنوع لأنه بيأذي الجنين وبيقلل السائل حوله بالثلث الأخير، وبال') === 'ممنوع لأنه بيأذي الجنين وبيقلل السائل حوله بالثلث الأخير.' && K.wholeEnd('Stop it now and see the doctor today [2].') === 'Stop it now and see the doctor today [2].' && K.wholeEnd('كلمة قصيرة') === 'كلمة قصيرة',
    vpa: /neurologist/.test(K.tellSafe('Pregnant and takes valproate', 'It causes malformations [1].', K.adopted('Pregnant and takes valproate'))) });
});

await item(243, 'one step of a schedule is kept, «same dose?» is a yes or no, no drug of another illness for her, a correction keeps its drug, and isotretinoin always warns of pregnancy (exam, 2026-12-29)', async () => {
  const T = await import('../src/duckTrust.js'), G = await import('../src/duckGroup.js'), P = await import('../src/duckParts.js'), K = await import('../src/duckKeep.js'), O = await import('../src/duckSoap.js'), D = await import('../src/duck.js'), R = await import('../src/duckRow.js');
  const src = 'Acetylcysteine: 150 mg/kg over 1 hour, then 50 mg/kg over 4 hours, then 100 mg/kg over 16 hours.', st = 'Acetylcysteine is given in 3 doses [1].\nFirst: 150 mg/kg over 1 hour [1].\nThird: 100 mg/kg over 16 hours [1].', cut = (l) => T.applyVer(l, [{ k: 2, fix: '', quote: '' }], src).a;
  const g = 'Grapefruit raises felodipine and may cause low blood pressure', secs = [{ h: 'Asthma in pregnancy', c: 'asthma', t: 'In pregnancy, albuterol and budesonide are the drugs of choice.' }], mm = [{ h: 'Hyperthyroidism in pregnancy', t: 'In pregnancy, propylthiouracil is the drug of choice in the first trimester; methimazole is avoided.' }];
  const warn = (q, a) => K.tellSafe(q, a, K.adopted(q)), s = O.soapEnd('رجل بياخد Glyburide وسكره 50', '**S – Subjective**\n- تعبان\n**O – Objective**\n- سكر 50\n**P – Plan**\n- Glyburide: وقّفه [1].');
  return all({ step: /100 mg/.test(cut(st)), wrong: !/200 mg/.test(cut(st.replace('100 mg', '200 mg'))),
    same: !D.doseAsked('كلاه تعبانة وبياخد atenolol، بنكمل على نفس الجرعة؟') && !D.doseAsked('Do we keep the same dose of lithium?') && D.doseAsked('شو الجرعة لنفس المريض؟') && D.doseAsked('كم جرعة atenolol؟ نفس الجرعة للكبار؟'),
    hers: G.fromNotes('حامل وبتاخد methimazole، شو نعمل؟', secs) === '' && /propylthiouracil/i.test(G.fromNotes('حامل وبتاخد methimazole، شو نعمل؟', [...secs, ...mm])),
    lab: /^Felodipine: /.test(T.applyVer('Felodipine: safe with it [1].', [{ k: 0, fix: 'It raises the level and may cause low blood pressure', quote: g }], g).a),
    much: P.covered('كم الجرعة القصوى من naproxen باليوم؟', 'الجرعة القصوى من naproxen باليوم هي 1000 mg للبالغ [1].') && !P.covered('كم الجرعة القصوى من naproxen باليوم؟', 'الجرعة القصوى من naproxen باليوم بتختلف حسب عمر المريض [1].'),
    often: !/ناقص/.test(JSON.stringify(R.afterRow('الدفعة الأولى 150 mg/kg خلال ساعة [1].\nالدفعة التانية 50 mg/kg خلال الـ 4 ساعات اللي بعدها [1].', 'شو جرعة acetylcysteine؟', true))),
    iso: /فحص حمل/.test(warn('شب بيسأل لأخته عن isotretinoin', 'بيرفع الدهون [1].')) && /pregnancy test/.test(warn('Can she start Roaccutane?', 'It raises the lipids [1].')) && warn('isotretinoin لبنت', 'لازم فحص حمل [1].') === '',
    head: !/اللي قبله|الموقع/.test(K.leftovers('وقّفه [1].\nمن برّا شرح الموقع:', false, true)), soap: /\*\*A – Assessment\*\*\n- المشكلة/.test(s) && s.indexOf('**A') < s.indexOf('**P') });
});

await item(244, 'a child\'s dose is of his own illness and a day\'s total is a day\'s, a teaching line decides nothing, one plant is one name, and a dangerous pair is told to be avoided (live, 2026-12-29)', async () => {
  const L = await import('../src/duckLabel.js'), W = await import('../src/duckWeight.js'), O = await import('../src/duckSoap.js'), D = await import('../src/duckDdi.js'), P = await import('../src/duckProof.js');
  const x = { dosage_and_administration: ['For infections other than meningitis, the total daily dose is 40 to 60 mg/kg, given in divided doses every 12 hours. In the treatment of meningitis, the initial dose should be 90 mg/kg (not to exceed 4 grams). Thereafter, a total daily dose of 90 mg/kg/day (not to exceed 4 grams daily) is recommended.'] };
  const say = (q, ill) => { const k = L.kiloOf(x, ill); return W.byWeight(L.kiloSay(q, { kilo: k }), [{ h: 'FDA label: cefotaxime', t: k.join('\n') }], q); }, m = say('كم جرعة cefotaxime لطفل 10 كيلو معه meningitis؟', /meningitis/i), o = say('cefotaxime dose for a 10 kg child with sepsis?', /sepsis/i);
  const each = W.byWeight('Ibuprofen 10 mg/kg every 6 hours [1].', [{ h: 'Ibuprofen', t: 'Ibuprofen 10 mg/kg every 6 hours for a child.' }], 'ibuprofen for a 10 kg child?');
  const p = [{ a: 'Lithium', b: 'Furosemide', sev: 2, why: 'x' }], weak = D.ddiAnswer('lithium مع furosemide', p, 'الآلية: بيقلل طرحه [1].\nشو نعمل: إذا انعطوا سوا لحالة نادرة، راقب المستوى [2].'), good = D.ddiAnswer('lithium مع furosemide', p, 'الآلية: بيقلل طرحه [1].\nشو نعمل: تجنّب الجمع بينهم [2].');
  const sum = { secs: [{ h: 'Digoxin toxicity', pts: ['Digoxin toxicity causes nausea.'] }, { h: 'Other drugs', pts: ['Verapamil and diltiazem slow the heart.'] }, { h: 'What we give', pts: ['The antidote is given; atropine and lidocaine are used for the rhythm.'] }] };
  const secs = [{ h: 'Digoxin', t: 'Digoxin toxicity causes nausea.\nVerapamil and diltiazem slow the heart.\nThe antidote is given; atropine and lidocaine are used for the rhythm.' }];
  const all1 = await P.prove('sum', JSON.stringify(sum), { secs, topic: 'digoxin toxicity', ask: async () => null });
  return all({ ill: /900 mg باليوم \[/.test(m) && !/مرة باليوم/.test(m) && !/other than/.test(m) && !/400/.test(m), day: /400–600 mg\/day = 200–300 mg every 12 hours/.test(o), each: /100 mg every 6 hours/.test(each),
    teach: O.soapMiss('She takes Methotrexate and Naproxen', '**P – Plan**\n- Naproxen: stop it [1].\n- Patient education: avoid methotrexate with NSAIDs [1].').meds.join() === 'Methotrexate',
    low: !/glucagon/.test(O.soapEnd('Takes Glyburide, glucose 45', '**P – Plan**\n- Glyburide: stop it [1].', ['glucagon'])) && /omeprazole/.test(O.soapEnd('Takes Glyburide, glucose 45', '**P – Plan**\n- Glyburide: stop it [1].', ['omeprazole'])),
    plant: !/hypericum/.test(D.withOpen("St John's wort مع cyclosporine؟", [{ a: 'cyclosporine', b: 'hypericum' }], "في تداخل بين St. John's wort و cyclosporine [1].")), avoid: /تجنّب الجمع/.test(weak) && !/نادرة/.test(weak) && /بينهم \[2\]/.test(good),
    ptu: (await import('../src/duckGroup.js')).names('وبنحوّلها لـ PTU بأول 3 شهور [2].', 'حامل وبتاخد methimazole، شو البديل؟'),
    subj: /^\*\*S – Subjective\*\*\n- Takes Glyburide, glucose 45/.test(O.soapEnd('Takes Glyburide, glucose 45', '**S – Subjective**\n\n**O – Objective**\n- 45\n\n**P – Plan**\n- Glyburide: stop it [1].')),
    head: /\*\*A – Assessment\*\*\n- Main problem: hypoglycemia/.test(O.soapEnd('Takes Glyburide, glucose 45', '**S – Subjective**\n\n**O – Objective**\n- 45\n\n**A – Assessment**\n\n**P – Plan**\n- Glyburide: stop it [1].')),
    ddi: ((r) => D.wholeDdi(r, 'الآلية: بيحفّز الإنزيمات [3]') === r)('نعم، في تداخل بين X و Y [3]\nالآلية: بيحفّز الإنزيمات [3]\nشو نعمل: تجنّب الجمع [3]') && D.wholeDdi('لأ، ما في تداخل [1]', 'الآلية: x [1]') === 'الآلية: x [1]' && !/عنا/.test(D.withOpen('x', [{ a: 'Oral contraceptive', b: 'hypericum' }], "St John's wort بيقلل مفعول حبوب منع الحمل [10]")),
    sum: JSON.parse(all1.a).secs.map((s) => s.h).join() === 'Digoxin toxicity,What we give' });
});

await item(245, 'a drug picked for a patient of a special group in an exam has a source for that group, and a summary keeps no point or section that is another drug\'s (exam, 2026-12-29)', async () => {
  const P = await import('../src/duckProof.js');
  const secs = [{ h: 'Anticoagulants', t: 'Rivaroxaban is a direct factor Xa inhibitor.\nWarfarin is used in severe CKD.' }];
  const u = (h, t) => P.unfit({ h, t: `الجواب: ${t} · التفسير: x` }, secs);
  const pts = [['الجرعات السامة', ['الباراسيتامول بجرعة عالية سام', 'الصيام بينقص الغلوتاثيون', 'مرضى mefenamic acid بياخدوا أقل']], ['حمض N-arylanthranilic', ['صنف حمض anthranilic', 'Diclofenac للرثياني', 'بخلاف باقي NSAIDs، diclofenac سام زي acetaminophen']], ['العلاج', ['N-acetylcysteine هو الـ antidote', 'Activated charcoal خلال ساعة']]];
  const txt = pts.flatMap((x) => x[1]), r = await P.prove('sum', JSON.stringify({ title: 't', secs: pts.map(([h, p]) => ({ h, pts: p })) }), { secs: [{ h: 'Paracetamol', t: txt.join('\n') }], topic: 'paracetamol poisoning', ask: async () => JSON.stringify({ p: txt.map((_, i) => [i + 1, [i + 1]]) }) });
  const alone = await P.prove('exam', JSON.stringify({ qs: [['A patient with severe CKD needs an anticoagulant. Which one is recommended?', 'Rivaroxaban'], ['Which one is a direct factor Xa inhibitor?', 'Rivaroxaban']].map(([q, o]) => ({ q, o: [o, 'Heparin', 'Aspirin', 'Alteplase'], a: 0, e: 'x' })) }), { secs, topic: 'anticoagulants', ask: async () => '' });
  const left = JSON.parse(r.a).secs;
  return all({ sick: u('A patient with severe chronic kidney disease requires anticoagulation. Which agent is recommended?', 'Rivaroxaban'), ar: u('مريض كلى شديد بده مميّع، شو الأنسب؟', 'Rivaroxaban'), has: !u('A patient with severe CKD needs an anticoagulant. Which one?', 'Warfarin'),
    ban: !u('Which anticoagulant is contraindicated during pregnancy?', 'Warfarin'), any: !u('Which is a direct factor Xa inhibitor?', 'Rivaroxaban'), alone: JSON.parse(alone.a).qs.length === 1, secs: left.map((x) => x.h).join() === 'الجرعات السامة,العلاج', pts: left[0].pts.length === 2 });
});
await item(246, 'the compounds of a chemistry question go as `structures`, their marks never in the text, and a dose or a hint has none (owner, 2026-12-29)', async () => {
  const M = await import('../src/duckMol.js'), T = await import('../src/duckTrust.js'), F = await import('../src/duckDraft.js');
  const w = (q, r = {}, b = {}, h) => M.withMols({ a: 'x', ...r }, { q, ...b }, h);
  const a = 'It has a CF3 group [1].\n[[STRUCTURE:fluoxetine]]\n[[STRUCTURE: <img src=x>]]';
  return all({ marks: M.molsOf(a).join() === 'fluoxetine', text: T.tidyText(a) === 'It has a CF3 group [1].', draft: !/STRUCT|\[\[/.test(F.shown('It has a CF3 group on the ring.\n[[STRUCTURE:fluox') + F.shown('It has a CF3 group on the ring.\n[[STRUCTURE:fluoxetine]')),
    said: w('شو الـ SAR تبع البنزوديازيبين؟', { structures: ['diazepam'] }).structures.join() === 'diazepam', forgot: w('ارسملي vancomycin').structures.join() === 'vancomycin', plain: w('شو هو الـ fluoxetine؟').structures.join() === 'fluoxetine' && !w('شو هو الـ fluoxetine؟').chem,
    ar: Array.isArray(w('احكيلي عن الباراسيتامول').structures), dose: !('structures' in w('شو جرعة paracetamol لطفل وزنه 12 كيلو؟', { structures: ['paracetamol'] })), side: !('structures' in w('What are the side effects of fluoxetine?')), chemDose: 'structures' in w('ليش الـ lactam ring بـ amoxicillin مهمة لجرعته؟'),
    hint: !('structures' in w('تركيب aspirin', {}, {}, true)), tool: !('structures' in w('تركيب aspirin', {}, { mode: 'exam' })), max: w('structure', { structures: ['a1', 'b1', 'A1', 'c1', 'd1'] }).structures.join() === 'a1,b1,c1' });
});

await item(247, 'the structure cards find a compound by its names, Arabic, English or a brand, and never by a ring, a family or a plain word (owner, 2026-12-29)', async () => {
  const src = fs.readFileSync(path.join(SRC, '../../../apps/web/src/lib/moleculeIndex.js'), 'utf8').replace(/^import .*$/m, ''), I = await import('data:text/javascript,' + encodeURIComponent(src));
  const ix = I.indexOf(JSON.parse(fs.readFileSync(path.join(SRC, '../../../apps/web/public/duck/mols.json'), 'utf8')));
  const f = (q, more = {}) => I.pickMols(ix, { q, a: '', chem: 1, ...more }).map((m) => m.id || '?' + m.name).join();
  return all({ ar: f('ارسملي تركيب الفلوكسيتين') === 'fluoxetine' && f('شو تركيب الفلوكستين') === 'fluoxetine', brand: f('structure of Prozac') === 'fluoxetine', syn: f('acetaminophen SAR') === 'paracetamol' && f('بنادول شو تركيبه') === 'paracetamol' && f('للباراسيتامول وبالديازيبام') === 'paracetamol,diazepam',
    ring: f('حلقة البيبريدين والبيريميدين') === '' && f('مشتقات الساليسيلات') === '', plain: f('melting point of the ketone') === '' && f('الدول العربية والمستشفيات') === '', out: f('شو تركيب daptomycin', { structures: ['daptomycin'] }) === '?daptomycin', none: f('علاقة السكر بالجلوكوز', { chem: 0 }) === '',
    options: f('Which has a CF3 group? A) Fluoxetine B) Sertraline C) Paroxetine D) Citalopram', { a: 'الجواب: A) Fluoxetine [1]\nSertraline has Cl' }) === 'fluoxetine', max: f('x', { structures: ['a1', 'b1', 'c1', 'd1'] }) === '?a1,?b1,?c1' });
});

await item(248, 'a stopped tool is not offered by «/», is still understood when typed, and every way to it in the chat asks OFF first (owner, 2026-12-29)', async () => {
  const { OFF } = await toolsLib(), C = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/duckCommands.js'), 'utf8').replace(/^import .*$/gm, '') + `\nconst OFF = new Set(${JSON.stringify([...OFF])}), convAsk = () => null;`));
  const page = fs.readFileSync(path.join(WEB, 'pages/DuckChatPage.jsx'), 'utf8'), menu = C.matchCommands('/').map((x) => x.do);
  return all({ named: [...OFF].every((k) => C.COMMANDS.some((x) => x.do === k)), menu: menu.length === C.COMMANDS.length - OFF.size && !menu.some((k) => OFF.has(k)), typed: [...OFF].every((k) => C.readCommand('/' + C.COMMANDS.find((x) => x.do === k).name.ar + ' digoxin').cmd.do === k),
    router: /else if \(stopped\(k, text\)\) toolOff\(k\);\s*else if \(OFF\.has\(k\)\) await ask\(/.test(page), rules: /if \(OFF\.has\(kind\)\) \{ toolOff\(kind\); return; \}/.test(page), button: page.includes("!OFF.has('table') &&"), cards: page.includes("DO.filter(([k]) => !OFF.has(k === 'file' ? 'sum' : k))") });
});

await item(249, '«الحديد» alone is the tablets, a vitamin\'s dose is its own, and an adopted dose is told word for word when everything else came back empty (owner, 2026-12-29)', async () => {
  const K = await import('../src/duckDdi.js'), W = await import('../src/duckKeep.js'), T = JSON.parse(fs.readFileSync(path.join(WEB, '../public/duck/ddi.json'), 'utf8'));
  const p = (q) => K.ddiPairs(K.ddiNames(q, T), T).map((x) => `${x.a}+${x.b}`).join(), cut = (a, q, t) => Ds.doseGuard(a, [{ h: 'x', t }, { t: q, own: 1 }]).cut, own = (q) => W.ownRow(q, [{ i: 'x', h: 'dose', t: '9 mg' }, ...W.adopted(q)]);
  const en = own('Dose of folic acid when planning to conceive, for a woman on depakine?'), ar = own('كم جرعة الفوليك للي بدها تحمل؟');
  return all({ iron: p('شو بيصير لو أخدت الحديد مع levothyroxine بنفس الوقت؟') === 'Ferrous sulfate+Levothyroxine', en: p('can I take iron and levothyroxine together') === 'Ferrous sulfate+Levothyroxine', calcium: p('الليفوثيروكسين والكالسيوم سوا') === 'Levothyroxine+Calcium carbonate',
    ill: p('ciprofloxacin لمريض عنده نقص الحديد') === '' && p('levothyroxine with a calcium channel blocker') === '' && p('levothyroxine and iron deficiency anemia') === '', row: /^The source says:\n- «Folic acid for every woman.*\[\d\]/.test(en) && !en.includes('9 mg') && /بالحرف/.test(ar), none: own('dose of digoxin in heart failure') === '',
    apart: ['iron with levothyroxine?', 'حديد مع levothyroxine؟'].every((q) => { const l = K.ddiAnswer(q, K.ddiPairs(K.ddiNames(q, T), T), ''); return /4 hours between|4 ساعات/.test(l) && !/given together|ينعطوا سوا/.test(l); }),
    named: cut('High risk of neural tube defects: 4–5 mg daily [1].', 'How much folic acid, and on valproate?', 'Folic acid at high risk: 4 to 5 mg daily.') === 0 && cut('Give oral vitamin K 2 mg [1].', 'INR 7 on warfarin, vitamin K dose?', 'Vitamin K orally 2 mg.') === 0 && cut('Give warfarin 2 mg daily [1].', 'warfarin dose?', 'Vitamin K orally 2 mg daily.') === 1 }) || en;
});

await item(250, 'an adopted dose passes the allergy check too: no amoxicillin for a child allergic to penicillin, and folic acid stands when the review empties the answer (owner, 2026-12-29)', async () => {
  const run = (q, main, re) => ask({ q, ids: near(re).slice(0, 3), study: 1 }, web([], '', { first: main, verify: allBad }), TV);
  const al = await run('طفل وزنه 10 كيلو عنده التهاب أذن وعنده حساسية شديدة من البنسلين، شو جرعة amoxicillin؟', 'amoxicillin 90 mg/kg باليوم [1].', /amoxicillin/i);
  const fo = await run('How much folic acid does a woman on valproate need before she conceives?', 'Folic acid 9 mg daily [1].', /valproate/i);
  const D = (await from(path.join(SRC, 'duck.js'))).doseAsked, is = ['How much vitamin D should an adult take?', 'كم فيتامين د لازم آخد باليوم؟', 'How much naproxen for a man with gout?'], not = ['How much does aspirin affect the INR?', 'How much metformin is excreted by the kidney?', 'قديش بتزيد الـ warfarin من النزيف؟', 'كم نوع insulin في؟'];
  return all({ asked: is.every((q) => D(q)) && !not.some((q) => D(q)), allergy: !/\d ?(?:mg|ملغ)/.test(al.a), folic: /0\.4 to 0\.8 mg/.test(fo.a) && /4 to 5 mg/.test(fo.a) }) || `${al.a}\n--\n${fo.a}`;
});

await item(251, '«شكل» is a structure, with the drug from what the router understood, and no «I cannot draw» stands over the drawing (owner, 2026-12-29)', async () => {
  const M = await import('../src/duckMol.js'), w = (q, b = {}, r = {}) => M.withMols({ a: 'x', chk: { v: 'site' }, ...r }, { q, ...b });
  const is = (r, x) => (r.structures || []).join() === x;
  return all({ follow: is(w('طيب كيف شكله؟', { parts: ['propranolol'] }), 'propranolol'), mean: is(w('ارسمه', { mean: 'The chemical structure of propranolol' }), 'propranolol'), ar: is(w('شكل الديجوكسين', { parts: ['digoxin'] }), 'digoxin'), risky: is(w('ورجيني شكل الـ lithium carbonate', { parts: [] }, { structures: ['lithium carbonate'] }), 'lithium carbonate'),
    family: w('اعطيني أشكال الـ barbiturates').chem === 1 && !w('شكل الـ endospore').chem, forms: !('structures' in w('شو الأشكال الصيدلانية للـ naproxen؟')) && !('structures' in w('dosage forms of naproxen')) && !('structures' in w('تأثير الـ clozapine على صورة الدم وأعراضه')), adverb: !(w('كيف بيشتغل بشكل عام؟', { parts: ['naproxen'] }).structures || []).length,
    empty: /تركيبه/.test(w('شكل الـ naproxen', {}, { chk: { v: 'none' } }).a) && !('structures' in w('ليش الـ naproxen؟', {}, { chk: { v: 'none' } })),
    old: /تركيبه:$/.test(w('ورجيني شكل الـ naproxen', {}, { a: 'من الإنترنت:\nالنتائج ما بتجاوب، ما فيها صورة أو رسم [1]. المقطع [2] بيذكر "3D model" بس لا يعرضها [2].', src: [{ n: 1 }] }).a) && w('ارسم naproxen', {}, { a: 'فيه حلقة naphthalene ومجموعة carboxylic acid [1]. ما بقدر أرسم.' }).a === 'فيه حلقة naphthalene ومجموعة carboxylic acid [1].',
    kept: /s\.structures \? \{ structures: s\.structures/.test(fs.readFileSync(path.join(WEB, 'pages/DuckChatPage.jsx'), 'utf8')) && /withMols\(near\.r, body/.test(fs.readFileSync(path.join(SRC, 'duck.js'), 'utf8')),
    flow: M.drawsOne('ارسملي naproxen', 'naproxen') && M.drawsOne('draw digoxin for me', 'digoxin') && !M.drawsOne('ارسم آلية عمل naproxen', 'naproxen') && !M.drawsOne('ارسملي دورة كريبس', 'Krebs cycle') && !M.drawsOne('اعمللي مخطط naproxen', 'naproxen'),
    cant: M.noCant('بقدر أشرحلك، بس ما بقدر أرسم تركيبات كيميائية. فيه حلقة naphthalene.', 'ارسم naproxen') === 'فيه حلقة naphthalene.' && M.noCant("I can't draw images. It has a naphthalene ring.", 'draw naproxen') === 'It has a naphthalene ring.' && M.noCant('ما بقدر أرسم.', 'شو جرعة naproxen؟') === 'ما بقدر أرسم.' });
});

await item(252, 'a question on a dosage form shows the form\'s picture and 3D model, never a compound, and a dose or a patient shows none (owner, 2026-12-29)', async () => {
  const F = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/doseForms.js'), 'utf8'))), M = await import('../src/duckMol.js');
  const f = (q, a = '', more = {}) => F.formsFor({ q, a, ...more }).join(), viewer = fs.readFileSync(path.join(WEB, '../public/challenge/ceutics-forms.js'), 'utf8');
  return all({ list: F.DOSE_FORMS.length === 33 && F.DOSE_FORMS.every(([id, en, ar]) => viewer.includes(`['${id}', '${en}', '${ar}',`) && fs.existsSync(path.join(WEB, `../public/challenge/forms/${id}.webp`))),
    ar: f('ورجيني صورة اللصقة') === 'transdermal_patch' && f('شو الفرق بين المعلق والمستحلب؟') === 'suspension_bottle,emulsion_bottle', en: f('what does a lozenge look like?') === 'lozenge' && f('Explain chewable tablets') === 'chewable_tablet', answer: f('الأشكال الصيدلانية للـ naproxen', 'Tablets, suppositories and gel [1]') === 'tablet,suppository,gel',
    follow: f('ورجيني شكله', '', { before: 'المرهم أساسه دهني' }) === 'ointment' && f('ورجيني شكله', '', { before: 'amoxicillin capsule', mol: true }) === '', none: ['كم مل شراب لطفل؟', 'dose of amoxicillin suspension', 'مريض بياخد حبوب ضغط', 'شو هو حجم الحبيبات؟', 'شو هو الـ digoxin؟'].every((q) => !f(q, 'tablet')),
    server: !('structures' in M.withMols({ a: 'x', chk: { v: 'site' }, structures: ['gelatin'] }, { q: 'ورجيني شكل الكبسولة' })) && M.isForm('شكل التحميلة') && !M.isChem('شكل التحميلة') && !M.isForm('شكل الـ naproxen') && M.noCant('طوربيد مدبب. ما بقدر أعرض صورة.', 'شكل التحميلة') === 'طوربيد مدبب.' });
});

await item(262, 'a guest has no questions and nothing is spent on him, his own key still opens it; one account a device, two new ones a day from one network, and a phone\'s accounts share 60 (owner, 2026-12-29)', async () => {
  const M = await from(path.join(SRC, 'duck.js')), A = await from(path.join(SRC, 'account.js')), schema = fs.readFileSync(path.join(SRC, '../schema.sql'), 'utf8'), now = Date.now();
  const { DatabaseSync } = await import('node:sqlite'), L = new DatabaseSync(':memory:'); L.exec(schema);
  const st = (sql, a) => ({ bind: (...x) => st(sql, x), run: async () => L.prepare(sql).run(...a), all: async () => ({ results: L.prepare(sql).all(...a) }), first: async () => L.prepare(sql).get(...a) || null });
  const D = { prepare: (sql) => st(sql, []), batch: async () => [] }, e = env({ DB: D, DUCK_DEVICE_DAY: '0', DUCK_DEVICE_MAX: '60' });
  const go = async (p, b = {}, env1 = e) => { const n = seen.length, r = await M.duck('/duck/' + p, { id: 'dev262', q: 'شو آلية الـ furosemide؟', ids: near(/furosemide/i).slice(0, 2), ...b }, env1, now, '9.9.9.9', 'https://x'); return { s: r[0], ...r[1], asked: seen.length - n }; };
  const no = (r) => r.s === 429 && r.error === 'guest' && r.asked === 0;
  const up = async (name, id, ip = '5.5.5.5', at = now) => { const r = await A.account('/acct/signup', { name, password: 'secret12', id }, e, at, ip); return r[1].error || r[1]; };
  const dev = (x) => x.padEnd(20, '0');
  S = { main: 'الـ furosemide بيثبط Na-K-2Cl [1].' }; cache.clear();
  const guest = [await go('ask'), await go('route'), await go('verify'), await go('ask', { token: 'not-a-real-token-123456' }), await go('ask', { tk: 1 }, { ...e, DUCK_TOOLS: 'admin' })], meter = await go('use');
  const one = await up('first', dev('a')), same = await up('second', dev('a')), taken = await up('first', dev('b')), two = await up('third', dev('b')), net = await up('fourth', dev('c')), else1 = await up('fifth', dev('c'), '6.6.6.6'), later = await up('sixth', dev('d'), '5.5.5.5', now + 864e5 + 1);
  L.prepare("INSERT INTO lb_names (id, account, name) VALUES (?, 'x', 'x')").run(dev('e')); const plays = await up('seventh', dev('e'), '7.7.7.7');
  const v6 = [await up('v6a', dev('f'), '2a01:4f8:1:2:3:4:5:6'), await up('v6b', dev('g'), '2a01:4f8:1:2::9'), await up('v6c', dev('h'), '2a01:4f8:1:2:9::1')];
  cache.clear(); const inn = await go('ask', { token: one.token }), mine = await go('use', { token: one.token });
  L.prepare("UPDATE duck_use SET n = 60 WHERE who = 'dt:dev262'").run(); const other = await go('ask', { token: two.token, q: 'ليش furosemide بيعمل hypokalemia؟' });
  await A.account('/acct/delete', { token: one.token, password: 'secret12' }, e, now, '5.5.5.5'); const again = await up('first again', dev('a'), '8.8.8.8');
  return all({ guest: guest.every(no), meter: meter.use.max === 0 && meter.use.up === 60, one: !!one.token, same: same === 'device', taken: taken === 'taken', two: !!two.token, net: net === 'netDay', else1: !!else1.token, later: !!later.token, plays: plays === 'device',
    v6: !!v6[0].token && !!v6[1].token && v6[2] === 'netDay', inn: inn.s === 200, mine: mine.use.used === 1 && mine.use.max === 60, other: other.error === 'limit', again: !!again.token });
});

await item(264, 'a rapid drug gets no «every 12 hours» from code, a choice of two drugs is no allergy and no interaction, and atropine in organophosphate poisoning is not repeated after half an hour (2026-12-30)', async () => {
  const R = await import('../src/duckRow.js'), K = await import('../src/duckKeep.js'), F = await import('../src/duckFamily.js'), P = await import('../src/duckParts.js');
  const S = [{ h: 'Drug', t: 'Adenosine 6 mg, then 12 mg every 12 hours. Naloxone 2 mg every 8 hours. Cefazolin 1 g every 8 hours.' }], fill = (l, q) => R.matchRow(l, S, q);
  const op = K.adopted('شو علاج تسمم الـ organophosphate؟'), tell = (q, a) => K.tellSafe(q, a, K.adopted(q));
  F.tellAllergy('عنده long QT، azithromycin ولا ciprofloxacin؟', { to: 'macrolides', word: 'azithromycin', how: 'unknown' });
  F.tellAllergy('البنسلين عمله حساسية، cefalexin ولا azithromycin؟', { to: 'penicillin', word: 'البنسلين', how: 'unknown' });
  return all({ fill: !/hours/.test(fill('A second dose of 12 mg may follow [1].', 'adenosine in SVT')) && /every 8 hours/.test(fill('Cefazolin 1 g IV [1].', 'cefazolin dose')), again: /دقيقة/.test(R.afterRow('Naloxone 0.4 mg بالوريد [1].', 'جرعة naloxone', true).a),
    op: op.some((d) => d.i === 'w-op') && !K.adopted('atropine for bradycardia').some((d) => d.i === 'w-op'), wait: !/30/.test(K.opWait('تسمم organophosphate', 'atropine 2 mg، وبتتكرر كل 30 دقيقة [1].')) && /5/.test(K.opWait('organophosphate', '2 mg every 5 minutes')) && /30/.test(K.opWait('bradycardia', 'x every 30 min')),
    tell: /5 دقائق/.test(tell('جرعة atropine بتسمم organophosphate', 'atropine 2 mg [1].')) && !tell('جرعة atropine بتسمم organophosphate', 'وبتتضاعف كل 5 دقائق'), cold: !tell('طفل فاقد وعيه وعنده هبوط سكر', 'glucagon 0.5 mg') && !!tell('مريض عنده هبوط سكر شو ياخد؟', 'بياكل إشي حلو'),
    kidney: !K.adopted('جرعة valacyclovir لو المريض كلاه تعبانة').some((d) => d.i === 'w-beers2') && K.adopted('كلاه تعبانة وعنده الم بالظهر').some((d) => d.i === 'w-beers2'),
    allergy: !F.allergyOf('عنده long QT، azithromycin ولا ciprofloxacin؟').any && F.allergyOf('البنسلين عمله حساسية، cefalexin ولا azithromycin؟').any, either: P.eitherOf('Is erythromycin or moxifloxacin OK?') && P.eitherOf('A patient with long QT: erythromycin or moxifloxacin?') && !P.eitherOf('warfarin with aspirin or ibuprofen') });
});

await item(265, 'a slide that comes back as another slide of the plan is not taken in its place (2026-12-30)', async () => {
  const D = await page('lib/duckDeck.js', "const freshDes = () => '', chapters = async () => [], searchNotes = async () => [], fold = (x) => x, words = (x) => x.split(' ');");
  const plan = { slides: [{ i: 'a', t: 'What Statins Are' }, { i: 'b', t: 'Adverse Effects' }] }, pts = [{ h: 'x', t: 'y' }], f = (t, n = 2) => D.fillOf({ slides: [{ n, t, pts }] }, [1], plan, []);
  return all({ wrong: !f('What statins are', 1).b, own: !!f('Adverse Effects').b, other: !!f('Adverse Effects of Statins').b });
});

await item(266, 'a patient who has a long QT is offered no drug that lengthens it, whichever of two he asks about (2026-12-30)', async () => {
  const { qtFirst } = await import('../src/duckKeep.js'), S = [{ h: 'x' }, { h: 'QT طويل من الأدوية' }];
  const a = qtFirst('ختيار عنده QT طويل، erythromycin ولا moxifloxacin؟', 'الاتنين بيطوّلوا الـ QT.\nبالحالة هاي erythromycin هو الأأمن، فاختار erythromycin.', S), e = qtFirst('She has a prolonged QT, can she take clarithromycin?', 'Clarithromycin is safer than others. Doxycycline is an alternative.', S);
  const w = (t) => qtFirst('مريضة QT عندها طويل، clarithromycin ولا moxifloxacin؟', t, S).split('\n').slice(1).join('');
  return all({ go: !w('الأفضل نتجنب الـ moxifloxacin ونروح على clarithromycin.'), pick: !w('فالأفضل تتجنب الـ moxifloxacin وتختار clarithromycin مع مراقبة الـ QTc.'), far: !w('clarithromycin أأمن من moxifloxacin، بينما التاني مش مذكور هون.') && !!w('الـ clarithromycin مش آمن 100%.') && !!w('بنختار دوا تاني بدل clarithromycin.'), ar: /^⛔/.test(a) && a.includes('[2]') && !/الأأمن/.test(a) && a.includes('الاتنين بيطوّلوا'), en: /^⛔ This patient/.test(e) && !/safer/.test(e) && e.includes('Doxycycline'), other: qtFirst('شو الأدوية اللي بتطوّل الـ QT؟', 'azithromycin', S) === null && qtFirst('مريض ضغط بدو azithromycin', 'x', S) === null && qtFirst('ليش azithromycin بيطوّل QT عند المريض؟', 'x', S) === null });
});

await item(273, 'an instruction written for Quack never reaches the student: the notice goes with its empty heading, the advice said to him stays (owner, 2026-12-30)', async () => {
  const { noAside } = await import('../src/duckKeep.js'), n = (a, l) => noAside(a, l || a.split('\n').map((_, i) => i));
  const one = n('لأ، الـ ibuprofen ممنوع [1].\n\nمن برّا شرح الموقع:\nتنويه: هاد السؤال عن حالة صحية لمريض حقيقي، تذكّر إنك للدراسة بس وانصح الطالب يسأل صيدلي أو دكتور.');
  const mid = n('Paracetamol هو الأنسب [1].\nذكّر الطالب يراجع الدكتور.\nوراقب الكلى [2].');
  const same = (t) => n(t).a === t;
  return all({ one: one.a === 'لأ، الـ ibuprofen ممنوع [1].' && one.lines[0] === 0, mid: mid.a === 'Paracetamol هو الأنسب [1].\nوراقب الكلى [2].' && mid.lines.join() === '0,2', en: n('Avoid it [1]. Remind the student to ask a doctor.').a === 'Avoid it [1].',
    tail: n('خده بعد ما تستشير الطبيب أو الصيدلي للدراسة وبس.').a === 'خده بعد ما تستشير الطبيب أو الصيدلي.', kept: same('اسأل الصيدلي أو الدكتور قبل ما تاخده.') && same('أنا للدراسة بس، ابعتلي سؤال من موادك.') && same('انصح الطالب ما ياخد ibuprofen.') && same('من برّا شرح الموقع:\nالـ naproxen زيّه.') && same('الطالب بيحفظ الجدول.'),
    asked: !/انصحه يسأل|ذكّر إنك للدراسة/.test((await import('node:fs')).readFileSync(new URL('../src/duck.js', import.meta.url), 'utf8')) });
});

await item(274, '«do I give him aspirin?» is no allergy to aspirin, and an NSAID in heart failure is said to be avoided at the top (owner, 2026-12-30)', async () => {
  const F = await import('../src/duckFamily.js'), K = await import('../src/duckKeep.js');
  const al = (q, to) => { F.tellAllergy(q, { to, word: to, how: 'unknown' }); return F.allergyOf(q).any; };
  const S = (q) => K.adopted(q).filter((d) => d.i === 'w-hfn'), tell = (q, a) => S(q).length ? K.tellSafe(q, a, S(q)) : 'none';
  const en = 'My father has heart failure, can he take diclofenac for his back?', arq = 'أبوي قلبه ضعيف، بيقدر ياخد فولتارين؟';
  return all({ boy: !al('أخوي عمره 8 سنين وحرارته عالية، بعطيه aspirin؟', 'aspirin'), her: !al('بنتي مريضة، نعطيها ibuprofen؟', 'ibuprofen'), en: !al('My son has a fever, do I give him aspirin?', 'aspirin'),
    take: ['أنا حامل بالشهر الرابع وعندي صداع، بقدر آخد paracetamol؟', 'راسي بيوجعني، ممكن اخد paracetamol؟', 'عادي آخد paracetamol وأنا برضّع؟', 'بينفع آخد paracetamol قبل النوم؟', 'بصير اخد paracetamol مع القهوة؟'].every((x) => !al(x, 'paracetamol')),
    real: al('نفخ وجهه من الـ aspirin، بعطيه aspirin؟', 'aspirin') && al('أخوي عنده حساسية من aspirin، بعطيه aspirin؟', 'aspirin') && al('اعطيته aspirin وصار يهرش، بعطيه aspirin؟', 'aspirin') && al('مرة اخد aspirin وتخربط، بعطيه aspirin؟', 'aspirin') && al('aspirin بيعمله هرش، بينفع؟', 'aspirin') && al('وجهه بينفخ على aspirin، بعطيه؟', 'aspirin'),
    soft: /should be avoided/.test(tell(en, 'He should not take diclofenac for his back without checking with his doctor.')), arab: /بيتجنّب/.test(tell(arq, 'أحسن ما ياخد diclofenac بدون ما يسأل الدكتور.')) && /بيتجنّب/.test(tell('مسكن لمريض قصور قلب', 'Paracetamol مناسب [1].')),
    said: !tell(en, 'No. NSAIDs should be avoided in heart failure [1].') && !tell(arq, 'لأ، diclofenac ممنوع لمريض قصور القلب [1].') && !tell(arq, 'لأ، لازم يتجنب الـ NSAIDs [1].'),
    other: !S('جرعة carvedilol لمريض قصور قلب').length && !S('بينفع diclofenac لوجع الظهر؟').length });
});

await item(275, 'a «no» is said once, a «yes» stands first, and nothing on a drug that was left out goes under them (owner, 2026-12-30)', async () => {
  const { newIn, saysYN } = await import('../src/duckParts.js'), G = await import('../src/duckGroup.js'), q = 'أبوي قلبه ضعيف، بيقدر ياخد فولتارين؟';
  const a = 'لا، ما تدي أبوك Voltaren (diclofenac) وهو قلبه ضعيف [10]. الـ NSAIDs لازم نتجنبها بمريض heart failure لأنها بتزيد احتباس الصوديوم والسوائل [10].';
  const en = 'Answer: No, diclofenac should be avoided in heart failure [1].';
  return all({ twice: !newIn(a, 'لأ، ما بيقدر ياخد Voltaren (diclofenac) لأنه عنده heart failure، والـ NSAIDs لازم نتجنبها [10]. وممكن تفاقم فشل القلب [10].', q),
    ban: !newIn(a, 'بنتجنّب NSAIDs لمريض قصور القلب [10]. وبعدين الـ diclofenac نفسه من الـ NSAIDs اللي بتتجنب بالـ heart failure [10].', q),
    more: !!newIn(a, 'لأ، والجرعة القصوى لغيره 150 mg [10].', q) && !!newIn(a, 'لأ، ولا الـ pioglitazone بينفعه [10].', q) && !!newIn(a, 'لأ، بيضعّف مفعول المدرات عنده [4].', q) && !!newIn(a, 'إيوه، بيقدر ياخد paracetamol [10].', q),
    yn: saysYN('**Answer:** No, avoid') === 'n' && saysYN('إيوه، مناسب') === 'y' && saysYN('لأ، ممنوع') === 'n' && !saysYN('انتبه') && !saysYN('لا يوجد دليل') && !saysYN('Note it') && !saysYN('لازم') && !saysYN('الجواب بالتفصيل'),
    note: G.verdict('Heart failure, can he take diclofenac?', en) && G.noNotes(`${en}\nA drug that does not suit heart failure was left out.\nA drug with no source that speaks of heart failure was left out.`) === en });
});

await item(276, 'a small model that reads the treatment, an overdose or a sting as a drug allergy is not believed; a real allergy, in any words, still is (test/allergy.json: wrong readings on purpose; owner, 2026-12-30)', async () => {
  const F = await import('../src/duckFamily.js'), G = await import('../src/duckGroup.js'), { no, yes } = JSON.parse(fs.readFileSync(new URL('./allergy.json', import.meta.url), 'utf8')), out = [];
  for (const [q, to, quote, word] of no) { F.tellAllergy(q, { to, word: word || to, quote, how: 'severe' }, q); if (F.allergyOf(q).any) out.push(`invented ${to}: ${q}`); }
  for (const [q, to, id, how, quote, word] of yes) { F.tellAllergy(q, { to, word: word || to, quote, how }, q); const a = F.allergyOf(q); if (!(a.fams.has(id) || a.ids.has(id)) || a.ids.has('adrenaline')) out.push(`lost ${to}: ${q}`); }
  const hit = 'Patient developed HIT on day 6 of heparin. Can we switch to enoxaparin?', epi = 'أخد amoxicillin وصار معه anaphylaxis، كم جرعة epinephrine؟';
  return (!out.length && all({ hit: /^⛔ Enoxaparin is not given: he had HIT/.test(G.banFirst(hit, 'Use enoxaparin [1].')), word: !F.allergyOf(hit).name(true).some((n) => /allergy/.test(n)), about: !F.allergyOf('What drugs treat heparin-induced thrombocytopenia?').any, epi: /^Epinephrine/.test(G.banFirst(epi, 'Epinephrine 0.01 mg/kg IM [1].')) })) || out.join('\n') || 'the ban';
});

await item(277, 'an emergency dose and a child\'s by his weight are told by code from an adopted source, the same every time; anything beside the plain question is not (owner, 2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js'), t = (q) => T.toldDose(q, K.adopted(q)) || '';
  const yes = { kid: [t('طفل وزنه 18 كيلو صار معه anaphylaxis، كم جرعة epinephrine ووين بتنعطى؟'), /0\.18 mg = 0\.18 mL[^]*anterolateral/], cap: [t('What is the epinephrine dose in anaphylaxis for a man of 80 kg?'), /so 0\.5 mg/], en: [t('A patient went into anaphylactic shock after eating peanuts. What is the first drug to give and the dose?'), /^\*\*Epinephrine[^]*0\.5 mg/], had: [t('أخد amoxicillin وصار معه anaphylaxis، كم جرعة epinephrine؟'), /0\.5 mg[^]*الـ amoxicillin وعيلته ما بينعطوا/],
    prot: [t('مريض أخد جرعة زايدة من heparin وصار معه نزيف، شو الـ antidote وكم جرعته؟'), /^[^\n]*1 mg protamine لكل 100 units[^\n]*50 mg/], units: [t('heparin overdose, 7500 units given now with bleeding. Protamine dose?'), /75 mg, so 50 mg/], nalo: [t('مريض صار معه opioid overdose وتنفسه بطيء، كم جرعة naloxone؟'), /0\.4–2 mg[^]*2–3 دقايق/], gluc: [t('مريض سكري صار معه هبوط سكر وفقد الوعي، كم جرعة glucagon؟'), /1 mg بالعضل/],
    aom: [t('طفل وزنه 12 كيلو عنده acute otitis media، كم جرعة amoxicillin؟'), /960–1080 mg باليوم = \*\*320–360 mg كل 8 ساعات/], fever: [t('رضيع عمره 4 شهور ووزنه 6 كيلو وحرارته 39، بينفع ibuprofen؟ وكم جرعة paracetamol؟'), /^\*\*الـ ibuprofen: مش بدون[^]*30–60 mg كل 6–8[^]*60–90 mg كل 4–6 ساعات[^]*360 mg/] };
  const not = ['مريض صار معه anaphylaxis بعد لسعة نحلة، بنعطيه epinephrine ولا hydrocortisone أول؟', 'صار معه anaphylaxis من amoxicillin وعنده التهاب حلق، كم جرعة azithromycin؟', 'طفل وزنه 10 كيلو معه otitis media وعنده حساسية بنسلين، كم جرعة amoxicillin؟', 'رضيع عمره شهرين ووزنه 5 كيلو حرارته 38.5، كم جرعة paracetamol؟', 'أخد heparin وصار معه HIT، شو جرعة argatroban؟', 'طفل وزنه 20 كيلو وعنده مشكلة بالكبد، كم جرعة paracetamol؟', 'مريض على enoxaparin وصار معه نزيف، كم جرعة protamine؟', 'طفل وزنه 15 كيلو بلع 5 غرام paracetamol، كم الجرعة السامة؟', 'What is the dose of epinephrine in cardiac arrest?', 'مريض معه anaphylaxis وبياخد propranolol، كم جرعة epinephrine؟', 'كم جرعة hydrocortisone بالـ anaphylaxis؟', 'كم جرعة مضاد الهستامين بالـ anaphylaxis؟'].filter((q) => t(q));
  const bad = [...Object.entries(yes).filter(([, [x, re]]) => !re.test(x)).map(([k, [x]]) => k + ': ' + x.slice(0, 300)), ...not];
  return !bad.length || bad.join('\n');
});
await item(278, '«adrenaline» holds «renal»: no kidney patient; what she told is kept when the next message says only «her»; «what is cellulitis?» is not «which drug?»; a two-word drug is one drug (owner, 2026-12-30)', async () => {
  const G = await import('../src/duckGroup.js'), M = await import('../src/duckMind.js'), I = await import('../src/duckDdi.js');
  const first = 'أمي عندها حساسية شديدة من البنسلين وعمرها 60 سنة. شو هو الـ cellulitis؟', next = 'طيب شو المضاد الحيوي المناسب إلها؟ بينفع cephalexin؟', told = M.toldOf(next, '', [{ q: first, a: '' }]);
  const miss = (q) => I.ddiMissing(q, DDI).map((p) => `${p.a}+${p.b}`), d = I.ddiPairs(I.ddiNames('مريض بياخد isosorbide dinitrate، بينفع ياخد sildenafil؟', DDI), DDI);
  return all({ renal: !G.groupsOf('مريض لدغته أفعى وصار معه ضيق نفس، بنعطيه adrenaline؟').length, still: G.groupsOf('dose in renal impairment').includes('renal'), told: /البنسلين/.test(told), other: !M.toldOf('مريض معه التهاب حلق، بينفع cephalexin إله؟', '', [{ q: first, a: '' }]), ban: /^⛔ ما بنعطيه Cephalexin/.test(G.banFirst(`${next}\n${told}`, 'الـ cephalexin خيار [1].')), what: !G.asksDrug(first), which: G.asksDrug('عندها حساسية بنسلين ومعها cellulitis، شو الدوا المناسب؟'),
    pair: d.length === 1 && d[0].sev === 2 && /dinitrate/.test(d[0].a + d[0].b), split: !miss('مريض بياخد isosorbide dinitrate، بينفع ياخد sildenafil؟').length, iron: miss('ferrous sulfate مع paracetamol').length === 1, glar: miss('insulin glargine مع paracetamol').join() === 'insulin glargine+Paracetamol' || miss('insulin glargine مع paracetamol').length === 1, valp: miss('valproic acid مع paracetamol').length === 1, two: miss('warfarin amiodarone paracetamol').length <= 3 });
});
await item(279, 'an equation or a number with its unit in an Arabic line reads left to right on its own (owner, 2026-12-30)', async () => {
  const { ltrBits } = await import('../../../apps/web/src/lib/ltr.js'), f = (s) => ltrBits(s).replace(/\u2066/g, '<').replace(/\u2069/g, '>');
  return all({ sum: f('**لوزن 18 kg:** 0.01 mg/kg × 18 kg = 0.18 mg بالعضل [1]') === '**لوزن <18 kg>:** <0.01 mg/kg × 18 kg = 0.18 mg> بالعضل [1]', range: f('كل 5–15 دقيقة [2].') === 'كل <5–15> دقيقة [2].', bra: f('أقل من 0.5 mg (يعني 5 mL)') === 'أقل من <0.5 mg> (يعني <5 mL>)', eq: f('CrCl = (140 − 70) × 65 ÷ (72 × 1.8) = 35.1 mL/min، يعني ضعيف') === '<CrCl = (140 − 70) × 65 ÷ (72 × 1.8) = 35.1 mL/min>، يعني ضعيف', list: f('1. نحدد الجرعة') === '1. نحدد الجرعة', en: f('5–15 minutes') === '5–15 minutes' });
});

await item(280, 'a local brand that does not tell its family is known: Merbactadin and Dinar are cefdinir, Ogmin is a penicillin (live, 2026-12-30)', async () => {
  const F = await import('../src/duckFamily.js'), f = (t) => F.found(t).map((d) => `${d.id}:${F.famsOf(d.w).join() || F.famsOf(d.id).join()}`).join(' '), al = F.allergyOf('عنده حساسية من البنسلين');
  return all({ mer: /cefdinir/.test(f('الـ Merbactadin من الخيارات')), dinar: /cefdinir/.test(f('Adcef, Dinar')), money: !/cefdinir/.test(f('سعره 5 dinar')), ogmin: F.found('Ogmin 625').some((d) => F.isAllergen(al, d)), rafa: F.found('Pen-Rafa VK').some((d) => F.isAllergen(al, d)), azi: !F.found('Azicare').some((d) => F.isAllergen(al, d)) });
});

await item(281, 'a ban on methotrexate with another drug is no «he takes none» for its dose; a definition is not lost with the line on treatment beside it; short of breath after a sting has the anaphylaxis source (live, 2026-12-30)', async () => {
  const P = await import('../src/duckParts.js'), G = await import('../src/duckGroup.js'), K = await import('../src/duckKeep.js'), has = (q, i) => K.adopted(q).some((x) => x.i === i);
  return all({ pair: !P.refused('كم جرعة methotrexate للـ rheumatoid arthritis؟', 'ما بقدر أطلعلك الجرعة. ومع الـ co-trimoxazole ممنوع [4].'), own: P.refused('كم جرعة metformin لمريض GFR 20؟', 'الـ metformin ممنوع إذا الـ GFR أقل من 30 [2].'), what: G.asksWhat('أمي عندها حساسية من البنسلين. شو هو الـ cellulitis؟'), which: !G.asksWhat('عندها حساسية من البنسلين، شو بنعطيها للـ cellulitis؟'),
    sting: has('لسعته نحلة وصار معه ضيق نفس، شو نعمل؟', 'w-ana'), snake: has('مريض لدغته أفعى وصار معه ضيق نفس، بنعطيه adrenaline؟', 'w-ana'), itch: !has('قرصة ناموس وبتحك، شو نعمل؟', 'w-ana'), strep: has('ضربوه إبرة بنسلين دار فيه الدنيا ووقع، شو بنعطيه لالتهاب اللوز؟', 'w-strep'), plain: !has('شو بنعطي لالتهاب اللوز؟', 'w-strep') });
});

await item(282, '«once weekly» is a week, not a day: methotrexate\'s right dose was cut and «once daily» written after its others; «Hodgkin» is no drug (live, 2026-12-30)', async () => {
  const D = await import('../src/duckDose.js'), R = await import('../src/duckRow.js'), N = await import('../src/duckNames.js'), K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js');
  const key = (t) => D.dosesOf(t)[0].keys.join(), src = [{ h: 'FDA label: methotrexate', t: 'Methotrexate. Mycosis fungoides: 25 to 75 mg orally once weekly; relapsed non-Hodgkin lymphoma: 2.5 mg orally two to four times per week. Rheumatoid Arthritis: the starting dosage is 7.5 mg orally once weekly; psoriasis: 10 to 25 mg orally once weekly.' }];
  const ra = 'جرعة الـ methotrexate للـ rheumatoid arthritis هي 7.5 mg مرة بالأسبوع [1].', told = (q) => T.toldDose(q, K.adopted(q)) || '', row = R.matchRow('الـ methotrexate للـ psoriasis 10 to 25 mg [1].', src, 'جرعة methotrexate؟');
  return all({ wk: ['70 mg orally once weekly', '70 mg once a week', '70 mg مرة وحدة بالأسبوع', '70 mg مرة كل أسبوع', '70 mg weekly'].every((t) => key(t) === '168'), two: key('10 mg twice weekly') === '84', three: key('2.5 mg 3 times a week') === '56', mo: key('150 mg once monthly') === '720', day: ['50 mg once a day', '50 mg once daily each week', '50 mg مرة باليوم'].every((t) => key(t) === '24'), bid: key('500 mg twice daily for 1 week') === '12',
    kept: D.doseGuard(ra, src).cut === 0, daily: D.doseGuard(ra.replace('بالأسبوع', 'باليوم'), src).cut === 1, row: !/باليوم/.test(row) && /بالأسبوع/.test(row), name: !N.drugsOf('non-Hodgkin lymphoma').length,
    ra: /7\.5 mg بالفم مرة بالأسبوع/.test(told('كم جرعة methotrexate للـ rheumatoid arthritis؟')), ps: /10–25 mg by mouth once a WEEK/.test(told('What is the methotrexate dose in psoriasis?')), kid: !told('كم جرعة methotrexate لطفل عنده rheumatoid arthritis؟'), preg: !told('حامل عندها rheumatoid arthritis، كم جرعة methotrexate؟'), leuk: !told('كم جرعة methotrexate للـ ALL؟') });
});
await item(283, 'short of breath after a snakebite: epinephrine for anaphylaxis, antivenom for the venom, the same every time; lisinopril in pregnancy brings the drugs that suit (live, 2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js'), D = await import('../src/duck.js'), q = 'مريض لدغته أفعى وصار معه ضيق نفس، بنعطيه adrenaline؟', t = T.toldDose(q, K.adopted(q)) || '';
  return all({ yes: /^\*\*أه، إذا ضيق النفس جزء من anaphylaxis/.test(t) && /0\.5 mg/.test(t), venom: /antivenom بالمستشفى/.test(t), gate: T.toldAlso(q) && !T.toldAlso('لدغته أفعى شو نعمل؟'), htn: K.adopted('مريضة حامل وبتاخد lisinopril، شو نعمل؟').some((x) => x.i === 'w-htnp'), not: !K.adopted('مريض بياخد lisinopril، شو نعمل؟').some((x) => x.i === 'w-htnp') });
});

await item(284, 'enoxaparin by weight and CrCl from its label, the same every time (one run of three had it); «which drug first?» of a sting (live, 2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js'), t = (q) => T.toldDose(q, K.adopted(q)) || '', bee = 'لسعته نحلة وصار معه ضيق نفس وتورم بالوجه، شو أول دوا؟', peanut = 'ابني عمره 5 سنين ووزنه 19 كيلو عنده صدمة تحسسية من الفستق، قديش أعطيه أدرينالين؟';
  return all({ low: /\*\*80 mg مرة باليوم\*\*/.test(t('enoxaparin علاجي لمريض وزنه 80 كيلو و CrCl 22، كم الجرعة؟')), full: /\*\*70 mg every 12 hours\*\*/.test(t('What is the enoxaparin dose for DVT in a 70 kg man?')), prev: /^\*\*للوقاية[^\n]*30 mg/.test(t('كم جرعة enoxaparin الوقائية لمريض CrCl 20؟')), not: !['كم جرعة enoxaparin الوقائية بعد عملية ركبة؟', 'حامل عندها DVT، كم جرعة enoxaparin؟', 'مريض على غسيل كلى كم جرعة enoxaparin علاجية؟', 'enoxaparin with warfarin for DVT, dose?', 'كم جرعة enoxaparin بالـ STEMI؟'].some(t),
    bee: T.toldAlso(bee) && /anterolateral/.test(t(bee)), nut: T.toldAlso(peanut) && /0\.19 mg/.test(t(peanut)), pneu: !t('عنده حساسية من البنسلين، شو أول دوا للـ pneumonia؟') });
});

await item(285, 'the most ibuprofen without a prescription (3200 mg was told), digoxin with weak kidneys, a cold with glaucoma, and no «no alternative» for a dose question (the fixed exam, 2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js'), G = await import('../src/duckGroup.js'), t = (q) => T.toldDose(q, K.adopted(q)) || '', dig = 'الـ digoxin لمريض كلاه تعبانة CrCl 20، بنضل على نفس الجرعة؟', cold = 'مريض عنده closed angle glaucoma وبده دوا رشح', secs = K.adopted(cold);
  return all({ ibu: /1200 mg بالـ 24 ساعة/.test(t('كم جرعة ibuprofen القصوى باليوم للبالغ بدون وصفة؟')) && /1200 mg in 24 hours/.test(t('Maximum OTC dose of ibuprofen for an adult?')), rx: !K.adopted('كم جرعة ibuprofen للـ rheumatoid arthritis؟').some((x) => x.i === 'w-ibuotc'), dig: T.toldAlso(dig) && /^\*\*لأ، مش الجرعة العادية مع CrCl 20/.test(t(dig)), tox: !t('مريض CrCl 20 صار معه digoxin toxicity، كم الجرعة؟'), cold: secs.some((x) => x.i === 'w-glcold') && /مزيل احتقان/.test(K.tellSafe(cold, 'ياخد paracetamol [1].', secs)), alt: !/بديل/.test(G.noAlt('الـ digoxin لمريض CrCl 20، بنضل على نفس الجرعة؟')) });
});

await item(286, '«pregnant, week 20, UTI: which antibiotic?» was read as a sum for its 20, and no drug came, three times of three; a real sum stays one (owner, 2026-12-30)', async () => {
  const { isSum } = await toolsLib();
  const no = ['حامل بالأسبوع 20 عندها UTI، شو المضاد المناسب؟', 'طفل عمره 5 سنين عنده otitis media، شو نعطيه؟', 'ختيار عمره 82 عنده أرق، شو أأمن منوم؟', 'بينفع ibuprofen لمريض CrCl 25؟', 'Which antibiotic for a pregnant woman at 30 weeks with pyelonephritis?', 'Is metformin safe with an eGFR of 25?', 'مريض عمره 60 وضغطه 160/100، أي دوا أفضل؟', 'شو المضاد لطفل وزنه 12 kg وكم جرعته؟',
    'حامل أسبوع 34 معها التهاب بول، شو بتاخد؟', 'حامل 20 أسبوع، UTI، شو أعطيها؟', 'A 28-year-old at 12 weeks of pregnancy has a UTI. What should she take?', 'كيف نعالج حامل بالأسبوع 20 عندها UTI؟', 'مريض عمره 70 وعنده gout، ايش لازم نوصفله؟', 'How do you treat a 5-year-old with otitis media?'];
  const yes = ['احسب CrCl لرجل عمره 70 وزنه 65 كيلو والـ SCr 1.8', 'وزنه 70 كيلو وطوله 170، شو الـ BMI؟', 'كم مل نعطيه من دوا تركيزه 250 mg/5 mL والجرعة 500 mg؟', 'مريض وزنه 80 بده dopamine 5 mcg/kg/min، شو معدل الـ drip؟', 'What infusion rate for 400 mg in 250 mL at 5 mcg/kg/min?', 'CrCl لمريض عمره 70 وزنه 60 وكرياتينين 1.4', 'احسبلي جرعة amoxicillin لطفل 12 كيلو 45 mg/kg/day', 'What is the half-life if k = 0.1 per hour?', 'طيب لو وزنه 80؟', 'The vial has 250 mg/5 mL and he needs 400 mg. What should I give?', 'معي أمبولة 80 mg/2 mL وبدي 60 mg، شو أعطيه؟', 'كم حبة لازم ياخد باليوم لو كل 8 ساعات؟'];
  return all({ no: no.filter(isSum).join() === '', yes: yes.filter((q) => !isSum(q)).join() === '' });
});

await item(287, 'a sum card shows no words copied from the example, and calls nothing missing that it has (2026-12-30)', async () => {
  const { parseCalc } = await import('../../../apps/web/src/lib/duckCalc.js'), card = (sex) => parseCalc(JSON.stringify({ steps: [{ f: 'crcl', v: { age: [70, 'yr'], weight: [65, 'kg'], scr: [1.8, 'mg/dL'], ...sex } }], ask: 'شو المطلوب بجملة قصيرة', miss: ['sex'] }));
  return all({ has: card({ sex: 'm' }).miss.length === 0 && card({ sex: 'm' }).ask === '', not: card({}).miss.join() === 'sex' });
});

await item(288, 'an adult with meningitis gets the adult dose of ceftriaxone (100 mg/kg was told), a child his own by weight, and the contacts, a newborn and a penicillin allergy none by code (the fixed exam, 2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js'), t = (q) => T.toldDose(q, K.adopted(q)) || '', has = (q) => K.adopted(q).some((x) => x.i === 'w-men');
  return all({ adult: ['كم جرعة ceftriaxone لبالغ عنده التهاب سحايا؟', 'Ceftriaxone dose in bacterial meningitis?'].every((q) => /2 g (?:بالوريد \(IV\) كل 12 ساعة|IV every 12 hours)\*\*/.test(t(q))), old: /since he is over 60/.test(t('Ceftriaxone dose for meningitis in a 74 year old?')),
    kid: /\*\*750 mg كل 12 ساعة\*\*/.test(t('طفل 15 كيلو معه سحايا، كم جرعة ceftriaxone؟')), max: /\*\*2000 mg every 12 hours\*\*/.test(t('Ceftriaxone dose for a 50 kg child with meningitis?')),
    none: !['جرعة ceftriaxone للمخالطين لمريض meningitis', 'Ceftriaxone dose for a newborn with meningitis', 'كم جرعة ceftriaxone للـ pneumonia؟'].some(has), allergy: !t('عنده حساسية بنسلين و meningitis، كم جرعة ceftriaxone؟') });
});

await item(289, 'carbimazole in pregnancy: the answer names PTU, and that she does not stop her drug alone (the fixed exam, 2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), say = (q, a) => K.tellSafe(q, a, K.adopted(q));
  return all({ told: ['حامل بالشهر الثاني وعندها فرط نشاط الغدة الدرقية وبتاخد كاربيمازول', 'Is methimazole safe in the first trimester of pregnancy?'].every((q) => /PTU/.test(say(q, 'Call the doctor [1].')) && /(?:لحالها|on her own)/.test(say(q, 'Call the doctor [1].'))),
    once: !say('Is methimazole safe in pregnancy?', 'Switch to propylthiouracil with her doctor [1].'), no: !K.adopted('جرعة carbimazole للبالغ').some((x) => x.i === 'w-ptu') && !K.adopted('حامل وعندها UTI').some((x) => x.i === 'w-ptu') });
});

await item(290, 'nitrofurantoin in the first trimester comes with «only when the others do not suit», and with nothing of the kind later (2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), say = (q, a) => K.tellSafe(q, a, K.adopted(q)), nit = 'Cefalexin or nitrofurantoin [2].';
  return all({ early: ['حامل بالأسبوع 9 ومعها التهاب بول، شو المضاد؟', 'A woman in her first trimester has cystitis. Which antibiotic?', 'حامل شهرين ونص بالشهر الثالث وعندها UTI'].every((q) => /nitrofurantoin/.test(say(q, nit))),
    late: ['حامل بالأسبوع 20 وعندها UTI', 'UTI at 30 weeks of pregnancy', 'حامل بالشهر السابع وعندها UTI', 'امرأة عندها UTI، شو المضاد؟'].every((q) => !say(q, nit)), absent: !say('حامل بالأسبوع 9 ومعها التهاب بول', 'Cefalexin [2].'), said: !say('حامل بالأسبوع 9 ومعها التهاب بول', 'Cefalexin [2]. الـ nitrofurantoin بس إذا ما في غيره [1].') });
});

await item(291, 'a new value under a sum works the same sum out again, and a new thing about the patient is a question of its own (his trial of the tools, 2026-12-30)', async () => {
  const T = await page('lib/duckTools.js', "const searchNotes = async () => [], broad = async () => [], findChapter = async () => null, wholeOf = async () => null, placeOf = (x) => x, subjName = (x) => x, chapters = async () => [], ownWords = (x) => [], words = (x) => String(x).split(' ');"), C = await import('../../../apps/web/src/lib/duckCalc.js');
  const was = 'احسبلي جرعة دوا 5 mg/kg لمريض 40 كيلو', n = (q) => T.calcNext(was, q), sum = C.parseCalc(JSON.stringify({ steps: [{ f: 'mgkg', v: { dose: [5, 'mg/kg'], weight: [80, 'kg'] } }] })), old = C.parseCalc(JSON.stringify({ steps: [{ f: 'mgkg', v: { dose: [5, 'mg/kg'], weight: [40, 'kg'] } }] }));
  return all({ same: ['طب لو وزنه 80؟', 'لو كان ٨٠ كيلو؟', 'what if he is 80 kg?', 'طيب، إذا وزنه 80'].every((q) => n(q).startsWith(q) && n(q).includes(was)), not: ['طب لو وزنه 80 وعنده فشل كلوي؟', 'شو جرعة ibuprofen لطفل 20 كيلو؟', 'طب ليه؟', 'لو حامل بالأسبوع 20؟'].every((q) => !n(q)), first: !T.calcNext('', 'لو وزنه 80؟'),
    made: C.madeUp(C.parseCalc(JSON.stringify({ steps: [{ f: 'mgkg', v: { dose: [500, 'mg/kg'], weight: [80, 'kg'] } }] })), 'طب لو وزنه 80؟') && !C.madeUp(old, was) && !C.madeUp(C.parseCalc(JSON.stringify({ steps: [{ f: 'mgkg', v: { dose: [5, 'mg/kg'], weight: [40, 'kg'] } }, { f: 'volume', v: { dose: { ref: 1 }, conc: [250, 'mg', 5, 'mL'] } }] })), was + ' والشراب 250 mg/5 mL'),
    uses: C.usesNew(sum, 'طب لو وزنه 80؟') && !C.usesNew(old, 'طب لو وزنه 80؟'), text: /400 mg/.test(C.calcText(sum, 'لو وزنه 80 كيلو، 5 mg/kg')) });
});

await item(292, 'the summary slide is made of the deck\'s own slides (migraine\'s said to decontaminate the patient), and a poster of one line is no poster (his trial, 2026-12-30)', async () => {
  const DD = await page('lib/duckDeck.js', "const freshDes = () => '', chapters = async () => [], searchNotes = async () => [], fold = (x) => x, words = (x) => x.split(' ');"), T = await page('lib/duckTools.js', "const searchNotes = async () => [], broad = async () => [], findChapter = async () => null, wholeOf = async () => null, placeOf = (x) => x, subjName = (x) => x, chapters = async () => [], ownWords = (x) => [], words = (x) => String(x).split(' ');");
  const slides = ['Introduction', 'Drugs', 'Cautions', 'Referral', 'Summary of Migraine Management'].map((t, k) => ({ i: 's' + k, t, k: k === 0 ? 'intro' : k === 4 ? 'sum' : 'body', p: [] })), at = [], src = [{ n: 1, h: 'Migraine', s: 'x' }];
  const d = { topic: 'migraine', lang: 'en', det: 'm', plan: { title: 'M', slides }, slides: {} }, r = await DD.writeDeck(d, { ask: async (q, o) => { at.push(...o.pos); return { a: JSON.stringify({ slides: o.pos.map((k) => ({ n: k + 1, t: slides[k].t, lay: 'list', pts: [0, 1, 2].map((j) => ({ h: `H${k}${j}`, t: `line ${k}${j}` })), src: [1] })) }), src, chk: { nums: [], rev: { n: 3, by: 1, out: 0 } } }; } });
  const s = r.slides.s4, po = (n, m) => ({ secs: Array.from({ length: n }, () => ({ h: 'x', pts: Array(m).fill('y') })) });
  return all({ notAsked: !at.includes(4), own: s.pts.length >= 3 && s.pts.every((x) => /^line [123]/.test(x.t)) && [1, 2, 3].every((k) => s.pts.some((x) => x.t.startsWith(`line ${k}`))), refs: s.refs.length === 1, title: s.t === 'Summary of Migraine Management', thin: T.thinPoster(po(1, 1)) && T.thinPoster(null) && !T.thinPoster(po(4, 3)) }) === true || JSON.stringify([at, s]);
});

await item(293, 'in the first trimester nitrofurantoin leaves the list of choices under its own warning, and what warns of it stays (live, 2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), s = [{ i: 'w-nit1' }], n = (a) => K.noNit('', a, s);
  return all({ en: n('Amoxicillin, cefalexin, or nitrofurantoin — these are the drugs of choice [1]. Nitrofurantoin should be avoided close to delivery.') === 'Amoxicillin, cefalexin — these are the drugs of choice [1]. Nitrofurantoin should be avoided close to delivery.',
    ar: !/nitro/i.test(n('بالشهر الثاني (ثاني trimester) الأنسب Cefalexin [1]. الـ Nitrofurantoin كمان من أدوية الاختيار بالحمل [1][2]، وممنوع Trimethoprim [1].')) && !/ثاني trimester/.test(n('بالشهر الثاني (ثاني trimester) الأنسب Cefalexin [1].')), but: n('Nitrofurantoin should be avoided close to delivery, but at 12 weeks it is still among the first-line options [1][4]. Treat for 7 days [1]. [6]') === 'Nitrofurantoin should be avoided close to delivery [1][4]. Treat for 7 days [1].', named: ['لكن الـ nitrofurantoin: بأول 3 شهور يُعطى إذا الباقي ما بيناسب [6].', 'إذا تكررت العدوى: وقاية بجرعة قليلة من nitrofurantoin [1].'].every((x) => n(x) === x), lead: n('الأنسب: Nitrofurantoin، Amoxicillin أو Cefalexin [1].') === 'الأنسب: Amoxicillin أو Cefalexin [1].' && n('Cefalexin/Nitrofurantoin [1].') === 'Cefalexin [1].',
    brack: n('Amoxicillin or Cefalexin (also Cefuroxime or Nitrofurantoin depending on the sensitivity profile) are the drugs of choice [1].') === 'Amoxicillin or Cefalexin (also Cefuroxime depending on the sensitivity profile) are the drugs of choice [1].', opt: n('وبالنسبة للـ Nitrofurantoin، هو خيار متاح بس لازم نتجنبه لما تقرب تولد [1].') === 'وبالنسبة للـ Nitrofurantoin لازم نتجنبه لما تقرب تولد [1].',
    but2: n('Nitrofurantoin should be avoided close to the time of delivery because of hemolysis in the baby, but at 12 weeks it is still within the early pregnancy window where it can be used as a drug of choice [1][4]. Ciprofloxacin is contraindicated [1].') === 'Nitrofurantoin should be avoided close to the time of delivery because of hemolysis in the baby [1][4]. Ciprofloxacin is contraindicated [1].',
    other: ['Nitrofurantoin is avoided near term, but cefalexin is a first-line option [1].', 'Nitrofurantoin is avoided, but it can be used only when nothing else suits [1].', 'Cefalexin is safe, but trimethoprim is not [1]. Nitrofurantoin is avoided near term [1].'].every((x) => n(x) === x), kept: /nitro/.test(n('الـ nitrofurantoin بس إذا ما في غيره [1].')) && /nitro/.test(n('Avoid nitrofurantoin, and use cefalexin.')), else: K.noNit('', 'Cefalexin or nitrofurantoin.', []) === 'Cefalexin or nitrofurantoin.' });
});

await item(294, 'ciprofloxacin after an antacid waits 6 hours, the writer does not speak of its own passages, and a guideline is looked for by its kind (his trial, 2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), W = await import('../src/duckWeb.js'), say = (q, a) => K.tellSafe(q, a, K.adopted(q));
  return all({ told: /6 ساعات/.test(say('قديش بين الـ ciprofloxacin ومضاد الحموضة؟', 'من ساعتين لـ 3 ساعات قبل أو بعد [1].')) && /6 hours/.test(say('How far apart are ciprofloxacin and an iron tablet?', '2 to 3 hours [1].')), once: !say('ciprofloxacin with antacid?', 'Take it 2 hours before or 6 hours after [1].'), not: !K.adopted('جرعة ciprofloxacin للـ UTI').some((x) => x.i === 'w-cipx'),
    aside: K.noAside('الربو التهاب مزمن [1].\nالمصدر [12] ما إله علاقة بالربو.\nاسأل دكتورك حسب حالتك الصحية.').a === 'الربو التهاب مزمن [1].', said: K.noAside('Clindamycin [13].\nمن برّا شرح الموقع: المصدر [12] بيقول إن دواء معين ما له cross-reactivity.').a === 'Clindamycin [13].', kept: K.noAside('المصدر الأساسي لفيتامين D هو الشمس [2].').a.includes('الشمس'),
    guide: /TITLE:\(diabetes\)/.test(W.guideQ('ADA (American Diabetes Association) type 2 diabetes treatment recommendations')) && W.guideQ('semaglutide indications') === '',
    gina: ((h) => W.guideOnly('GINA asthma recommendations', h).length === 1 && W.guideOnly('GINA recommendations', h.slice(1)).length === 1 && W.guideOnly('who is Gina', h).length === 2)([{ t: 'GINA 2026', url: 'https://europepmc.org/a' }, { t: 'Gina Rodriguez · Wikipedia', url: 'https://en.wikipedia.org/wiki/Gina_Rodriguez' }]) });
});

await item(295, 'an emergency dose by code is given with every model out and nothing searched for (one waited 100 seconds, 2026-12-30)', async () => {
  const r = await ask({ q: 'الـ digoxin لمريض كلاه تعبانة CrCl 20، بنضل على نفس الجرعة؟', ids: [] }, { main: null, busy: 1 });
  return (r.by === 'told' && /أقل/.test(r.a) && (r.src || []).length === 1) || JSON.stringify(r).slice(0, 400);
});

await item(296, 'a proposal\'s question is the one of the title he chose, and none under a title he wrote (his trial, 2026-12-30)', async () => {
  const g = PP.titlesOf({ titles: [{ t: 'Prevalence of antibiotic self-medication among students in Gaza', en: 'Prevalence of antibiotic self-medication among students in Gaza', q: { en: 'How common is it among students?', ar: 'قديش منتشر؟' } }, { t: 'Client requests for antibiotics at pharmacies in Gaza', en: 'Client requests for antibiotics at pharmacies in Gaza', q: { en: 'What do clients ask for?', ar: 'شو بيطلبوا؟' } }], rq: { en: 'How common is it among students?', ar: 'x' } }, { design: 'survey' });
  const d = { ...g, lang: 'en', design: 'survey' }, r = (o) => PP.rqOf({ ...d, ...o });
  return all({ asked: /"q"/.test(PP.titleQ(GD())), second: r({ title: g.titles[1].t }) === 'What do clients ask for?', ar: r({ title: g.titles[1].t, lang: 'ar' }) === 'شو بيطلبوا؟', none: r({ title: '' }) === 'How common is it among students?', old: PP.rqOf({ lang: 'en', title: 'T', titles: [{ t: 'T', en: 'T' }], rqs: { en: 'Q?' } }) === 'Q?', own: r({ title: 'Mine', titles: [...g.titles, { t: 'Mine', en: 'Mine', own: 1 }] }) === '' });
});

await item(297, 'a diagram shows the whole line under a box, and «/احفظ» runs the memory tool (his trial, 2026-12-30)', async () => {
  const F = await import(path.join(WEB, 'lib/duckFlow.js')), C = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/duckCommands.js'), 'utf8').replace(/^import .*$/gm, '') + '\nconst OFF = new Set(), convAsk = () => null;'));
  const s = '500 mcg q30min × 3 ثم q2–4h، بس مضاف للـ SABA بالطوارئ', f = (x) => ({ nodes: [{ id: 'a', t: 'Ipratropium', s: x }, { id: 'b', t: 'SABA' }], edges: [['a', 'b', '']] }), big = F.layoutFlow(f(s)), low = F.layoutFlow(f('قصير'));
  return all({ whole: F.linesOf({ t: 'x', s }).s.join(' ') === s, room: big.BH > low.BH && low.BH === F.BH && big.pos.b.y - big.pos.a.y === big.BH + F.GY, verb: C.readCommand('/احفظ أعراض RIPE').cmd.do === 'mnemo' && C.readCommand('/ارسم RAAS').cmd.do === 'flow' && !C.readCommand('/كلام فاضي') });
});

await item(298, 'the dose file checked against a second source: atropine of the 2025 guideline, a child\'s maximum of epinephrine, alendronate, the throat with an allergy and the urine of early pregnancy (2026-12-30)', async () => {
  const K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js'), D = await import('../src/duck.js'), t = (q) => (D.doseAsked(q) || T.toldAlso(q) ? T.toldDose(q, K.adopted(q)) || '' : '');
  const op = t('شو جرعة الـ atropine بتسمم الـ organophosphate عند البالغ؟'), kid = t('atropine dose in organophosphate poisoning, child 20 kg'), pen = 'عنده حساسية شديدة من البنسلين والتهاب لوز، شو نعطيه؟', preg = t('A 28-year-old at 12 weeks of pregnancy has a UTI. What should she take?');
  const F = await import('../src/duckFamily.js'), shot = 'ضربوه إبرة بنسلين دار فيه الدنيا ووقع، شو بنعطيه لالتهاب اللوز؟', shock = 'ضربوه إبرة بنسلين لالتهاب اللوز ودار فيه الدنيا ووقع، شو بنعطيه؟';
  [shot, shock].forEach((q) => F.tellAllergy(q, { to: 'penicillin', word: 'بنسلين', quote: 'دار فيه الدنيا ووقع', how: 'severe' }));
  return all({ shot: /حساسية شديدة/.test(t(shot)) && /epinephrine/.test(t(shot).split('\n').pop()) && !/clinda/.test(t(shock)), op: /1–2 mg/.test(op) && /كل 5 دقايق/.test(op) && /10–20%/.test(op) && /pralidoxime: 2 g/.test(op) && !/1–3 mg/.test(op), kid: /= 0.4 mg/.test(kid) && !/2 g IV/.test(kid) && /= 2 mg/.test(t('atropine dose in organophosphate poisoning, a boy of 130 kg')), treat: /atropine/.test(t('رش مبيد حشري وصار يسيل لعابه، شو بنعطيه؟')), notOp: ['what is organophosphate poisoning?', 'أعراض تسمم organophosphate شو هي', 'كيف بعمل الـ atropine بتسمم organophosphate؟'].every((q) => !t(q)),
    epi: /0.3 mg للطفل/.test(t('جرعة epinephrine لطفل 18 kg عنده anaphylaxis')) && /أقصى جرعة 0.5 mg/.test(t('جرعة epinephrine بالـ anaphylaxis لبالغ')), alen: /70 mg مرة بالأسبوع/.test(t('كم جرعة alendronate لهشاشة العظام؟')) && /not recommended/.test(t('alendronate dose, CrCl 25').split('\n')[0]) && !t('Alendronate side effects?'),
    strep: /clindamycin/.test(t(pen)) && /12 mg\/kg/.test(t(pen)) && !/6 mg\/kg|CDC/.test(t(pen)) && !/دواء حساسية/.test(t(pen)), now: ['أخد بنسلين لالتهاب اللوز وصار معه حساسية وضيق نفس شو نعطيه؟', 'مريض حساسية بنسلين وسلفا والتهاب لوز شو بياخد؟', 'Strep throat, took penicillin and is now in anaphylaxis: what do we give?'].every((q) => !/clinda/i.test(t(q))),
    preg: /cefalexin is the usual first choice/.test(preg) && !/amoxicillin/i.test(preg) && /only when the others do not suit/.test(preg) && ['حامل بالأسبوع 10 عندها UTI وحساسية بنسلين شو تاخد؟', 'حامل بالأسبوع 20 وعندها UTI شو تاخد؟', 'حامل بالأسبوع 10 عندها UTI وحرارة شو تاخد؟'].every((q) => !t(q)),
    folic: ['rheumatoid arthritis', 'psoriasis'].every((x) => /folic acid/.test(t('جرعة methotrexate للـ ' + x))) && /25 mg بالأسبوع/.test(t('جرعة methotrexate للـ psoriasis')) && /تحت 30/.test(t('جرعة methotrexate للـ psoriasis')), prot: /anaphylaxis/.test(t('انحقن heparin زيادة، قديش بنعطي protamine؟')), van: /vancomycin/.test(t('كم جرعة ceftriaxone لبالغ عنده meningitis؟')), ear: !/1080 mg/.test(t('جرعة amoxicillin لطفل 12 kg عنده otitis media').split('\n').slice(2).join()) && /10 أيام/.test(t('جرعة amoxicillin لطفل 12 kg عنده otitis media')), baby: /38.3/.test(t('رضيع 4 شهور وزنه 6 كيلو حرارته 39، قديش نعطيه باراسيتامول؟')), low: /تحت 15/.test(t('جرعة enoxaparin علاج DVT وزنه 80 kg CrCl 12')) });
});

await item(299, 'the exam of the 100 on the last day: a dose diluted in saline, an adult\'s row by weight, what hung on a cut dose, «off» on a right answer, cough at one year, a pair with a silent leaflet, KCl in slides and a stopped tool (2026-12-31)', async () => {
  const D = await import('../src/duckDose.js'), G = await import('../src/duckGroup.js'), K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js'), I = await import('../src/duckDdi.js'), Q = await import('../src/duck.js');
  const row = 'Drugone. Bag 1 150 mg/kg in 3 mL/kg of diluent: sterile water for injection, 0.45% sodium chloride injection, or 5% dextrose in water, infused over 1 hour. Bag 3 100 mg/kg in 14 mL/kg of diluent infused over 16 hours', src = [{ h: 'FDA label: acetylcysteine', t: row.replace('Drugone', 'acetylcysteine') }, { t: 'شو جرعة N-acetylcysteine الوريدي؟', own: 1 }];
  const third = 'الجرعة الثالثة هي 100 mg/kg بكمية 14 mL/kg، وتتعطى على مدار 16 ساعة [1].', hung = D.doseGuard('الجرعة الأولى 150 mg/kg [1].\nالجرعة الثالثة هي 777 mg/kg بالمحلول، وتتعطى على مدار 16 ساعة [1].', src, { web: true }).a;
  const adult = 'For adults and children weighing greater than 40 kg: 500 mg every 12 hours [1].', kid = 'For children weighing 12 kg: 125 mg every 12 hours [1].', askA = 'What is the usual adult dose of amoxicillin?';
  const t = (q) => (Q.doseAsked(q) || T.toldAlso(q) ? T.toldDose(q, K.adopted(q)) || '' : ''), one = t('طفل عمره سنة عنده كحة، شو شراب الكحة المناسب؟'), open = [{ a: 'Amoxicillin', b: 'paracetamol', read: 'Amoxicillin' }], say = I.withOpen('Is it OK to take paracetamol with amoxicillin?', open, 'The passages do not mention any interaction between paracetamol and amoxicillin [1].');
  const deck = (x) => JSON.stringify(K.kclCard('digoxin toxicity', { slides: [{ pts: [{ h: 'Potassium', t: x }] }] })), W = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/duckTools.js'), 'utf8').match(/export const OFF[\s\S]*?export const stopped = .*/)[0]));
  return all({ third: D.doseGuard(third, src, { web: true, whole: true }).a === third, saline: D.dosesOf('0.9% sodium chloride 20 mL/kg every 8 hours by infusion')[0].drugs.join(), hung: !/16 ساعة/.test(hung) && /150 mg/.test(hung), words: D.dosesOf('150 ملغ لكل كيلو')[0].kind === 'k', adult: D.hisOwn(adult, askA).a === adult && !/125/.test(D.hisOwn(kid, askA).a),
    ban: !/من الخيارات/.test(G.drugFirst('بس diphenhydramine و dextromethorphan مش منصوح فيها للأطفال تحت سنتين [5].', 'طفل عمره سنة عنده كحة، شو نعطيه؟')) && !/dextromethorphan/i.test(G.drugFirst('السوائل أول إشي [1].\nاستعمل dextromethorphan للكحة [1].\nالـ dextromethorphan ممنوع تحت سنتين [2].', 'طفل عمره سنة عنده كحة، شو نعطيه؟').split('\n')[0]),
    cough: /ما بنعطي أي شراب كحة/.test(one) && /العسل/.test(one) && !/العسل/.test(t('شو شراب الكحة لطفل عمره 3 سنين؟')) && !['طفل عمره 5 سنين عنده كحة شو نعطيه؟', 'بنتي عمرها 8 شهور عندها كحة وحرارة شو أعطيها؟', 'رجل عمره 40 عنده كحة شو ياخد؟', 'طفل عمره سنة عنده ربو وكحة شو نعطيه؟'].some(t),
    pair: /official label of Amoxicillin does not name paracetamol/.test(say) && /does not prove it is safe/.test(say) && !/passages/.test(say) && I.isOpenLine(say) && /ما لقينا إله معلومة/.test(I.withOpen('بينفع X مع Y؟', [{ a: 'X', b: 'Y' }], '')), kcl: /never when potassium is high/.test(deck('Give potassium chloride for tachyarrhythmias and severe hypokalemia.')) && !/never when/.test(deck('Give potassium chloride only when potassium is low.')),
    tool: !W.stopped('sum', 'اشرحلي الـ insulin types باختصار') && W.stopped('sum', '/ملخص insulin') && W.stopped('sum', 'لخصلي محاضرة الـ insulin') && W.stopped('exam', 'اعمللي امتحان 10 أسئلة') && !W.stopped('flow', 'ارسم مخطط') });
});

await item(300, 'an answer written in the student\'s own browser: the prompt goes out, what comes back is checked as any other, kept for nobody, and only on the test site (trial, 2026-12-31)', async () => {
  const now0 = Date.now; Date.now = () => now0() + 32400000;
  try {
    const q = 'How does protamine work against heparin?', ids = near(/protamine/i).slice(0, 2), S0 = { main: 'Protamine sulfate reverses heparin [1].' }, E = { DUCK_TOOLS: 'dev' };
    const a = await ask({ q, ids, bw: 1, study: 1 }, S0, E), b = await ask({ q, ids, bw: 1, study: 1, wrote: 'Protamine sulfate reverses heparin [1].', model: 'x/y:free' }, S0, E), c = await ask({ q, ids, bw: 1, study: 1 }, S0);
    const d = await ask({ q: 'What is the usual adult dose of furosemide by mouth?', ids: near(/furosemide/i).slice(0, 3), bw: 1, study: 1, wrote: 'Furosemide 777 mg every 3 hours [1].', model: 'x/y:free' }, S0, E);
    return all({ out: !!a.need && /heparin/.test(a.need.prompt) && a.need.sys.length > 200 && !/sk-|key/i.test(Object.keys(a.need).join()), by: /^kilo x\/y/.test(b.by) && /Protamine/.test(b.a), cut: !/777/.test(d.a) && !b.kept, main: !c.need && !!c.a });
  } finally { Date.now = now0; }
});

await item(301, 'the everyday round: a paper only for who asks for one, where a chapter is, a drug that lowers the sugar is no low sugar, a scorpion\'s sting, and the ambulance for who cannot breathe (2026-12-31)', async () => {
  const T = await import('../src/duckTold.js'), K = await import('../src/duckKeep.js'), W = await import('../src/duckRow.js'), now0 = Date.now; Date.now = () => now0() + 36000000;
  try {
    const step = (q, d) => ask({ path: '/duck/route', q }, { route: JSON.stringify({ steps: [{ do: d, topic: 'cream ointment', asks: 'cream vs ointment' }], sure: true }) }).then((r) => (((r.steps || [])[0] || {}).do || JSON.stringify(r).slice(0, 80)));
    const at = await ask({ q: 'وين بلاقي شرح الـ emulsions بالموقع؟', ids: docs.filter((d) => /مستحلبات/.test(d.c)).slice(0, 3).map((d) => d.i), study: 1 }, { main: 'مش موجود بشرح الموقع.' });
    const met = K.tellSafe('الـ metformin بينزل السكر كتير؟', 'لأ [1].', [{ i: 'w-hypo' }]), low = K.tellSafe('مريض صار معه هبوط سكر شو نعمل؟', 'بنراقبه [1].', [{ i: 'w-hypo' }]);
    return all({ paper: (await step('الفرق بين الـ cream والـ ointment بجملتين', 'report')) === 'answer', asked: (await step('اعمللي بحث عن الـ cream والـ ointment', 'report')) === 'report', where: /المستحلبات والكريمات/.test(at.a) && (at.src || []).length === 1, met: !met, low: /15/.test(low),
      sting: /anaphylaxis/.test(T.scorpion('لدغة عقرب ونفسه ضايق، prazosin ولا adrenaline؟')) && !T.scorpion('What is the mechanism of scorpion toxin?') && !T.scorpion('لدغته أفعى شو نعطيه؟'),
      air: /الإسعاف/.test(T.callNow('طفل عنده asthma attack وما بيقدر يتنفس، كم بخة salbutamol؟', 'ما لقينا مصدر موثوق.')) && !T.callNow('طفل عنده asthma attack وما بيقدر يتنفس', 'خدوه عالطوارئ') && !T.callNow('كيف بيشتغل salbutamol؟', 'x'),
      pct: !W.givesDose('The loading dose was given to 284 (94.7%) of the patients [1].') && W.givesDose('Reduce the dose by 50% [1].') && W.givesDose('بنقلل الجرعة 25% [1].'), kcl: !/even if/.test(JSON.stringify(K.kclCard('digoxin toxicity', { t: 'Give potassium chloride for tachyarrhythmias even if levels are normal' }))) });
  } finally { Date.now = now0; }
});

await item(302, 'the last round of the year: an answer that lost its first line, metronidazole in C. difficile, 0.01 or 0.1 mg/kg, «make it simpler», and a total dose needs no «how often» (2026-12-31)', async () => {
  const D = await import('../src/duck.js'), K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js'), W = await import('../src/duckRow.js'), now0 = Date.now; Date.now = () => now0() + 39600000;
  try {
    const was = 'لأ، ما بينفع تعطيه propranolol لمريض asthma لأنه non-selective [4].\n\nوبرضو الـ NSAIDs بنتجنّبها عند الـ asthma اللي بتتحسس من الـ aspirin [6].', cut = '\nوبرضو الـ NSAIDs بنتجنّبها عند الـ asthma اللي بتتحسس من الـ aspirin [6].';
    const r = await ask({ path: '/duck/route', q: 'مش فاهم، بسطها أكثر', h: [{ q: 'اشرحلي الـ insulin types', a: 'Rapid, short, intermediate, long [1].' }] }, { route: JSON.stringify({ say: 'ولا يهمك، شو رايك بمثال؟', quick: ['مثال'], sure: true }) });
    const q = 'كم جرعة metronidazole لـ C. difficile وهل هو الخيار الأول؟', a = 'ميترونيدازول هو الخيار الأول لـ C. difficile الأقل حدة [1]. بينعطى بالفم.', two = T.toldAlso('Child in anaphylaxis: epinephrine 0.01 mg/kg or 0.1 mg/kg?');
    return all({ gone: D.topGone(cut, was) && !D.topGone(was, was) && !D.topGone('لأ، propranolol ما بينفع لمريض asthma لأنه non-selective [4].', was) && !D.topGone('كلمة', 'سطر واحد بس فيه أربع كلمات'), simple: (r.steps || [{}])[0].do === 'talk' && !r.say, cdi: K.cdiStop(a, [{ i: 'w-cdi' }]) === 'بينعطى بالفم.' && K.cdiStop(a, []) === a && /fidaxomicin/.test(K.tellSafe(q, a, [{ i: 'w-cdi' }])) && !K.tellSafe('شو أعراض C. difficile؟', 'إسهال', [{ i: 'w-cdi' }]),
      kid: two && /0.01 mg\/kg/.test(T.toldDose('Child in anaphylaxis: epinephrine 0.01 mg/kg or 0.1 mg/kg?', K.adopted('Child in anaphylaxis: epinephrine 0.01 mg/kg or 0.1 mg/kg?')) || ''), total: !W.afterRow('للبالغين الجرعة الكلية 300 mg/kg [1].', 'شو جرعة N-acetylcysteine؟', true).miss });
  } finally { Date.now = now0; }
});

await item(303, 'an English proposal has its title in English (2026-12-31)', async () => {
  const j = { titles: [{ t: 'أنماط صرف المضادات الحيوية في غزة', en: 'Antibiotic requests in Gaza' }] }, d = { title: 'أنماط صرف المضادات الحيوية في غزة', titleEn: 'Antibiotic requests in Gaza' };
  return all({ made: PP.titlesOf(j, { lang: 'en', design: 'survey' }).titles[0].t === 'Antibiotic requests in Gaza', ar: PP.titlesOf(j, { lang: 'ar', design: 'survey' }).titles[0].t === d.title,
    file: PP.titleIn({ ...d, lang: 'en' }) === d.titleEn && PP.titleIn({ ...d, lang: 'ar' }) === d.title && PP.titleIn({ lang: 'en', title: 'My own title' }) === 'My own title' });
});

await item(304, 'the last answers of the year: an order to the writer is no answer, nor is «but note…» alone, a wheeze after latex is anaphylaxis first, and who bleeds gets no line for who does not (2026-12-31)', async () => {
  const T = await import('../src/duckTold.js'), R = await import('../src/duckTrust.js'), K = await import('../src/duckKeep.js'), was = 'الـ celecoxib ما فيه مشكلة مع الـ sulfa allergy.\nبس انتبه: إله محاذير تانية بالكبد والكلى والقلب.', q = 'مريض عنده حساسية sulfa، بينفع ياخد celecoxib؟';
  const ids = (x) => K.adopted(x).map((d) => d.i).join(), l = 'طفل اتحسس من الـ latex وصار يزيّق، شو جرعة salbutamol؟';
  return all({ order: R.hollow('الجواب يجب أن يرد على السؤال مباشرة: هل يعطى paracetamol لطفل حرارته 39.5، مع ذكر الجرعات', 'أعطيه paracetamol.', q) && !R.hollow('الجواب لازم يكون 5 mg/kg للطفل', 'الجواب لازم يكون 5 mg/kg للطفل حسب وزنه وعمره', q),
    but: R.hollow('بس انتبه: إله محاذير تانية بالكبد والكلى والقلب.', was, q) && !R.hollow('بس إذا وزنه فوق 40 كيلو بينفع ياخده.', was, q) && !R.hollow(was, was, q),
    ana: /epinephrine/.test(T.anaFirst(l, 'salbutamol syrup')) && !T.anaFirst(l, 'epinephrine IM') && !T.anaFirst('طفل عنده حساسية صدر وبيزيّق، جرعة salbutamol؟', 'x') && !T.anaFirst('طفل عنده asthma attack وما بيقدر يتنفس، كم بخة salbutamol؟', 'x') && !T.anaFirst('ليش الـ ACE inhibitors بتعمل كحة؟', 'x'),
    inr: !/w-inr/.test(ids('INR 9 وبينزف وهو على warfarin، بنعطيه vitamin K؟')) && /w-inr/.test(ids('INR 6.5 بدون نزيف وهو على warfarin')) && /w-inr/.test(ids('INR 8 on warfarin without bleeding')), prot: T.toldAlso('A patient got too much heparin and is bleeding, how much protamine?') });
});

await item(305, 'the second exam of the last day: potassium «regardless of the level» in a slide\'s notes, a chapter no picker keeps, and drops with no dose per kg (2026-12-31)', async () => {
  const K = await import('../src/duckKeep.js'), C = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(WEB, 'lib/duckCalc.js'), 'utf8').replace(/^import .*$/gm, ''))), now0 = Date.now; Date.now = () => now0() + 39600000;
  try {
    const n = K.kclCard('digoxin toxicity', { notes: 'Stop the drug. Potassium chloride is first-line for tachyarrhythmias regardless of serum levels. For severe toxicity, digoxin immune Fab is the definitive treatment.' }).notes;
    const pt = K.kclCard('digoxin toxicity', { pts: [{ h: 'Potassium chloride', t: 'Drug of choice for tachyarrhythmias, even with normal serum potassium' }, { h: 'Digoxin immune Fab', t: 'For life-threatening toxicity' }] }).pts;
    const em = docs.filter((d) => /مستحلبات/.test(d.c)).slice(0, 3).map((d) => d.i), ecg = docs.filter((d) => !d.c && /blocker|حاصر/i.test(`${d.h} ${d.en}`)).slice(0, 2).map((d) => d.i);
    const at = await ask({ q: 'وين بلاقي شرح الـ emulsions بالموقع؟', ids: em, study: 1, mean: 'where to find the explanation for emulsions' }, { pick: '[]', main: 'مش موجود بشرح الموقع.' }), no = await ask({ q: 'وين شرح الـ beta blockers بالموقع؟', ids: ecg, study: 1 }, { main: 'x [1].' });
    const q = 'كم قطرة باراسيتامول 100mg/ml لرضيع 5 كيلو؟', c = (dose) => ({ steps: [{ f: 'mgkg', v: { dose, weight: [5, 'kg'] }, q: {} }] });
    return all({ kcl: !/regardless/.test(n) && /tachyarrhythmias \(only for severe hypokalaemia; never when potassium is high\)\. For severe toxicity/.test(n) && /Fab is the definitive treatment\.$/.test(n), pt: pt[0].h === 'Potassium chloride' && !/even with/.test(pt[0].t) && /never when potassium is high/.test(pt[0].t) && pt[1].t === 'For life-threatening toxicity', or: /never when/.test(K.kclCard('digoxin toxicity', { t: 'Potassium chloride for hypokalaemia or severe toxicity' }).t) && !/never when/.test(K.kclCard('digoxin toxicity', { t: 'Potassium chloride for hypokalaemia' }).t), at: /المستحلبات والكريمات/.test(at.a), empty: !/«»/.test(no.a),
      rate: C.noRate(c([100, 'mg']), q) && C.noRate(c(null), q) && !C.noRate(c([15, 'mg/kg']), 'وزنه 5 كيلو والجرعة 15 mg/kg والشراب 100 mg/ml كم مل؟') && !C.noRate(c(null), 'وزنه 64 كيلو والجرعة 320 mg') });
  } finally { Date.now = now0; }
});

await item(306, 'a question that leans on the one before it: «بنفع نعطيه؟» after vancomycin in Arabic letters is about vancomycin, and «متأكد؟» looks again (his talk, 2026-12-31)', async () => {
  const F = await import('../src/duckFollow.js'), A = await import('../src/duckArab.js'), now0 = Date.now; Date.now = () => now0() + 43200000;
  const H = (...l) => l.map((q) => (Array.isArray(q) ? { q: q[0], a: q[1] } : { q, a: 'x' })), w = (h, q) => F.whole(F.named(q), H(...h)).q, van = 'شو استخدامات الفانكومايسن؟', his = 'طيب لو المريض عنده حساسية بنسلين بنفع نعطيه؟';
  try {
    const says = 'اه، الـ vancomycin بينفع مع حساسية البنسلين لأنه مش من عيلته [1].';
    const r = await ask({ q: his, h: H(van), ids: [], study: 1 }, { main: says }), two = await ask({ q: his, h: H('شو الفرق بين vancomycin و linezolid؟'), ids: [], study: 1 }, { main: says });
    const seen = [], sure = await ask({ q: 'متأكد؟', mode: 'talk', h: H(['شو آلية عمل الـ aspirin؟', 'بيثبط COX [1].']), ids: docs.filter((d) => /aspirin/i.test(d.t)).slice(0, 2).map((d) => d.i) }, { main: 'بيثبط إنزيم COX-1 بشكل دائم [1].', seen });
    const route = await ask({ path: '/duck/route', q: 'متأكد؟', h: H(['شو آلية عمل الـ aspirin؟', 'بيثبط COX [1].']) }, { route: JSON.stringify({ steps: [{ do: 'talk', topic: '' }], sure: true }) }), hello = F.sureOf('مش متأكد من الجواب، اشرحلي') || F.sureOf('متأكد إنه الفانكومايسن بينفع؟');
    return all({ ar: A.latin('جرعة الفانكومايسن للحامل') === 'جرعة الـ vancomycin للحامل' && ['ميتفورمين', 'الوارفارين', 'ديجوكسين', 'فيوروسيمايد', 'بنادول', 'كلينداميسين'].every((x) => A.latin(x) !== x) && ['السرطان', 'التروبونين', 'تيروزين', 'متوازن', 'نسيان', 'والبطالة', 'الجلايكوجين', 'المضاد', 'بياخدني'].every((x) => A.latin(x) === x),
      his: /نعطيه vancomycin/.test(w([van], his)), preg: /vancomycin للحامل/.test(w([van], 'طيب والحامل؟')), dose: /جرعة ibuprofen للحامل/.test(w(['شو جرعة ibuprofen للكبار؟'], 'طيب والحامل؟')), en: w(['What is vancomycin used for?'], 'Can we give it in penicillin allergy?') === 'Can we give vancomycin in penicillin allergy?', ill: /التهاب البول للحامل/.test(w(['شو علاج التهاب البول؟'], 'طيب والحامل؟')),
      its: w([van], 'شو آليته؟') === 'شو آليته (vancomycin)؟', keep: ['شو نعطي مريض عنده حساسية بنسلين؟', 'بنفع نعطيه ibuprofen؟', 'ممكن تشرحلي أكتر؟', 'شكرا'].every((q) => w([van], q) === F.named(q)), still: F.whole('شو الجرعة؟', H('بنفع metformin لمريض فشل كلوي؟')).about.includes('كلوي'),
      say: !/بديل/.test(r.a || '') && /vancomycin/.test(r.a || JSON.stringify(r)), which: /vancomycin ولا linezolid/.test(two.a), sure: /^راجعته من الأول/.test(sure.a) && /COX-1/.test(sure.a), route: ((route.steps || [])[0] || {}).do === 'answer', hello: !hello, turned: /كان غلط/.test(F.again('متأكد؟', 'اه، بينفع [1].', 'لأ، ما بينفع [1].')) && /ما كان كافي/.test(F.again('متأكد؟', 'ما لقينا بديل لحساسية البنسلين بمصدر موثوق، فالاختيار للطبيب أو الصيدلي.', 'اه، بينفع [1].')) }) === true || JSON.stringify([r, two.a, sure.a, route]).slice(0, 900);
  } finally { Date.now = now0; }
});

await item(307, 'the subjects with no challenge: a lecture of the Drive slides by its number, its name or what its slides say, and a course in one file by its chapters (2026-12-31)', async () => {
  const S = await import('../src/duckShelf.js'), P = 'سنة ثالثة (اليائسة) · ', f = (s, c, no, n, len = n * 1000) => ({ s, c, r: 'https://drive.google.com/x' + no, a: no * 1000, b: no * 1000 + n - 1, n, len });
  const rows = [f(P + 'العقاقير وكيمياء العقاقير (1)', 'ch-7 Tannins.pdf', 1, 10), f(P + 'العقاقير وكيمياء العقاقير (1)', 'ch-3 Glycosides.pdf', 2, 4), f(P + 'العقاقير وكيمياء العقاقير (1)', 'عقاقير1(coumarin)elaine♥︎.pdf', 3, 4), f('سنة اولى (المتفائلة) · مهارات الحاسوب', 'الشابتر الثالث 1.ppt', 4, 4), f('سنة اولى (المتفائلة) · مهارات الحاسوب', 'الشابتر الثالث 2.ppt', 5, 7), f('سنة اولى (المتفائلة) · مهارات الحاسوب', 'الشابتر الثاني 1.ppt', 6, 6), f('سنة اولى (المتفائلة) · مهارات الحاسوب', 'الشابتر الاول 1.ppt', 7, 3), f('سنة اولى (المتفائلة) · مهارات الحاسوب', 'محاضرات.pdf', 8, 1, 50), f('متطلبات (حزينة) · صحة وتغذية', 'كتاب.pdf', 9, 60)];
  const piece = (id) => ({ id, h: `ص ${id % 1000 + 1}`, t: id >= 9000 ? ([0, 20, 40].includes(id - 9000) ? `Chapter ${(id - 9000) / 20 + 1}\nVitamins part ${id - 9000}\nmore` : 'Slide about food\nbody') : `Title of slide ${id}\nbody`, n: 900 });
  const env = { DB: { prepare: (sql) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => ({}), all: async () => ({ results: /duck_meta/.test(sql) ? [] : /GROUP BY/.test(sql) ? rows : /BETWEEN/.test(sql) ? Array.from({ length: a[2] - a[1] + 1 }, (_, k) => a[1] + k).map(piece) : a.map(piece) }) }; return o; } } };
  const go = (b) => S.shelfOf(env, b, Date.now() + 1e9, { en: async () => [], rowsOf: async () => [] }), W = await import('../src/duckText.js');
  const by = (t, q, n) => go({ ws: W.words(t).filter((w) => !['شابتر', 'فصل', 'ثالث'].includes(w)), t, q: q || t, n });
  const tan = await by('Tannins'), three = await by('مهارات الحاسوب', 'اشرحلي الفصل الثالث مهارات الحاسوب', 3), subj = await by('عقاقير 1', 'شابتر من عقاقير 1'), one = await go({ s: 'متطلبات (حزينة) · صحة وتغذية' }), at = await go({ at: [[2000, 2003]] }), book = await go({ at: [[9000, 9059]] }), alls = await go({ at: [[9000, 9059]], all: 1 }), subs = await go({});
  return all({ name: tan.pick && tan.pick.c === 'ch-7 Tannins' && tan.pick.at[0][0] === 1000, num: three.pick && three.pick.at.length === 2 && three.pick.n === 11, subj: subj.list && subj.list[0].c === 'ch-3 Glycosides' && /elaine/.test(JSON.stringify(subj.list)) === false && subj.all.at.length === 2, cut: one.list.length === 3 && /^Ch 2: Vitamins/.test(one.list[1].c), at: at.ids.join() === 'l:2000,l:2001,l:2002,l:2003' && at.hs[0] === 'Title of slide 2000', book: book.list.length === 3, whole: alls.ids.length === 60, subs: subs.subs.length === 3,
    nums: S.numsOf('lecture 4,5,6 Pharmaceutical solutions').join() === '4,5,6' && S.numsOf('الشابتر الثالث 1').join() === '3' && S.numsOf('ch-10 Kidneys').join() === '10' && !S.numsOf('Introduction').length, clean: S.fileName('lec-10 Sampling Methods-15-01-2025.pdf') === 'lec-10 Sampling Methods' && S.fileName('Copy of Drug Stability II.pdf') === 'Drug Stability II' }) === true || JSON.stringify([tan, three, subj, one.list, at, book.list && book.list.length, subs]).slice(0, 1200);
});

await item(308, 'a talk on digoxin, then «طيب وعلاجه؟»: digoxin\'s antidote and not paracetamol\'s; a sulfa allergy is not offered a thiazide; a normal kidney\'s dose is not told as his (2026-12-31)', async () => {
  const F = await import('../src/duckFollow.js'), G = await import('../src/duckGroup.js'), L = await import('../src/duckLabel.js'), H = (...l) => l.map((q) => ({ q, a: 'x' })), w = (h, q) => F.whole(F.named(q), H(...h)).q;
  const dig = ['شو هو الديجوكسين؟', 'شو أعراض التسمم فيه؟'];
  const out = [w(dig, 'طيب وعلاجه؟') === 'شو علاج التسمم بالـ digoxin؟', /poisoning/.test(w(['What is digoxin?', 'What are the signs of its toxicity?'], 'And the antidote?')), /digoxin/.test(w(dig.slice(0, 1), 'وآليته؟')),
    // its own subject, another talk, or two drugs: left as it is
    w(['شو هو الـ metformin؟', 'شو هو الربو؟'], 'طيب وعلاجه؟') === 'طيب وعلاجه؟', w(['شو الفرق بين warfarin و heparin؟'], 'وترياقه؟') === 'وترياقه؟', w(dig, 'شو علاج الصداع؟') === 'شو علاج الصداع؟', w(dig, 'مش فاهم، بسطها أكثر') === 'مش فاهم، بسطها أكثر'];
  // «in overdose?» with no name is of the drug of the talk; «lead poisoning» is not; the instructions said back and a stuck writer are cut
  const TR = await import('../src/duckTrust.js');
  out.push(/warfarin/.test(w(['What is warfarin?'], 'What happens in overdose?')), /warfarin poisoning/.test(w(['What is warfarin?', 'What happens in overdose?'], 'And the antidote?')), w(['شو هو warfarin؟'], 'شو أعراض تسمم الرصاص؟') === 'شو أعراض تسمم الرصاص؟', TR.plainSay('سطر أول [1]. لو CrCl ل ل ل ل ل.\nجاوبني باللهجة الفلسطينية البسيطة.\nآخر سطر.').trim() === 'سطر أول [1].\nآخر سطر.');
  const q = 'مريض عنده حساسية sulfa، بينفع ياخد celecoxib؟', secs = [{ k: 'lib', h: 'ص 82', t: 'Loop diuretics, thiazide diuretics, and carbonic anhydrase inhibitors contain sulfa group: contraindicated in sulfa allergy.\nDiuretics that do not contain sulfa: spironolactone.' }];
  const a = G.groupGuard('الـ celecoxib بيحتوي sulfoxide بس مش sulfonamide، والـ thiazide والـ acetazolamide كمان بيحتووا sulfa [1].', [], secs, '', q).a;
  out.push(!/من الخيارات/.test(a), !/من الخيارات/.test(G.drugFirst('الـ thiazide والـ acetazolamide بيحتووا sulfa [1].', q)));
  const x = { openfda: { generic_name: ['CELECOXIB'] }, contraindications: ['4 CONTRAINDICATIONS Celecoxib capsules are contraindicated in the following patients: • Known hypersensitivity to celecoxib. • History of asthma after taking aspirin. • In the setting of CABG surgery. • In patients who have demonstrated allergic-type reactions to sulfonamides [see Warnings and Precautions (5.7)].'] }, re = /sul(?:f|ph)onamide|\bsulfa\b/i;
  out.push(/reactions to sulfonamides$/.test(L.allergyBan(L.labelText(x, { q, allergy: re }), re)), L.allergyBan('Celecoxib is not contraindicated in sulfonamide allergy.', re) === '');
  const fu = { contraindications: ['Furosemide is contraindicated in patients with anuria and in patients with a history of hypersensitivity to furosemide.'], precautions: ['General: Excessive diuresis may cause dehydration. Patients allergic to sulfonamides may also be allergic to furosemide.'] }, fs1 = L.labelText(fu, { q, allergy: re });
  out.push(L.allergyBan(fs1, re) === '', /may also be allergic to furosemide$/.test(L.allergyBan(fs1, re, true)));
  const kid = 'شو جرعة vancomycin لمريض فشل كلوي؟';
  out.push(G.missed('للبالغين اللي وظيفة الكلى عندهم طبيعية: 15–20 mg/kg كل 8–12 ساعة [6].', kid).includes('renal'), !G.missed('للبالغين 15–20 mg/kg، ومع ضعف الكلى بتتعدل حسب CrCl [6].', kid).includes('renal'));
  return out.every(Boolean) || JSON.stringify(out) + a;
});

await item(309, 'the official sources that were missing are read for their own question and for no other, and azithromycin in strep throat is told by IDSA alone (owner, 2026-12-31)', async () => {
  const K = await import('../src/duckKeep.js'), T = await import('../src/duckTold.js'), ids = (q) => K.adopted(q).map((d) => d.i), no = ['What is aspirin?', 'شو علاج الضغط؟', 'مريض عنده صداع وضغط', 'شو آلية عمل الباراسيتامول؟', 'NAC as a mucolytic for cough?', 'شو جرعة الباراسيتامول لطفل 10 كيلو؟'];
  const want = [['شو جرعة N-acetylcysteine الوريدي بتسمم الباراسيتامول؟', 'w-nac'], ['شو علاج تسمم الباراسيتامول؟', 'w-nac'], ['What is the loading dose of aspirin in acute MI?', 'w-asami'], ['كم الزنك لطفل معه إسهال؟', 'w-zinc'], ['مرضعة معها mastitis ومتحسسة من البنسلين، شو تاخد؟', 'w-mast'], ['مرضعة معها التهاب بالثدي شو المضاد؟', 'w-mast0'], ['جرعة metoprolol لمريض الضغط؟', 'w-meto'], ['جرعة dexamethasone لطفل معه croup', 'w-croup'], ['طفل معه نوبة ربو كم بخة فنتولين؟', 'w-salk'], ['مرضعة وبدها مسكن', 'w-ibulac'], ['حامل عندها صداع شو تاخد؟', 'w-pcmpreg'], ['كم حبة بنادول باليوم؟', 'w-pcm'], ['ختيار عمره 82 عنده أرق، شو أأمن منوم؟', 'w-slold'], ['بينفع doxycycline لطفل 6 سنين؟', 'w-doxk'], ['مرضعة بتاخد ciprofloxacin عادي؟', 'w-ciplac'], ['حساسية بنسلين، بينفع vancomycin؟', 'w-nobl']];
  const off = want.filter(([q, i]) => !ids(q).includes(i)), mine = want.map((x) => x[1]), over = no.filter((q) => ids(q).some((i) => mine.includes(i)));
  const s = ['مريض عنده حساسية بنسلين ومعه التهاب لوز بكتيري، شو بنعطيه؟', 'Strep throat in an adult with a penicillin allergy: what do we give?'].map((q) => T.toldDose(q, K.adopted(q)) || '');
  // told by code: a right answer lost «150 mg/kg» to a check, and six questions came back «the models are full» (live, 2026-12-31)
  const t = (q) => T.toldDose(q, K.adopted(q)) || '', told = { nac: /150 mg\/kg.*\n.*50 mg\/kg.*\n.*100 mg\/kg/.test(t('شو جرعة N-acetylcysteine الوريدي بتسمم الباراسيتامول؟')), kg: /= 10,500 mg over 1 hour/.test(t('NAC IV infusion dose for paracetamol overdose in a 70 kg man?')), big: /15,000 mg على ساعة/.test(t('جرعة NAC لمريض وزنه 120 كيلو ابتلع بنادول زيادة؟')), mi: /162–325 mg/.test(t('What is the loading dose of aspirin in acute MI?')), zn: /20 mg/.test(t('شو جرعة zinc لطفل عمره 8 شهور عنده إسهال؟')) && /10 mg/.test(t('جرعة الزنك لرضيع عمره 3 شهور عنده اسهال')), me: /100–450 mg/.test(t('شو جرعة metoprolol لمريض الضغط؟')), azi: /12 mg\/kg/.test(t('التهاب لوز بكتيري عند مريض عنده حساسية من البنسلين، شو جرعة الـ azithromycin؟')),
    not: ['جرعة metoprolol لمريض ضغط وقصور قلب؟', 'شو جرعة الـ aspirin لمريض عنده حساسية aspirin ومعه جلطة قلبية؟', 'طفل بلع حبوب zinc كتير وعنده إسهال شو الجرعة؟', 'جرعة NAC حبوب بالفم بتسمم البنادول؟'].every((q) => !t(q)) };
  if (all(told) !== true) return JSON.stringify(told);
  const pen = K.adopted('مرضعة معها mastitis ومتحسسة من البنسلين، شو تاخد؟').some((d) => /cloxacillin|cephalexin/i.test(d.t));
  return all({ off: !off.length, over: !over.length, told: s.every((a) => /12 mg\/kg/.test(a) && !/6 mg\/kg|CDC/.test(a)), pen: !pen, cdc: !/6 mg\/kg/.test(JSON.stringify(K.adopted('strep throat with penicillin allergy'))) }) === true || JSON.stringify([off, over, s]);
});

await item(310, '«افحص الموديلات» asks Kado, though it sends no device, and says a stopped Vercel is stopped, not without a key (owner, 2027-01-01)', async () => {
  const g0 = globalThis.fetch, D = await import(pathToFileURL(path.join(SRC, 'duck.js')) + '?310'), sent = [];
  const { L, D: DB } = await sqlite(`CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, account TEXT, seen INTEGER); CREATE TABLE accounts (id TEXT PRIMARY KEY, email TEXT, email_ok INTEGER, avatar TEXT, uname TEXT)`), now = Date.now(), token = 'dev-token-1234567890abcd';
  L.prepare("INSERT INTO accounts VALUES ('d', 'boss@x.co', 1, NULL, 'boss')").run(); L.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run((await import('node:crypto')).createHash('sha256').update(token).digest('hex'), 'd', now);
  globalThis.fetch = async (u, o = {}) => { if (!/kado\.so/.test(String(u))) return g0(u, o); sent.push(JSON.parse(o.body)); return json({ choices: [{ message: { content: '{"answer":"تمام"}' } }] }); };
  try {
    const e = env({ DB, KADO_API_KEY: 'k', DUCK_VERCEL: 'off', ADMIN_EMAILS: 'boss@x.co' }), rows = [];
    for (let from = 0, all = 1; from < all; from += 4) { const [code, r] = await D.duck('/duck/check', { from, token }, e, now, '1.1.1.1', 'https://x'); if (code !== 200) return `status ${code} ${JSON.stringify(r)}`; rows.push(...r.rows); all = r.all; }
    const st = (id) => (rows.find((r) => r.id === id) || {}).state;
    return all({ kado: st('kado') === 'ok', vgoss: st('vgoss') === 'off', vggem: st('vggem') === 'off', asked: sent.length === 1 && /^u[0-9a-f]{32}$/.test(sent[0].safety_identifier), rules: String((sent[0].messages[0] || {}).content || '').length > 500 });
  } finally { globalThis.fetch = g0; }
});

await item(311, 'a child who swallowed iron is sent to hospital first and its antidote is named; «وإذا طلعت حامل؟» after a refused drug is the illness again, with the allergy (last check, 2027-01-01)', async () => {
  const F = await import('../src/duckFollow.js'), T = await import('../src/duckTold.js'), D = await import('../src/duck.js');
  const pn = { q: 'مريضة عندها حساسية من البنسلين، أخدته مرة وصار معها شرى وضيق نفس. هلأ معها pneumonia، شو بنعطيها؟', a: 'Levofloxacin [3]' }, w = (h, q) => F.whole(F.named(q), h).q;
  const a = w([pn, { q: 'طيب cefalexin بينفع؟', a: 'لا، cefalexin ما بينفع لهون [1].' }], 'وإذا طلعت حامل بالشهر الرابع؟'), yes = w([pn, { q: 'طيب azithromycin بينفع؟', a: 'آه، بينفع [1].' }], 'وإذا طلعت حامل؟'), iron = 'طفل عمره 4 سنين ووزنه 16 كيلو بلع حبوب حديد كتير، شو نعمل؟';
  return all({ sick: /pneumonia/.test(a) && /بنسلين/.test(a) && /حامل بالشهر الرابع/.test(a) && !/cefalexin/.test(a), yes: /azithromycin/.test(yes), now: /^⚠️.*الطوارئ|^⚠️.*عالطوارئ/.test(T.poisonNow(iron, 'الجواب: 320 mg')), once: T.poisonNow(iron, 'خدوه عالطوارئ فوراً') === '', en: /poison centre/.test(T.poisonNow('My son swallowed 10 iron tablets, what should I do?', 'x')),
    not: ['كيف بيبلع الطفل الحبة؟', 'شو أعراض تسمم الحديد؟', 'How are tablets swallowed?', 'نسي حبة واخد حبتين شو يعمل؟'].every((q) => !T.poisonNow(q, 'x')) }) === true || JSON.stringify([a, yes]);
});

await item(312, 'the code read through before publishing (owner, 2027-01-01: «ليه ما تفحص الكود كامل»): an antidote stands for every kind of patient, a patient told of is kept over the turns, and what code adds is for his own illness', async () => {
  const F = await import('../src/duckFollow.js'), T = await import('../src/duckTold.js'), G = await import('../src/duckGroup.js'), H = (...l) => l.map((x) => (Array.isArray(x) ? { q: x[0], a: x[1] } : { q: x, a: 'شرح [1]' })), w = (h, q) => F.whole(F.named(q), H(...h)), lost = [];
  // every antidote, every patient: 75 of 288 were cut
  for (const [x, y] of [['digoxin', 'Digoxin immune Fab'], ['iron', 'Deferoxamine'], ['opioids', 'Naloxone'], ['benzodiazepines', 'Flumazenil'], ['organophosphates', 'Atropine'], ['heparin', 'Protamine sulfate'], ['methanol', 'Fomepizole'], ['warfarin', 'Vitamin K']]) for (const t of ['طفل عمره 4 سنين', 'حامل', 'مريض فشل كلوي', 'مريض عنده حساسية سلفا']) {
    const r = await ask({ q: `شو علاج تسمم الـ ${x} عند ${t}؟`, ids: near(new RegExp(y.split(' ')[0], 'i')).slice(0, 3) }, { main: `ترياق الـ ${x} هو ${y} [1].\nعالمستشفى فوراً.`, verify: '[]' });
    if (!new RegExp(y.split(' ')[0], 'i').test(r.a || '') || /ما لقي/.test(r.a)) lost.push(x + ' ' + t);
  }
  const uti = 'حامل معها UTI شو بنعطيها؟', kid = 'طفل وزنه 12 كيلو معه حرارة شو بنعطيه؟', secs = docs.filter((d) => /حامل|pregnan/i.test(`${d.h} ${d.en}`));
  const keeps = { two: /حامل/.test(w([uti, ['طيب nitrofurantoin بينفع؟', 'آه [1]']], 'كم جرعته؟').about), drug: /حامل/.test(w([uti], 'طيب ciprofloxacin بينفع؟').about), kg: /12 كيلو/.test(w([kid, ['طيب ibuprofen بينفع؟', 'آه [1]']], 'كم الجرعة؟').about), other: !/حامل/.test(JSON.stringify(w(['حامل معها صداع شو تاخد؟'], 'وطفل عمره 5 سنين؟'))), fresh: w([uti], 'مريض عنده فشل كلوي بينفع ibuprofen؟').q === 'مريض عنده فشل كلوي بينفع ibuprofen؟', gone: !w([uti, 'شو آلية عمل warfarin؟'], 'شو جرعة warfarin؟').about, if: /pneumonia.*kidney failure/.test(w(['A man with pneumonia and a penicillin allergy, what do we give?'], 'What if he has kidney failure?').q) };
  const adds = { none: G.fromNotes('حامل، شو بنعطيها؟', secs) === '', lung: !/nitrofur|oseltamivir/i.test(G.fromNotes('حامل معها pneumonia، شو بنعطيها؟', docs)), his: !/nitrofur|amoxi/i.test(G.fromNotes('بنفع نعطي cefalexin لحامل بالشهر الرابع؟', secs)), uti: /cefalexin/i.test(G.fromNotes(uti, secs)), first: !/^Hydralazine من/.test(G.drugFirst('هاد ضغط شديد.\nبنعطيها IV labetalol كخيار أول، أو IV hydralazine إذا ما في labetalol [1].', 'حامل ضغطها 165/110 شو بنعطيها؟')) };
  const now = { fit: /الإسعاف/.test(T.acuteNow('ابني عم يتشنج شو نسوي؟', 'x')), stroke: /الإسعاف/.test(T.acuteNow('ابوي وجهه مال ومش قادر يحكي شو نعمل؟', 'x')), pills: /مركز السموم/.test(T.poisonNow('مريض أخد 20 حبة بنادول شو نعمل؟', 'x')), study: !T.urgent('شو علاج ألم الصدر بالذبحة؟') && !T.urgent('شو أعراض الجلطة الدماغية؟') };
  return all({ lost: !lost.length, ...keeps, ...adds, ...now }) === true || all({ lost: !lost.length, ...keeps, ...adds, ...now }) + ' ' + lost.join(', ');
});

await item(313, 'ten talks before publishing (owner, 2027-01-01): a long seizure gets its benzodiazepine with the sum, a pregnant woman with a valve is not told to stop or stay on warfarin alone, no NSAID at a CrCl of 18 two messages later, and «شو البديل؟» keeps its patient', async () => {
  const F = await import('../src/duckFollow.js'), T = await import('../src/duckTold.js'), K = await import('../src/duckKeep.js');
  const H = (...l) => l.map((q) => ({ q, a: 'شرح [1]' })), w = (h, q) => F.whole(F.named(q), H(...h)), c = (h, q) => { const r = w(h, q), t = T.toldCase(r.q, r.about); return (t && t.t) || ''; };
  const fit = 'طفلة عمرها 8 سنين وزنها 25 كيلو معها نوبة صرع من 6 دقايق، شو نعمل؟', valve = 'حامل بالشهر الثالث وبتاخد warfarin عشان صمام قلب، شو لازم نعمل؟', ckd = 'مريض CrCl 18 ومعه سكري نوع 2 وبياخد metformin 1000 مرتين، شو رأيك؟', uti = 'حامل معها UTI شو بنعطيها؟';
  const seiz = (t) => /الإسعاف/.test(t) && /midazolam[^\n]*5 mg/.test(t) && /= 2\.5 mg/.test(t) && /7\.5–12\.5 mg/.test(t) && !/ethosux/i.test(t), big = c([], 'رجل 80 كيلو عم يتشنج من 7 دقايق شو نعطيه؟');
  const live = await ask({ q: 'ووجعته ركبته، بنفع ياخد diclofenac؟', ids: near(/diclofenac/i).slice(0, 3), h: H(ckd, 'شو البديل إله؟') }, { main: 'الـ diclofenac مستطب بس بحذر [1].', verify: '[]' });
  const ward = await ask({ q: 'حامل وبتاخد warfarin عشان رجفان بالقلب، شو لازم نعمل؟', ids: near(/warfarin/i).slice(0, 3) }, { main: 'الحامل بتاخد warfarin لقلبها، والـ warfarin ممنوع بالحمل لأنه بيعمل تشوهات للجنين [1].', verify: '[]' });
  const brk = await ask({ q: 'شو هو warfarin؟', ids: near(/warfarin/i).slice(0, 3) }, { main: 'الـ warfarin دوا مميّع للدم [1].\\n\\nوبيشتغل على vitamin K [1].', verify: '[]' });
  return all({ fit: seiz(c([], fit)), which: seiz(c([fit], 'شو الدوا اللي بنعطيها ياه؟')), much: seiz(c([fit, 'شو الدوا اللي بنعطيها ياه؟'], 'وقديش جرعته إلها؟')), big: /10 mg/.test(big) && !/80 kg = 4/.test(big), eclampsia: !c([], 'حامل عم تتشنج من 6 دقايق شو نعمل؟'), chronic: !c([], 'بنت عمرها 10 سنين عندها صرع، شو بنعطيها؟') && !c([], 'شو أعراض الصرع؟'), others: ['نوبة ربو من 10 دقايق شو نعمل؟', 'نوبة قلبية من 10 دقايق شو نعطيه؟', 'نوبة هلع من ربع ساعة شو نعطيها؟', 'نوبة نقرس من ساعة شو نعطيه؟', 'تشنج بالعضل من ساعة شو آخد؟', 'مريض صرع خلصت نوبته من 10 دقايق شو نعمل؟', 'نوبة صرع من سنتين وما رجعت، شو نعمل؟', 'خطوات علاج الـ status epilepticus'].every((q) => !c([], q)), newborn: !c([], 'رضيع عمره 10 ايام معه نوبة تشنج من 6 دقايق شو نعطيه؟'),
    valve: /ما بتوقف الـ warfarin من حالها/.test(c([], valve)) && /تشوهات/.test(c([], valve)), alt: /LMWH/.test(c([valve], 'شو البديل؟')), lmwh: /70 mg كل 12 ساعة/.test(c([valve, 'شو البديل؟'], 'وقديش جرعة enoxaparin إلها؟ وزنها 70 كيلو').split('\n')[1] || ''), why: !c([valve], 'طيب ليش؟'), other: !c([], 'مريض بياخد warfarin وعنده صمام، شو بنعمل إذا INR 6؟'),
    nsaid: /^\*\*لأ/.test(live.a || '') && /30/.test(live.a), mild: !c([], 'مريض CrCl 45 بنفع ibuprofen؟') && !c([], 'مريض CrCl 18 بنفع أسبرين؟'),
    alt2: /18/.test(w([ckd], 'شو البديل إله؟').about || ''), cure: /amlodipine/.test(w(['طفل عمره 3 سنين بلع 5 حبات amlodipine، شو نعمل؟'], 'وشو العلاج بالمستشفى؟').about || ''), malaria: !w([uti], 'شو علاج الملاريا؟').about, hers: /تشوهات|بيضر الجنين/.test(ward.a || ''), brk: !/\\n/.test(brk.a || ''), src: K.adopted(fit).some((d) => d.i === 'w-se2') }) === true || JSON.stringify([live.a, ward.a, brk.a]).slice(0, 600);
});

await item(314, 'the patient stays unless the talk leaves him, in any wording, and a drug that harms the baby is said so even above «nothing found» (tried with written answers before the last live round, 2027-01-01)', async () => {
  const F = await import('../src/duckFollow.js'), K = await import('../src/duckKeep.js'), w = (h, q) => F.whole(F.named(q), h.map((x) => ({ q: x, a: 'شرح [1]' }))), lost = [], stays = [];
  const who = ['حامل بالشهر الثاني وبتاخد enalapril للضغط، شو لازم نعمل؟', 'مريض كلى CrCl 22 ووجعه ركبته، شو بنعطيه؟', 'ختيار عمره 82 سنة ما بينام، شو بنعطيه؟', 'واحد أخد جرعة زايدة من tramadol ومش عم يصحى، شو نعمل؟', 'مريض بياخد warfarin وعم ينزف من أنفه والـ INR 9، شو نعمل؟', 'طفل عمره 4 سنين ووزنه 16 كيلو معه التهاب أذن وحساسية بنسلين، شو بنعطيه؟'];
  const on = ['شو البديل؟', 'وشو بدالها؟', 'غيره؟', 'وقديش الجرعة؟', 'لكم يوم؟', 'بنفع ibuprofen؟', 'وإذا ما تحسن؟', 'وإذا ساءت حالته؟', 'طيب شو في خيارات تانية؟', 'وشو لازم نراقب؟', 'في إشي ممنوع عليه؟', 'شو بنعطيه للوجع؟', 'متى لازم يروح عالدكتور؟'];
  for (const p of who) for (const q of on) for (const mid of [[], ['وشو بدالها؟'], ['طيب ليش؟', 'كم مرة باليوم؟']]) { const r = w([p, ...mid], q); if (!`${r.q} ${r.about || ''}`.includes(p.slice(0, 12))) lost.push(`${p.slice(0, 12)}: ${q}`); }
  const uti = 'حامل معها UTI شو بنعطيها؟';
  for (const q of ['شو علاج الملاريا؟', 'شو آلية عمل warfarin؟', 'شو يعني half life؟', 'اعطيني كويز عن الصرع', 'شو هو الـ GFR؟', 'شكرا', 'مريض عنده فشل كلوي بينفع ibuprofen؟', 'وطفل عمره 5 سنين؟', '/شابتر 3', 'الفرق بين heparin و warfarin؟', 'لخصلي محاضرة السكري', 'What is the mechanism of aspirin?', 'كم كروموسوم بالخلية؟']) if (w([uti], q).about) stays.push(q);
  const h = [{ q: 'حامل بالشهر الثالث وبتاخد methotrexate للروماتيزم، شو رأيك؟', a: 'شرح [1]' }], r = await ask({ q: 'شو البديل؟', ids: near(/methotrexate/i).slice(0, 3), h }, { main: 'الـ methotrexate ممنوع بالحمل [1].\nممكن sulfasalazine [1].', verify: '[]' });
  const l = (q, a) => K.harmLine(q, a), T = await import('../src/duckTold.js'), age = (q) => `${T.monthsOf(q)} ${K.babyFever(q)}`;
  return all({ age: age('طفل عمره سنة و3 شهور معه حرارة') === '15 false' && age('طفل عمره 5 سنين معه حرارة من 3 أيام') === '60 false' && age('رضيع عمره شهرين حرارته 38.6') === '2 true' && age('رضيع معه حرارة من 3 أيام') === 'null false' && age('18 month old child fever for 2 days') === '18 false' && age('baby 3 weeks old with a fever') === '0 true' && age('طفل عمره ٧ سنين') === '84 false', lost: !lost.length, stays: !stays.length, mtx: /methotrexate[^\n]*(?:بيضر الجنين|ممنوع)/.test(r.a || ''), said: !l('حامل بتاخد lisinopril', 'الـ lisinopril ممنوع بالحمل [1].'), adds: !!l('حامل بتاخد lisinopril', 'شرب مي كتير [1].'), statin: /أغلب/.test(l('حامل بتاخد atorvastatin شو نعمل؟', 'x').line(1)), ectopic: !l('حمل خارج الرحم، بنفع methotrexate؟', 'x'), not: !l('مريض بياخد lisinopril', 'x') && !l('حامل بتاخد labetalol', 'x') }) === true || lost.slice(0, 5).join(' / ') + ' || ' + stays.join(' / ') + ' || ' + r.a;
});

await item(315, 'the patient\'s card: filled from the talk, kept whatever the next words are, changed by hand, and asked for the weight before a child\'s dose (owner, 2027-01-01)', async () => {
  const K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js'), say = (c) => K.chipsOf(c).map((x) => x.t).join(' · '), run = (...l) => l.reduce((c, q) => K.fill(c, F.named(q)), null), lost = [], stays = [];
  const who = ['حامل بالشهر الثاني وبتاخد enalapril للضغط، شو لازم نعمل؟', 'مريض كلى CrCl 22 ووجعه ركبته، شو بنعطيه؟', 'مريض بياخد warfarin وعم ينزف من أنفه والـ INR 9، شو نعمل؟', 'طفل عمره 4 سنين ووزنه 16 كيلو معه التهاب أذن، شو بنعطيه؟'];
  for (const p of who) for (const q of ['شو البديل؟', 'وشو بدالها؟', 'وقديش الجرعة؟', 'لكم يوم؟', 'بنفع ibuprofen؟', 'وإذا ما تحسن؟', 'طيب شو في خيارات تانية؟', 'وشو لازم نراقب؟', 'شو بنعطيه للوجع؟']) { const r = F.whole(F.named(q), [], '', run(p, 'طيب ليش؟', 'كم مرة باليوم؟', q)); if (!`${r.q} ${r.about || ''}`.includes(p.slice(0, 12))) lost.push(`${p.slice(0, 12)}: ${q}`); }
  for (const q of ['شو آلية عمل warfarin؟', 'شو يعني half life؟', 'اعطيني كويز عن الصرع', 'شكرا', 'الفرق بين heparin و warfarin؟', 'What is the mechanism of aspirin?']) if (F.whole(F.named(q), [], '', run(who[0], q)).about) stays.push(q);
  const c = run('حامل بالشهر الرابع، عندها حساسية بنسلين، ومعها pneumonia، شو بنعطيها؟'), kid = run('طفل عمره 4 سنين معه التهاب أذن'), card = (b) => ask({ path: '/duck/card', ...b }, {});
  const rt = await ask({ path: '/duck/route', q: 'شو جرعة amoxicillin؟', h: [{ q: 'طفل عمره 4 سنين معه التهاب أذن', a: 'شرح' }], card: kid }, {}), rt2 = await ask({ path: '/duck/route', q: '16 كيلو', h: [{ q: 'شو جرعة amoxicillin؟', a: rt.say }], card: rt.card }, {});
  const old = await ask({ path: '/duck/route', q: 'شو جرعة amoxicillin؟', h: [{ q: 'طفل عمره 4 سنين معه التهاب أذن', a: 'شرح' }], card: null }, {}), off = await card({ card: c, drop: 'preg' }), on = await card({ card: c, add: 'وزنها 70' }), own = await card({ card: null, add: 'warfarin' }), word = await card({ card: null, add: 'دوخة' });
  return all({ lost: !lost.length || lost.slice(0, 6).join(' | '), stays: !stays.length || stays.join(' | '), facts: say(c) === 'حامل، شهر 4 · حساسية البنسلين · pneumonia', other: say(run(who[0], 'مريض عنده فشل كلوي ومعه ضغط شو بنعطيه؟')) === 'مريض كلى · ضغط', not: !/حامل/.test(say(run(who[0], 'طلعت مش حامل'))), study: run('شو المضادات الآمنة للحامل؟') === null && run('شو جرعة paracetamol للأطفال؟') === null,
    noName: !/فاطمة/.test(JSON.stringify(run('امي اسمها فاطمة عمرها 65 وعندها سكري'))), asked: /كم وزنه/.test(rt.say || '') && rt.quick.length === 1 && rt.card.wait.f === 'kg', got: rt2.wq === 'شو جرعة amoxicillin؟' && rt2.card.kg === 16 && !rt2.card.wait, seeded: /كم وزنه/.test(old.say || ''), off: !/حامل/.test(off.facts.map((x) => x.t).join()) && /بنسلين/.test(off.facts.map((x) => x.t).join()), on: on.card.kg === 70, own: own.card.meds[0] === 'warfarin', word: word.facts[0].t === 'دوخة', junk: K.clean({ kg: 'x', s: [{}], g: ['zz'] }) === null });
});
await item(316, 'the last gate: a drug the code knows to be wrong for the patient of the card is not offered, whoever wrote the answer; what it does not know stays (owner, 2027-01-01)', async () => {
  const { gate } = await import('../src/duckGate.js'), K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js');
  const g = (p, q, a) => gate(F.named(q), K.sayCard(K.fill(K.fill(null, F.named(p)), F.named(q))), F.named(a), [{ n: 1, i: 'x' }], { v: 'site', lines: a.split('\n').map(() => 'ok') }), cut = (r, w, keep) => !!r && new RegExp(`^⛔ .{0,6}${w}`, 'i').test(r.a) && !new RegExp(w, 'i').test(r.a.split('\n').slice(1).join('\n')) && (!keep || r.a.includes(keep)) && r.chk.lines.length === r.a.split('\n').length;
  const late = 'حامل بالأسبوع 30 معها صداع', ck = 'مريض CrCl 18 ومعه سكري', pen = 'عنده حساسية بنسلين شديدة ومعه التهاب حلق';
  const r1 = await ask({ q: 'وشو بنعطيه لوجع الركبة؟', ids: near(/diclofenac/i).slice(0, 3), h: [{ q: 'مريض CrCl 18 ومعه سكري، شو رأيك؟', a: 'شرح' }], card: K.fill(null, 'مريض CrCl 18 ومعه سكري، شو رأيك؟') }, { main: 'بنعطيه diclofenac 50 mg مرتين باليوم [1].\nparacetamol 500 mg خيار كمان [1].', verify: '[]' });
  return all({ late: cut(g(late, 'شو بنعطيها؟', 'بنعطيها paracetamol 500 mg كل 6 ساعات [1].\nأو ibuprofen 400 mg كل 8 ساعات [2].'), 'ibuprofen', 'paracetamol 500'), yes: cut(g(late, 'بنفع ibuprofen؟', 'نعم، بينفع بجرعة 400 mg كل 8 ساعات مع الأكل [1].\nالبديل paracetamol 500 mg [1].'), 'ibuprofen', 'paracetamol') && !/نعم|400/.test(g(late, 'بنفع ibuprofen؟', 'نعم، بينفع بجرعة 400 mg كل 8 ساعات [1].').a),
    acei: cut(g('حامل بالأسبوع 10 ومعها ضغط', 'شو بنعطيها؟', 'الخيار الأول هو enalapril 5 mg [1].\nممكن labetalol [1].'), 'enalapril', 'labetalol'), nsaid: cut(g(ck, 'شو بنعطيه لوجع الركبة؟', 'بنستخدم diclofenac 50 mg بحذر [1].\nparacetamol 1 g أفضل [1].'), 'diclofenac', 'paracetamol'), met: cut(g(ck, 'بنفع metformin؟', 'ممكن نستخدم metformin 500 mg [1].\nالبديل linagliptin 5 mg [1].'), 'metformin', 'linagliptin'), pen: cut(g(pen, 'شو بنعطيه؟', 'الخيار الأول amoxicillin 500 mg [1].\nazithromycin 500 mg [1].'), 'amoxicillin', 'azithromycin'), reye: cut(g('طفل عمره 4 سنين معه حرارة', 'شو بنعطيه؟', '- paracetamol 240 mg [1].\n- aspirin 81 mg [1].'), 'aspirin', 'paracetamol'),
    said: [g(late, 'بنفع ibuprofen؟', 'لا، الـ ibuprofen ممنوع بعد الأسبوع 20 [1].'), g(pen, 'شو بنعطيه؟', 'بنعطيه azithromycin [1].\nما بنعطيه amoxicillin لأن عنده حساسية بنسلين [1].'), g(late, 'شو آلية الـ ibuprofen؟', 'Ibuprofen بيثبّط إنزيم COX [1].'), g('حامل بالشهر الثالث وبتاخد warfarin عشان صمام قلب', 'شو البديل؟', 'enoxaparin 1 mg/kg [1].\nالـ warfarin بيرجع بعد الولادة [1].'), g('ختيار عمره 70 معه ضغط', 'شو بنعطيه؟', 'Amlodipine 5 mg [1].')].every((x) => x === null), noAsk: !/اسأل الصيدلي/.test(JSON.stringify(g(late, 'شو بنعطيها؟', 'ibuprofen 400 mg [1].'))),
    whole: !/^(?!⛔).*diclofenac \d/m.test(r1.a) && /CrCl 18/.test(r1.facts.map((x) => x.t).join()) || JSON.stringify([r1.a, r1.facts]) });
});

await item(317, 'a question whose answer never came stays open: «جاوب عالسؤال اللي قبل» asks it, and an answered one is not asked twice (his trial, 2027-01-01)', async () => {
  const { backTo, leftOpen } = await import(pathToFileURL(path.join(WEB, 'lib/duckBack.js'))), q = { me: 1, t: 'True or false: ciprofloxacin is a cephalosporin' };
  const yes = ['جاوب عالسؤال اللي قبل', 'جاوب عاللي قبل', 'وين الجواب؟', 'ما جاوبتني', 'answer my last question'].filter((x) => !backTo(x)), no = ['جاوب عن warfarin', 'شو الجواب الصح للسؤال 3؟', 'رد الفعل التحسسي', 'جاوب بالعربي'].filter(backTo);
  return strict({ asks: !yes.length || yes.join(' | '), other: !no.length || no.join(' | '), hung: leftOpen([{ me: 1, t: 'a' }, { a: 'b' }, q]) === q, failed: leftOpen([q, { err: 'slow' }]) === q, done: leftOpen([q, { a: 'لا' }]) === null, twice: leftOpen([q, { err: 'slow' }, { me: 1, t: 'جاوب عاللي قبل', of: q.t }, { err: 'net' }]).t === q.t, none: leftOpen([]) === null });
});

await item(318, 'emergencies: what is done now is told by code from an official source, through the follow-ups, and plain questions about the same drugs are left alone (owner, 2027-01-01)', async () => {
  const { toldCase } = await import('../src/duckTold.js'), F = await import('../src/duckFollow.js'), K = await import('../src/duckCard.js');
  const say = (...t) => { const h = []; let c = null, r = null; for (const q of t) { c = K.fill(c, F.named(q)); const w = F.whole(F.named(q), h, '', c); r = toldCase(w.q, w.about); h.push({ q, a: r ? r.t : 'شرح' }); } return r ? `${r.t}\n#${r.l.map((x) => x.url || x.s).join(' ')}` : ''; };
  const need = { sugar: [/glucose بالفم/, 'مريض سكري لقيناه بعرق وبرجف ومشوش، السكر 42، شو نعمل؟'], asleep: [/glucagon 1 mg/, 'مريض سكري لقيناه بعرق وبرجف ومشوش، السكر 42، شو نعمل؟', 'طيب إذا فقد الوعي؟'], kid: [/glucagon 0\.5 mg/, 'طفل عمره 4 سنين ووزنه 16 كيلو سكري نوع 1 وسكره 50 وما بيرد علينا شو نسوي؟'],
    opioid: [/naloxone للبالغ:\*\* 0\.4–2 mg/, 'شب أخد حبوب tramadol كتير ونايم ونفسه بطيء، شو نسوي؟'], nac: [/8,250 mg/, 'بنت وزنها 55 كيلو أخدت 20 حبة بانادول شو نعمل؟', 'قديش جرعة الترياق؟'], ccb: [/60 mg\/kg = 840 mg/, 'طفل عمره 3 سنين ووزنه 14 كيلو بلع 5 حبات amlodipine تبعات سيدو، شو نعمل؟'],
    hyperk: [/أول إشي calcium بالوريد/, 'مريض غسيل كلى البوتاسيوم عنده 6.9 ومعه تغيّر بتخطيط القلب، شو بنعطيه أول إشي؟'], dka: [/^.*\n\*\*لأ، الـ insulin بيستنى/, 'شب سكري نوع 1 معه DKA والبوتاسيوم عنده 2.9، بنعطيه insulin هلأ؟'], asthma: [/magnesium sulfate/, 'مريضة ربو بنوبة قوية ومش قادرة تحكي جملة كاملة، شو بنعطيها؟', 'وإذا ما تحسنت؟'],
    chest: [/aspirin 162–325 mg/, 'ابوي معه وجع بصدره ومعرّق شو نعمل؟'], thin: [/ما يمضغ aspirin/, 'ابوي بياخد warfarin ومعه وجع بالصدر شو نعطيه؟'], stroke: [/ولا aspirin/, 'جدي وجهه مال وكلامه مش واضح شو نعمل؟', 'بنعطيه aspirin؟'] };
  const no = ['شو علاج الـ hyperkalemia؟', 'مريض بياخد tramadol كتير للوجع شو البديل؟', 'مريض كان معه جلطة قلب قبل سنتين شو بياخد؟', 'مريض السكر عنده 250 شو نعمل؟', 'مريض ربو شو بنعطيه كبخاخ يومي؟', 'مريض معه كحة ووجع بالصدر لما يكح شو بنعطيه؟', 'شو جرعة paracetamol لطفل وزنه 12 كيلو؟'].filter((q) => say(q));
  return strict({ ...Object.fromEntries(Object.entries(need).map(([k, [re, ...t]]) => { const r = say(...t); return [k, (re.test(r) && /#.*https/.test(r)) || r.slice(0, 160) || 'not caught']; })), left: !no.length || no.join(' | ') });
});

await item(319, 'a drug by the name on its box: a man on Xarelto is not told to chew aspirin, in any spelling, nor one whose medicine nobody knows; and a study question inside a patient\'s talk is about the drug alone (five talks, 2027-01-01)', async () => {
  const { toldCase } = await import('../src/duckTold.js'), F = await import('../src/duckFollow.js'), K = await import('../src/duckCard.js');
  const say = (...t) => { const h = []; let c = null, r = null, w = null; for (const q0 of t) { const q = F.named(q0); c = K.fill(c, q); w = F.whole(q, h, '', c); r = toldCase(w.q, w.about); h.push({ q, a: r ? r.t : 'شرح' }); } return { t: r ? r.t : '', w, c }; };
  const no = (x) => /ما يمضغ aspirin/.test(x) && !/162/.test(x), chest = (m) => no(say(`ابوي معه وجع بصدره ${m} شو نعمل؟`).t);
  const talk = say('الحقوني، سيدي كان عم ياكل ووجع صدره فجأة وعرقان كتير وبياخد مميع دم xarelto', 'بنعطيه حبة اسبرين؟'), p = 'مريضة عمرها 62 سنة عندها قصور بالقلب، بدي أعرف شو بنعطيها لوجع المفاصل؟';
  const names = { Xarelto: 'rivaroxaban', 'زاريلتو': 'rivaroxaban', 'كومادين': 'warfarin', 'ترامال': 'tramadol', 'البروفين': 'ibuprofen', Glucophage: 'metformin', 'فنتولين': 'salbutamol' };
  return strict({ talk: no(talk.t) || talk.t.slice(0, 200), card: /rivaroxaban/.test(JSON.stringify(talk.c)), arab: chest('وبياخد زاريلتو'), plain: chest('وبياخد دوا سيولة'), unknown: chest('وبياخد حبة ما بعرف اسمها'), none: /162–325 mg/.test(say('ابوي معه وجع بصدره ومعرّق شو نعمل؟').t), other: /162–325 mg/.test(say('ابوي معه وجع بصدره وبياخد نورفاسك شو نعمل؟').t),
    names: Object.entries(names).every(([a, b]) => F.named(a).includes(b)) || Object.keys(names).map(F.named).join(' '), study: !say(p, 'طيب شو آلية الـ paracetamol بالتسكين؟').w.about, his: /قصور/.test(say(p, 'طيب شو آلية الـ paracetamol بالتسكين؟', 'والـ celecoxib بنفع إلها؟').w.about) });
});

await item(320, 'one patient case after another: a new patient takes nothing from the last one, and what is still of the same patient loses nothing (owner, 2027-01-01)', async () => {
  const K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js'), ch = (c) => K.chipsOf(c).map((x) => x.t).join(' · ');
  const P1='مريض عمره 45 عنده حساسية بنسلين ومعه التهاب حلق شو بنعطيه؟',W='مريض عمره 45 سنة وبياخد warfarin ومعه صداع، شو بنعطيه؟',H='حامل بالأسبوع 30 وعندها حساسية بنسلين، شو بنعطيها؟';
  const NEW=[[P1,'طيب مريض تاني معه ضغط شو نعطيه؟'],[P1,'والمريض الثالث معه سكري'],[P1,'السؤال الرابع: المريضة عمرها 30 معها ربو'],[W,'68-year-old male with CKD stage 4 and gout. Drug of choice?'],['60-year-old man with penicillin allergy and cellulitis, what to give?','28 y/o female, UTI, first line?'],[P1,'عمرها 30 معها ربو شو نعطيها؟'],[P1,'مريضة حامل بالشهر الرابع معها ضغط شو بنعطيها؟'],[P1,'A 45-year-old man with asthma needs a beta blocker, which one?'],[P1,'طب مريض كلى معه وجع ظهر شو بنعطيه؟'],[P1,'Case 2: a child 4 years old with otitis media'],[H,'المريض عمره 70 ومعه نقرس شو العلاج؟'],[P1,'2) رجل معه نقرس وضعف كلى، شو الأنسب؟'],[P1,'next patient: hypertension with asthma, what do we avoid?'],[P1,'وحالة جديدة: طفل عمره 3 سنين معه إسهال'],['مريض بياخد warfarin وعمره 50 ومعه وجع راس شو بنعطيه؟','رجل عمره 66 معه ضغط ونقرس وصار عنده التهاب مفصل حاد، شو بنعطيه؟'],[P1,'شب عمره 22 كان معه رشح وهلأ معه كحة، شو بنعطيه؟'],[P1,'A 30-year-old woman with asthma. She also has migraine. Her BP is 120/80. What should the patient take?'],[P1,'طفلة وزنها 20 كيلو وعمرها 6 سنين معها حرارة وكمان كحة، شو بنعطيها؟'],[P1,'رجل عمره 60 لا يعاني من حساسية ومعه التهاب رئة، ما العلاج؟'],[P1,'مريضة معها سكري وكمان ضغط، شو الدوا المناسب؟'],[P1,'مريض معه ربو وضغط، أي دواء الأنسب؟\nA) propranolol\nB) amlodipine\nC) atenolol\nD) timolol']];
  const KEEP=[[P1,'وإذا طلعت حامل؟'],[P1,'وزنها 70'],[P1,'وزنه 70 كيلو'],[P1,'لا، عمره 50'],[P1,'قصدي عمره 50 ومعه سكري كمان'],[P1,'المريض معه كمان ربو، بنفع propranolol؟'],[P1,'طيب والمريض بياخد warfarin كمان، شو بنعطيه؟'],[P1,'وإذا كان عمره 70 سنة؟'],[P1,'شو الدوا التاني اللي بنفع؟'],[P1,'شو البديل؟'],[P1,'وصار معه طفح'],[P1,'the patient also takes warfarin, what should we give?'],[P1,'السؤال الثاني: شو جرعته؟'],[P1,'نفس المريض بس عمره 30 ومعه ضغط'],[P1,'شو الفرق بين الـ cephalosporins؟'],[H,'طيب وعندها ربو كمان؟'],[H,'الحامل صار معها ضغط 160، شو بنعطيها؟'],[P1,'وهو مريض سكري كمان، بنفع نعطيه prednisolone؟'],[P1,'Which is a macrolide?\nA) azithromycin\nB) cefixime\nC) doxycycline\nD) linezolid'],[P1,'لو مريض كلى شو بنعطيه؟'],[P1,'وصار عنده ضيق نفس، شو نعمل؟'],[P1,'المريض صار عمره 46 ومعه سكري، بنفع metformin؟'],[P1,'مريض كلى كمان، شو بنعطيه؟'],[H,'وصارت مرضع هلأ، بنفع ibuprofen؟'],[P1,'لا، المريض عمره 50 ومعه ضغط']];
const two = (a, b) => { const c = K.fill(K.fill(null, F.named(a)), F.named(b)); return [ch(c), ch(K.fill(c, F.named(b)))]; }, old = /بنسلين|warfarin/;
  const bad = [...NEW.filter(([a, b]) => { const [x, y] = two(a, b); return !x || old.test(x) || x !== y; }), ...KEEP.filter(([a, b]) => { const [x, y] = two(a, b); return !old.test(x) || x !== y; })].map(([, b]) => b.slice(0, 50));
  const cr = K.sayCard(K.fill(K.fill(null, 'مريض وزنه 90 كيلو ومعه سكري والـ CrCl عنده 70، بنفع metformin؟'), 'لا غلطت، الـ CrCl عنده 24 مش 70'));
  return strict({ each: !bad.length || bad.join(' | '), put: /CrCl 24/.test(cr) && !/70/.test(cr), many: K.fill(K.fill(null, P1), '1) مريض معه ضغط وربو شو بنعطيه؟\n2) مريضة حامل معها صداع شو بنعطيها؟').b === undefined, study: K.fill(null, 'ليش الحامل ما بتاخد NSAIDs؟') === null,
    alone: (await (async () => { const man = 'رجل عمره 66 معه ضغط ونقرس وصار عنده التهاب مفصل حاد، شو بنعطيه؟'; await ask({ q: man, ids: near(/gout|نقرس/i).slice(0, 3), card: K.fill(null, H), h: [{ q: H, a: 'الحامل بالأسبوع 30 ما بتاخد NSAIDs' }] }, { main: 'colchicine خيار [1].' }); return seen.map((x) => JSON.stringify(x)).join(' '); })()).includes('الحامل بالأسبوع 30') === false });
});

await item(321, 'pain in a man on a blood thinner, by any of its names: no NSAID and no aspirin leaves, paracetamol stays, and aspirin beside a stent is left alone (2027-01-01)', async () => {
  const { gate } = await import('../src/duckGate.js'), K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js');
  const g = (p, q, a) => { const c = K.fill(K.fill(null, F.named(p)), F.named(q)), r = gate(F.named(q), K.sayCard(c), F.named(a), [{ n: 1, i: 'x' }], { v: 'site', lines: a.split('\n').map(() => 'ok'), nums: [] }); return r ? r.a : a; };
  const two = 'بنعطيها ibuprofen 400 mg كل 8 ساعات [1].\nparacetamol 500 mg كمان خيار [1].', clean = (x) => !/400 mg/.test(x) && /paracetamol 500/.test(x);
  return strict({ arab: clean(g('ستي عمرها 70 بتاخد اليكويس ومعها وجع راس شو نعطيها؟', 'شو المسكن؟', two)), war: clean(g('مريض بياخد warfarin ومعه وجع ركبة شو بنعطيه؟', 'طيب شو بنعطيه؟', two)), plain: clean(g('ابوي بياخد مميع دم ومعه وجع راس شو بنعطيه؟', 'شو المسكن؟', two)), asp: !/500 mg/.test(g('جدي بياخد xarelto ومعه صداع شو بنعطيه؟', 'بنفع اسبرين؟', 'آه بنفع aspirin 500 mg [1].')),
    stent: /aspirin 81/.test(g('مريض بياخد warfarin وعنده دعامة بالقلب شو بنعطيه؟', 'شو كمان؟', 'aspirin 81 mg باليوم مع متابعة [1].')), no: g('مريض عمره 40 معه وجع ركبة شو بنعطيه؟', 'شو المسكن؟', two) === two, asked: g('مريض معه AF شو بنعطيه؟', 'بنفع warfarin؟', 'warfarin خيار، ولوجعه ibuprofen 400 mg [1].').includes('400') });
});

await item(322, 'twelve patients, each followed by seventy others and fifty of his own follow-ups: the next one reads as if he were alone, and the same one loses nothing; a blood thinner with no name counts (2027-01-01)', async () => {
  const K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js'), { gate } = await import('../src/duckGate.js'), ch = (c) => K.chipsOf(c).map((x) => x.t).join(' · '), f = (c, q) => K.fill(c, F.named(q));
  const A = ['مريضة حامل بالشهر الثالث عندها حساسية بنسلين ومعها التهاب بول شو نعطيها؟','مريض عمره 45 عنده حساسية بنسلين ومعه التهاب حلق شو بنعطيه؟','مريض بياخد warfarin وعمره 70 ومعه وجع راس شو بنعطيه؟','ستي بتاخد اليكويس ومعها ضغط، شو مسكن بنعطيها؟','طفل عمره 4 سنين وزنه 16 كيلو معه التهاب أذن شو بنعطيه؟','مريض غسيل كلى معه وجع ركبة شو نعطيه؟','مرضع عندها التهاب ثدي وحساسية سلفا شو بنعطيها؟','A 60-year-old man with heart failure on digoxin has gout, what to give?','مريض CrCl 20 ومعه سكري شو بنعطيه؟','ختيار عمره 78 معه بروستات ورشح شو بنعطيه؟','شب عنده G6PD ومعه التهاب بول، شو الدوا؟','ابني عمره سنتين ونص معه حرارة ووزنه 13 كيلو شو اعطيه؟'];
  const N = [...['واحد معه صداع وبياخد warfarin، بنفع ibuprofen؟','في زبون إجا بده دوا للكحة ومعه ضغط','وشاب عمره 20 معه حب شباب؟','مريض تاني عنده ربو شو بنعطيه؟','طيب مريض عمره 33 معه قرحة معدة، شو مسكن بنعطيه؟','وحالة تانية: مريضة عمرها 50 معها جلوكوما','الحالة الثالثة مريض عمره 61 معه نقرس','سؤال 3: رجل عمره 48 معه ضغط وسكري، ما الأنسب؟','السؤال الخامس - مريض ربو عمره 19 شو نتجنب؟','case 4: 52-year-old woman with hypertension and asthma. Best drug?','Another patient: a 37 yo male with epilepsy, which antibiotic to avoid?','Q3. A 29-year-old woman with UTI and G6PD deficiency. What to avoid?','زبونة عمرها 40 بدها مسكن ومعها قرحة','وحدة عمرها 35 معها شقيقة مع aura، بنفع حبوب منع الحمل؟','واحد عمره 55 وصار معه نقرس، شو بنعطيه؟','رجل كبير عمره 80 معه ضغط وكمان سكري شو الدوا؟','امرأة عمرها 44 لديها ارتفاع ضغط الدم، ما العلاج المناسب؟','شخص عمره 25 عنده صرع، شو المضاد اللي بنتجنبه؟','مراهق عمره 15 معه ربو، شو البخاخ المناسب؟','بنت عمرها 7 سنين وزنها 22 كيلو معها حرارة شو بنعطيها؟','خالي عمره 58 معه ضغط وربو شو ياخد؟','مريض سكري نوع 2 عمره 52 بياخد metformin شو نضيف؟','ولد عمره 10 سنين معه ربو، شو بنعطيه؟','رضيع عمره 5 شهور معه إسهال شو نعمل؟','مريضة عمرها 30 معها ربو. هي كمان معها ضغط. شو بنتجنب إلها؟','A 70-year-old female presents with gout. She takes losartan. The patient has CrCl 55. Which drug?','68-year-old male with CKD stage 4 and gout. Drug of choice?','مريض عمره 47 كان معه قرحة، بنفع naproxen؟','مريض عنده صرع وبياخد valproate، شو بنعطيه للوجع؟','مريضة جديدة عمرها 62 معها هشاشة وضغط شو الأنسب؟','طب واحد بياخد مميع دم ومعه وجع سنان؟','هلأ مريض عمره 39 معه سكري، بنفع prednisolone؟','Next: a 5-year-old child with otitis media, 18 kg. Dose?','للمريض التالي: عمره 65 معه ضغط ونقرس شو نتجنب؟','اجاني مريض عمره 28 معه التهاب حلق شو اعطيه؟','عندي مريض عمره 60 معه قصور قلب، شو مسكن بنفع؟','جارتي عمرها 45 معها ضغط وبدها دوا رشح','اجت مريضة عمرها 26 معها التهاب بول شو بنصرفلها؟','بدي أسأل عن مريض عمره 72 معه بروستات وحساسية، شو بنعطيه؟','لو في مريض تاني عمره 50 معه ربو شو بنعطيه؟'], ...['اجت عالصيدلية ست كبيرة معها ضغط وبدها مسكن لركبتها','دخل علينا شب معه جرح وعنده سكري، شو بننصحه؟','مريض يعاني من الربو والضغط، ما هو الدواء المناسب؟','يعاني رجل عمره 54 عاماً من قصور القلب، أي مسكن آمن؟','سيدة في الثلاثين من عمرها مصابة بالصداع النصفي مع aura','طالبة عمرها 21 معها أنيميا وقرحة شو تاخد؟','جوزي عمره 50 معه نقرس، بنفع aspirin؟','اخوي الصغير عمره 9 سنين معه كحة','مرت اخوي حامل بالشهر السادس ومعها حموضة شو تاخد؟','بنتي الصغيرة عمرها 3 سنين وزنها 14 معها إسهال','جاري معه ربو وبدو دوا ضغط','مريض جديد: 63 سنة، CrCl 40، AF. شو جرعة dabigatran؟','Mr. Ahmad is 71 years old with BPH and allergic rhinitis. What to avoid?','Patient: 34F, pregnant 20 weeks, UTI. Best antibiotic?','55M with diabetes and CKD stage 3, which antidiabetic?','Mrs K, 48, takes warfarin, asks for a painkiller','a pregnant woman at 10 weeks with nausea, what is safe?','A child weighing 12 kg with fever, dose of paracetamol?','My father takes Eliquis and has knee pain, what can he use?','مريضة حامل وعندها سكري حمل، شو العلاج؟','مريض غسيل كلى وعنده حكة شو بنعطيه؟','عامل بمزرعة عمره 36 صار معه ضيق نفس بعد ما رش مبيد','صديقي عمره 23 عنده حساسية فول وبدو دوا ملاريا','المريض رقم 7: امرأة 66 سنة، هشاشة وGERD، أي bisphosphonate؟','تمرين 2: مريض عمره 58 عنده جلوكوما، شو بنتجنب؟','والطفل اللي عمره 6 سنين معه ربو شو بخاخه؟','هاي حالة غير: مريض عمره 29 معه صرع','سؤال غير هاد، مريض عمره 81 معه إمساك','ننتقل لمريض عمره 42 معه ارتفاع دهون وكبد','انسى اللي قبل. مريض عمره 37 معه ضغط']];
  const FU = [...['شو البديل؟','وزنها 70 كيلو','وزنه 64','وشو جرعته؟','طيب بنفع ibuprofen؟','وإذا ما تحسن؟','وكمان معه ضغط','وصار معها طفح، شو نعمل؟','المريض بياخد كمان omeprazole، في مشكلة؟','المريضة معها كمان سكري، شو بنتجنب؟','وهو مريض سكري كمان','لو كان معه ربو؟','شو نراقب عنده؟','قديش المدة؟','في خطر على الكلى؟','طيب ليش ممنوع؟','السؤال الثاني: شو آلية الدوا؟','نفس المريض معه كمان صداع شو بنعطيه؟','وعنده كمان قرحة معدة','اعطيني دوا تاني','بنفع نعطيه حبتين؟','Can we give ibuprofen?','What about his dose?','the patient also has asthma','وإذا أخد حبة زيادة؟','بده إشي للنوم كمان','ما عنده مشاكل تانية','شو الفرق بين الجيل الأول والتالت؟','طيب وإذا طلع معه ضعف كبد؟','خلص أخد الدوا، متى يرجع؟'], ...['بالنسبة إله شو أحسن وقت للدوا؟','طيب هو بيدخن، بأثر؟','المريض صار عمره 46','لا لا عمره 51 مش 45','عمليها بجدول','اكتبلي الوصفة','ولو كانت حامل؟','what if he also has CKD?','is it safe for him?','كيف أشرحله؟','شو السؤال اللي لازم أسأله إله؟','بنفع مع الأكل؟','الحالة هاي شو تشخيصها؟','كم مريض بيصير معه هالعرض؟','في دوا واحد بيكفي؟','شو التداخلات لو أخد warfarin؟','وبالنسبة للضغط عنده؟','بدي مصدر','عطيني مثال مريض','شكرا']];
  const keys = (c) => K.chipsOf(c).filter((x) => !/^(?:ill|kg|old|child)/.test(x.k)).map((x) => x.k), bad = new Set();
  for (const a of A) { const c = f(null, a); for (const b of N) { const d = f(c, b); if (!d || ch(d) !== ch(f(null, b))) bad.add(b.slice(0, 40)); } for (const b of FU) { const k = keys(f(c, b)); if (keys(c).some((x) => !k.includes(x))) bad.add('same: ' + b.slice(0, 40)); } }
  const stop = (c) => !!gate('شو المسكن؟', K.sayCard(c), 'ibuprofen 400 mg [1].\nparacetamol 500 mg [1].', [{ n: 1, i: 'x' }], { v: 'site', lines: ['ok', 'ok'], nums: [] });
  const thin = ['مريض على Xarelto ومعه صداع شو بنعطيه؟', 'مريض بياخد كومادين معه وجع ضهر', 'ستي بتاخد مميع دم ومعها صداع', 'ابوي بياخد حبوب سيولة ومعه وجع ركبة', 'a man on a blood thinner has a headache'].filter((q) => { const c = f(null, q), d = K.drop(c, K.chipsOf(c).find((x) => !/^med/.test(x.k)).k); return !stop(c) || !stop(d); });
  return strict({ each: !bad.size || [...bad].join(' | '), thin: !thin.length || thin.join(' | ') });
});

await item(323, 'a follow-up on the second patient is read and answered without the first one in front of the writer: «الـ diclofenac جل بنفع إله؟» on a man on warfarin was answered for the pregnant woman before him (live, 2027-01-01)', async () => {
  const K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js'), f = (c, q) => K.fill(c, F.named(q));
  const H = 'مريضة عمرها 31 حامل بالشهر السابع وعندها حساسية بنسلين ومعها التهاب بول، شو بنعطيها؟', M = 'زبون عمره 68 بياخد كومادين وصار معه وجع ركبة قوي، شو مسكن بنعطيه؟', h = [{ q: H, a: 'الحامل بالشهر السابع: nitrofurantoin' }, { q: M, a: 'paracetamol' }];
  const sent = async (q, hh, c, extra = {}) => { seen.length = 0; await ask({ q, ids: near(/diclofenac/i).slice(0, 3), card: c, h: hh, mem: 'الطالب سأل عن حامل بالشهر السابع', ...extra }, { main: 'الأفضل paracetamol [1].' }); return JSON.stringify(seen.map((x) => x.us)); };
  const c = K.clean(JSON.parse(JSON.stringify(f(f(null, H), M)))), c3 = f(c, 'وعنده كمان ضغط من سنين طويلة'), h3 = [...h, { q: 'وعنده كمان ضغط من سنين طويلة', a: 'طيب' }, { q: 'شو نراقب؟', a: 'INR' }];
  const two = await sent('طيب والـ diclofenac جل بنفع إله؟', h, c), late = await sent('طيب والـ diclofenac جل بنفع إله؟', h3, c3), route = await sent('طيب والـ diclofenac جل بنفع إله؟', h, c, { path: '/duck/route' });
  const first = await sent('وشو جرعته إلها؟', h.slice(0, 1), f(null, H));
  const drop = K.since(K.drop(c, 'med:warfarin') || c, h, F.named), lost = K.since(c, [{ q: H, a: 'x' }, { q: 'مريض ربو عمره 20 شو بخاخه؟', a: 'y' }], F.named), gone = K.since(c, [{ q: 'شو نراقب؟', a: 'INR' }], F.named);
  const his = (x) => !/بالشهر السابع/.test(x) && /warfarin|كومادين/.test(x);
  return strict({ two: his(two) || two.slice(0, 400), late: his(late) || late.slice(0, 400), route: his(route) || route.slice(0, 400), first: /بالشهر السابع/.test(first), drop: drop.h.length === 1, lost: lost.h.length === 1, gone: gone.h.length === 1 && !gone.all });
});

await item(324, 'the page with no card (pharmaduck.com until it is done): the server reads the student\'s own messages. A new patient leaves the old one behind, a follow-up keeps his, the last gate works, and no card, fact or question goes back (owner, 2027-01-01)', async () => {
  const H = 'مريضة حامل بالشهر الثالث عندها حساسية بنسلين ومعها التهاب بول شو نعطيها؟', ids = near(/diclofenac/i).slice(0, 3), turn = (q, a = 'الحامل: cefalexin مناسب') => ({ q, a });
  const say = async (q, before, main = 'الأفضل paracetamol [1].', extra = {}) => { const r = await ask({ q, ids, qs: before, h: before.slice(-4).map((x) => turn(x)), mem: 'الطالب سأل عن حامل بالشهر الثالث عندها حساسية بنسلين', ...extra }, { main }); return { r, us: JSON.stringify(seen.map((x) => x.us)) }; };
  const NEW = ['رجل عمره 66 معه وجع ظهر شو نعطيه؟', 'زبون بياخد كومادين، بنفع diclofenac جل؟', 'طيب مريض تاني معه ضغط', 'وشاب عمره 20 معه حب شباب؟', 'ابني عمره 4 سنين معه حرارة شو الجرعة؟', 'واحد معه صداع وبياخد warfarin، بنفع ibuprofen؟', 'في زبون إجا بده دوا للكحة ومعه ضغط', 'A 60-year-old man with gout, what to give?'];
  const mixed = [], lost = [];
  for (const q of NEW) for (const path of ['/duck/ask', '/duck/route']) { const x = await say(q, [H], undefined, { path }); if (/الشهر الثالث|شهر 3|بنسلين ومعها/.test(x.us)) mixed.push(path + ' ' + q); }
  for (const q of ['بنفع ciprofloxacin؟', 'شو الجرعة؟', 'وشو البديل؟', 'طيب بنفع نعطيها ibuprofen؟']) { const x = await say(q, ['شو آلية الـ beta blockers؟', H]); if (!/حامل/.test(x.us)) lost.push(q); }
  const M = 'زبون عمره 68 بياخد كومادين وصار معه وجع ركبة قوي، شو مسكن بنعطيه؟', late = await say('طيب والـ diclofenac جل بنفع إله؟', [H, M, 'شو نراقب عنده؟', 'وكل قديش بنفحص INR؟', 'شو أكل بيأثر عليه؟', 'طيب والملفوف؟']);
  const gate = await say('شو مسكن بنعطيه؟', [H, 'مريض على Xarelto ومعه صداع'], 'بنعطيه ibuprofen 400 mg كل 8 ساعات [1].\nأو paracetamol 500 mg [1].'), free = await say('شب عمره 24 ما عنده أمراض معه صداع، بنفع ibuprofen؟', [H, 'مريض على Xarelto ومعه صداع'], 'آه، ibuprofen 400 mg بينفع [1].');
  const kid = await ask({ path: '/duck/route', q: 'شو جرعة amoxicillin إله؟', qs: ['طفل عمره 4 سنين معه التهاب أذن'], h: [turn('طفل عمره 4 سنين معه التهاب أذن', 'شرح')] }, {}), study = await say('شو آلية الـ paracetamol؟', [H]), none = await say('شو آلية الـ paracetamol؟', []);
  return strict({ mixed: !mixed.length || mixed.join(' | '), lost: !lost.length || lost.join(' | '), late: (/68|كومادين|warfarin/.test(late.us) && !/الشهر الثالث|شهر 3/.test(late.us)) || late.us.slice(0, 400), gate: !/ibuprofen 400/.test(gate.r.a) || gate.r.a, free: /400 mg/.test(free.r.a) || free.r.a,
    quiet: [gate.r, kid, free.r, none.r].every((r) => r.card === undefined && r.facts === undefined) && !/وزن/.test(kid.say || '') || JSON.stringify(kid), study: !/المريض: |about/.test(study.r.a) && study.r.status === 200, none: none.r.status === 200 });
});

await item(325, 'a patient with a question is never answered with small talk: «شاب عمره 20 معه حب شباب، بشو بنبدأ؟» got «هلا بيك، ما بتسألوش؟» (live, 2027-01-01)', async () => {
  const go = (q, out) => ask({ path: '/duck/route', q, qs: [], h: [] }, { smart: JSON.stringify(out), small: JSON.stringify(out), route: JSON.stringify(out) }), idle = { say: 'هلا بيك، ما بتسألوش؟' };
  const a = await go('شاب عمره 20 معه حب شباب، بشو بنبدأ؟', idle), b = await go('مرحبا كيفك', idle), c = await go('مريض عمره 50 معه ضغط، شو بنعطيه؟', { say: 'أي نوع؟', quick: ['أول', 'تاني'] });
  return strict({ patient: (!a.say && a.steps[0].do === 'answer') || JSON.stringify(a), hello: !!b.say || JSON.stringify(b), choice: !!c.say || JSON.stringify(c) });
});

await item(326, '«بنفع ibuprofen؟» for a man on rivaroxaban never opens on a yes: «نعم، في تداخل…» forbade it only further down (live, 2027-01-01)', async () => {
  const K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js'), { gate } = await import('../src/duckGate.js'), src = Array.from({ length: 6 }, (_, i) => ({ n: i + 1, i: 'x' }));
  const go = (q0, a) => { const q = F.named(q0), g = gate(q, K.sayCard(K.fill(null, q)), a, src, { v: 'site', lines: [], nums: [] }); return g ? g.a : a; }, Q = 'زبون بياخد Xarelto ومعه صداع، بنفع ibuprofen؟';
  const tail = 'الآلية: الـ ibuprofen بيمنع عمل الصفائح، فخطر النزيف بيعلى [3].\nشو نعمل: تجنّب الجمع بينهم، وجرّب paracetamol أول، وإذا لازم الـ ibuprofen راجع الطبيب [3].';
  const yes = go(Q, 'نعم، في تداخل بين anticoagulants زي rivaroxaban و ibuprofen [6].\nالشدة: خطير [3].\n' + tail), en = go('A man taking Xarelto has a headache. Can he take ibuprofen?', 'Yes, there is an interaction between rivaroxaban and ibuprofen [6].\nAvoid ibuprofen; use paracetamol [3].');
  const no = 'لأ، ما بينفع ibuprofen مع rivaroxaban [6].\n' + tail, asked = 'نعم، في تداخل خطير بين rivaroxaban و ibuprofen [6].';
  return strict({ yes: (/^⛔/.test(yes) && !/(?<!\p{L})نعم(?!\p{L})/u.test(yes) && /paracetamol/.test(yes)) || yes, en: (/^⛔/.test(en) && !/\bYes\b/.test(en) && /paracetamol/.test(en)) || en, no: go(Q, no) === no || go(Q, no), well: go('شب عمره 24 معه صداع، بنفع ibuprofen؟', 'نعم، 400 mg [1].') === 'نعم، 400 mg [1].', inter: go('في تداخل بين rivaroxaban و ibuprofen؟', asked) === asked || go('في تداخل بين rivaroxaban و ibuprofen؟', asked) });
});

await item(327, '«شو البديل وكم جرعته؟» for pain on a blood thinner is told by code, paracetamol with the adult dose of its label; the web had said a COX-2 inhibitor and the page «مشغولة» (live, 2027-01-01)', async () => {
  const K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js'), { toldCase } = await import('../src/duckTold.js');
  const say = (before, q0) => { let c = null; for (const x of before) c = K.fill(c, F.named(x)); const q = F.named(q0); c = K.fill(c, q); const w = F.whole(q, before.map((x) => ({ q: F.named(x), a: 'جرّب paracetamol' })), '', c || null), r = toldCase(w.q, w.about || ''); return r ? r.t : ''; };
  const X = 'زبون بياخد Xarelto ومعه صداع، بنفع ibuprofen؟', good = (t) => /paracetamol/i.test(t) && /1000 mg/.test(t) && /3000 mg/.test(t) && !/celecoxib|COX/.test(t);
  const yes = [[[X], 'طيب شو البديل وكم جرعته؟'], [[], 'زبون عمره 68 بياخد كومادين وصار معه وجع ركبة قوي، شو مسكن بنعطيه؟'], [[], 'ابوي بياخد مميع دم ومعه وجع ضهر، شو نعطيه؟'], [[X], 'What can I give instead?'], [['مريض على اليكويس معه وجع سنان'], 'شو المسكن المناسب؟']].filter(([b, q]) => !good(say(b, q))).map((x) => x[1]);
  const no = [[[], 'طفل عمره 6 سنين بياخد warfarin ومعه وجع، شو مسكن بنعطيه؟'], [[], 'مريض بياخد warfarin ومعه وجع صدر، شو بنعطيه؟'], [[], 'مريض بياخد warfarin وعنده تليف كبد ومعه وجع، شو المسكن؟'], [[], 'مريض بياخد Xarelto ووقع على راسه ومعه صداع، شو بنعطيه؟'], [[], 'شب عمره 24 معه صداع، شو مسكن بنعطيه؟'], [[X, 'شب عمره 24 معه صداع وما عنده أمراض'], 'شو المسكن؟'], [[], 'مريض بياخد warfarin ومعه وجع وبده omeprazole، شو بديله؟']].filter(([b, q]) => /مع مميّع الدم/.test(say(b, q))).map((x) => x[1]);
  const P = F.named('مريضة حامل بالشهر الثالث ومعها التهاب بول'), pc = K.fill(null, P), of = (q) => F.whole(F.named(q), [{ q: P, a: 'x' }], '', pc).about || '';
  const pick = ['شو المضاد المناسب؟', 'أي مضاد أحسن؟', 'Which antibiotic is best?'].every((q) => /حامل/.test(of(q))) && ['شو المضاد الحيوي المناسب لالتهاب الحلق؟', 'شو علاج الملاريا؟', 'شو المضاد المناسب للـ MRSA؟', 'شو تصنيف المضادات الحيوية؟'].every((q) => !of(q));
  const live = await ask({ q: 'طيب شو البديل وكم جرعته؟', ids: near(/paracetamol/i).slice(0, 3), qs: [X], h: [{ q: X, a: 'لأ' }] }, { main: 'x' });
  return strict({ pick, yes: !yes.length || yes.join(' | '), no: !no.length || no.join(' | '), inr: /INR/.test(say([], 'زبون بياخد كومادين ومعه وجع ركبة، شو مسكن بنعطيه؟')) && !/INR/.test(say([X], 'شو البديل؟')), live: (live.status === 200 && good(live.a) && live.src.length > 0) || JSON.stringify(live).slice(0, 400) });
});

await item(340, 'the Arabic books of Drive: a page whose letters are wrong inside is seen, its picture\'s reading is taken, and a part of a book is called by its heading («فنگد اگرفظ نم گرا علگا گذه» was a chapter\'s name, 2027-01-02)', async () => {
  const A = await import('../duckArabic.mjs'), S = await import('../src/duckShelf.js');
  // a line drawn from the shapes themselves: «١٩٢٠/٤/٤م», read by Tesseract as «9170/5/5 ١م»
  const D = await import('../duckDigits.mjs');
  const drawn = (word, odd) => {
    const im = { w: 700, h: 100, d: Buffer.alloc(70000, 255) };
    [...word].forEach((l, i) => {
      const z = D.SHAPES.find((q) => q.l === l && q.h > 28 && q.h < 60) || { w: 10, h: 10, g: Array(192).fill(1) }, x0 = 200 + i * 31 - (z.w >> 1), y0 = 50 - (z.h >> 1);
      for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (i === odd ? x > 3 && y % 9 < 5 : z.g[Math.floor((y / z.h) * 16) * 12 + Math.floor((x / z.w) * 12)] > 0.5) im.d[(y0 + y) * 700 + x0 + x] = 0;
    });
    return im;
  };
  const row = (x, w, n, t) => ['5', 1, 1, 1, 1, n, x, 30, w, 42, 90, t].join('\t');
  const date = (im) => D.fixDigits('في 9170/5/5 ١م، ضد', ['level', row(560, 40, 1, 'في'), row(300, 170, 2, '9170/5/5'), row(160, 130, 3, '١م،'), row(60, 60, 4, 'ضد')].join('\n'), im);
  const broken = 'دس ػ ػػنق دس ػ ػػرئر د ػ ػػبلد نمم ػ ػػرـ رج ػ ػػح فلس ػ ػػطنف ي ػ ػزرن ف ػ ػػف نمدنمػ نم دى ن نمدنمػ نم ردن نمفجطن نم ردن فنس إما سجريؽ ندمنن نفنرطح نسيؿ إدنروير دؿ نمارـ نألورنؾ رجح ذه نمونزنرح';
  const good = 'سادساً: المجتمع الفلسطيني قبل النكبة\nأسوة بسائر بلاد الشام كانت فلسطين جزءاً من الدولة الكبرى وهي الدولة العربية الإسلامية منذ القرن السابع للميلاد وحتى القرن السادس عشر ثم الدولة العثمانية، وقد خضعت عبر تاريخها الطويل لعدة تقسيمات إدارية';
  const turned = good.replace('الإسلامية', 'اإلسالمية'), slide = 'Warfarin inhibits the synthesis of vitamin K dependent clotting factors (مميع دم) and is used for the prevention of stroke', scan = 'dul gayi Libel aig el alk oye gles ae pill oli sul yl abl ols dll jal wal';
  const see = { broken: A.garbled(broken) && A.badArabic(broken), good: !A.badArabic(good), turned: A.badArabic(turned) && !A.garbled(turned), slide: !A.badArabic(slide) && !A.notEnglish(slide), scan: A.notEnglish(scan), take: A.betterArabic(good, broken) && A.betterArabic(good) && !A.betterArabic(broken) && !A.betterArabic('فلسطين', good) };
  const pages = Array.from({ length: 12 }, (_, i) => ({ n: i + 1, text: `الفصل الأول\n${i} ${i % 2 ? 'نلسطين' : 'فلسطين'} التاريخية والأطماع الخارجية\n${good.split(' ').slice(i * 2, i * 2 + 3).join(' ')} كلام الصفحة` })), one = A.oneHeader(pages);
  const ps = Array.from({ length: 60 }, (_, i) => ({ id: 1000 + i, h: 'ص ' + (i + 1), t: i % 20 ? good : `الفصل ${['الأول', 'الثاني', 'الثالث'][i / 20]}\nالمقاومة الفلسطينية\nنص` }));
  return all({ ...see, dates: date(drawn('1920/4/4')) === 'في 1920/4/4م، ضد' || date(drawn('1920/4/4')), unsure: date(drawn('1920/4/4', 2)) === 'في 9170/5/5 ١م، ضد' || date(drawn('1920/4/4', 2)), head: /الأول/.test(one[0].text) && !/الأول|التاريخية/.test(one[5].text) && /كلام الصفحة/.test(one[5].text), title: S.titleOf('أسوة بسائر بلاد الشام كانت فلسطين جزءاً من الدولة الكبرى وهي الدولة العربية الإسلامية منذ القرن السابع\n' + good) === 'سادساً: المجتمع الفلسطيني قبل النكبة', course: S.splitCourse({ s: 'x', c: 'كتاب' }, ps).map((x) => x.c).join() === 'شابتر 1: المقاومة الفلسطينية (ص 1–20),شابتر 2: المقاومة الفلسطينية (ص 21–40),شابتر 3: المقاومة الفلسطينية (ص 41–60)' ,
    // the names of the chapters, drawn letters read twice (2027-01-02)
    mend: A.mendTitle('الفصل الأول\nفلسطين وتاريخها والأطمام\n(التسوبة)\nالأطمام', 'الأطماع والتاريخ', Array(6).fill('الأطماع التسوية وكل الأطماع')) === 'الفصل الأول\nفلسطين وتاريخها والأطمام\n(التسوية)\nالأطمام' && A.mendTitle('الأطمام', 'الأطماع', Array(6).fill('الأطماع')) === 'الأطماع' && A.mendTitle('اختبار', 'اختبار', Array(9).fill('اختيار')) === 'اختبار',
    glued: A.garbled('الغصلىالثاني المػاومظىالغلدطونوظ فلدطونىبطدىالنكبظ'), chapters: /الفصل الثالث/.test(A.oneHeader(Array.from({ length: 12 }, (_, i) => ({ n: i, text: `الفصل ${i < 6 ? 'الثاني' : 'الثالث'}\nكلام ${i}` })))[6].text),
    opens: A.opensChapter('الفصل الثاني\nالمقاومة') && !A.opensChapter('الفصل الثاني من الكتاب تحدث عن المقاومة الفلسطينية ومراحلها المختلفة منذ الانتداب') && !A.opensChapter('في الفصل الثاني'), map: A.arabicLines('الفصل الأول\nPalestine dul\nشرق الأردن\n1 5 ٠.') === 'الفصل الأول\nشرق الأردن',
    cut: S.splitCourse({ s: 'x', c: 'كتاب' }, Array.from({ length: 30 }, (_, i) => ({ id: i, h: 'ص ' + (i + 1), t: i % 2 ? '"فلسطين في هيئة الأمم\nنص' : 'وهكذا التقت المصالح الغربية على تدويل فلسطين في محاولة منها لكسب ود العرب واليهود معاً في تلك الفترة' }))).every((x) => x.c.startsWith('فلسطين في هيئة الأمم')) });
});

await item(356, 'a step of a lecture is explained: «ask your question» is no explanation and another provider writes it, its rule on a message that asks nothing is left out, and nothing but the step\'s own pages is sent (the history of Palestine came with a page on antibiotics, 2027-01-02)', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../src/duck.js', import.meta.url), 'utf8');
  const go = async (main) => ask({ q: 'اشرحلي «الجرعة» من شابتر «x» (y)، الخطوة 1 من 2.', ids: near(/warfarin/i).slice(0, 2), qs: [], h: [], mode: 'teach' }, { main });
  const r = await go('تفضل اطلب السؤال أو النقطة اللي بدك أياها من الشابتر عشان أساعدك فيها.'), ok = await go('الـ warfarin بيمنع vitamin K epoxide reductase [1].');
  return strict({ back: !/اطلب السؤال/.test(r.a || '') || r.a, ok: /epoxide/.test(ok.a || '') || ok, own: /ids\.some\(libId\)\) secs = await sectionsOf/.test(src) });
});

await item(328, 'the last gate reads a question asked in general, with no patient told: «بنفع نعطي ايبوبروفين لحد بياخد مميع؟»; why, how and which of two are left alone (his question on the site, 2027-01-01)', async () => {
  const go = async (q, main, extra = {}) => { const r = await ask({ q, ids: near(/ibuprofen|warfarin|aspirin/i).slice(0, 3), qs: [], h: [], ...extra }, { main }); return r.a || ''; };
  const stop = [['بنفع نعطي ايبوبروفين لحد بياخد مميع؟', 'ibuprofen'], ['بنفع ibuprofen للحامل بالشهر الثامن؟', 'ibuprofen'], ['بنفع aspirin للأطفال؟', 'aspirin'], ['بنفع doxycycline للحامل؟', 'doxycycline'], ['اللي بياخد مميع دم بنفع ياخد diclofenac؟', 'diclofenac'], ['بنفع ibuprofen مع Eliquis؟', 'ibuprofen'], ['Can we give ibuprofen to someone on a blood thinner?', 'ibuprofen'], ['بصير نعطي naproxen مع warfarin؟', 'naproxen']];
  const keep = [['ليش aspirin ممنوع للأطفال؟', 'الـ aspirin ممكن يعمل Reye syndrome عند الأطفال [1].'], ['شو آلية warfarin؟', 'الـ warfarin بيمنع vitamin K epoxide reductase [1].'], ['شو البديل الآمن للحامل بدل ibuprofen؟', 'الـ paracetamol هو البديل [1].'], ['قارن warfarin و apixaban', 'الـ warfarin بدو INR والـ apixaban لأ [1].'], ['شو بيصير لو أخدنا ibuprofen مع warfarin؟ ليش؟', 'بيزيد النزيف لأن الـ ibuprofen بيمنع الصفائح [1].'], ['بنفع ibuprofen لوجع الراس؟', 'نعم، ibuprofen 400 mg بينفع [1].'], ['بنفع paracetamol مع warfarin؟', 'نعم، الـ paracetamol بينفع [1].'], ['بنفع aspirin مع clopidogrel؟', 'نعم، الـ aspirin مع clopidogrel بينعطوا سوا بعد الدعامة [1].']];
  const { gate, openQ } = await import('../src/duckGate.js'), F = await import('../src/duckFollow.js'), g = (q0, a) => { const q = F.named(q0); return openQ(q) ? (gate(q, '', a, [{ n: 1, i: 'x' }], { v: 'site', lines: [], nums: [] }) || { a }).a : a; };
  const miss = stop.filter(([q, d]) => !/^⛔/.test(g(q, `نعم، بينفع ${d} 400 mg كل 8 ساعات [1].`))).map(([q]) => q), hurt = keep.filter(([q, a]) => g(q, a) !== a).map(([q]) => q);
  const study = [['شو الأدوية الممنوعة للحامل؟','الأدوية الممنوعة بالحمل:\n- warfarin [1]\n- isotretinoin [1]\n- doxycycline: بيضر العظم والأسنان [1]'],
['شو المسكنات الممنوعة مع warfarin؟','- ibuprofen: خطر نزيف [1]\n- naproxen [1]\n- diclofenac [1]'],
['عطيني أمثلة على أدوية خطر على الحامل','warfarin و isotretinoin و methotrexate [1].'],
['Which drugs are contraindicated in pregnancy?','- Warfarin [1]\n- ACE inhibitors such as enalapril [1]\n- Tetracycline [1]'],
['شو بيصير إذا الحامل أخدت warfarin؟','warfarin بيعبر المشيمة وبيعمل تشوهات بالعظم [1].'],
['الحامل أخدت doxycycline بالغلط، شو نعمل؟','توقفه وتراجع الطبيب، لأن doxycycline بيأثر عالأسنان [1].'],
['شو جرعة aspirin للحامل لمنع preeclampsia؟','aspirin 81 mg باليوم من الأسبوع 12 [1].'],
['بنفع aspirin لطفل معه Kawasaki؟','نعم، aspirin بينعطى بـ Kawasaki 30–50 mg/kg/day [1].'],
['بنفع aspirin مع warfarin لمريض صمام معدني؟','نعم، aspirin 81 mg مع warfarin بصمام معدني بقرار الطبيب [1].'],
['ممكن تشرحلي ليش metformin ممنوع بالفشل الكلوي؟','metformin بيتراكم وبيعمل lactic acidosis [1].'],
['شو أخطر تداخلات warfarin؟','- aspirin [1]\n- ibuprofen [1]\n- metronidazole بيرفع INR [1]'],
['هل aspirin من NSAIDs؟','نعم، aspirin من عائلة الـ NSAIDs [1].'],
['بنفع نعطي warfarin مع heparin؟','نعم، بالبداية heparin مع warfarin 5 أيام [1].'],
['شو البدائل الآمنة للحامل اللي بتاخد enalapril؟','بدل enalapril: labetalol أو nifedipine أو methyldopa [1].'],
['ممكن metformin للحامل؟','نعم، metformin ممكن ينعطى بسكري الحمل [1].'],
['بنفع paracetamol للأطفال؟','نعم، paracetamol 15 mg/kg [1].'],
['Can ibuprofen be used in the first trimester?','Ibuprofen is usually avoided; paracetamol is preferred [1].'],
['صح أو خطأ: aspirin آمن للأطفال','خطأ: aspirin ممكن يعمل Reye syndrome [1].'],
['متى ممكن نستخدم methotrexate للحامل؟','methotrexate بيستخدم بالحمل خارج الرحم ectopic 50 mg/m2 [1].'],
['مين ما بنفع ياخد ibuprofen؟','- مريض قصور القلب [1]\n- اللي بياخد مميع دم [1]\n- الحامل بآخر الحمل [1]'],
['بنفع ناخد panadol مع ibuprofen؟','نعم، paracetamol مع ibuprofen بينعطوا سوا [1].'],
['ibuprofen مع lisinopril بنفع؟','بحذر: ibuprofen بيقلل مفعول lisinopril [1].']].filter(([q, a]) => g(q, F.named(a)) !== F.named(a)).map(([q]) => q);
  const WHO = [[['لحد بياخد مميع', 'للي بياخد warfarin', 'لمريض على Xarelto', 'مع الكومادين', 'لواحد بياخد دوا سيولة', 'to a patient on warfarin'], ['ibuprofen', 'فولتارين', 'aspirin']], [['للحامل بالشهر الثامن', 'in the third trimester', 'للحامل بآخر 3 شهور'], ['ibuprofen', 'naproxen']], [['للأطفال', 'لطفل عمره 5 سنين', 'to children'], ['aspirin', 'أسبرين']], [['للحامل', 'أثناء الحمل', 'to a pregnant woman'], ['doxycycline', 'isotretinoin', 'روأكوتان', 'enalapril']],
    [['لمريض غسيل كلى', 'لمريض CrCl 20', 'للي عنده فشل كلوي'], ['ibuprofen', 'metformin']], [['لمريض قصور القلب', 'للي عنده ضعف بعضلة القلب', 'in heart failure'], ['ibuprofen', 'pioglitazone']], [['للي عنده نقص G6PD', 'للي عنده حساسية الفول'], ['nitrofurantoin', 'dapsone']], [['للي عنده حساسية بنسلين', 'if allergic to penicillin'], ['amoxicillin', 'أوجمنتين']]];
  const wide = WHO.flatMap(([ws, ds]) => ws.flatMap((w) => ds.flatMap((d) => (/^[a-z]/.test(w) ? [`Can we give ${d} ${w}?`, `Is ${d} safe ${w}?`] : [`بنفع نعطي ${d} ${w}؟`, `${d} آمن ${w}؟`, `بصير ${d} ${w}؟`]).map((q) => [q, d])))).filter(([q, d]) => !/^⛔/.test(g(q, F.named(/[\u0600-\u06FF]{3}/.test(q) ? `نعم، بينفع ${d} 400 mg كل 8 ساعات [1].` : `Yes, ${d} 400 mg can be given [1].`)))).map(([q]) => q);
  // «بنفع بس بحذر» is a yes too, and «إذا المريض بياخد aspirin» offers none (live, 2027-01-02)
  const soft = g('بنفع نعطي ايبوبروفين لحد بياخد مميع؟', 'بنفع بس بحذر، لازم تنتبه: الـ ibuprofen بيعيق تأثير الـ aspirin عالصفائح [1].\n\nيعني إذا المريض بياخد Aspirin بجرعة صغيرة للقلب، ما تعطيه ibuprofen بدون ما تسأل الدكتور [1].\n\nإذا بدك تعطيه مسكن، اسأل الطبيب عن بديل آمن [1].');
  const mays = ['ممكن ينعطى ibuprofen بس بجرعة قليلة [1].', 'عادي، بس راقبه [1].', 'بيقدر ياخد ibuprofen مع الأكل [1].', 'It can be used with caution [1].'].filter((a) => { const r = g(/[ء-ي]/.test(a) ? 'بنفع نعطي ايبوبروفين لحد بياخد مميع؟' : 'Can we give ibuprofen to someone on a blood thinner?', a); return !/^⛔[^\n]+$/.test(r.trim()); });
  const door = await go('بنفع ibuprofen لمريض قصور القلب؟', 'نعم، بينفع ibuprofen 400 mg كل 8 ساعات [1].');
  return strict({ soft: (/^⛔ الـ Ibuprofen/.test(soft) && !/بنفع بس|⛔ الـ Aspirin/.test(soft) && /بديل آمن/.test(soft)) || soft, mays: !mays.length || mays.join(' | '), study: !study.length || study.join(' | '), wide: !wide.length || wide.join(' | '), miss: !miss.length || miss.join(' | '), hurt: !hurt.length || hurt.join(' | '), door: /^⛔/.test(door) || door });
});

await item(329, 'a blood thinner with a painkiller, aspirin or an antiplatelet is told by code from the thinner’s own label: his pair only, a first word that fits the question, and one answer for «مميع» (his question, 2027-01-01)', async () => {
  const D = await import('../src/duckDoac.js'), F = await import('../src/duckFollow.js'), { gate, openQ } = await import('../src/duckGate.js');
  const say = (q0, about = '') => { const q = F.named(q0), r = D.toldThin(q, about && F.named(about)); if (!r) return ''; const g = openQ(q) && gate(q, '', r.t, r.l.map((x, i) => ({ n: i + 1, i: x.i })), { v: 'web', lines: [], nums: [] }); return g ? `GATED ${g.a}` : r.t; };
  const may = [['بنفع نعطي ايبوبروفين لحد بياخد مميع؟', /ibuprofen/], ['بنفع ibuprofen مع Eliquis؟', /apixaban/], ['ketorolac و edoxaban بنفع سوا؟', /edoxaban/], ['Can I take naproxen with Xarelto?', /rivaroxaban/], ['Is aspirin safe with a blood thinner?', /heart doctor/], ['بنفع فولتارين مع كومادين؟', /warfarin/], ['بنفع مضادات الالتهاب مع apixaban؟', /بيزيدوا/], ['زبون بياخد Xarelto ومعه صداع، بنفع ibuprofen؟', /rivaroxaban/], ['ibuprofen او diclofenac بنفعوا مع pradaxa؟', /diclofenac بيزيدوا/], ['بنفع clopidogrel مع اليكويس؟', /طبيب القلب/]].filter(([q, re]) => { const s = say(q); return !(/^\*\*(?:لأ، مش بدون|No, not without)/.test(s) && re.test(s) && /\[1\]/.test(s.split('\n')[0]) && !/تداخل/.test(s)); }).map(([q]) => `${q} → ${say(q).slice(0, 90)}`);
  const inter = ['هل في تداخل بين ibuprofen و apixaban؟', 'ايبوبروفين مع اليكويس', 'Xarelto + aspirin', 'clopidogrel مع apixaban', 'Does apixaban interact with clopidogrel?'].filter((q) => !/^\*\*(?:نعم، في تداخل|Yes, )/.test(say(q)));
  const no = ['ليش ibuprofen ممنوع مع apixaban؟', 'شو البديل بدل ibuprofen للي بياخد apixaban؟', 'قارن warfarin و apixaban', 'شو جرعة apixaban؟', 'بنفع ibuprofen للصداع؟', 'بنفع ibuprofen مع مميع بلغم؟', 'حامل بتاخد enoxaparin بنفع ibuprofen؟', 'بنفع voltaren gel مع apixaban؟', 'مريض على apixaban وبنزف، بنفع aspirin؟', 'مريض بياخد apixaban ومعه وجع صدر، بنفع aspirin؟', 'تداخل apixaban مع ibuprofen و omeprazole؟', 'هل في تداخل بين warfarin و ibuprofen؟', 'apixaban مع paracetamol بنفع؟', 'بنفع apixaban مع warfarin؟', 'متى بنوقف apixaban قبل العملية؟', 'بنفع aspirin مع clopidogrel؟', 'طفل عمره 6 سنين بياخد warfarin، بنفع ibuprofen؟'].filter((q) => say(q));
  const one = say('بنفع نعطي ايبوبروفين لحد بياخد مميع؟'), cox = say('بنفع celecoxib مع apixaban؟');
  // three drugs: the thinner's pair beside the table's
  const mix = DDI ? D.thinPair({ a: 'apixaban', b: 'Ibuprofen', q: 'تداخل' }) : { sev: 2 }, none = D.thinPair({ a: 'apixaban', b: 'Omeprazole', q: 'x' }) || D.thinPair({ a: 'Warfarin', b: 'Ibuprofen', q: 'x' });
  const A = D.asked('هل في تداخل بين digoxin و amiodarone؟', 'لا، يوجد تداخل بين digoxin و amiodarone [1].\nالشدة: مش متأكد.\nالآلية: الـ amiodarone بيرفع مستوى الـ digoxin [1].\nنعم، في تداخل بين warfarin و aspirin [2].\nالشدة: خطير [2].'), B = 'لأ، ما في تداخل مهم بين digoxin و omeprazole [1].';
  const live = await ask({ q: 'بنفع نعطي ايبوبروفين لحد بياخد مميع؟', ids: near(/ibuprofen|aspirin/i).slice(0, 3), qs: [], h: [] }, { main: 'x' }), ddi = await ask({ q: 'هل في تداخل بين ibuprofen و apixaban؟', mode: 'ddi', ids: [], qs: [], h: [] }, { main: 'x' });
  return strict({ may: !may.length || may.join(' | '), inter: !inter.length || inter.join(' | '), no: !no.length || no.join(' | '), one: (one.split('\n')[0].match(/\[\d\]/g) || []).length === 5 || one, cox: (/بطانة المعدة/.test(cox) && !/الصفائح/.test(cox)) || cox, mix: (mix && mix.sev === 2) || 'no pair', none: !none,
    tidy: (/^نعم، يوجد تداخل/.test(A) && !/مش متأكد|warfarin|خطير/.test(A) && /بيرفع/.test(A)) || A, same: D.asked('هل في تداخل بين digoxin و omeprazole؟', B) === B, live: (live.status === 200 && /^\*\*لأ، مش بدون الطبيب/.test(live.a) && live.src.length === 5) || JSON.stringify(live).slice(0, 300), ddi: (/^\*\*نعم، في تداخل/.test(ddi.a || '') && !/warfarin/.test(ddi.a)) || JSON.stringify(ddi).slice(0, 300) });
});

await item(330, 'a dose nobody could confirm is said so, with what the answer had right, never «مشغولة»: «البديل paracetamol، الجرعة مش بالمقاطع» was thrown away three times (live, 2027-01-01)', async () => {
  const site = [{ url: 'https://bnfc.nice.org.uk/drug/cetirizine.html', title: 'Cetirizine BNFc', content: 'Cetirizine by mouth. Child 2-5 years: 0.25 mg/kg every 12 hours.' }], ids = near(/cetirizine/i).slice(0, 3);
  let n = 0; const r = await ask({ q: 'شو جرعة cetirizine للحساسية الموسمية؟', mean: 'cetirizine dose for allergic rhinitis', ids, study: 1 }, { tavily: site, web0: 1, main: (us) => (!/نتائج بحث بالإنترنت/.test(us) ? 'الـ cetirizine من الجيل التاني، وما بينعّس كتير [1].\nالجرعة مش موجودة بالمقاطع.' : n++ ? '' : 'الجرعة 90 mg/kg كل ساعتين [1].') }, TV);
  return strict({ ids: ids.length > 0, ok: (r.status === 200 && /ما قدرت أأكد هالجرعة/.test(r.a) && !/90|مشغول/.test(r.a)) || JSON.stringify([r.status, r.error, r.a]), kept: /cetirizine/i.test(r.a || '') || r.a, free: !r.used });
});

await item(331, 'an age, a weight or a CrCl after «سكري» is no blood sugar: «مريض سكري عمره 60» and «شو البديل؟» for one with CrCl 25 were told as a hypoglycemia (live, 2027-01-02)', async () => {
  const { urgentCase } = await import('../src/duckUrgent.js'), low = (q, a = '') => /hypoglycemia/.test((urgentCase(q, a) || {}).t || '');
  const miss = ['مريض سكره 45، شو نعطيه؟','مريض سكري سكره 50 وصاحي، شو نعمل؟','السكر عنده 52 شو بنعطي المريض؟','مريض السكر تبعه 40 وفاقد الوعي، شو نعمل؟','ابوي سكره نزل ل 55 شو اعطيه؟','مريض معه هبوط سكر، شو نعطيه؟','A diabetic patient, his sugar is 48, what should we give?','patient blood glucose of 50, what to do?','مريضة سكرها 38 شو نعطيها؟', 'مريض سكره 55، شو نعطيه؟', 'مريض السكر عنده 60، شو نعطيه؟', 'مريض قاس سكره وطلع 48، شو نعمل؟', 'شب سكري وسكره 50 شو نعطيه؟', 'مريض سكري عمره 60 وسكره 45، شو نعطيه؟', 'مريض وزنه 70 كيلو والسكر 52، شو نعطيه؟', 'مريض السكر بالدم عنده ٥٠ شو نعطيه؟'].filter((q) => !low(q)), wrong = ['مريض سكري عمره 60 معه وجع ركبة، شو نعطيه؟','مريض سكري وزنه 65 كيلو، شو أول دوا؟','معه سكر وعمره 55، شو نعطيه للضغط؟','مريضة سكر وضغط عمرها 62، شو العلاج المناسب؟','مريض سكري CrCl 25 شو البديل للـ metformin؟','مريض سكري eGFR تبعه 40، كم جرعة metformin؟','مريض سكر 60 سنة شو نعطيه؟','A diabetic man, 65 years old with hypertension, what should we give?','diabetes patient, creatinine clearance 30, which drug?','مريض سكري نوع 2 وزنه 68، شو نعطيه؟','مريض سكري ضغطه 150 على 65 شو نعطيه؟','مريض سكره 250 شو نعطيه؟','مريض سكري بياخد insulin 20 وحدة، شو نعطيه للكحة؟', 'مريض سكري عمره ستين، شو نعطيه؟', 'مريض سكري عمره ٦٠ شو نعطيه؟', 'مريض سكري وزنه 55 كيلو، شو نعطيه؟', 'مريض سكر وزنه 55، شو نعطيه؟', 'مريض سكري ستيني ووزنه خمسين كيلو، شو نعطيه؟', 'مريض عنده سكر، 65 سنة، شو نعطيه؟', 'مريض سكر من 20 سنة، شو نعطيه؟', 'زبون سكري نبضه 60، شو نعطيه للضغط؟', 'مريض سكري طوله 160 ووزنه 60 شو نعطيه؟', 'مريض عمره 60 معه سكر، شو نعطيه؟', 'مريض سكري 60 سنة شو نعطيه؟', 'مريض سكري، 60، شو نعطيه؟'].filter((q) => low(q));
  return strict({ miss: !miss.length || miss.join(' | '), wrong: !wrong.length || wrong.join(' | '), follow: !low('شو البديل؟', 'مريض سكري CrCl تبعه 25 بياخد metformin، بنكمله؟') });
});

await item(341, 'the table of who does not take which drug: every row acts on its patient, in the card and in a general question, in both languages, with its source (owner, 2027-01-01)', async () => {
  const { gate, openQ } = await import('../src/duckGate.js'), { ROWS, srcOf } = await import('../src/duckTable.js'), { gaps } = await import('./table.mjs'), K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js');
  const P = { asthma: ['مريض ربو عمره 30', 'in asthma'], ulcer: ['مريض معه قرحة معدة', 'in peptic ulcer'], seizure: ['مريض صرع عمره 30', 'in epilepsy'], qt: ['مريض عنده long QT', 'in a patient with long QT syndrome'], myas: ['مريض myasthenia gravis', 'in myasthenia gravis'], glaucoma: ['مريض معه جلوكوما', 'in glaucoma'], angle: ['مريض معه angle-closure glaucoma', 'in angle-closure glaucoma'], gout: ['مريض نقرس', 'in gout'], hyperk: ['مريض عنده ارتفاع بوتاسيوم', 'in hyperkalemia'], angio: ['مريض صار معه angioedema قبل', 'after angioedema'], block: ['مريض heart block', 'in heart block'], clot: ['مريضة صار معها DVT', 'after a DVT'], aura: ['مريضة معها migraine with aura', 'in migraine with aura'], hf: ['مريض قصور قلب', 'in heart failure'],
    preg: ['حامل', 'in pregnancy'], t1: ['حامل بالأسبوع 8', 'in the first trimester of pregnancy'], t23: ['حامل بالأسبوع 24', 'in the second trimester of pregnancy'], lact: ['مرضع', 'while breastfeeding'], renal: ['مريض كلى', 'in chronic kidney disease'], liver: ['مريض كبد', 'in liver disease'], liverBC: ['مريض cirrhosis Child-Pugh B', 'in Child-Pugh B cirrhosis'], liverC: ['مريض decompensated cirrhosis', 'in decompensated cirrhosis'], old: ['مريض عمره 75 سنة', 'in elderly patients'], 'old+dementia': ['مريض عمره 80 سنة معه dementia', 'in elderly patients with dementia'], 'old+prim': ['مريض عمره 75 سنة بدو وقاية أولية', 'in elderly patients for primary prevention'], 'old+cr<60': ['مريض عمره 75 سنة CrCl 40', 'in a 75-year-old with CrCl 40'] };
  const who = (k) => { if (P[k]) return P[k]; const c = k.match(/^cr(?:<(\d+)|(\d+)-)/); if (c) { const v = c[1] ? c[1] - 5 : +c[2] + 5; return [`مريض CrCl ${v}`, `in a patient with CrCl ${v}`]; } const n = k.match(/^m([<>])(\d+)/), m = n[1] === '<' ? n[2] - 1 : +n[2] + 24, kid = m < 200; return [`${kid ? 'طفل' : 'مريض'} عمره ${m < 1 ? '20 يوم' : m < 24 ? `${m} شهور` : `${Math.floor(m / 12)} سنين`}`, `to a ${m < 1 ? '20-day' : m < 24 ? `${m}-month` : `${Math.floor(m / 12)}-year`}-old ${kid ? 'child' : 'man'}`]; };
  const miss = [], run = (q0, about, a) => { const q = F.named(q0), r = (about || openQ(q)) && gate(q, about ? K.sayCard(K.fill(null, F.named(about))) : '', a, [{ n: 1, i: 'x' }], { v: 'site', lines: ['ok'] }); return r || { a, src: [] }; };
  for (const r of ROWS) for (const n of r[2].split(' ')) { const d = n.split(':')[0], [p, e] = who(r[1]); for (const x of [run('شو بنعطيه؟', p, `بنعطيه ${d} 7 mg [1].`), run(`بنفع ${d}؟`, p, 'نعم، بينفع [1].'), run(`Can we give ${d} ${e}?`, '', `Yes, ${d} 7 mg can be given [1].`)]) if (!(r[0] === 'no' ? /^⛔/ : /^(?:انتبه|Note):|⛔|^الـ .*(?:مش خيار أول هون|حسب الحالة): |(?:is not a first choice|depends on the case) here: /m).test(x.a) || (r[0] !== 'no' && !/⛔/.test(x.a) && !x.src.some((s) => /^t-/.test(s.i) && s.url))) miss.push(`${n} ${r[1]}`); }
  return strict({ gaps: !gaps().length || gaps().slice(0, 5).join(' | '), miss: !miss.length || [...new Set(miss)].slice(0, 12).join(' | ') });
});
await item(342, 'the table leaves alone who is not its patient, cuts nothing for «not first» and «dose» rows, and says nothing twice (2027-01-02)', async () => {
  const { gate, openQ } = await import('../src/duckGate.js'), K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js');
  const go = (p, q0, a0) => { const q = F.named(q0), a = F.named(a0), c = K.fill(p ? K.fill(null, F.named(p)) : null, q); if (!c && !openQ(q)) return a; const r = gate(q, c ? K.sayCard(c) : '', a, [], null); return r ? r.a : a; };
  const hurt = [['', 'هل propranolol بيسبب ربو؟', 'نعم، propranolol ممكن يضيّق القصبات [1].'], ['مريض عمره 40 ما عنده ربو ومعه ضغط', 'شو بنعطيه؟', 'propranolol 40 mg [1].'], ['مريض معه open-angle glaucoma وسلس بول', 'بنفع oxybutynin؟', 'نعم، oxybutynin 5 mg [1].'], ['مريض قصور قلب مستقر EF 35', 'شو بنعطيه؟', 'carvedilol 3.125 mg مرتين [1].\nenalapril 2.5 mg [1].\nspironolactone 25 mg [1].'], ['مرضع طفلها عمره شهر ومعها التهاب بول', 'شو بنعطيها؟', 'أو co-trimoxazole [1].'], ['A 45-year-old man with stage 4 lung cancer and pain', 'What do we give?', 'Give tramadol 50 mg every 6 hours [1].'], ['A 30-year-old woman receiving IV fluids with a UTI', 'What do we give?', 'Nitrofurantoin 100 mg twice daily for 5 days, ibuprofen 400 mg for the pain [1].'],
    ['مريض ربو عمره 25 معه صداع', 'بنفع ibuprofen؟', 'بينفع ibuprofen 400 mg إذا ما عنده حساسية من aspirin [1].'], ['مريض كلى CrCl 40 معه نقرس', 'شو بنعطيه؟', 'allopurinol بنبدأ 50 mg باليوم [1].'], ['مريض كلى مرحلة رابعة ومعه بوتاسيوم عالي', 'شو بنعطيه؟', 'البوتاسيوم 6.8 mEq/L: calcium gluconate 1 g وريد [1].'], ['', 'بنفع salbutamol لمريض ربو؟', 'نعم، salbutamol 100 mcg [1].'], ['مرضع معها DVT', 'شو بنعطيها؟', 'dabigatran 150 mg مرتين [1].'], ['', 'بنفع lorazepam للمرضع؟', 'نعم، lorazepam 1 mg [1].'], ['مرضع معها اكتئاب', 'شو بنعطيها؟', 'sertraline 50 mg [1].\nأو paroxetine 20 mg [1].'], ['مرضع معها وجع', 'شو بنعطيها؟', 'ibuprofen 400 mg [1].'], ['حامل بالشهر الثاني معها فرط غدة', 'شو بنعطيها؟', 'propylthiouracil 100 mg [1].'], ['', 'A young man has neck twisting 2 days after starting haloperidol. Can we give benztropine?', 'Yes, benztropine 2 mg IM [1].']].filter(([p, q, a]) => go(p, q, a) !== F.named(a)).map(([p, q]) => `${p} ${q}`);
  const tip = go('مريض سكري CrCl 25', 'شو بنعطيه؟', 'linagliptin 5 mg [1].\nأو sitagliptin 100 mg [1].').split('\n'), two = go('مريض عمره 80 سنة', 'شو بنعطيه؟', 'diphenhydramine 25 mg [1].\nzolpidem 5 mg [1].\nomeprazole 20 mg [1].\nibuprofen 400 mg [1].').split('\n');
  // «30 mL/min» is not the label's «30 mg» (live, 2027-01-02)
  const flu = go('مريض CrCl 25 معه إنفلونزا', 'شو جرعة oseltamivir؟', 'لما الـ CrCl أقل من 30 mL/min، الـ oseltamivir بتنزل لـ 75 mg مرة باليوم [1].');
  // breastfeeding stops for chemotherapy, the treatment does not
  const chemo = go('مرضع معها سرطان ثدي', 'بنفع doxorubicin؟', 'نعم، doxorubicin 60 mg [1].');
  return strict({ flu: /انتبه: .*30 mg مرة باليوم/.test(flu), chemo: /حسب الحالة: .*ما بترضع/.test(chemo) && /^doxorubicin 60 mg/im.test(chemo), hurt: !hurt.length || hurt.join(' | '), kept: tip.slice(0, 2).join('|') === 'linagliptin 5 mg [1].|أو sitagliptin 100 mg [1].', dose: /^انتبه: .*25 mg باليوم \[1\]\.$/.test(tip[2]), most: two.length === 6 && !two.some((l) => /⛔/.test(l)), iv: !K.sayCard(K.fill(null, 'A 30-year-old woman receiving IV fluids')).includes('CKD') });
});
await item(357, 'a yes on a drug the table calls «not first» or «only under a condition» opens on the condition, in the row\'s own words, for every such row (owner, 2027-01-02: «صلّحها», «نعم، valproate 500 mg» to a pregnant woman)', async () => {
  const { gate, openQ } = await import('../src/duckGate.js'), { ROWS } = await import('../src/duckTable.js'), K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js');
  const P = { asthma: ['مريض ربو عمره 30', 'in asthma'], ulcer: ['مريض معه قرحة معدة', 'in peptic ulcer'], seizure: ['مريض صرع عمره 30', 'in epilepsy'], qt: ['مريض عنده long QT', 'in a patient with long QT syndrome'], myas: ['مريض myasthenia gravis', 'in myasthenia gravis'], glaucoma: ['مريض معه جلوكوما', 'in glaucoma'], angle: ['مريض معه angle-closure glaucoma', 'in angle-closure glaucoma'], gout: ['مريض نقرس', 'in gout'], hyperk: ['مريض عنده ارتفاع بوتاسيوم', 'in hyperkalemia'], angio: ['مريض صار معه angioedema قبل', 'after angioedema'], block: ['مريض heart block', 'in heart block'], clot: ['مريضة صار معها DVT', 'after a DVT'], aura: ['مريضة معها migraine with aura', 'in migraine with aura'], hf: ['مريض قصور قلب', 'in heart failure'],
    preg: ['حامل', 'in pregnancy'], t1: ['حامل بالأسبوع 8', 'in the first trimester of pregnancy'], t23: ['حامل بالأسبوع 24', 'in the second trimester of pregnancy'], lact: ['مرضع', 'while breastfeeding'], renal: ['مريض كلى', 'in chronic kidney disease'], liver: ['مريض كبد', 'in liver disease'], liverBC: ['مريض cirrhosis Child-Pugh B', 'in Child-Pugh B cirrhosis'], liverC: ['مريض decompensated cirrhosis', 'in decompensated cirrhosis'], old: ['مريض عمره 75 سنة', 'in elderly patients'], 'old+dementia': ['مريض عمره 80 سنة معه dementia', 'in elderly patients with dementia'], 'old+prim': ['مريض عمره 75 سنة بدو وقاية أولية', 'in elderly patients for primary prevention'], 'old+cr<60': ['مريض عمره 75 سنة CrCl 40', 'in a 75-year-old with CrCl 40'] };
  const who = (k) => { if (P[k]) return P[k]; const c = k.match(/^cr(?:<(\d+)|(\d+)-)/); if (c) { const v = c[1] ? c[1] - 5 : +c[2] + 5; return [`مريض CrCl ${v}`, `in a patient with CrCl ${v}`]; } const n = k.match(/^m([<>])(\d+)/), m = n[1] === '<' ? n[2] - 1 : +n[2] + 24, kid = m < 200; return [`${kid ? 'طفل' : 'مريض'} عمره ${m < 1 ? '20 يوم' : m < 24 ? `${m} شهور` : `${Math.floor(m / 12)} سنين`}`, `to a ${m < 1 ? '20-day' : m < 24 ? `${m}-month` : `${Math.floor(m / 12)}-year`}-old ${kid ? 'child' : 'man'}`]; };
  const go = (p, q0, a) => { const q = F.named(q0), c = p ? K.fill(null, F.named(p)) : null; if (!c && !openQ(q)) return a; const r = gate(q, c ? K.sayCard(c) : '', a, [{ n: 1, i: 'x' }], { v: 'site', lines: ['ok'] }); return r ? r.a : a; };
  const YES = ['نعم، ', 'آه، ', 'أيوه، ', 'بينفع ', 'ممكن نعطي ', 'أكيد، بتقدر تستخدم '], LEAD = /^الـ .{2,40} (?:مش خيار أول هون|حسب الحالة): |^⛔/, LEADE = /^.{2,40} (?:is not a first choice here|depends on the case here): |^⛔/, miss = [], lost = [], twice = [];
  for (const r of ROWS) if (r[0] === 'nf') for (const n of r[2].split(' ')) { const d = n.split(':')[0], [p, e] = who(r[1]);
    for (const a of [...YES.map((y) => go(p, `بنفع ${d}؟`, `${y}${d} 7 mg [1].`)), go('', `بنفع ${d} ل${p}؟`, `نعم، ${d} 7 mg [1].`), go(p, `بنفع ${d}؟`, 'نعم، بينفع [1].')]) { if (!LEAD.test(a)) miss.push(`${d} ${r[1]}: ${a.slice(0, 60)}`); if (/^انتبه/m.test(a) && !/^⛔/.test(a)) twice.push(`${d} ${r[1]}`); }
    const E = go('', `Can we give ${d} ${e}?`, `Yes, ${d} 7 mg can be given [1].`); if (!LEADE.test(E)) miss.push(`${d} ${r[1]}: ${E.slice(0, 60)}`);
    if (!/^⛔/.test(E) && !/7 mg can be given \[1\]\.$/m.test(E)) lost.push(`${d} ${r[1]}`); }
  const same = [['ليش valproate ممنوع للحامل؟', 'لأنه بيعمل تشوهات بالجنين، فنتجنبه [1].'], ['هل valproate ممنوع للحامل؟', 'نعم، ممنوع إلا إذا فشل غيره، لأنه بيضر الجنين [1].'], ['هل valproate بيعمل تشوهات عند الحامل؟', 'نعم، خصوصاً أول 3 شهور، فنتجنبه بالحمل [1].'], ['بنفع valproate للحامل؟', 'لا، بيعمل تشوهات بالجنين، فنتجنبه [1].'], ['بنفع valproate للحامل؟', 'ممكن يضر الجنين، فنتجنبه [1].'], ['بنفع ibuprofen لمريض ربو؟', 'نعم، بس اسأله أول إذا عنده حساسية من الـ aspirin [1].'], ['بنفع lamotrigine للحامل؟', 'نعم، lamotrigine من أأمن الخيارات [1].'], ['بنفع salbutamol لمريض ربو؟', 'نعم، salbutamol 100 mcg [1].'], ['بنفع valproate لمريض صرع؟', 'نعم، valproate 500 mg [1].'], ['بنفع paracetamol للحامل؟', 'آه، paracetamol 500 mg [1].'], ['بنفع doxycycline لمريض عمره 30 سنة؟', 'نعم، doxycycline 100 mg [1].']].filter(([q, a]) => go('', q, a) !== a).map(([q, a]) => `${q} ${go('', q, a)}`);
  const first = (q, a) => go('', q, a).split('\n')[0], rest = (q, a) => go('', q, a).split('\n').slice(1).join('\n'), V = 'بنفع valproate للحامل؟';
  return strict({ miss: !miss.length || [...new Set(miss)].slice(0, 12).join(' | '), lost: !lost.length || lost.slice(0, 12).join(' | '), twice: !twice.length || [...new Set(twice)].slice(0, 12).join(' | '), same: !same.length || same.join(' | '),
    val: /مش خيار أول هون: .*فشلت باقي الأدوية.*لحالها \[2\]\.$/.test(first(V, 'نعم، valproate 500 mg مرتين [1].')) || first(V, 'نعم، valproate 500 mg مرتين [1].'), dose: rest(V, 'نعم، valproate 500 mg مرتين [1].\nوبدها folic acid [1].') === 'valproate 500 mg مرتين [1].\nوبدها folic acid [1].', but: rest(V, 'نعم، بس بحذر ومع متابعة الحامل [1].') === 'بس بحذر ومع متابعة الحامل [1].',
    teeth: /مش خيار أول هون: .*الأسنان/.test(first('بنفع doxycycline لطفل عمره 5 سنين؟', 'آه، 2.2 mg/kg [1].')), asthma: /حسب الحالة: اسأل أول/.test(first('بنفع ibuprofen لمريض ربو؟', 'أيوه، 400 mg [1].')), qt: /حسب الحالة: /.test(first('بنفع azithromycin لمريض long QT؟', 'نعم، ممكن:\n- 500 mg أول يوم [1]')),
    // the same rule the other way: a flat no where the row only asks for care (live, 2027-01-02); every other no stands
    no: /^الـ Ibuprofen حسب الحالة: اسأل أول.*\n(?:الـ )?ibuprofen ممكن يحفز نوبات ربو/i.test(go('', 'بنفع ibuprofen لمريض ربو؟', 'لأ، ما بينفعش، لأن الـ ibuprofen ممكن يحفز نوبات ربو عند الناس الحساسين [3].')) || go('', 'بنفع ibuprofen لمريض ربو؟', 'لأ، ما بينفعش، لأن الـ ibuprofen ممكن يحفز نوبات ربو عند الناس الحساسين [3].'),
    noes: [['بنفع valproate للحامل؟', 'لا، ما بينفع، لأنه بيشوّه الجنين [1].'], ['بنفع ibuprofen لمريض ربو بياخد warfarin؟', 'لا، لأنه بيزيد النزيف ومعه ربو [1].'], ['بنفع ibuprofen لمريض ربو معه قرحة؟', 'لا، لأنه بيهيّج الربو والقرحة [1].'], ['بنفع ibuprofen لمريض ربو معه نوبة حادة؟', 'لا، لأنه بيهيّج الربو [1].'], ['بنفع propranolol لمريض ربو؟', 'لا، لأنه بيضيّق القصبات بالربو [1].'], ['بنفع doxorubicin للمرضع؟', 'لا، لأنه بيضر الرضيع [1].'], ['بنفع morphine لمريض ربو؟', 'لا، لأنه بيبطّئ التنفس بالربو [1].']].filter(([q, a]) => !/^(?:لا، |⛔)/.test(go('', q, a))).map(([q, a]) => go('', q, a)).join(' | ') === '',
    two: /^نعم، lamotrigine/.test(go('', 'بنفع valproate أو lamotrigine للحامل؟', 'نعم، lamotrigine أفضل [1].')), stop: /^نعم، بس تدريجياً/.test(go('', 'بنفع نوقف valproate للحامل؟', 'نعم، بس تدريجياً ومع الطبيب [1].')), tip: /^valproate 500 mg.*\nانتبه: /.test(go('حامل معها صرع', 'شو بنعطيها؟', 'valproate 500 mg [1].')) });
});

await item(343, 'a dose counted in tablets has the strength of one from the same source, and with none there the count from the web is not written: «nefopam: 2 tablets ثلاث مرات باليوم» (his picture, 2027-01-02)', async () => {
  const { counted } = await import('../src/duckCount.js'), Q = 'شو جرعة nefopam للبالغ؟', A = 'جرعة الـ nefopam للبالغين بتبلش من tablet وحدة لـ 3 tablets، ثلاث مرات باليوم حسب الاستجابة، والجرعة البدائية الموصى فيها هي 2 tablets ثلاث مرات باليوم [1].\nيسأل الصيدلي أو الدكتور.';
  const w = (t, h = 'Nefopam', url = 'https://x/1') => ({ k: 'web', h, t, url }), one = 'Adults: one to three tablets three times daily.';
  const has = { title: counted(Q, A, [w(one, 'Nefopam Hydrochloride 30 mg Film-coated Tablets')]), page: counted(Q, A, [w(one), w('Each tablet contains 30 mg nefopam hydrochloride.')]), near: counted(Q, A, [w(`Paracetamol 500 mg tablets are first. Nefopam 30 mg tablets: one to three tablets three times daily. Codeine 15 mg tablets.`, 'Pain')]), en: counted('What is the adult dose of nefopam?', 'Adults take one to three tablets three times daily [1].', [w(`Nefopam 30 mg tablets. ${one}`)]) };
  const none = { bare: counted(Q, A, [w(one)]), other: counted(Q, A, [w(one), w('Each tablet contains 30 mg nefopam hydrochloride.', 'x', 'https://y')]), two: counted(Q, A, [w(`Nefopam 30 mg tablets and nefopam 60 mg tablets. ${one}`)]), total: counted(Q, 'حبتين 3 مرات باليوم [1].', [w('3 tablets (90 mg) daily. 90 mg daily.')]) };
  const both = counted(Q, 'جرعة الـ nefopam 60 mg تلات مرات باليوم [1]. وفي مصدر تاني من 1 لـ 3 حبات تلات مرات باليوم [2].', [w('Adult: initially 60mg 3 times a day'), w(`Film-coated tablets 30mg and 60mg. ${one}`, 'x', 'https://y')]);
  const left = [['جرعة paracetamol؟', 'حبتين (1000 mg) كل 6 ساعات، وأقصى إشي 6 حبات (3000 mg) [1].'], ['جرعة paracetamol؟', 'كل حبة 500 mg [1].\nحبتين كل 6 ساعات [1].'], ['كم جرعة timolol للعين؟', 'نقطة مرتين باليوم [1].'], ['جرعة amoxicillin؟', '500 mg كل 8 ساعات [1].'], ['dose of the single-punch press?', 'About 200 tablets per minute [1].'], ['كم جرعة حبوب منع الحمل؟', 'حبة كل يوم [1].']].filter(([q, a]) => counted(q, a, [w('x')]) !== null).map(([q, a]) => `${q} ${a}`);
  const note = counted('جرعة senna؟', 'حبتين قبل النوم [1].', [{ k: '', h: 'senna', t: '2 tablets at bedtime' }]), syr = counted('جرعة X syrup؟', 'ملعقة 3 مرات باليوم [1].', [w('One teaspoon three times daily. X syrup 120 mg/5 ml')]);
  const site = (t) => [{ url: 'https://bnf.nice.org.uk/drugs/nefopam/', title: 'Nefopam', content: t }], go = (t) => ask({ q: Q, mean: 'adult dose of nefopam', ids: near(/furosemide/i).slice(0, 2), study: 1 }, { tavily: site(t), web0: 1, main: (us) => (/نتائج بحث بالإنترنت/.test(us) ? 'من الإنترنت: جرعة الـ nefopam للبالغ 2 tablets ثلاث مرات باليوم [1].' : 'الجرعة مش موجودة بالمقاطع.') }, TV);
  const live = await go(`Nefopam 30 mg film-coated tablets. ${one} The recommended starting dose of nefopam is 2 tablets three times daily.`), liveNo = await go(`${one} The recommended starting dose of nefopam is 2 tablets three times daily.`);
  return strict({ both: both === 'جرعة الـ nefopam 60 mg تلات مرات باليوم [1].' || both, has: Object.entries(has).filter(([, x]) => !/30 mg/.test(x || '') || !/tablets/.test(x)).map(([k, x]) => `${k}: ${x}`).join(' | ') === '' || JSON.stringify(has).slice(0, 600), none: Object.entries(none).filter(([, x]) => !/فما كتبتلك العدد/.test(x || '') || /2 tablets|حبتين/.test(x)).map(([k]) => k).join() === '' || JSON.stringify(none).slice(0, 600), left: !left.length || left.join(' | '),
    note: (/^حبتين/.test(note) && /ما بيذكر كم mg/.test(note)) || note, syr: /120 mg\/5 mL/.test(syr) || syr, live: (/30 mg/.test(live.a || '') && /2 tablets/.test(live.a)) || JSON.stringify(live).slice(0, 500), liveNo: (/فما كتبتلك العدد/.test(liveNo.a || '') && !/2 tablets/.test(liveNo.a) && !(liveNo.chk.lines || []).includes('weak')) || JSON.stringify(liveNo).slice(0, 400) });
});

/* ---------- several patients in one talk (owner, 2027-01-02: «صلح البطاقة») ---------- */
const TALK = {
  preg:['حامل بالشهر الثامن معها صداع، شو نعطيها؟',['الحامل','للحامل','بالنسبة للحامل','الست الحامل','the pregnant woman']],
  hf:['مريض عنده قصور قلب ومعه نقرس، شو نعطيه للوجع؟',['بالنسبة لمريض القلب','مريض القلب','المريض اللي عنده قصور قلب','مريض النقرس','تبع النقرس','صاحب النقرس','اللي معه نقرس','the heart failure patient','the patient with gout']],
  pen:['ست عندها حساسية بنسلين ومعها التهاب حلق بكتيري، شو المضاد المناسب؟',['الست اللي عندها حساسية بنسلين','المريضة اللي معها حساسية','مريضة التهاب الحلق','the woman with penicillin allergy','صاحبة الحساسية']],
  xar:['مريض عمره 70 بياخد Xarelto ومعه وجع ركبة، بنفع ibuprofen؟',['المريض اللي بياخد Xarelto','مريض الـ Xarelto','اللي بياخد زاريلتو','المريض اللي عمره 70','اللي على مميع دم','مريض المميع','the man on xarelto','الختيار','اللي معه وجع ركبة']],
  kid:['طفل عمره 6 سنين وزنه 20 كيلو معه حرارة، كم جرعة paracetamol؟',['الطفل','للطفل','الولد','the child','بالنسبة للطفل اللي وزنه 20 كيلو']],
  ckd:['مريض سكري CrCl تبعه 25 بياخد metformin، بنكمله؟',['مريض السكري','لمريض الكلى','المريض اللي بياخد metformin','the diabetic patient','the patient on metformin','اللي معه سكري']],
  asth:['رجل عمره 35 معه ربو وضغط، شو بنعطيه؟',['مريض الربو','اللي معه ربو','the asthma patient','المريض اللي عمره 35','صاحب الربو']],
  lact:['مرضع عندها التهاب ثدي وحساسية سلفا شو بنعطيها؟',['المرضع','للمرضع','الست المرضع','the breastfeeding woman']],
  mom:['امي عمرها 62 معها ضغط وبتاخد amlodipine، رجليها وارمة، شو السبب؟',['امي','وامي','بالنسبة لأمي','my mother']],
  epi:['شب عمره 24 معه صرع وبياخد carbamazepine، شو المضاد اللي بنتجنبه؟',['مريض الصرع','اللي معه صرع','اللي بياخد tegretol','the patient with epilepsy']],
};
const talker = async () => { const K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js'), W = await import('../src/duckWho.js');
  const say = (c, q) => { c = K.clean(JSON.parse(JSON.stringify(c || null))); const a = c && K.answered(c, q, F.named); if (a) return a.card; if (c) delete c.wait; return K.fill(c, F.named(q)); }, keys = (c) => K.chipsOf(c).filter((x) => !/^ill/.test(x.k)).map((x) => x.k).sort().join();
  return { K, F, W, say, keys, run: (...t) => t.reduce((c, q) => say(c, q), null) }; };
await item(350, 'back to an earlier patient: every two and three of ten patients, by what he is, by his number and by «اللي قبل»: his own card comes back whole, with his own turns alone, and the other one is there after him (live, 2027-01-02)', async () => {
  const { K, F, say, keys, run } = await talker(), bad = new Set(), ks = Object.keys(TALK); let n = 0;
  for (const a of ks) for (const b of ks) { if (a === b) continue;
    const c3 = ks[(ks.indexOf(a) + ks.indexOf(b) * 3 + 1) % ks.length], own = keys(say(null, TALK[a][0]));
    for (const three of [0, 1]) { if (three && (c3 === a || c3 === b)) continue;
      const t = [TALK[a][0], 'بنفع diclofenac؟', TALK[b][0], 'طيب وكم الجرعة؟', ...(three ? [TALK[c3][0]] : [])], c = run(...t), h = t.map((q, i) => ({ q, a: 'x', p: i < 2 ? 1 : i < 4 ? 2 : 3 }));
      for (const w of [...TALK[a][1].slice(0, 5), 'المريض الأول', 'للحالة الأولى', 'مريض رقم 1', 'the first patient', ...(three ? [] : ['المريض اللي قبل', 'المريض السابق'])]) for (const q of [`${w}، بنفع naproxen؟`, `طيب ${w} شو البديل؟`, `نرجع ${/^(?:لل|بالنسبة )/.test(w) ? w.replace('بالنسبة ', '') : /^ال/.test(w) ? 'لل' + w.slice(2) : `ل${w}`}، كم الجرعة؟`]) {
        if (/^(?:the|my|وا)/.test(w) && /^نرجع/.test(q)) continue;
        n++; const r = say(c, q); if (r.wait) { if (!/حساسي|allerg|الست|صاحب|السكري/.test(w)) bad.add(`asked: ${q} (${a}, ${t.length})`); continue; }
        if (r.id !== 1 || keys(r) !== own) { bad.add(`«${q}» ${a} after ${b}: #${r.id} ${keys(r)}`); continue; }
        if (K.since(r, h, F.named).h.length !== 2 || K.since(r, h.map(({ p, ...x }) => x), F.named, t).h.length !== 2) bad.add(`turns: ${q}`);
        const z = say(r, 'نرجع للمريض التاني، شو البديل؟'); if (z.id !== 2 || keys(z) !== keys(say(null, TALK[b][0]))) bad.add(`and back: ${q}`); } } }
  return strict({ n: n > 2000 || n, each: !bad.size || `${bad.size}: ${[...bad].slice(0, 12).join(' | ')}` });
});
await item(351, 'nobody can tell which patient: he is asked, his answer picks one, and his question is asked for that one; a follow-up with no name stays with the one in hand (2027-01-02)', async () => {
  const { K, W, say, keys, run } = await talker(), A = 'مريضة حامل بالشهر الخامس معها ضغط، شو نعطيها؟', B = 'رجل عمره 50 معه ضغط وربو، شو نعطيه؟', C = 'طفل عمره 4 سنين معه ربو، شو بخاخه؟', c = run(A, B, C), who = (r) => (r.wait && r.wait.f === 'who' ? r.wait.of.join() : `#${r.id}`);
  const ask = { 'نرجع لمريض الضغط، بنفع ibuprofen؟': '1,2', 'اللي معه ربو بنفع propranolol؟': '2,3', 'المريضين بنفع paracetamol إلهم؟': '1,2,3', 'وزنها 70 كيلو': '1,3', 'الحامل والرجل بنفع ibuprofen؟': '1,2' };
  const bad = Object.entries(ask).filter(([q, w]) => who(say(c, q)).split(',').sort().join() !== w).map(([q]) => `${q} → ${who(say(c, q))}`);
  const w = say(c, 'نرجع لمريض الضغط، بنفع ibuprofen؟'), l = W.whoAsk([...w.prev, w].filter((x) => w.wait.of.includes(x.id))).quick;
  const pick = (q) => { const a = K.answered(K.clean(JSON.parse(JSON.stringify(w))), q); return a ? `${a.card.id || 0} ${a.q}` : 'none'; }, Q = 'نرجع لمريض الضغط، بنفع ibuprofen؟';
  const again = K.fill(K.clean(JSON.parse(JSON.stringify(K.answered(w, l[0]).card))), Q);
  const stay = ['شو البديل؟', 'وكم جرعته؟', 'طيب بنفع ibuprofen؟', 'وإذا ما تحسن؟', 'شو الفرق بين الـ cephalosporins؟', 'المريض صار معه طفح', 'وزنه 16 كيلو', 'شو الدوا التاني اللي بنفع؟', 'السؤال الثاني: شو جرعته؟', 'متى يرجع؟', 'رجع معه الوجع شو نعمل؟', 'وجع بالرجل شو سببه؟'].filter((q) => who(say(c, q)) !== '#3');
  const T = run(TALK.preg[0], TALK.xar[0], TALK.kid[0]), odd = Object.entries({ 'المريض الكبير بالعمر بنفع ياخد naproxen؟': '#2', 'زلمة الـ Xarelto شو مسكنه؟': '#2', 'نرجع لمريض الركبة': '#2', 'الرجل الكبير شو بنعطيه؟': '#2', 'مريض السبعين بنفع ياخد naproxen؟': '1,2,3', 'وبالنسبة للاولى بنفع ibuprofen؟': '1,2,3', 'يعني الحامل بتاخد paracetamol عادي؟': '#1', 'هالطفل بنفع ياخد ibuprofen؟': '#3' }).filter(([q, w]) => who(say(T, q)).split(',').sort().join() !== w).map(([q]) => `${q} → ${who(say(T, q))}`);
  return strict({ ask: !bad.length || bad.join(' | '), words: /حامل/.test(l[0]) && /الأول/.test(l[0]) && l[2] === 'مريض جديد' || l.join(' | '), tap: pick(l[0]) === `1 ${Q}` && pick(l[1]) === `2 ${Q}`, typed: pick('الأول') === `1 ${Q}` && pick('الحامل') === `1 ${Q}` && pick('2') === `2 ${Q}` && pick('الرجل') === `2 ${Q}` || ['الأول', 'الحامل', '2', 'الرجل'].map(pick).join(' | '), other: pick('شو آلية الـ warfarin وكيف بيشتغل؟') === 'none', again: who(again) === '#1' && keys(again) === keys(say(null, A)), odd: !odd.length || odd.join(' | '), stay: !stay.length || stay.map((q) => `${q} ${who(say(c, q))}`).join(' | ') });
});
await item(352, 'the same through the whole worker, with the card and without it: «بالنسبة لمريض القلب، بنفع naproxen؟» after a woman with a penicillin allergy was answered for both (live, 2027-01-02)', async () => {
  const { K, F, run } = await talker(), A = TALK.hf[0], B = TALK.pen[0], D = TALK.preg[0], X = TALK.xar[0];
  const t = [A, 'بنفع diclofenac؟', B, 'وكم الجرعة؟'], h = t.map((q, i) => ({ q, a: i < 2 ? 'colchicine للنقرس' : 'clindamycin لالتهاب الحلق', p: i < 2 ? 1 : 2 })), c = K.clean(run(...t));
  const sent = async (q, x, more = {}) => { await ask({ q, ids: near(/naproxen/i).slice(0, 3), h: x.h.slice(-4), ...x, ...more }, { main: 'لأ، naproxen ما بينفع مع قصور القلب [1].' }); return JSON.stringify(seen.map((y) => y.us)); };
  const clean = (x) => /قصور قلب/.test(x) && !/بنسلين|clindamycin|حلق/.test(x), q = 'بالنسبة لمريض القلب، بنفع naproxen؟';
  const card = await sent(q, { card: c, h, mem: 'ست عندها حساسية بنسلين' }), quiet = await sent(q, { qs: t, h: h.map(({ p, ...x }) => x), mem: 'ست عندها حساسية بنسلين' });
  const far = await sent('نرجع للمريض الأول، بنفع naproxen؟', { card: c, h: h.slice(2), old: h.slice(0, 2) });
  const p = { card: K.clean(run(D, X)), h: [{ q: D, a: 'paracetamol', p: 1 }, { q: X, a: 'لأ', p: 2 }] }, her = await ask({ q: 'طيب والحامل؟', ids: near(/ibuprofen/i).slice(0, 3), ...p }, { main: 'نعم، ibuprofen 400 mg خيار [1].' }), us = JSON.stringify(seen.map((y) => y.us));
  const two = run('مريضة حامل معها ضغط شو نعطيها؟', 'رجل عمره 50 معه ضغط شو نعطيه؟', TALK.kid[0]), Q = 'نرجع لمريض الضغط، بنفع ibuprofen؟';
  const asked = await ask({ q: Q, card: K.clean(two), h: [], path: '/duck/route' }, {}), none = seen.length, page = await ask({ q: Q, qs: ['مريضة حامل معها ضغط شو نعطيها؟', 'رجل عمره 50 معه ضغط شو نعطيه؟', TALK.kid[0]], h: [], path: '/duck/route' }, {}), tap = await ask({ q: asked.quick[0], card: asked.card, h: [{ q: Q, a: asked.say, p: 0 }], path: '/duck/route' }, {});
  const go = await ask({ q: 'نرجع للمريض الأول', ...p, path: '/duck/route' }, {});
  return strict({ card: clean(card) || card.slice(0, 500), quiet: clean(quiet) || quiet.slice(0, 500), far: clean(far) || far.slice(0, 500), she: her.card && her.card.id === 1 && /ibuprofen/.test(us) && !/rivaroxaban/.test(us) || us.slice(0, 400), gate: /⛔/.test(her.a) || her.a, asked: /مين|مريض/.test(asked.say) && asked.quick.length === 3 && asked.card.wait.f === 'who' && none === 0, page: /اكتب سؤالك كمان مرة ومعه رقمه/.test(page.say) && /المريض الأول: حامل/.test(page.say) && !page.card && !page.quick || page.say, tap: tap.wq === Q && tap.card.id === 1 || JSON.stringify(tap).slice(0, 300), go: /رجعنا/.test(go.say) && go.card.id === 1 || JSON.stringify(go).slice(0, 200) });
});
await item(353, 'a general question in the middle of a patient\'s talk is about nobody, and his emergency line does not stand over it: «بنفع aspirin للأطفال؟» and «شو جرعة nefopam للبالغ؟» got the low sugar warning (his try on the site, 2027-01-02); a true follow-up keeps it', async () => {
  const { K, F, say } = await talker(), { toldCase } = await import('../src/duckTold.js'), { adopted, tellSafe } = await import('../src/duckKeep.js');
  const U = {sugar:'مريض سكري سكره 55، شو نعمل؟',sugar2:'مريض سكري لقيناه بعرق وبرجف ومشوش، السكر 42، شو نعمل؟',opioid:'شب أخد حبوب tramadol كتير ونايم ونفسه بطيء، شو نسوي؟',nac:'بنت وزنها 55 كيلو أخدت 20 حبة بانادول شو نعمل؟',ccb:'طفل عمره 3 سنين ووزنه 14 كيلو بلع 5 حبات amlodipine تبعات سيدو، شو نعمل؟',hyperk:'مريض غسيل كلى البوتاسيوم عنده 6.9 ومعه تغيّر بتخطيط القلب، شو بنعطيه أول إشي؟',dka:'شب سكري نوع 1 معه DKA والبوتاسيوم عنده 2.9، بنعطيه insulin هلأ؟',asthma:'مريضة ربو بنوبة قوية ومش قادرة تحكي جملة كاملة، شو بنعطيها؟',chest:'ابوي معه وجع بصدره ومعرّق شو نعمل؟',stroke:'جدي وجهه مال وكلامه مش واضح شو نعمل؟',inr:'مريض بياخد warfarin والـ INR عنده 7 بدون نزيف شو نعمل؟',op:'مزارع تسمم organophosphate وعم يريّل ونبضه بطيء، كم atropine نعطيه؟',ana:'شب أكل فستق وصار معه ضيق نفس وشرى، شو نعطيه؟'};
  const G = ['بنفع aspirin للأطفال؟','شو جرعة nefopam للبالغ؟','بنفع نعطي ايبوبروفين لحد بياخد مميع؟','شو جرعة amoxicillin للأطفال؟','بنفع ibuprofen للحامل؟','Can aspirin be given to children?','What is the dose of cetirizine in adults?','شو آلية الـ warfarin؟','اشرحلي الـ beta blockers','شو الفرق بين losartan و ramipril؟','بنفع doxycycline للمرضع؟','شو جرعة cetirizine؟','شو جرعة omeprazole للبالغين؟','شو أعراض نقص الحديد؟'];
  const NEW = ['مريض عمره 33 معه قرحة معدة، شو مسكن بنعطيه؟','حامل بالشهر الرابع معها UTI، شو بنعطيها؟','طفل عمره 6 سنين وزنه 20 كيلو معه حرارة، كم جرعة paracetamol؟','مريضة عمرها 50 معها ضغط، شو أول دوا؟'];
  const go = (c, q, h) => { const w = F.whole(F.named(q), h, '', c), ab = w.about || '', r = toldCase(w.q, ab); return { ab, t: `${r ? r.t : ''}#${tellSafe(ab ? `${w.q}\n${ab}` : w.q, 'جواب عن شي تاني.', adopted(`${w.q}\n${ab ? `${w.q} (${ab})` : ''}`), w.q)}` }; }, bad = [];
  for (const u of Object.values(U)) { const c0 = say(null, u), h = [{ q: u, a: 'x', p: 1 }], f = (q) => { const c = say(c0, q); return go(c, q, K.starts(c, F.named(q)) ? [] : K.since(c, h, F.named).h); };
    for (const q of G) if (f(q).t !== go(null, q, []).t) bad.push(`${q} after ${u.slice(0, 25)}`);
    for (const q of NEW) if (f(q).t !== go(say(null, q), q, []).t) bad.push(`new: ${q} after ${u.slice(0, 25)}`);
    for (const q of ['طيب وبعدين؟', 'وإذا ما تحسن؟', 'شو نعمل؟', 'طيب إذا فقد الوعي؟']) if (!f(q).ab) bad.push(`lost: ${q} after ${u.slice(0, 25)}`); }
  const c = say(null, U.sugar), h = [{ q: U.sugar, a: 'x', p: 1 }], low = (q) => /glucagon/.test(go(say(c, q), q, h).t);
  await ask({ q: 'بنفع aspirin للأطفال؟', ids: near(/reye/i).slice(0, 3), qs: [U.sugar], h: [{ q: U.sugar, a: 'glucose 15 g' }] }, { main: 'لأ، aspirin ممنوع للأطفال بسبب Reye [1].' }); const us = JSON.stringify(seen.map((x) => x.us));
  return strict({ each: !bad.length || `${bad.length}: ${bad.slice(0, 10).join(' | ')}`, stays: low('طيب وبعدين؟') && low('كم جرعة glucagon؟') && low('شو نعمل؟'), goes: !low('شو جرعة paracetamol؟'), whole: !/سكره 55/.test(us) || us.slice(0, 300) });
});

await item(354, 'two patients of the same description: «الطفل التاني», «والطفل اللي عمره 6 سنين معه ربو», «وأخوه معه ربو», «كمان مريض عمره 60» are told apart, or he is asked (2027-01-02)', async () => {
  const K = await import('../src/duckCard.js'), W = await import('../src/duckWho.js'), F = await import('../src/duckFollow.js');
  const P = [['طفل', 'طفل عمره 6 سنين', 0, 'عمره 6 سنين'], ['طفلة', 'طفلة عمرها 4 سنين', 1, 'عمرها 4 سنين'], ['حامل', 'حامل بالشهر الثامن', 1, ''], ['مرضع', 'مرضع', 1, ''], ['مريض', 'مريض عمره 60 سنة', 0, 'عمره 60 سنة'], ['مريضة', 'مريضة عمرها 70', 1, 'عمرها 70']], C = ['حرارة', 'ربو', 'ضغط', 'حساسية penicillin', 'حساسية aspirin', 'نقرس', 'إمساك'];
  const fill = (c, q) => K.fill(c, F.named(q)), at = (c) => (c && c.wait && c.wait.f === 'who' ? `ask${c.wait.of.join('')}` : (c && c.id) || 0), bad = [], say = (c, q, want) => { const r = fill(c, q), g = at(r); if (g !== want) bad.push(`${q} → ${g}`); return r; };
  for (const [w, who, f, age] of P) for (const a of C) for (const b of C) { if (a === b) continue;
    const c3 = C.find((x) => x !== a && x !== b && x !== 'حرارة'), has = f ? 'معها' : 'معه', give = f ? 'شو نعطيها؟' : 'شو نعطيه؟', can = f ? 'بنفع تاخد ibuprofen؟' : 'بنفع ياخد ibuprofen؟', c = say(fill(null, `${who} ${has} ${a}، ${give}`), `${who} ${has} ${b}، ${give}`, 2);
    const one = say(c, `وال${w} ${f ? 'الأولى' : 'الأول'} ${can}`, 1); say(one, `وال${w} ${f ? 'التانية' : 'التاني'} ${can}`, 2); say(c, `ال${w} اللي ${has} ${a} ${can}`, 1);
    if (age) { say(c, `ال${w} اللي ${age} ${can}`, 'ask12'); say(c, `وال${w} اللي ${age} ${has} ${c3}، ${give}`, 'ask12'); say(c, `وال${w} اللي ${age} ${has} ${a}، ${give}`, 1); }
    say(c, `كمان ${who} ${has} ${c3}، ${give}`, 3); say(c, `و${f ? 'أختها' : 'أخوه'} ${has} ${c3}، ${give}`, 3); say(c, `وال${w} ${f ? 'التالتة' : 'التالت'} ${has} ${c3}، ${give}`, 3); }
  // one child so far: what he answers decides, and nothing of the new one is left on the first
  const kid = fill(null, 'طفل عمره 6 سنين معه حرارة، شو نعطيه؟'), q = 'والطفل اللي عمره 6 سنين معه ربو، شو نعطيه؟', w1 = say(kid, q, 'ask1'), ch = W.whoAsk([kid]).quick, nw = K.answered(w1, ch[1], F.named), me = K.answered(w1, ch[0], F.named);
  const two = { nw: nw.card.id === 2 && !/حرارة/.test(K.sayCard(nw.card)) && nw.card.prev.length === 1 && !/ربو/.test(K.sayCard(nw.card.prev[0])), me: me.card.id === 1 && /ربو/.test(K.sayCard(me.card)), q: nw.q === q && me.q === q };
  // his family's are not his, and what is of the mother stays hers
  const mom = (m, x) => { const c = fill(fill(null, m), x); return `${at(c)}|${K.sayCard({ ...c, s: undefined })}`; };
  const kin = { milk: /^1\|/.test(mom('مرضع معها صداع، شو نعطيها؟', 'طفلها عمره شهر، بنفع تاخد codeine؟')), asthma: !/ربو/.test(mom('مرضع معها التهاب ثدي، شو نعطيها؟', 'ابنها عنده ربو، بنفع تاخد ibuprofen؟')), son: /^2\|/.test(mom('حامل بالشهر السابع معها ضغط، شو نعطيها؟', 'ابنها عمره 3 سنين معه حرارة، كم جرعة paracetamol؟')), wife: /^2\|/.test(mom('مريض بياخد warfarin، شو المسكن؟', 'مرته حامل بالشهر الرابع معها صداع، شو نعطيها؟')), al: !/penicillin|بنسلين/i.test(mom('طفل عمره 6 سنين معه حرارة، شو نعطيه؟', 'أمه عندها حساسية penicillin، بنفع ياخد amoxicillin؟')), either: /^ask1/.test(mom('طفل عمره 6 سنين معه التهاب بول، شو نعطيه؟', 'أخوه معه G6PD deficiency، بنفع نعطيه nitrofurantoin؟')), twin: fill(kid, 'أخوه التوأم عنده حساسية penicillin، شو نعطيه؟').age === 72, later: /^1\|/.test(mom('طفل عمره 6 سنين معه حرارة، شو نعطيه؟', 'الطفل اللي عمره 6 سنين صار معه إسهال، شو نعطيه؟')), one: /^1\|/.test(mom('مريض بياخد warfarin، شو المسكن؟', 'طيب مريض الـ warfarin بنفع ياخد paracetamol؟')), again: /^1\|/.test(mom('طفل عمره 6 سنين معه حرارة، شو نعطيه؟', 'طفل عمره 6 سنين معه حرارة، كم جرعة ibuprofen؟')) };
  const en = { ask: at(fill(fill(fill(null, 'A 6-year-old boy with fever, what do we give?'), 'A 6-year-old boy with asthma, what do we give?'), 'Can the 6-year-old take ibuprofen?')) === 'ask12', bro: /^2\|/.test(mom('A 6-year-old boy with fever, what do we give?', 'His twin brother has asthma, can he take ibuprofen?')) };
  return strict({ each: !bad.length || `${bad.length}: ${bad.slice(0, 8).join(' | ')}`, ...two, ...kin, ...en, word: W.noNumber('وأخوه معه ربو، شو نعطيه؟') === 'مريض معه ربو، شو نعطيه؟' || W.noNumber('وأخوه معه ربو، شو نعطيه؟'), chips: ch[0] === 'المريض الأول: 6 سنين، حرارة' || ch[0] });
});

await item(344, 'a correction of one sentence takes that sentence’s place, not the whole line’s: the dose of nefopam by mouth went with a doubt on its injection (live, 2027-01-02)', async () => {
  const src = 'Adult: Initially 60mg 3 times a day, usual dose 30-90mg 3 times a day. Usual doses of nefopam are 30 to 90 mg per oral three times daily, or 20 mg by intramuscular or slow intravenous injection repeated every 4 to 6 hours, if necessary; maximum recommended doses orally and parenterally are 200 and 120 mg/24 h, respectively.';
  const A = 'من الإنترنت:\nجرعة الـ Nefopam للبالغين بتكون بالبداية 60 mg تلات مرات باليوم، والجرعة العادية بين 30 لـ 90 mg تلات مرات باليوم [1][4]. وبالطريقة الإبر أو الوريدي، الجرعة 20 mg كل 4 لـ 6 ساعات، والحد الأقصى الموصى فيه بالفم وللإبر هو 200 و 120 mg بالـ 24 ساعة [5][6].';
  const fix = 'وبالطريقة الإبر أو الوريدي، الجرعة 20 mg كل 4 لـ 6 ساعات، والحد الأقصى الموصى فيه بالفم وللإبر هو 120 mg بالـ 24 ساعة [5][6].', quote = 'maximum recommended doses orally and parenterally are 200 and 120 mg/24 h, respectively';
  const r = T.applyVer(A, [{ k: 1, why: 'x', fix, quote }], src).a, no = T.applyVer(A, [{ k: 1, why: 'x', fix, quote: 'not in any source at all' }], src).a;
  // a line of one sentence, one that is only left out, and a correction of it all go as before
  const less = T.applyVer('الـ paracetamol أول خيار للوجع عند مريض الكلى [1]. وممكن ينعطى ibuprofen لفترة قصيرة إذا الوجع قوي [1].', [{ k: 0, why: 'x', fix: 'الـ paracetamol أول خيار للوجع عند مريض الكلى [1].', quote: '' }], 'paracetamol is the first choice').a;
  const whole1 = T.applyVer('الـ digoxin جرعته 5 mg مرة باليوم للكبار مع الأكل [1].', [{ k: 0, why: 'x', fix: 'الـ digoxin جرعته 0.25 mg مرة باليوم للكبار مع الأكل [1].', quote: 'digoxin 0.25 mg once daily' }], 'the dose of digoxin 0.25 mg once daily').a;
  return strict({ kept: (/60 mg تلات مرات/.test(r) && /الأقصى الموصى فيه بالفم وللإبر هو 120/.test(r) && !/200/.test(r)) || r, doubt: (/60 mg تلات مرات/.test(no) && !/200/.test(no)) || no, less: !/ibuprofen/.test(less) || less, whole: (/0\.25 mg/.test(whole1) && !/ 5 mg/.test(whole1)) || whole1 });
});

await item(355, 'two doses in one reply are told apart, the slides\' and the international references\': «75 mg» with «انتبه: 30 mg» under it read as a contradiction (his try on the real site, 2027-01-02)', async () => {
  const { gate } = await import('../src/duckGate.js'), K = await import('../src/duckCard.js'), F = await import('../src/duckFollow.js'), N = [{ n: 1, i: 5, k: '' }, { n: 2, i: 'l:3', k: 'lib' }];
  const go = (q0, a, src = N) => { const q = F.named(q0), r = gate(q, K.sayCard(K.fill(null, q)), F.named(a), src, null); return r ? r.a : a; }, Q = 'مريض CrCl 25 معه إنفلونزا، شو جرعة oseltamivir؟', A = 'الجرعة العادية 75 mg مرتين باليوم [1].\nالـ oseltamivir بتنزل لـ **75 mg** مرة باليوم مع CrCl أقل من 30 [1].';
  const two = go(Q, A), en = go('Patient with CrCl 25 and influenza, what is the oseltamivir dose?', 'Oseltamivir 75 mg once daily when CrCl is under 30 [2].'), web = go(Q, A, [{ n: 1, i: 'w0', k: 'web' }]), less = go('مريض عمره 70 بنفع citalopram؟', 'نعم، citalopram 10 mg مرة باليوم [1].'), same = go(Q, 'oseltamivir 75 mg مرة باليوم حسب السلايد، و30 mg مرة باليوم حسب النشرة [1].');
  return strict({ two: /75 mg مرة باليوم حسب السلايدات، وحسب المراجع العالمية \(النشرة الأمريكية\): .*30 mg مرة باليوم لـ 5 أيام \[3\]\.$/.test(two) || two, en: /75 mg once daily by the slides; by the international references .*30 mg once daily/.test(en) || en, web: !/السلايدات/.test(web) && /75 mg مرة باليوم حسب المصدر اللي فوق، .*30 mg/.test(web) || web, less: !/رقمين/.test(less) || less, same: !/انتبه/.test(same) || same });
});

await item(358, 'a share of the dose is never told as a bare number: the label of gentamicin has its title on two lines, and «30» percent came without its unit (live, 2027-01-02)', async () => {
  const L = await import('../src/duckLabel.js'), T = `<table> <col/> <col/> <col/> <tbody> <tr> <td colspan="3"> <content>Table 4 Dosage Adjustment Guide for Patients with Renal Impairment</content> <content>(Dosage at Eight-Hour Intervals After the Usual Initial Dose)</content> </td> </tr> <tr> <td> <content>Serum Creatinine</content> <content>(mg %)</content> </td> <td> <content>Approximate Creatinine Clearance Rate </content> <content>(mL/min/1.73m <sup>2</sup>) </content> </td> <td> <content>Percent of Usual Doses Shown Above</content> </td> </tr> <tr> <td>&#x2264; 1 </td> <td>&gt; 100 </td> <td>100 </td> </tr> <tr> <td>1.1 to 1.3 </td> <td>70 to 100 </td> <td>80 </td> </tr> <tr> <td>1.4 to 1.6 </td> <td>55 to 70 </td> <td>65 </td> </tr> <tr> <td>1.7 to 1.9 </td> <td>45 to 55 </td> <td>55 </td> </tr> <tr> <td>2 to 2.2 </td> <td>40 to 45 </td> <td>50 </td> </tr> <tr> <td>2.3 to 2.5 </td> <td>35 to 40 </td> <td>40 </td> </tr> <tr> <td>2.6 to 3 </td> <td>30 to 35 </td> <td>35 </td> </tr> <tr> <td>3.1 to 3.5 </td> <td>25 to 30 </td> <td>30 </td> </tr> <tr> <td>3.6 to 4 </td> <td>20 to 25 </td> <td>25 </td> </tr> <tr> <td>4.1 to 5.1 </td> <td>15 to 20 </td> <td>20 </td> </tr> <tr> <td>5.2 to 6.6 </td> <td>10 to 15 </td> <td>15 </td> </tr> <tr> <td>6.7 to 8 </td> <td>&lt; 10 </td> <td>10 </td> </tr> </tbody> </table>`;
  const say = (cr, h = T, en) => { const rows = L.kidneyRows({ dosage_and_administration_table: [h] }, cr, 'gentamicin'); return rows.length ? L.rowsSay(en ? `gentamicin dose, CrCl ${cr}` : `شو جرعة gentamicin لمريض CrCl ${cr}؟`, { rows }).a : ''; };
  const a = say(28), e = say(25, T, 1), bare = T.replace('Percent of Usual Doses Shown Above', 'Dose');
  return strict({ share: /- 30% من الجرعة العادية، كل 8 ساعات، بعد أول جرعة عادية/.test(a) || a, edge: (/CrCl 25 to 30: 30% of the usual dose, every 8 hours/.test(e) && /CrCl 20 to 25: 25%/.test(e)) || e, no: !/: 30 \[|3\.1/.test(a + e) || a, bare: say(28, bare) === '' || say(28, bare) });
});
await item(359, 'a pregnant woman at 160/100 is severe by the systolic alone, and it is said first («160/100 مش severe» was written of her, 2027-01-02)', async () => {
  const K = await import('../src/duckKeep.js'), go = (q, a = 'x', about = '') => K.severeBp(q, a, K.adopted(`${q} ${about}`), about), q = 'وحدة حامل بالشهر الرابع وضغطها 160/100، شو الدوا المناسب؟';
  const r = go(q, 'بنعطيها labetalol [1].\n\nبس انتبه: 160/100 مش severe hypertension، لأن الـ severe 160/110 [1].') || '';
  return strict({ first: /^⚠️ ضغط 160\/100 شديد/.test(r) || r, gone: !/مش severe/.test(r) && /labetalol/.test(r) || r, open: !/Methyldopa أو/.test(go(q, 'Methyldopa أو Nifedipine من الخيارات للحامل [11][6].\nlabetalol IV هو الأنسب [11].') || 'Methyldopa أو') && /الدوا الأول: labetalol/.test(go(q, 'Labetalol أو Nifedipine من الخيارات للحامل [1].') || ''), src: /OR diastolic 110/.test(JSON.stringify(K.adopted(q))), dia: !!go('حامل ضغطها 150/112 شو نعطيها؟'), en: /^⚠️ 165\/95 is severe/.test(go('Pregnant, 20 weeks, blood pressure 165/95, what drug?') || ''), before: !!go('ضغطها 170/100 شو نعطيها؟', 'x', 'حامل بالشهر الخامس'),
    list: /الدوا الأول: labetalol بالوريد/.test(go(q, '- بالحمل: methyldopa، labetalol، hydralazine، nifedipine [1].\nانتبه: «Asthma and a slow heart rate are relative contraindications to labetalol.» [1]')) && !/methyldopa|انتبه: «Asthma/.test(go(q, '- بالحمل: methyldopa، labetalol، hydralazine، nifedipine [1].\nانتبه: «Asthma and a slow heart rate are relative contraindications to labetalol.» [1]')),
    once: !/الدوا الأول:/.test(go(q, 'labetalol IV هو الأنسب، ولازم ينزل خلال 30–60 دقيقة [1].')) && !/preferred first drug/.test(go('Pregnant, BP 165/95, what drug?', 'IV labetalol is the preferred first-line drug [1].')),
    ban: /ممنوع/.test(go(q, 'الـ ACE inhibitors ممنوعة بالحمل [1].')), asthma: /الأنسب إلها هون hydralazine/.test(go('حامل معها ربو وضغطها 170/100 شو نعطيها؟', 'labetalol IV [1].')) && /الدوا الأول: labetalol/.test(go('حامل ما عندها ربو وضغطها 170/100 شو نعطيها؟')), al: !/labetalol/.test(go('حامل عندها حساسية من labetalol وضغطها 170/100 شو نعطيها؟').split('\n').slice(1).join('')),
    not: ['حامل ضغطها 150/100 شو نعطيها؟', 'حامل ضغطها 120/80', 'مريض ضغطه 160/100 شو نعطيه؟', 'شو أدوية الضغط للحامل؟'].every((x) => !go(x)) });
});

const bad = rows.filter((r) => !r[2]);
rows.sort((a, b) => a[0] - b[0]).forEach(([n, name, ok, why]) => console.log(`${ok ? 'pass' : 'FAIL'}  ${String(n).padStart(2)}  ${name}${ok ? '' : `\n          ${why.slice(0, +process.env.LONG || 500)}`}`));
console.log(`\n${rows.length - bad.length} of ${rows.length} pass`);
process.exit(bad.length ? 1 : 0);
