// What Quack does not take from a source, by the owner's decisions of 2026-12-23. The notes, the bank and the files stay as they are:
// this is read on the way to the models, so an answer, an exam, a deck and the code's own line all leave it out.
import { groupsOf, illsOf, speaksOf } from './duckGroup.js';
import { ar } from './duckFamily.js';

// library pages with a wrong fact on metformin: an exam's option read as one («incorrect: A. Weight gain is a common side effect») and
// a page that lists weight gain and «glycosis». [the file's id on Drive, the page as the library names it]
const PAGES = [['16DiIqivR_WnBjw5sHl8NQhZ5bA2oQoDs', 'ص 9'], ['11hAA80C3LT4cLvWkQal2q1edsQgApL3Q', 'ص 161–162']];
export const offPage = (d) => PAGES.some(([f, p]) => String(d.r).includes(f) && d.h === p);

// azithromycin is not offered for a pregnant woman's UTI
const AZI = /azithromycin|zithromax|أ?ا?زيثروما?يسين/i;
const forHer = (s) => speaksOf(s, ['preg']) && illsOf(s).includes(0);
// nitrofurantoin is not offered near the birth and then forbidden in the next line (owner, 2026-12-24): it is out from the start
const DUE = /(?<!\p{L})(?:ب|بال|ال)?(?:تاسع|شهر\p{L}* (?:ال)?(?:تاسع|اخير|9|٩))(?!\p{L})|تاسع شهر|(?:ninth|9th|last) month|9 months|اخر (?:ال)?(?:حمل|شهر)|ثلث (?:ال)?(?:اخير|ثالث)|(?:third|3rd|last|final) trimester|قر[يب]+\p{L}* .{0,14}(?:ولاد|تولد)|قرب\p{L}* (?:ال)?ولاد|(?:رح|بدها|موعد) (?:ت|ال)?ول[ا]?د|وجه (?:ولاد|ولد)|(?:near|at|close to|full|approaching)[- ]*(?:full )?term\b|(?:about|going|due) to (?:deliver|give birth)|\bin labou?r\b|(?<!\d)(?:3[6-9]|4[0-2]|٣[٦-٩]|٤[٠-٢])\s*(?:-|th|st|nd)?\s*(?:weeks?|wks?|w(?![a-z])|اسبوع|اسابيع)|(?:weeks?|اسبوع\p{L}*)\s*(?:ال)?(?:3[6-9]|4[0-2]|٣[٦-٩]|٤[٠-٢])(?!\d)/iu;
export const nearTerm = (asked) => speaksOf(asked, ['preg']) && DUE.test(ar(asked));
// aspirin is no option for a child (the notes: Reye's syndrome): it was offered for a boy of four, from «a painkiller free of aspirin» (2026-12-26)
const forChild = (asked, w) => /^(?:aspirin|acetylsalicylic)|أسبرين|اسبرين/i.test(w) && speaksOf(asked, ['child']) && !/kawasaki|كاواساكي|aspirin|[أا]سبرين/i.test(asked);
export const notForHer = (asked, w) => (AZI.test(w) && forHer(asked)) || (/nitrofur|macrobid|macrodantin/i.test(w) && nearTerm(asked)) || forChild(asked, w);
const OUT = new RegExp(`(?:\\s*(?:[،,/]|(?<![\\p{L}])(?:أو|او|or|and)(?![\\p{L}]))\\s*(?:and |or )?|(?<![\\p{L}])و(?:الـ?\\s*)?)?(?:${AZI.source})(?:\\s*\\([^)]*\\))?`, 'giu');
export function keep(d) {
  if (!AZI.test(d.t)) return d;
  const head = [d.c, d.ce, d.h, d.en].filter(Boolean).join(' '), lines = d.t.split('\n');
  // a slide says whom and what above the list
  const t = lines.map((l, i) => (AZI.test(l) && forHer([head, ...lines.slice(Math.max(0, i - 4), i + 1)].join('\n')) ? l.replace(OUT, '').replace(/([:：])\s*[،,]\s*/, '$1 ') : l)).join('\n');
  return t === d.t ? d : { ...d, t };
}

/* «What dose of metformin in CKD stage 4?» (2026-12-27): the notes forbid it in severe renal impairment, and three answers of four still gave
   the 500–1000 mg of one trial from the web. Said in code, from the section that says so; null when none here does */
const SEVERE = /stage\s*(?:4|5|iv\b|v\b)|(?:مرحله|المرحله|ستيج)\s*(?:ال)?(?:4|5|رابعه|خامسه)|\besrd\b|dialysis|end.stage|غسيل/i;
export function noMetformin(q, secs) {
  const s = ar(q), gfr = s.match(/(?:e?gfr|crcl|clearance)\D{0,20}(\d+(?:\.\d+)?)(?!\s*(?:-|–|to|ل))/i);
  if (!/metformin|glucophage|م[يى]تفورم[يى]ن|[جغ]لوكوفاج/i.test(s) || !(SEVERE.test(s) || (gfr && +gfr[1] < 30))) return null;
  const n = secs.findIndex((d) => /metformin/i.test(d.t) && /severe renal impairment[^]{0,250}lactic acidosis/i.test(d.t) && /contraindicat/i.test(d.t));
  if (n < 0) return null;
  return /[\u0600-\u06FF]/.test(q) ? `الـ Metformin ممنوع لهالمريض، فما إله جرعة: ضعف الكلى الشديد (severe renal impairment) من موانعه، لأنه بيطلع من الجسم عن طريق الكلى، فبيتراكم وممكن يعمل lactic acidosis [${n + 1}].`
    : `Metformin is contraindicated in this patient, so there is no dose to give: severe renal impairment is one of its contraindications, because the kidneys clear it, and it can accumulate and cause lactic acidosis [${n + 1}].`;
}

/* What the notes do not hold and the owner adopted after its sources were read (2026-12-26): a source of its own beside the notes, so every
   check of doses runs on it. The web gave 4 g, 3 g and 2 g for the same patient, by the page it happened to find */
const DIG = /digoxin|digitalis|lanoxin|cardiac glycoside|د[يى]جوكس[يى]ن|د[يى]ج[يى]تال/i, TOXIC = /toxic|poison|overdos|intoxic|تسم[ّ]?م|سم[ّ]?ي|جرع[ةه] (?:زا[يئ]د[ةه]|عالي[ةه])/i;
const digTox = (q) => DIG.test(q) && TOXIC.test(q);
const ADOPTED = [{ when: digTox, secs: [
  // a slide of year 3 gives KCl «even when K is normal» and says nothing of a high one (owner, 2026-12-28)
  { i: 'w-digk', k: 'web', s: 'European Journal of Emergency Medicine 2023 (consensus)', h: 'Digoxin toxicity: potassium (KCl) and digoxin immune Fab', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10599802/', t: 'Digoxin toxicity and potassium: additional potassium (KCl) is for severe hypokalaemia (serum potassium below 2.5 mmol/L), with potassium levels carefully monitored to avoid rebound hyperkalaemia. Hyperkalaemia is an indicator of disease severity, particularly in acute digoxin toxicity. Serum potassium above 6.5 mmol/L is a sign of life-threatening toxicity that requires immediate treatment with digoxin immune Fab. Mild-to-moderate hyperkalaemia should resolve after digoxin immune Fab without additional measures.' }] }, { when: (q) => /paracetamol|acetaminophen|tylenol|panadol|acamol|باراسيتامول|براسيتامول|بنادول|أكامول|اكامول|[أا]سيتامينوفين/i.test(q) && groupsOf(q).includes('liver'), secs: [
  { i: 'w-para1', k: 'web', s: 'American Journal of Medicine 2024', h: 'Paracetamol (acetaminophen) in liver disease and cirrhosis: maximum dose', url: 'https://pubmed.ncbi.nlm.nih.gov/37918778/', t: 'Adults with cirrhosis (liver disease): paracetamol (acetaminophen) is the preferred analgesic and is safe at 2 g a day (2 g/day, 2000 mg). Non-selective NSAIDs should be avoided in cirrhosis.' },
  { i: 'w-para2', k: 'web', s: 'Cureus 2023 (review)', h: 'Paracetamol (acetaminophen) dose in liver disease: review of the recommendations', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10645398/', t: 'Severe liver disease (cirrhosis): the daily dose of paracetamol (acetaminophen) is reduced to 2-3 g a day (2–3 g/day), the lowest effective dose for the shortest time. NICE recommends a maximum of 2 g a day (2000 mg) in cirrhosis, so 3 g is the ceiling, not the usual dose. Mild liver disease (fatty liver): the usual doses.' }] }];
export const adopted = (asked) => ADOPTED.filter((x) => x.when(asked)).flatMap((x) => x.secs.map((d) => ({ c: '', r: '', en: '', ...d })));

// KCl in digoxin toxicity never goes out without its warning, first in the answer, from the section above; '' when it is not about that
const KCL = /\bKCl\b|potassium chloride|كلور[يى]د البوتاس|(?:إعطاء|اعطاء|[بن]?[نعت]عطي\S*|تعويض|give|giving|administ\w+|supplement\w*)[^.\n]{0,25}(?:potassium|بوتاس)|potassium supplement/i;
export function kclNote(q, a, secs) {
  const n = secs.findIndex((d) => d.i === 'w-digk') + 1;
  if (!n || !KCL.test(`${q}\n${a}`)) return '';
  return /[\u0600-\u06FF]/.test(q) ? `⚠️ قبل أي KCl لازم ينفحص البوتاسيوم، وإذا كان عالي ما بينعطى KCl لأنه خطر على القلب. ارتفاع البوتاسيوم بتسمم الـ digoxin، خصوصاً الحاد، علامة تسمم شديد، وفوق 6.5 mmol/L بده digoxin immune Fab فوراً. وإجماع 2023 بيذكر البوتاسيوم للنقص الشديد (تحت 2.5 mmol/L)، مع مراقبة حتى ما يرتفع [${n}].`
    : `⚠️ Check the potassium before any KCl, and do not give KCl when it is high, since that is dangerous for the heart. A high potassium in digoxin toxicity, above all the acute kind, is a sign of severe poisoning, and above 6.5 mmol/L it needs digoxin immune Fab at once. The 2023 consensus gives potassium for severe hypokalaemia (below 2.5 mmol/L), monitored so that it does not rebound [${n}].`;
}

/* «signs of low sugar after stopping metformin» (a SOAP note, 2026-12-28): stopping it raises the sugar. Left alone when the line says the low sugar
   goes away, or names insulin or a drug that lowers the sugar by itself */
const MET = '(?:the\\s+|الـ?\\s*|ال)?(?:metformin|م[يى]تفورم[يى]ن)', LOWS = /(?:نقص|هبوط|انخفاض|نزول)(?=\s+(?:ال)?(?:سكر|[جغ]لوكوز))|hypo(?=glyc(?:a)?emi[ac])|low(?= (?:blood )?(?:sugar|glucose))/gi;
const STOPMET = new RegExp(`(?:بعد|عند|مع|بسبب|نتيجة|لما|إذا|اذا)\\s+(?:ما\\s+)?(?:[إا]?يقاف|وقف|توق[يى]ف|ترك|[نيت]?وق[ّ]?ف)\\s+${MET}|(?:after|on|once|when|with|following|upon)\\s+(?:stopping|discontinu\\w+|withdraw\\w+|(?:cessation|withdrawal) of)\\s+(?:of\\s+)?${MET}`, 'i');
const LOW_OK = /insulin|[أا]نسول[يى]ن|\bgli\w+|glyburide|\w+glinide|\b(?:no|not|less|lower risk|reduc\w+|resolv\w+|improv\w+|prevent\w*|avoid)\b|(?<!\p{L})(?:ما|مش|لا|بدون|لتجنب|[بي]?[يت]?قل|بتحسن|بيتحسن|بيختفي|بيروح)(?!\p{L})/iu;
export const metLow = (a) => String(a).split(/(?<=[.؛;\n])/).map((c) => (STOPMET.test(c) && !LOW_OK.test(c) ? c.replace(LOWS, (w) => ({ hypo: 'hyper', low: 'high' }[w.toLowerCase()] || 'ارتفاع')).replace(/\s*\([^)]*(?:sweat|tremor|تعرق|رجف)[^)]*\)/gi, '') : c)).join('');
