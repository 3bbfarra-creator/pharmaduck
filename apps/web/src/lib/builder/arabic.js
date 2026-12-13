/* «ابني التحدي كامل» (owner, 2026-12-13): the Arabic a section needs, with no AI.
   1. The glossary (public/builder/glossary.json, made by scripts/pack-builder.py from the site's own challenges and scenes):
      a section's English title → the Arabic title the site already uses for it.
   2. What developers corrected before (/dc/dict on the server): every Arabic title a developer writes over a suggestion is
      learned for every challenge after it (learn()).
   3. Neither: the English is written in Arabic letters by rules (translit), the site's rule for medical terms
      («hepatotoxicity» → «هيباتوتوكسيسيتي»), and the section goes on the developer's list to look at.
   «الفكرة» comes from a template by what the section holds (ideaFor). */
import { dictGet, dictLearn } from '@/lib/devchal';

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
export const enKey = (en) => norm(String(en == null ? '' : en).replace(/^[\s*•▪●◦·\-–—>»✓✔■□◆◇○❖➢➤→]+/, '')).toLowerCase()
  .replace(/\s*[(\[]?\s*(cont(inued|'?d)?\.?|\d+\s*\/\s*\d+|part\s*\d+)\s*[)\]]?\s*$/i, '')
  .replace(/[:–—\-\s]+$/, '').trim();

/* ---------- 1 + 2. the glossary and what was learned ---------- */
let G = null;
export async function loadGlossary() {
  if (G) return G;
  const [base, learned] = await Promise.all([
    fetch('/builder/glossary.json?v=20261213a').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    dictGet().catch(() => ({})),
  ]);
  G = { titles: (base && base.titles) || {}, words: (base && base.words) || {}, learned: learned || {} };
  return G;
}
// the server keeps what developers corrected; the next lookups see it at once
export async function learn(pairs) {
  const p = pairs.filter(([en, ar]) => enKey(en) && /[؀-ۿ]/.test(ar)).map(([en, ar]) => [enKey(en), norm(ar)]);
  if (!p.length) return;
  if (G) p.forEach(([k, v]) => { G.learned[k] = v; });
  await dictLearn(p);
}

const look = (g, k) => g.learned[k] || g.titles[k] || g.words[k] || '';
// → { h, src: 'learned' | 'dict' | 'words' | 'translit' }
export function arTitle(en, g = G) {
  const k = enKey(en);
  if (!k || !g) return { h: '', src: '' };
  if (g.learned[k]) return { h: g.learned[k], src: 'learned' };
  const hit = g.titles[k] || g.words[k];
  if (hit) return { h: hit, src: 'dict' };
  // «A, B and C»: every part known → «أ وب وج»
  const parts = k.split(/\s*(?:,|&|\/|\band\b|\+)\s*/).map((x) => x.trim()).filter(Boolean);
  if (parts.length > 1) {
    const ar = parts.map((x) => look(g, x) || look(g, x.replace(/s$/, '')));
    if (ar.every(Boolean)) return { h: ar.map((x, i) => (i ? 'و' + x : x)).join(' '), src: 'dict' };
  }
  const sing = k.replace(/ies$/, 'y').replace(/s$/, '');
  if (sing !== k && look(g, sing)) return { h: look(g, sing), src: 'dict' };
  const w = byWords(k, g);
  if (w) return { h: w, src: 'words' };
  return { h: translitPhrase(norm(String(en).replace(/^[\s*•▪●◦·\-–—>»✓✔■□◆◇○❖➢➤→]+/, ''))), src: 'translit' };
}

/* ---------- 2b. word by word, when most of the title's words are known ----------
   English puts the modifier first, Arabic last: «hepatic metabolism» → «الأيض الكبدي», «drug metabolism» → «أيض الدواء»,
   «A of B» keeps its order: «mechanism of action» → «آلية العمل». An unknown word is written in Arabic letters.
   Such a title is marked 'words' and goes on the developer's list to look at. «+» marks an adjective. */
const CORE = {
  drug: 'الدواء', drugs: 'الأدوية', metabolism: 'الأيض', absorption: 'الامتصاص', distribution: 'التوزيع', excretion: 'الإخراج', elimination: 'الإطراح',
  toxicity: 'السمّية', poisoning: 'التسمّم', antidote: 'الترياق', antidotes: 'الترياقات', mechanism: 'آلية', action: 'العمل', actions: 'الأعمال',
  effect: 'التأثير', effects: 'التأثيرات', adverse: '+الجانبية', side: '+الجانبية', interaction: 'التداخل', interactions: 'التداخلات',
  dose: 'الجرعة', dosing: 'الجرعات', treatment: 'العلاج', therapy: 'العلاج', management: 'التعامل', diagnosis: 'التشخيص', symptoms: 'الأعراض',
  signs: 'العلامات', causes: 'الأسباب', cause: 'السبب', types: 'الأنواع', type: 'النوع', classification: 'التصنيف', introduction: 'مقدمة', overview: 'نظرة عامة',
  summary: 'ملخص', definition: 'التعريف', definitions: 'التعريفات', steps: 'خطوات', step: 'خطوة', phase: 'المرحلة', phases: 'المراحل', stage: 'المرحلة', stages: 'المراحل',
  transport: 'النقل', cell: 'الخلية', cells: 'الخلايا', membrane: 'الغشاء', blood: 'الدم', heart: 'القلب', liver: 'الكبد', kidney: 'الكلية', kidneys: 'الكلى',
  lung: 'الرئة', lungs: 'الرئتين', brain: 'الدماغ', nerve: 'العصب', nerves: 'الأعصاب', muscle: 'العضلة', bone: 'العظم', stomach: 'المعدة', skin: 'الجلد',
  acute: '+الحاد', chronic: '+المزمن', hepatic: '+الكبدي', renal: '+الكلوي', cardiac: '+القلبي', pulmonary: '+الرئوي', oral: '+الفموي', clinical: '+السريري',
  receptor: 'المستقبل', receptors: 'المستقبلات', enzyme: 'الإنزيم', enzymes: 'الإنزيمات', inhibitor: 'مثبّط', inhibitors: 'مثبّطات', agonist: 'محفّز', agonists: 'المحفّزات',
  antagonist: 'حاصر', antagonists: 'الحاصرات', blocker: 'حاصر', blockers: 'حاصرات', infection: 'العدوى', infections: 'العدوى', disease: 'المرض', diseases: 'الأمراض',
  disorder: 'الاضطراب', disorders: 'الاضطرابات', pathophysiology: 'فسيولوجية المرض', pharmacology: 'علم الأدوية', principles: 'مبادئ', principle: 'مبدأ',
  general: '+العامة', basic: '+الأساسية', specific: '+المحددة', common: '+الشائعة', natural: '+الطبيعية', medicinal: '+الطبية', plant: 'النبات', plants: 'النباتات',
  source: 'المصدر', sources: 'المصادر', structure: 'التركيب', function: 'الوظيفة', functions: 'الوظائف', regulation: 'التنظيم', control: 'التحكم', test: 'الفحص', tests: 'الفحوصات',
  pregnancy: 'الحمل', children: 'الأطفال', elderly: 'كبار السن', patient: 'المريض', patients: 'المرضى', water: 'الماء', acid: 'الحمض', base: 'القاعدة', pressure: 'الضغط',
  // everyday words of lecture titles (owner, 2026-12-13: «فاكتورس إنفلونسينغ»، «رات الدواء» were written in letters)
  factor: 'العامل', factors: 'العوامل', influencing: '+المؤثرة', affecting: '+المؤثرة', rate: 'معدّل', rates: 'معدّلات', example: 'مثال', examples: 'أمثلة',
  reaction: 'التفاعل', reactions: 'التفاعلات', administration: 'الإعطاء', route: 'الطريق', routes: 'طرق', intramuscular: '+العضلي', intravenous: '+الوريدي',
  subcutaneous: '+تحت الجلد', topical: '+الموضعي', parenteral: '+الحقني', rectal: '+الشرجي', nasal: '+الأنفي', ocular: '+العيني', transdermal: '+عبر الجلد',
  surface: 'السطح', active: '+الفعّالة', agent: 'المادة', agents: 'المواد', addition: 'الإضافة', additive: 'المادة المضافة', additives: 'المواد المضافة',
  release: 'التحرّر', dissolution: 'الذوبان', solubility: 'الذوبانية', stability: 'الثباتية', formulation: 'التركيبة', formulations: 'التركيبات',
  dosage: 'الجرعة', form: 'الشكل', forms: 'الأشكال', tablet: 'الأقراص', tablets: 'الأقراص', capsule: 'الكبسولات', capsules: 'الكبسولات',
  solution: 'المحلول', solutions: 'المحاليل', suspension: 'المعلّق', suspensions: 'المعلّقات', emulsion: 'المستحلب', emulsions: 'المستحلبات',
  ointment: 'المرهم', ointments: 'المراهم', cream: 'الكريم', creams: 'الكريمات', powder: 'المسحوق', powders: 'المساحيق', injection: 'الحقن', injections: 'الحقن',
  preparation: 'التحضير', preparations: 'المستحضرات', method: 'الطريقة', methods: 'الطرق', property: 'الخاصية', properties: 'الخصائص', physical: '+الفيزيائية',
  chemical: '+الكيميائية', biological: '+الحيوية', physiological: '+الفسيولوجية', size: 'الحجم', particle: 'الجسيم', particles: 'الجسيمات',
  concentration: 'التركيز', level: 'المستوى', levels: 'المستويات', plasma: 'البلازما', protein: 'البروتين', proteins: 'البروتينات', binding: 'الارتباط',
  bioavailability: 'التوافر الحيوي', clearance: 'التصفية', volume: 'الحجم', half: 'نصف', life: 'العمر', time: 'الزمن', onset: 'بداية المفعول', duration: 'المدة',
  model: 'النموذج', models: 'النماذج', equation: 'المعادلة', equations: 'المعادلات', calculation: 'الحساب', calculations: 'الحسابات', unit: 'الوحدة', units: 'الوحدات',
  role: 'الدور', importance: 'الأهمية', use: 'الاستعمال', uses: 'الاستعمالات', application: 'التطبيق', applications: 'التطبيقات', advantages: 'المزايا', advantage: 'الميزة',
  disadvantages: 'العيوب', disadvantage: 'العيب', limitations: 'القيود', problems: 'المشاكل', problem: 'المشكلة', case: 'الحالة', cases: 'الحالات',
  study: 'الدراسة', studies: 'الدراسات', review: 'مراجعة', revision: 'مراجعة', question: 'سؤال', questions: 'أسئلة', answer: 'الجواب', practice: 'تدريب',
  history: 'التاريخ', background: 'خلفية', conclusion: 'الخلاصة', conclusions: 'الخلاصة', key: '+الأساسية', main: '+الرئيسية', major: '+الرئيسية', minor: '+الثانوية',
  new: '+الجديدة', other: '+الأخرى', different: '+المختلفة', important: '+المهمة', special: '+الخاصة', change: 'التغيّر', changes: 'التغيّرات',
  increase: 'الزيادة', decrease: 'النقص', loss: 'الفقدان', formation: 'التكوين', synthesis: 'التخليق', production: 'الإنتاج', storage: 'التخزين', packaging: 'التعبئة',
  quality: 'الجودة', assurance: 'الضمان', analysis: 'التحليل', identification: 'التعرّف', extraction: 'الاستخلاص', isolation: 'العزل', purification: 'التنقية',
  constituents: 'المكوّنات', constituent: 'المكوّن', compound: 'المركّب', compounds: 'المركّبات', glycosides: 'الغليكوسيدات', alkaloids: 'القلويدات', alkaloid: 'القلويد',
  oils: 'الزيوت', oil: 'الزيت', volatile: '+الطيّارة', fixed: '+الثابتة', resins: 'الراتنجات', tannins: 'التانينات', flavonoids: 'الفلافونويدات', crude: '+الخام',
  medicine: 'الدواء', medicines: 'الأدوية', medication: 'الدواء', medications: 'الأدوية', product: 'المنتج', products: 'المنتجات', insulin: 'الإنسولين',
  hormone: 'الهرمون', hormones: 'الهرمونات', vitamin: 'الفيتامين', vitamins: 'الفيتامينات', antibiotic: 'المضاد الحيوي', antibiotics: 'المضادات الحيوية',
  pain: 'الألم', fever: 'الحرارة', inflammation: 'الالتهاب', allergy: 'الحساسية', cancer: 'السرطان', diabetes: 'السكري', hypertension: 'ارتفاع الضغط',
  body: 'الجسم', tissue: 'النسيج', tissues: 'الأنسجة', organ: 'العضو', organs: 'الأعضاء', system: 'الجهاز', systems: 'الأجهزة', nervous: '+العصبي', immune: '+المناعي',
  central: '+المركزي', peripheral: '+الطرفي', autonomic: '+الذاتي', human: '+البشري', normal: '+الطبيعي', abnormal: '+غير الطبيعي', high: '+العالي', low: '+المنخفض',
  first: '+الأول', second: '+الثاني', third: '+الثالث', final: '+النهائي', total: '+الكلي', free: '+الحر', direct: '+المباشر', indirect: '+غير المباشر',
  enhancement: 'التحسين', permeation: 'النفاذ', penetration: 'الاختراق', delivery: 'التوصيل', targeting: 'الاستهداف', barrier: 'الحاجز', barriers: 'الحواجز',
  pharmaceutical: '+الصيدلانية', pharmaceutics: 'الصيدلانيات', sciences: 'العلوم', science: 'العلم',
  excipient: 'السواغ', excipients: 'السواغات', vehicle: 'الحامل', vehicles: 'الحوامل', ph: 'الـ pH', temperature: 'الحرارة', light: 'الضوء', oxygen: 'الأكسجين',
};
const STOPW = /^(the|a|an|and|its|their|some|will|be|is|are)$/;
// «phase II», «type 1»: one word with its own Arabic
const ORD = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة'];
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5 };
const NUMBERED = { phase: 'المرحلة', stage: 'المرحلة', type: 'النوع', class: 'الصنف', part: 'الجزء', generation: 'الجيل', grade: 'الدرجة', lecture: 'المحاضرة', chapter: 'الشابتر' };
const MASC = /^(type|class|part|generation|chapter)$/;
const ORD_M = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];
// words that join two parts of a title, with their Arabic (an empty one is «idafa»: «rate of release» → «معدّل التحرّر»)
const JOIN = { of: '', to: 'إلى', usedin: 'المستعملة في', usedfor: 'المستعملة في', in: 'في', on: 'على', for: 'لـ', with: 'مع', during: 'خلال', after: 'بعد', before: 'قبل', by: 'عن طريق', through: 'عبر', influencing: 'المؤثرة على', affecting: 'المؤثرة على', vs: 'مقابل', versus: 'مقابل' };
const lookW = (g, w) => {
  if (/^#/.test(w)) return w.slice(1);
  return CORE[w] || look(g, w) || (w.length > 4 && (CORE[w.replace(/s$/, '')] || look(g, w.replace(/s$/, '')))) || '';
};
function byWords(k, g) {
  // «phase ii» → one known word
  const k2 = k.replace(/\bused\s+(in|for)\b/g, 'used$1').replace(/\bsurface[\s-]+active\s+agents?\b|\bsurfactants?\b/g, (m) => (/s$/.test(m) ? '#المواد_الفعّالة_سطحياً' : '#المادة_الفعّالة_سطحياً')).replace(/\b(phase|stage|type|class|part|generation|grade|lecture|chapter)\s+(i{1,3}|iv|v|[1-5])\b/g, (m, w, n) => {
    const i = ROMAN[n] || +n;
    return `#${NUMBERED[w]}_${(MASC.test(w) ? ORD_M : ORD)[i] || n}`;
  });
  const toks = k2.split(/\s+/).filter(Boolean);
  const segs = [[]], joins = [];
  toks.forEach((w) => {
    if (w in JOIN && segs[segs.length - 1].length) { joins.push(JOIN[w]); segs.push([]); return; }
    if (STOPW.test(w)) return;
    segs[segs.length - 1].push(w);
  });
  // «factors influencing»: a joining word at the end is said after
  let tail = '';
  if (!segs[segs.length - 1].length) { segs.pop(); tail = (joins.pop() || '').replace(/ على$/, ''); }
  const all = segs.flat();
  if (!all.length || all.length > 8) return '';
  const known = all.filter((w) => lookW(g, w) || /^[a-z]{1,2}\d*$/.test(w)).length;
  if (known < Math.max(1, Math.ceil(all.length / 3))) return '';
  const seg = (ws) => {
    const ar = ws.slice().reverse().map((w) => { const a = lookW(g, w); return (a ? a : /\d/.test(w) || w.length <= 3 ? w.toUpperCase() : translit(w)).replace(/_/g, ' '); });
    // a number at the end stays at the end: «sciences 1» → «العلوم 1»
    const num = [];
    while (ar.length > 1 && /^([0-9]+|I{1,3}|IV|V)$/.test(ar[0])) num.unshift(ar.shift());
    const adjs = ar.slice(1).every((x) => x.startsWith('+'));
    return [...ar.map((x, i) => { x = x.replace(/^\+/, ''); return !adjs && i < ar.length - 1 && !x.includes(' ') ? x.replace(/^ال/, '') : x; }), ...num].join(' ');
  };
  const out = segs.map(seg);
  let res = out[0];
  for (let i = 1; i < out.length; i += 1) {
    const j = joins[i - 1];
    if (j) { res = `${res} ${j === 'لـ' ? lam(out[i]) : `${j} ${out[i]}`}`; continue; }
    // «A of B»: one word → «معدّل الذوبان»; more → «الأيض الكبدي للأدوية»
    res = res.includes(' ') ? `${res} ${lam(out[i])}` : `${res.replace(/^ال/, '')} ${out[i]}`;
  }
  return `${res}${tail ? ` ${tail}` : ''}`.replace(/\s+/g, ' ').trim();
}
const lam = (x) => (/^ال/.test(x) ? `لل${x.slice(2)}` : `لـ${x}`);

/* ---------- 3. English in Arabic letters, by rules ---------- */
// longest first; each is [english letters, arabic]
const MULTI = [
  ['tion', 'شن'], ['sion', 'جن'], ['ough', 'و'], ['ph', 'ف'], ['th', 'ث'], ['sh', 'ش'], ['ch', 'ك'], ['gh', 'غ'], ['ck', 'ك'], ['kh', 'خ'],
  ['qu', 'كو'], ['ee', 'ي'], ['ea', 'ي'], ['ie', 'ي'], ['oo', 'و'], ['ou', 'و'], ['oa', 'و'], ['ai', 'اي'], ['ay', 'اي'], ['ei', 'اي'],
  ['ey', 'اي'], ['au', 'و'], ['aw', 'او'], ['ow', 'و'], ['oi', 'وي'], ['oy', 'وي'], ['ue', 'و'], ['ui', 'وي'], ['ia', 'يا'], ['io', 'يو'],
];
const ONE = { b: 'ب', d: 'د', f: 'ف', h: 'ه', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', p: 'ب', q: 'ك', r: 'ر', s: 'س', t: 'ت', v: 'ف', w: 'و', x: 'كس', z: 'ز', a: 'ا', e: 'ي', i: 'ي', o: 'و', u: 'و', y: 'ي' };
const VOW = /[aeiouy]/;
const START = { a: 'أ', e: 'إ', i: 'إ', o: 'أو', u: 'أو' };

export function translit(word) {
  let w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return String(word || '');
  w = w.replace(/([b-df-hj-np-tv-z])\1/g, '$1');                          // doubled consonants are said once
  if (w.length > 3 && /[^aeiou]e$/.test(w) && !/(ine|ide|ate|ase|ose|one|ole|ane)$/.test(w)) w = w.slice(0, -1);   // a silent final e
  let out = '', i = 0;
  while (i < w.length) {
    const c = w[i], next = w[i + 1] || '';
    if (i === 0 && START[c]) {                                            // a word that starts with a vowel
      const two = w.slice(0, 2);
      const lead = /^(au|ou|oo)$/.test(two) ? 'أو' : /^(ea|ee|ei)$/.test(two) ? 'إي' : /^(ai|ay)$/.test(two) ? 'أي' : '';
      if (lead) { out += lead; i += 2; continue; }
      out += START[c]; i += 1; continue;
    }
    const m = MULTI.find(([k]) => w.startsWith(k, i));
    if (m) { out += m[1]; i += m[0].length; continue; }
    if (c === 'c') { out += /[eiy]/.test(next) ? 'س' : 'ك'; i += 1; continue; }
    if (c === 'g') { out += /[eiy]/.test(next) ? 'ج' : 'غ'; i += 1; continue; }
    if (c === 'y' && i === 0) { out += 'ي'; i += 1; continue; }
    if (c === 'e' && i === w.length - 1) { i += 1; continue; }          // the final e of «-ine», «-ide», «-ate»: «كلورين»
    out += ONE[c] || '';
    i += 1;
  }
  // a short vowel between two consonants that ends up doubled (ي ي، و و) is said once
  return out.replace(/(ي)\1+/g, '$1').replace(/(و)\1+/g, '$1').replace(/(ا)\1+/g, '$1');
}
// a phrase: numbers, abbreviations in capitals (ATP, GFR) and short words stay as they are; the rest in Arabic letters
export function translitPhrase(en) {
  return norm(en).split(' ').map((w) => {
    const core = w.replace(/[^A-Za-z0-9-]/g, '');
    if (!core || /\d/.test(core) || /^[A-Z0-9-]{2,6}$/.test(core)) return core || w;
    if (/^(and|&)$/i.test(core)) return 'و';
    if (/^(of|the|in|on|a|an|to|for|with|by|vs)$/i.test(core)) return '';
    return core.split('-').map(translit).join('-');
  }).filter(Boolean).join(' ');
}

/* ---------- «الفكرة» from a template ---------- */
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trim() + '…' : s);
export function ideaFor(s) {
  const h = norm(s.h) || 'هالقسم';
  const by = (k) => s.blocks.find((b) => b.k === k);
  const vs = by('vs'), steps = by('steps'), flow = by('flow'), terms = by('terms');
  let t;
  if (vs && vs.th.length >= 3) t = `${h}: مقارنة بين ${vs.th.slice(1, 4).filter(Boolean).length} أنواع، والفرق بينهم بالجدول.`;
  else if (steps && steps.i.length >= 3) t = `${h} بتمشي على ${steps.i.length} خطوات ورا بعض.`;
  else if (flow) t = `${h}: سلسلة من ${flow.i.length} مراحل، كل وحدة بتأدّي للي بعدها.`;
  else if (terms && terms.i.length >= 2) t = `${h}: أهم ${terms.i.length} مصطلحات ومعنى كل واحد.`;
  else if (by('key')) t = `${h}: النقطة الأهم بالقسم مكتوبة بقالب «مهم».`;
  else t = `${h}: أهم النقاط من الشرائح ${s.sl || ''}.`.replace(/ \./, '.');
  return clip(t, 110);
}
