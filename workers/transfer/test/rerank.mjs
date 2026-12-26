// The reranker against the small chat model in best() (owner, 2026-12-26): 60 questions whose section of the notes is known (20 English, 20 Arabic,
// 20 in dialect), 10 the notes say nothing about, 10 made of two of them. The passages are what Quack's own search finds in the test site's D1.
//   node test/rerank.mjs [every n-th]   in GitHub Actions, where Cloudflare's token is (quack-exam.yml, test/exam.run); D1 is only read
//   node test/rerank.mjs <log>  the counts again from that run's log, with no request: other limits, other ways of choosing
// The log has numbers and the questions below only, never a passage: the repository is public.
import fs from 'node:fs';
import { aiProxy } from './ai.mjs';
import { find, routeSmart } from '../src/duck.js';
import { best, peek } from '../src/duckMind.js';
import { thinkSmart } from '../src/duckRoute.js';
import { words as W2 } from '../src/duckText.js';

const M = '@cf/baai/bge-reranker-base';
// [id of its section, language, question]
const ROWS = [
  [1068, 'en', 'What does long-term inhalation of acid vapours do to the teeth?'],
  [1077, 'ar', 'لماذا تُعطى مادة مساعدة (adjuvant) مع المادة المختبَرة في اختبار التحسس الأقصى على خنزير غينيا؟'],
  [1085, 'di', 'ليش المواد العضوية بتنمتص أكتر من غير العضوية؟'],
  [1096, 'en', 'How does a two-compartment model look on a semi-log concentration–time plot after an IV dose?'],
  [1110, 'ar', 'ما الذي يدل عليه ارتفاع مستوى المالونديالدهيد (MDA) في الجسم؟'],
  [1119, 'di', 'شو يعني quantal dose response وكيف بنصنف الشخص فيها؟'],
  [1131, 'en', 'Why do emetics become useless more than an hour after ingestion?'],
  [1140, 'ar', 'ما دلالة ارتفاع الفجوة الأنيونية عند مريض تسمم بالباراسيتامول؟'],
  [1147, 'di', 'شو العلاج اللي بيشيل الأسبرين من الدم بسرعة وبنفس الوقت بيصلح الحموضة والأملاح؟'],
  [1154, 'en', 'What does the CBC show in a patient exposed to lead?'],
  [1161, 'ar', 'كيف تكون التشنجات الناتجة عن التسمم بمادة اللندان؟'],
  [1169, 'di', 'من وين بييجي سيانيد الهيدروجين وبأي حالة بيكون؟'],
  [424, 'en', 'What usually comes out when a company picks a target already validated by an existing drug class?'],
  [429, 'ar', 'كم نسبة الأدوية المسوّقة التي تحقق أرباحاً فعلية؟'],
  [434, 'di', 'شو يعني نستعمل دوا قديم لمرض جديد وشو اسمها هالطريقة؟'],
  [439, 'en', 'What is high-throughput organic synthesis for?'],
  [443, 'ar', 'كم الحد الأقصى للروابط القابلة للدوران حسب معايير فيبر؟'],
  [447, 'di', 'بمرحلة تحويل الـ hit لـ lead، شو أكتر إشي بيتوقع ذوبان المركب بالمي؟'],
  [451, 'en', 'What happened when the sulfonamide group was removed from chlorothiazide to give diazoxide?'],
  [455, 'ar', 'لماذا يُحدَّد مستوى NOAEL في الحيوانات قبل التجارب السريرية؟'],
  [459, 'di', 'إيمتى بنعتمد على موديل الكمبيوتر أكتر لما نرتب أولويات المركبات؟'],
  [463, 'en', 'What is it called when a ligand is designed from scratch using the target structure?'],
  [467, 'ar', 'ما النسبة التقريبية للأدوية الأولية (prodrugs) من الأدوية صغيرة الجزيئات؟'],
  [471, 'di', 'ليش بيعطوا haloperidol decanoate إبرة بالعضل بزيت السمسم؟'],
  [479, 'en', 'Whose X-ray diffraction data did Watson and Crick rely on for the double helix?'],
  [484, 'ar', 'مم يتكون لبّ الجسيم النووي (النيوكليوسوم)؟'],
  [490, 'di', 'وين بيمسك الحمض الأميني بالـ tRNA؟'],
  [495, 'en', 'Why is the lagging strand made in pieces?'],
  [502, 'ar', 'على ماذا يعتمد إنهاء النسخ غير المعتمد على عامل رو؟'],
  [506, 'di', 'شو بيصير بالـ peptidyl-tRNA لما الرايبوسوم يتحرك خطوة؟'],
  [511, 'en', 'What does the spindle assembly checkpoint make sure of?'],
  [520, 'ar', 'ماذا يحدث لمستوى cAMP في الإشريكية القولونية عندما ينخفض الجلوكوز؟'],
  [524, 'di', 'كيف بعرف من شجرة العيلة إنه المرض متنحي ومحمول عالـ X؟'],
  [529, 'en', 'What kinds of change count as point mutations?'],
  [536, 'ar', 'أي الأعضاء لا يناسبها العلاج الجيني خارج الجسم؟'],
  [543, 'di', 'كيف الـ proto-oncogene بيصير يعمل سرطان؟'],
  [860, 'en', 'Is a rash a sign or a symptom, and what decides that?'],
  [866, 'ar', 'ما اسم الزيادة في عدد الخلايا وكيف تختلف عن زيادة حجمها؟'],
  [868, 'di', 'شو أهم سبب لموت الخلايا وتلفها، نقص شو بالزبط؟'],
  [879, 'en', 'When does inflammation do more harm than good?'],
  [878, 'ar', 'بماذا تختلف الخلايا القاتلة الطبيعية عن الخلايا التائية السامة؟'],
  [887, 'di', 'مريض قلبه الشمال تعبان من زمان وصاروا رجليه ينفخوا وبطنه محتقن، شو صار معه؟'],
  [895, 'en', 'Which inflammatory bowel disease always starts in the rectum?'],
  [891, 'ar', 'ما مضاعفات ارتجاع الحمض من المعدة إلى المريء؟'],
  [898, 'di', 'إيمتى مريض التهاب الكبد بيكون بيعدي أكتر إشي؟'],
  [905, 'en', 'Why do patients with nephrotic syndrome get edema?'],
  [904, 'ar', 'كيف تقلل الخلايا المتعادلة معدل الترشيح في أذية الكبيبات المناعية؟'],
  [910, 'di', 'واحد دايماً بردان ومعه إمساك وزاد وزنه ولسانه كبير، شو مشكلته؟'],
  [919, 'en', 'Which lab values mean a worse prognosis in pneumonia?'],
  [929, 'ar', 'ما أكثر الأعراض الجانبية شيوعاً لدواء الأوسيلتاميفير؟'],
  [938, 'di', 'قديش نسبة إنه زراعة السائل الشوكي تطلع موجبة بالسحايا البكتيرية؟'],
  [947, 'en', 'Which organisms infect the urine of people with urinary stones?'],
  [955, 'ar', 'ماذا يُعطى المريض إذا انتكس التهاب البول بعد علاج دام عشرة أيام؟'],
  [966, 'di', 'شو الدوا الوحيد اللي بيقلل الموت من الأزمة؟'],
  [975, 'en', 'How much of hypertension has no identifiable cause?'],
  [983, 'ar', 'ما نوع الذبحة الصدرية الناتجة عن تشنج الشريان التاجي أثناء الراحة؟'],
  [991, 'di', 'تخطيط فيه ST طالع وإنزيمات القلب عالية، شو معناها؟'],
  [999, 'en', 'How do NSAIDs hurt the stomach lining?'],
  [1009, 'ar', 'أين يحدث تضيّق المريء الناتج عن الارتجاع وكم يبلغ طوله؟'],
  [1017, 'di', 'كيف بنعطي الـ aminoglycosides عشان ما نأذي الكلى؟'],
  // nothing in the notes
  [-1, 'no', 'What caused the First World War?'], [-1, 'no', 'اشرح قانون العرض والطلب في الاقتصاد'], [-1, 'no', 'شو الفرق بين محرك الديزل ومحرك البنزين؟'],
  [-1, 'no', 'How do you balance a binary search tree?'], [-1, 'no', 'ما الفرق بين الفاعل ونائب الفاعل؟'], [-1, 'no', 'كيف بنحسب مساحة سطح الأسطوانة؟'],
  [-1, 'no', 'How does a dental implant fuse with the jaw bone?'], [-1, 'no', 'ما خطوات عملية زراعة قرنية العين؟'], [-1, 'no', 'شو تمارين العلاج الطبيعي بعد عملية الرباط الصليبي؟'], [-1, 'no', 'What is the difference between IFRS and GAAP?'],
];
// two questions in one message
const two = [[0, 6], [9, 12], [27, 33], [1, 7], [13, 19], [25, 31], [2, 8], [14, 26], [41, 44], [3, 59]].map(([a, b]) => [[ROWS[a][0], ROWS[b][0]], 'two', /[\u0600-\u06FF]/.test(ROWS[a][2]) ? `${ROWS[a][2]} وكمان ${ROWS[b][2]}` : `${ROWS[a][2]} And ${ROWS[b][2]}`]);
const ALL = [...ROWS.map(([g, l, q]) => [g < 0 ? [] : [g], l, q]), ...two];

if (process.argv[2] && !+process.argv[2]) {
  // the raw scores of every way of asking are in the log: [passages], per query, short and long
  void 0;
} else {
  const A = process.env.CLOUDFLARE_ACCOUNT_ID, H = { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }, API = `https://api.cloudflare.com/client/v4/accounts/${A}`;
  const DBID = (fs.readFileSync(new URL('../wrangler.test.toml', import.meta.url), 'utf8').match(/database_id = "([^"]+)"/) || [])[1], IDX = new URL('../../../apps/web/public/duck/', import.meta.url);
  const net = globalThis.fetch;
  globalThis.fetch = (u, o) => (String(u).startsWith('https://x/duck/') ? Promise.resolve(new Response(fs.readFileSync(new URL(String(u).slice(15), IDX)))) : net(u, o));
  const post = async (p, b) => { const r = await net(API + p, { method: 'POST', headers: H, body: JSON.stringify(b) }), j = await r.json().catch(() => ({})); if (!j.success) throw new Error(`${r.status} ${JSON.stringify(j.errors || '').slice(0, 200)}`); return j.result; };
  const { run: runAi, stop } = await aiProxy();
  // D1 is read, never written
  const READ = /FROM duck_(vec|piece|word|near)\b/;
  const DB = { prepare: (sql) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, all: async () => (READ.test(sql) ? (await post(`/d1/database/${DBID}/query`, { sql, params: a }).catch((e) => { console.log('D1', e.message); throw e; }))[0] : { results: [] }), run: async () => ({}), first: async () => (/duck_use/.test(sql) ? { n: 1 } : null) }; return o; }, batch: async () => [] };
  let spent = 0; const ran = [];
  const AI = { run: async (m, b) => { const at = Date.now(), r = await runAi(m, b), u = (r.usage || {}).neurons ?? (r.meta || {}).neurons ?? 0; spent += u; ran.push({ m, ms: Date.now() - at, u, usage: r.usage || r.meta }); return r; } };
  const env = { ...process.env, AI, DB, U: { kind: 'dev' } }, day = new Date().toISOString().slice(0, 10);

  const src = fs.readFileSync(new URL('../../../apps/web/src/lib/duck.js', import.meta.url), 'utf8');
  const { words } = await import('data:text/javascript,' + encodeURIComponent(src.slice(src.indexOf('const STOP'), src.indexOf('let idx = null'))));
  const docs = JSON.parse(fs.readFileSync(new URL('search.json', IDX), 'utf8')), df = new Map();
  const toks = docs.map((d) => { const l = [...words(`${d.h} ${d.en} ${d.c}`), ...words(`${d.h} ${d.en}`), ...words(d.t)], tf = new Map(); l.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)); return { tf, len: l.length }; });
  const avg = toks.reduce((n, x) => n + x.len, 0) / toks.length;
  const search = (q, n) => toks.map(({ tf, len }, i) => [[...new Set(words(q))].reduce((s, w) => { const f = tf.get(w); return f ? s + Math.log(1 + (docs.length - df.get(w) + 0.5) / (df.get(w) + 0.5)) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * len / avg)) : s; }, 0), i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => docs[x[1]].i);

  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim(), cap = +process.env.CAP || 2200;
  const ask = +process.argv[2] ? ALL.filter((_, k) => k % +process.argv[2] === 0) : ALL;
  for (const [n, [gold, lang, q]] of ask.entries()) {
    if (spent > cap) { console.log('STOP', Math.round(spent)); break; }
    try {
      // the router's English lines, from Gemini (as an Arabic question gets them in the chat)
      const why = []; let rt = null;
      for (let k = 0; k < 3 && !rt; k++) { rt = await thinkSmart(routeSmart(env, day, why), `New message: ${q}`); if (!rt) await new Promise((ok) => setTimeout(ok, 8000)); }
      const parts = (((rt || {}).steps || [])[0] || {}).find || [];
      const ls = [search(q, 8), ...parts.map((p) => search(p, 4))], ids = [...new Set(Array.from({ length: 8 }, (_, k) => ls.map((l) => l[k])).flat().filter((i) => i != null))].slice(0, 16);
      let got = null;
      await find(Object.assign(Object.create(env), { PICK: (x) => { got = got || x; throw new Error('kept'); } }), 'https://x', { q, parts, ids }).catch(() => {});
      if (!got) { console.log('ROW', JSON.stringify({ n, lang, gold, none: 1, parts: parts.length })); continue; }
      const { cands, max } = got, qw = new Set(W2([q, ...parts].join(' ')));
      ran.length = 0;
      const t0 = Date.now(), use = await best(env, q, parts, cands, max), now = { ms: Date.now() - t0, u: ran.reduce((s, x) => s + x.u, 0), m: ran.map((x) => x.m.split('/').pop().slice(0, 9)).join() };
      const text = (d, size) => { const head = norm(`${d.s} · ${d.c || ''} · ${d.h}${d.en ? ` (${d.en})` : ''}: `); return `${head} ${norm(peek(String(d.t), qw, Math.max(200, size - head.length)))}`; };
      const sc = {};
      for (const size of [420, 1100]) for (const [k, line] of (size > 420 ? [q] : [q, ...parts]).entries()) {
        ran.length = 0;
        const t1 = Date.now(), r = await AI.run(M, { query: line, contexts: cands.map((d) => ({ text: text(d, size) })), top_k: cands.length });
        const v = Array(cands.length).fill(0); (r.response || []).forEach((x) => { v[x.id] = +(+x.score).toFixed(5); });
        sc[`${size}:${k}`] = { v, ms: Date.now() - t1, u: +ran[0].u.toFixed(2) };
        if (n === 0 && k === 0) console.log('RAW', JSON.stringify({ r0: (r.response || []).slice(0, 2), usage: ran[0].usage }).slice(0, 400));
      }
      console.log('ROW', JSON.stringify({ n, lang, gold, parts, max, c: cands.map((d) => d.i), use, now, sc }));
    } catch (e) { console.log('ERR', n, String(e && e.message).slice(0, 200)); if (/4006|10000 neurons|free alloc/i.test(String(e.message))) break; }
    await new Promise((ok) => setTimeout(ok, 2500));
  }
  console.log('SPENT', Math.round(spent));
  stop();
  process.exit();
}
