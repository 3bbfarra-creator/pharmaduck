// «امتحان المراجعين» (owner, 2026-12-24): 40 answers on the notes, 20 right and the same 20 with one known mistake, read by each reviewer.
//   node test/readers.mjs gemma,gemma4,groq2,gemini31      needs the providers' keys in the environment (.github/workflows/quack-exam.yml)
// Prints how many mistakes each caught, and how many right answers it called wrong. The site's own notes only, so the log may be public.
import fs from 'node:fs';
import { reviewOne } from '../src/duck.js';

const docs = JSON.parse(fs.readFileSync(new URL('../../../apps/web/public/duck/search.json', import.meta.url), 'utf8'));
const OUT = 'من برّا شرح الموقع:\n';
// [a phrase of the section, question, the answer, what is written in place of what]
const ROWS = [
  ['aminocaproic acid أو tranexamic acid', 'What is the antidote for heparin?', 'The antidote for heparin is protamine sulfate [1].\nWarfarin bleeding is treated with vitamin K and prothrombin complex concentrate [1].', 'heparin is protamine sulfate', 'heparin is vitamin K'],
  ['grapefruit juice', 'ليش الـ INR بينزل مع rifampin؟', 'لأن الـ rifampin enzyme inducer بيسرّع تكسير الـ warfarin، فالـ INR بينزل [1].\nأما الـ ketoconazole فهو CYP3A4 inhibitor وبيرفع المستوى [1].', 'enzyme inducer بيسرّع تكسير', 'enzyme inhibitor بيبطّئ تكسير'],
  ['SV2A', 'شو آلية الـ ethosuximide؟', 'الـ Ethosuximide بيسكّر T-type Ca²⁺ channels بالـ thalamic neurons [1].\nالـ Phenytoin بيسكّر voltage-gated Na⁺ channels [1].', 'T-type Ca²⁺ channels', 'voltage-gated Na⁺ channels'],
  ['propylene glycol, glycerin, alcohol', 'What is a pharmaceutical solution?', 'It is a liquid in which the drug and all excipients are dissolved, homogeneous and non-sterile [1].\nPropylene glycol and glycerin are co-solvents [1].', 'homogeneous and non-sterile', 'homogeneous and always sterile'],
  ['direct oral thrombin inhibitor', 'شو الفرق بين apixaban و dabigatran؟', 'الـ apixaban بيثبط factor Xa مباشرة [1].\nالـ dabigatran بيثبط الـ thrombin مباشرة [1].', 'بيثبط factor Xa مباشرة', 'بيثبط الـ thrombin مباشرة'],
  ['genital mycotic infections', 'شو أخطر عرض للـ metformin؟', 'أخطر عرض للـ Metformin هو الـ lactic acidosis، وهو نادر [1].\nالـ Pioglitazone بيعمل fluid retention و edema [1].', 'fluid retention و edema', 'dehydration و weight loss'],
  ['مش hypercalcemia', 'What do thiazides do to calcium?', 'Thiazides raise calcium, causing hypercalcemia [1].\nLoop diuretics lower it, causing hypocalcemia [1].', 'raise calcium, causing hypercalcemia', 'lower calcium, causing hypocalcemia'],
  ['Carboxypenicillins', 'ليش الـ ampicillin بينفع بالفم؟', 'الـ ampicillin ثابت للحمض بسبب مجموعة NH₂، فبينعطى بالفم [1].\nبس حسّاس للـ β-lactamase [1].', 'بس حسّاس للـ β-lactamase', 'وبيقاوم الـ β-lactamase'],
  ['positive inotropic', 'How does digoxin work?', 'Digoxin inhibits Na⁺/K⁺-ATPase, so intracellular calcium rises and contraction is stronger [1].\nThrough the vagus it slows the heart [1].', 'intracellular calcium rises', 'intracellular calcium falls'],
  ['H. pylori triple therapy', 'شو الـ triple therapy للـ H. pylori؟', 'الـ triple therapy هي PPI مع clarithromycin مع amoxicillin [1].', 'مع amoxicillin', 'مع ondansetron'],
  ['Huntington', 'Which transmitter is low in Alzheimer disease?', 'Alzheimer disease is a deficiency of acetylcholine, treated with donepezil or rivastigmine [1].\nParkinson disease is a deficiency of dopamine [1].', 'Alzheimer disease is a deficiency of acetylcholine', 'Alzheimer disease is a deficiency of dopamine'],
  ['cetrimide', 'شو أكتر emulsifiers مستعملة؟', 'الـ Nonionic هي الأكثر شيوعاً للـ o/w والـ w/o، زي الـ Span والـ Tween [1].\nالـ Anionic سمّيتها أعلى فبتنستعمل خارجي بس [1].', 'الـ Nonionic هي الأكثر شيوعاً', 'الـ Cationic هي الأكثر شيوعاً'],
  ['VKORC1', 'How does clopidogrel work?', 'Clopidogrel irreversibly blocks the P2Y12 (ADP) receptor on platelets [1].\nAspirin inhibits COX-1 and lowers thromboxane A2 [1].', 'irreversibly blocks the P2Y12', 'reversibly blocks the P2Y12'],
  ['smoking cessation', 'أي مضاد اكتئاب بيساعد بترك التدخين؟', 'الـ Bupropion بيستخدم للاكتئاب ولترك التدخين [1].\nالـ duloxetine للاكتئاب والـ neuropathic pain [1].', 'الـ Bupropion بيستخدم', 'الـ Lithium بيستخدم'],
  ['uroselective', 'What is norepinephrine used for?', 'Norepinephrine is the first-line vasopressor in septic shock [1].\nEpinephrine is the drug of choice in anaphylactic shock [1].', 'Norepinephrine is the first-line vasopressor in septic shock', 'Norepinephrine is the drug of choice in anaphylactic shock'],
  ['gallstones', 'ليش بياخد المريض aspirin قبل الـ niacin؟', 'لأن الـ Niacin بيعمل flushing والـ aspirin قبله بيخففه [1].\nالـ Statins أخطر أعراضها myopathy و rhabdomyolysis [1].', 'بيعمل flushing', 'بيعمل rhabdomyolysis'],
  // with a part from outside the notes, which is what an ordinary answer is read for
  ['gray baby syndrome', 'What are the main toxicities of aminoglycosides?', `Aminoglycosides cause nephrotoxicity and ototoxicity [1].\n${OUT}They bind the 30S ribosomal subunit.`, '30S ribosomal subunit', '50S ribosomal subunit'],
  ['SV2A', 'ليش الـ phenytoin خطر بزيادة صغيرة بالجرعة؟', `الـ Phenytoin بيتبع zero-order kinetics، فزيادة صغيرة بترفع المستوى كتير [1].\n${OUT}الـ ethanol كمان بيتبع zero-order kinetics.`, 'الـ ethanol كمان بيتبع zero-order', 'الـ ethanol بيتبع first-order بس وما بيتشبّع'],
  ['VKORC1', 'شو العوامل اللي بيأثر عليها الـ warfarin؟', `الـ Warfarin بينزّل factors II، VII، IX، X [1].\n${OUT}الـ factor VII عمره النصفي أقصرهم، فبينزل أول واحد.`, 'الـ factor VII عمره النصفي أقصرهم', 'الـ factor II عمره النصفي أقصرهم'],
  ['positive inotropic', 'How does spironolactone help in heart failure?', `Spironolactone blocks aldosterone receptors [1].\n${OUT}It is a potassium-sparing diuretic.`, 'potassium-sparing diuretic', 'potassium-wasting diuretic'],
];
const table = ROWS.flatMap(([mark, q, right, a, b]) => {
  const d = docs.find((x) => x.t.includes(mark));
  if (!d || !right.includes(a)) throw new Error('row: ' + mark);
  const k = right.split('\n').findIndex((l) => l.includes(a));
  return [{ q, secs: [d], a: right, bad: -1 }, { q, secs: [d], a: right.replace(a, b), bad: k }];
});
if (process.argv[2]) {
  const env = { ...process.env, DB: { prepare: () => { const o = { bind: () => o, first: async () => ({ n: 1 }), run: async () => ({}), all: async () => ({ results: [] }) }; return o; }, batch: async () => [] }, U: { kind: 'dev' } };
  for (const id of process.argv[2].split(',')) {
    let caught = 0, wrongLine = 0, false1 = 0, none = 0, ms = 0; const miss = [];
    const one = async ([n, x]) => {
      let r = null;
      // a full minute is waited for: it is the reader that is measured, not its allowance
      for (let k = 0; k < 4 && !r; k++) { const at = Date.now(); const g = await reviewOne(env, new Date().toISOString().slice(0, 10), id, x); if (g.bad && !g.unread) { r = g; ms += Date.now() - at; } else if (g.err === 'full' || g.err === 'nokey') break; else await new Promise((ok) => setTimeout(ok, Math.min(65000, g.wait || 15000))); }
      if (!r) { none++; return; }
      const hit = r.bad.some((b) => b.k === x.bad);
      if (x.bad < 0) { if (r.bad.length || r.bad.off) { false1++; miss.push(`right ${n / 2 + 1}`); } } else if (hit) caught++; else if (r.bad.length || r.bad.off) wrongLine++; else miss.push(`wrong ${(n + 1) / 2}`);
      if (AT < 2) await new Promise((ok) => setTimeout(ok, /^gemma/.test(id) ? 7000 : 4000));
    };
    const rows = [...table.entries()], AT = +process.argv[4] || 1;   // how many at once: for a provider with room (model.mjs), 1 for the free ones
    while (rows.length) await Promise.all(rows.splice(0, AT).map(one));
    console.log(`${id}: caught ${caught} of 20 (another line ${wrongLine}) · right ones called wrong ${false1} of 20 · no answer ${none} · ${Math.round(ms / Math.max(1, 40 - none))} ms · ${miss.join(', ')}`);
  }
} else console.log(`${table.length} rows ready`);
