// The reranker against the small chat model in best() (owner, 2026-12-26): 60 questions whose section of the notes is known (20 English, 20 Arabic,
// 20 in dialect), 10 the notes say nothing about, 10 made of two of them. The passages are what Quack's own search finds in the test site's D1.
//   node test/rerank.mjs [every n-th]   in GitHub Actions, where Cloudflare's token is (quack-exam.yml, test/exam.run); D1 is only read
//   node test/rerank.mjs <log>  the counts again from that run's log, with no request: other limits, other ways of choosing
// The log has numbers and the questions below only, never a passage: the repository is public.
import fs from 'node:fs';
import { aiProxy } from './ai.mjs';
const S = (f) => new URL('../src/' + f, import.meta.url);
fs.writeFileSync(S('tmp-mind.js'), fs.readFileSync(S('duckMind.js'), 'utf8').replace("  if (!cands.length) return [];\n", "  if (!cands.length) return [];\n  if (env.PICK) await env.PICK({ q, parts, cands, max });\n"));
fs.writeFileSync(S('tmp-duck.js'), fs.readFileSync(S('duck.js'), 'utf8').replace("'./duckMind.js'", "'./tmp-mind.js'").replace('async function find(env, origin, {', 'export async function find(env, origin, {').replace('const routeSmart = (env, day,', 'export const routeSmart = (env, day,'));
const { find, routeSmart } = await import('../src/tmp-duck.js'), { best, peek } = await import('../src/tmp-mind.js');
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

if (false) {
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


  const norm = (x) => String(x || '').replace(/\s+/g, ' ').trim();
  const NEW = [[1064, "ar", "ما هو علم السموم وماذا يدرس؟", "A multidisciplinary field studying harmful effects of toxicants on living organisms and ecosystems"], [1083, "di", "ليش سحبوا الـ thalidomide من السوق؟", "Teratogen causing phocomelia"], [1104, "ar", "أين يرتبط المركّب الذي يغيّر شكل البروتين ووظيفته بشكل غير مباشر؟", "Allosteric site"], [1128, "di", "فحص الـ GC والـ HPLC للسموم، هدول بيأكدوا النتيجة ولا فحص أولي بس؟", "Confirmatory tests"], [1144, "ar", "ما جرعة الأسبرين الحادة التي تعد سامة عند الأطفال؟", "100 mg/kg"], [1160, "di", "المبيدات الـ organochlorine بتختلف أعراض التسمم فيهم عن بعض ولا نفس الإشي؟", "Similar, expressing neuronal hyperactivity"], [432, "ar", "أي مرض تُستهدف نواقل الجلوكوز لعلاجه؟", "Type 2 diabetes"], [441, "di", "شو أكتر تلات خصايص بالمركب بتأثر على امتصاصه وتوزيعه وأيضه؟", "MW below 400, log P below 4 and ionization state"], [450, "ar", "ماذا نفعل بالذرات التي تعيق ارتباط الدواء بالمستقبل؟", "Excised"], [458, "di", "ثبتنا شكل المركب وطلع ما بيشتغل، شو بنفهم من هالحكي؟", "Nothing definite: the shape may be wrong or the extra atoms may not fit"], [478, "ar", "ماذا سمّى ميشر المادة الغنية بالفوسفور التي عزلها من نوى خلايا القيح؟", "Nuclein"], [490, "di", "شو الجزء من الـ tRNA اللي بيركب عالكودون؟", "Anticodon"], [501, "ar", "ما وظيفة عامل سيجما في البكتيريا؟", "Promoter recognition"], [512, "di", "شو بنسمي المواد زي PDGF و EGF اللي بتخلي الخلية تنقسم؟", "Mitogens"], [535, "ar", "في أي خلايا تُدخل الجينات في العلاج الجيني للخط الجنسي؟", "Sperm and ova"], [861, "di", "مرض دايماً موجود بمنطقة معينة وأهلها متعودين عليه، شو اسمه؟", "Endemic"], [883, "ar", "لماذا نبحث عن سبب ثانوي عند كل مريض لديه ظاهرة رينو؟", "It may be the first sign of another disease such as lupus or scleroderma"], [899, "di", "كيف بتتكون حصوة المرارة تبعت الكوليسترول؟", "Cholesterol exceeds what bile salts and lecithin can dissolve"], [906, "ar", "شاب لديه دم متكرر في البول وترسبات IgA في الكبيبات، ما التشخيص؟", "IgA nephropathy"], [918, "di", "قديش من التهابات الرئة سببها بكتيريا؟", "80%"], [936, "ar", "ما العوامل التي تهيّئ للإصابة بالتهاب السحايا البكتيري؟", "Splenectomy"], [953, "di", "ليش الحامل بأول شهور ممنوع عليها الـ trimethoprim؟", "Folate antagonism and neural tube defects"], [987, "ar", "أي حاصرات الكالسيوم أقوى في إضعاف انقباض القلب؟", "Verapamil"], [1006, "di", "قديش نسبة الناس اللي بيصير معهم حرقة وارتجاع كل أسبوع بالغرب؟", "10–20%"]];
  const T2 = JSON.parse(fs.readFileSync(new URL('./tmp-bench.json', import.meta.url), 'utf8')).filter((r) => r.lang !== 'en' && r.lang !== 'no').map((r) => ({ ...r, q: ALL[r.n][2] }));
  const CAP = 480, rank = async (query, texts) => { const r = await AI.run(M, { query, contexts: texts.map((text) => ({ text })), top_k: texts.length }), v = Array(texts.length).fill(0); (r.response || []).forEach((x) => { v[x.id] = +(+x.score).toFixed(5); }); return v; };
  const top = (vs, max) => vs[0].map((_, k) => [Math.max(...vs.map((v) => v[k])), k]).sort((a, b) => b[0] - a[0]).slice(0, max).map((x) => x[1]);
  // half of the place the search gave it, half of its best score
  const mix = (vs, max, c) => { const n = [0, 0], b = vs[0].map((_, k) => Math.max(...vs.map((v) => v[k]))); return b.map((x, k) => [1 / (8 + n[typeof c[k] === 'string' ? 1 : 0]++) + 1 / (8 + b.filter((y) => y > x).length), k]).sort((a, z) => z[0] - a[0]).slice(0, max).map((x) => x[1]); };
  const jobs = [...NEW.map(([g, lang, q, a]) => ({ fresh: 1, gold: [g], lang, q, ans: [a] })), ...T2];
  let i = 0;
  const one = async (r) => {
    try {
      let parts = r.parts, mean = '';
      if (r.fresh) {
        let rt = null; const why = [];
        for (let k = 0; k < 3 && !rt; k++) { rt = await thinkSmart(routeSmart(env, day, why), `New message: ${r.q}`); if (!rt) await new Promise((ok) => setTimeout(ok, 5000)); }
        const st = ((rt || {}).steps || [])[0] || {}; parts = st.find || []; mean = st.mean || '';
      }
      const ls = [search(r.q, 8), ...parts.map((p) => search(p, 4))], ids = [...new Set(Array.from({ length: 8 }, (_, k) => ls.map((l) => l[k])).flat().filter((x) => x != null))].slice(0, 16);
      let got = null, say = null;
      const AI2 = { run: async (m, b) => (b.text ? AI.run(m, b) : { response: JSON.stringify({ use: say.map((k) => k + 1) }) }) };
      await find(Object.assign(Object.create(env), { PICK: (x) => { got = got || x; throw new Error('kept'); } }), 'https://x', { q: r.q, parts, ids }).catch(() => {});
      if (!got) { console.log('NONE', r.q); return; }
      const { cands, max } = got, c = cands.map((d) => d.i), qw = new Set(W2([r.q, ...parts].join(' ')));
      const texts = cands.map((d) => { const head = norm(`${d.s} · ${d.c || ''} · ${d.h}${d.en ? ` (${d.en})` : ''}: `); return `${head} ${norm(peek(String(d.t), qw, Math.max(200, 420 - head.length)))}`; });
      const same = !r.fresh && r.c.join() === c.join();
      if (!r.fresh && !same) { console.log('MOVED', r.n); return; }
      const before = spent, use = r.fresh ? await best(env, r.q, parts, cands, max) : r.use, uNow = spent - before;
      const sq = r.fresh ? [await rank(r.q, texts)] : [r.sc[0]], sp = r.fresh ? await Promise.all(parts.map((p) => rank(p, texts))) : r.sc.slice(1);
      const b2 = spent, sj = parts.length ? await rank(parts.join('. '), texts) : null, uJ = spent - b2, sm = mean ? await rank(mean, texts) : null;
      const W = { now: use, max1: top([...sq, ...sp], max), mix: mix([...sq, ...sp], max, c), partsOnly: sp.length ? top(sp, max) : null, joined: sj && top([sj], max), joinedMix: sj && mix([sj], max, c), qJoined: sj && top([sq[0], sj], max), qJoinedMix: sj && mix([sq[0], sj], max, c), mean: sm && top([sm], max), meanMix: sm && mix([sm], max, c), qMean: sm && top([sq[0], sm], max) }, o = {};
      for (const [name, u] of Object.entries(W)) if (u) {
        say = u;
        const secs = await find(Object.assign(Object.create(env), { AI: AI2 }), 'https://x', { q: r.q, parts, ids }), ts = secs.map((d) => new Set(W2(`${d.h} ${d.en || ''} ${d.t}`)));
        o[name] = [r.gold.map((g) => +secs.some((d) => d.i === g)), r.ans.map((a) => { const w = [...new Set(W2(a))]; return +ts.some((x) => w.filter((y) => x.has(y)).length >= Math.ceil(w.length * (w.length > 3 ? 0.7 : 1))); }), secs.length];
      }
      console.log('FIN', JSON.stringify({ fresh: r.fresh || 0, lang: r.lang, gold: r.gold, in: r.gold.map((g) => +c.includes(g)), np: parts.length, uNow, uJ, tq: Math.max(...sq[0]), tp: Math.max(0, ...sp.flat()), tj: sj && Math.max(...sj), o }));
    } catch (e) { console.log('ERR', String(e && e.message).slice(0, 200)); }
  };
  await Promise.all([0, 1, 2].map(async () => { while (i < jobs.length && spent < CAP) await one(jobs[i++]); }));
  console.log('DONE', i, 'of', jobs.length, 'SPENT', Math.round(spent));
  stop(); process.exit();
}
