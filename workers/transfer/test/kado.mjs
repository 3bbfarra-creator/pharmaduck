// Kado before a student meets it (owner, 2026-12-29): its answers in full, to be read. In GitHub Actions, where its key is (exam.run)
const DB = { prepare: () => { const o = { bind: () => o, first: async () => ({ n: 1 }), run: async () => ({}), all: async () => ({ results: [] }) }; return o; }, batch: async () => [] };
globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
const net = globalThis.fetch; let said = '';
globalThis.fetch = async (u, o = {}) => { const r = await net(u, o); if (!/kado/.test(String(u))) return r; const t = await r.text(); said = `${r.status} ${t.replace(/\s+/g, ' ').slice(0, r.ok ? 0 : 400)} ${(t.match(/"usage":\{[^}]*/) || [''])[0]}`; return new Response(t, { status: r.status, headers: r.headers }); };
if (!process.env.KADO_API_KEY) { console.log('no KADO_API_KEY in GitHub secrets'); process.exit(1); }
const D = await import('../src/duck.js'), env = { ...process.env, DB, U: { kind: 'dev' }, WHO: 'quackexam0000' }, day = new Date().toISOString().slice(0, 10);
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
];
for (const p of [0, 3, 6]) await Promise.all(Q.slice(p, p + 3).map(async ([src, q]) => { const r = await D.evalOne(env, day, 'kado', `المقاطع:\n${src}\n\nالسؤال: ${q}`); console.log(`\n### ${q}\n${r.a || r.err + ' ' + (r.msg || '')}\n(${r.ms || 0} ms · ${said})`); }));
process.exit();
