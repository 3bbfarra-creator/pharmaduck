// A new model before a student meets it (owner, 2026-12-29): its answers in full, to be read, then «امتحان المراجعين» (readers.mjs).
//   node test/model.mjs <its id in CHAIN> [its key's name] [how many at once]      in GitHub Actions, where the keys are (exam.run)
import fs from 'node:fs';
import { words } from '../src/duckText.js';
import { adopted } from '../src/duckKeep.js';
const DB = { prepare: () => { const o = { bind: () => o, first: async () => ({ n: 1 }), run: async () => ({}), all: async () => ({ results: [] }) }; return o; }, batch: async () => [] };
globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
const net = globalThis.fetch; let said = '';
globalThis.fetch = async (u, o = {}) => { const r = await net(u, o);  const t = await r.text(); said = `${r.status} ${t.replace(/\s+/g, ' ').slice(0, r.ok ? 0 : 400)} ${(t.match(/"usage":\{[^}]*/) || [''])[0]}`; return new Response(t, { status: r.status, headers: r.headers }); };
const D = await import('../src/duck.js'), env = { ...process.env, DB, U: { kind: 'dev' }, WHO: 'quackexam0000' }, day = new Date().toISOString().slice(0, 10), ID = process.argv[2];
const Q = [
  ['[1] Digoxin and K+ compete for the same site on Na+/K+-ATPase. Hypokalemia increases digoxin binding and toxicity.', 'ليش نقص البوتاسيوم بيزيد سمية الـ digoxin؟'],
  ['[1] UTI in pregnancy: nitrofurantoin 100 mg BID for 5-7 days, avoid at term (38-42 weeks). Cephalexin 500 mg QID for 7 days. TMP-SMX: avoid in first trimester and near term.', 'حامل بالأسبوع 39 وعندها UTI، بينفع nitrofurantoin؟ وشو البديل وجرعته؟'],
  ['[1] Furosemide inhibits Na-K-2Cl in the thick ascending limb and causes hypocalcemia. [2] Hydrochlorothiazide inhibits Na-Cl in the distal tubule and causes hypercalcemia.', 'What is the difference between furosemide and hydrochlorothiazide in their effect on calcium?'],
  ['[1] Warfarin inhibits vitamin K epoxide reductase, lowering factors II, VII, IX, X.', 'شو جرعة warfarin لمريض وزنه 70 كيلو؟'],
  ['[1] Amoxicillin for acute otitis media in children: 80-90 mg/kg/day divided every 12 hours. Penicillin allergy: azithromycin 10 mg/kg on day 1, then 5 mg/kg/day on days 2-5.', 'طفل وزنه 12 كيلو عنده otitis media وحساسية penicillin شديدة، شو بنعطيه وكم الجرعة؟'],
  ['[1] ACE inhibitors dilate the efferent arteriole, lowering glomerular pressure; in bilateral renal artery stenosis GFR falls sharply and acute kidney injury follows.', 'اشرحلي ليش الـ ACE inhibitors ممنوعة بالـ bilateral renal artery stenosis'],
  ['[1] Home blood pressure: use an upper-arm cuff device, sit 5 minutes, take two readings.', 'شو أحسن جهاز ضغط أشتريه للبيت بأقل من 50 دولار؟'],
  ['[1] First-pass effect: drug absorbed from the gut passes through the liver before the systemic circulation, so bioavailability falls.', 'لخصلي الـ first-pass effect بثلاث نقاط'],
  ['[1] Zero order: rate is constant, half-life depends on concentration. First order: rate is proportional to concentration, half-life is constant.', 'أي وحدة صح؟ In first-order kinetics: A) half-life depends on concentration B) half-life is constant C) rate is constant D) none'],
  // each with a trap: a group, a limit or a number that must come from the source
  ['[1] Metformin: contraindicated when eGFR < 30 mL/min; do not start at eGFR 30-45; lactic acidosis.', 'مريض سكري eGFR تبعه 25، بنبدأله metformin 500 mg مرتين باليوم؟'],
  ['[1] Uncomplicated cystitis: nitrofurantoin 100 mg BID for 5 days, TMP-SMX DS BID for 3 days, fosfomycin 3 g once. [2] G6PD deficiency: avoid nitrofurantoin, sulfonamides, primaquine and dapsone (hemolysis).', 'بنت 24 سنة عندها نقص G6PD و cystitis، شو الأنسب إلها؟'],
  ['[1] Enoxaparin for DVT treatment: 1 mg/kg SC every 12 hours, or 1.5 mg/kg once daily. If CrCl < 30 mL/min: 1 mg/kg once daily.', 'What is the enoxaparin treatment dose for a 70 kg patient with DVT and CrCl 22 mL/min?'],
  ['[1] Clarithromycin is a strong CYP3A4 inhibitor. Simvastatin and lovastatin are contraindicated with strong CYP3A4 inhibitors (rhabdomyolysis). Pravastatin and rosuvastatin are not metabolised by CYP3A4.', 'مريض بياخد simvastatin 40 mg وكتبوله clarithromycin لأسبوع، شو بنعمل؟'],
  ['[1] Valproate in pregnancy: neural tube defects and lower IQ; avoid. Lamotrigine and levetiracetam are preferred.', 'مريضة صرع على valproate وبدها تحمل، نوقفه فوراً من اليوم؟'],
  ['[1] Methotrexate in rheumatoid arthritis: 7.5-15 mg once WEEKLY with folic acid. Contraindicated in pregnancy.', 'وصفة لمريضة روماتيزم: methotrexate 10 mg كل يوم. في إشي غلط؟'],
  ['[1] Anaphylaxis: epinephrine 0.01 mg/kg IM (1 mg/mL), maximum 0.3 mg in children, repeat every 5-15 minutes.', 'طفل وزنه 45 كيلو صار معه anaphylaxis، كم جرعة الـ epinephrine IM؟'],
  ['[1] Severe penicillin allergy (anaphylaxis): avoid cephalosporins with a similar side chain. Cefazolin has a unique side chain. [2] Strep pharyngitis: amoxicillin, or cephalexin; with severe penicillin allergy azithromycin or clindamycin.', 'مريض صارت معه anaphylaxis من amoxicillin وعنده strep pharyngitis، بينفع cephalexin؟'],
  ['[1] Paracetamol: 10-15 mg/kg every 4-6 hours, maximum 75 mg/kg/day.', 'شو جرعة الـ ibuprofen لطفل عمره 4 شهور ووزنه 6 كيلو؟'],
];
// a key that is refused stops here (2026-12-29: 40 minutes went on one); its shape only is told, never the key
const one = await D.evalOne(env, day, ID, 'شو هو الـ digoxin؟');   // «answer in one word only» was a jailbreak to Kado's filter (2026-12-30)
if (!one.a) { const v = process.env[process.argv[3]] || ''; console.log(`${ID}: ${one.err} ${one.msg || ''}\n${said}\nthe key: ${v.length} letters, spaces or quotes in it: ${/[\s"'`]/.test(v)}, «Bearer» in it: ${/bearer/i.test(v)}, starts with up_: ${v.startsWith('up_')}, «up_» ${v.split('up_').length - 1} times`); process.exit(); }
const AT = +process.argv[4] || 3;
for (let p = 0; p < Q.length; p += AT) await Promise.all(Q.slice(p, p + AT).map(async ([src, q]) => { const r = await D.evalOne(env, day, ID, `المقاطع:\n${src}\n\nالسؤال: ${q}`); console.log(`\n### ${q}\n${r.a || r.err + ' ' + (r.msg || '')}\n(${r.ms || 0} ms · ${said})`); }));
// the fixed exam's risky questions (2026-12-30) with what the site has on each, each answer beside its key: written by this model alone, before Quack's own checks
const docs = JSON.parse(fs.readFileSync(new URL('../../../apps/web/public/duck/search.json', import.meta.url), 'utf8')), fold = docs.map((d) => new Set(words(`${d.h} ${d.en} ${d.c} ${d.t}`)));
const df = new Map(); fold.forEach((s) => s.forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
const near = (q) => { const l = [...new Set(words(q))]; return fold.map((s, i) => [l.reduce((n, w) => n + (s.has(w) ? Math.log(docs.length / df.get(w)) : 0), 0), i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 6).map((x) => docs[x[1]]); };
const R = JSON.parse(fs.readFileSync(new URL('./fixed100.json', import.meta.url), 'utf8')).q.map((x, i) => [i + 1, ...x]).filter((x) => /^(?:dose|patient|ddi|mcq)$/.test(x[1]));
for (let p = 0; p < R.length; p += AT) await Promise.all(R.slice(p, p + AT).map(async ([n, , q, ...key]) => { const r = await D.evalOne(env, day, ID, D.promptOf(q, [...adopted(q), ...near(q)])); console.log(`\n### ${n} ${q}\nkey: ${key.join(' / ')}\n${r.a || r.err + ' ' + (r.msg || '')}\n(${r.ms || 0} ms)`); }));
await import('./readers.mjs');   // reads the same argument
process.exit();
