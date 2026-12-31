// Doses in an answer to a risky question (owner, 2026-12-22: «وحدة حامل معها UTI…» got «Nitrofurantoin 100 mg كل 6 ساعات» and
// «Amoxicillin 500 mg كل 6 ساعات» from nowhere: the notes say 50 mg qid and 250–500 mg tid). numCheck (duckTrust.js) looks at one
// number at a time, and 500 and 6 were both somewhere in the notes. Here a dose is the drug, the amount with its unit, how often,
// and the release form, together. doseGuard() takes out of the answer every dose that is not in the sources, the student's
// question or his attachment, and leaves one line in its place; other numbers (a level, a weight, a duration, a percentage)
// stay as they are. No dose is ever written from here: what is shown is what the sources say, or nothing.
import { digits, OUT_RE, MINE } from './duckTrust.js';
import { drugsOf, near, one } from './duckNames.js';
import { ar, NO_FUS } from './duckFamily.js';
import { unitize } from './duckRow.js';

export const DOSE_NOTE = 'في جرعة مش موجودة بشرح الموقع، فما كتبناها.';
export const DOSE_NOTE_WEB = 'في جرعة مش موجودة بنتائج البحث، فما كتبناها.';
export const DOSE_NOTE_EN = "A dose that is not in the site's notes was left out.";
export const DOSE_NOTE_WEB_EN = 'A dose that is not in the search results was left out.';
const NOTES = new Set([DOSE_NOTE, DOSE_NOTE_WEB, DOSE_NOTE_EN, DOSE_NOTE_WEB_EN]);
export const isCutNote = (l) => NOTES.has(String(l).trim());
const FORM_RE = /^(?:انتبه: الشرح بيفرّق بين .+ لأي نوع\.|Note: the notes tell .+ is for\.)$/;
export const isDoseNote = (l) => isCutNote(l) || FORM_RE.test(String(l).trim());
const FORM_NOTE = (a, b) => `انتبه: الشرح بيفرّق بين ${a} و ${b}، ومش مكتوب هالجرعة لأي نوع.`;
const FORM_NOTE_EN = (a, b) => `Note: the notes tell ${a} from ${b}, and do not say which one this dose is for.`;

/* ---------- amounts ---------- */
const NUM = '\\d+(?:,\\d{3})*(?:\\.\\d+)?';
const UNITS = { mg: ['m', 1], 'ملغ': ['m', 1], 'ملغم': ['m', 1], 'ملجم': ['m', 1], 'مجم': ['m', 1], 'مغ': ['m', 1], 'ملليغرام': ['m', 1], 'مليغرام': ['m', 1], 'مليجرام': ['m', 1], 'ملغرام': ['m', 1], milligram: ['m', 1], milligrams: ['m', 1], microgram: ['m', 0.001], micrograms: ['m', 0.001], 'ملليجرام': ['m', 1], 'ميليغرام': ['m', 1], mcg: ['m', 0.001], 'µg': ['m', 0.001], 'μg': ['m', 0.001], 'مكغ': ['m', 0.001], 'ميكروغرام': ['m', 0.001], 'ميكروجرام': ['m', 0.001],
  g: ['m', 1000], gm: ['m', 1000], gram: ['m', 1000], grams: ['m', 1000], 'غرام': ['m', 1000], 'جرام': ['m', 1000], 'غرامات': ['m', 1000], 'جرامات': ['m', 1000], 'غم': ['m', 1000], 'جم': ['m', 1000], 'غ': ['m', 1000], units: ['u', 1], unit: ['u', 1], iu: ['u', 1], 'وحدة': ['u', 1], 'وحده': ['u', 1], 'وحدات': ['u', 1], meq: ['e', 1], mmol: ['o', 1], ml: ['v', 1], 'مل': ['v', 1] };
const UNIT = Object.keys(UNITS).sort((a, b) => b.length - a.length).join('|');
// «250–500 mg», «800/160 mg», «15 mg/kg/day»; what follows a slash says whether it is a dose or a concentration
const AMT = new RegExp(`(?<![\\d.,\\p{L}])(${NUM})(?:\\s*(?:-|–|—|/|to|إلى|الى|لـ?)\\s*(${NUM}))?\\s*(${UNIT})(?![\\p{L}])((?:\\s*(?:لكل|per|for each|بال)\\s*(?:kg|كغم?|كجم|كيلو(?:غرام|جرام)?)(?![\\p{L}]))?(?:\\s*/\\s*(?:kg|m2|m²|day|d|h|hr|min(?:ute)?|dose|كغم?|كجم|كيلو(?:غرام|جرام)?|يوم|جرعة|ساعة|24 ?(?:h(?:ou)?rs?|h|ساعة))(?![\\p{L}]))*)(\\s*/\\s*(?:${NUM})?\\s*(?:dl|l|ml|مل|لتر)(?![\\p{L}]))?`, 'giu');
const plain = (x) => +String(x).replace(/,(?=\d{3}\b)/g, '');
// an amount that is measured, not given
const MEASURED = /(وزن|بروتين|زلال|مستوى|تركيز|بالدم|weigh|protein|albumin|level|concentration|serum|plasma|creatinine|glucose|bilirubin|\bMIC\b|LD50|TD50|ED50)[^،,؛;.\n]{0,25}$/i;

/* ---------- how often ---------- */
const WORDN = { 'مرتين': 2, twice: 2, two: 2, 'تلات': 3, 'ثلاث': 3, three: 3, thrice: 3, 'اربع': 4, 'أربع': 4, four: 4, 'خمس': 5, five: 5, 'ست': 6, six: 6 };
const HOUR = '(?:h(?:ou)?rs?|hrs?|h|ساعات|ساعة|ساعه)';
const DAYLY = '(?:\\s*(?:/|a|per|in|ب|في|كل)?\\s*(?:ال)?(?:day|daily|d|يوم(?:ياً|يًا|يا)?|نهار)(?![\\p{L}]))';
// a week or a month comes before the day: «once weekly» was read as «once» (a day), so methotrexate's right 7.5 mg a week was cut and «once daily» was written
// after its other doses (live, 2026-12-30). «بالأسبوع 39» of a pregnancy is no «once a week»
const WEEKLY = '(?:\\s*(?:/|a|per|each|every|in|ب|في|كل)?\\s*(?:ال)?(?:week(?:ly)?|(?:أ|ا)سبوع(?:يا?ً?|ياً)?)(?!\\s*(?:\\d|ال))(?![\\p{L}]))';
const FREQ = new RegExp([
  `(?<wn>مرتين|twice|(?:two|three|four|five|six|\\d)\\s*(?:times|x|×)|(?:تلات|ثلاث|(?:أ|ا)ربع|خمس|\\d)\\s*مرات)${WEEKLY}`,
  `(?<wk>(?:\\bonce|مرة(?:\\s*(?:وحدة|واحدة))?)${WEEKLY}|weekly|(?:بال(?:أ|ا)سبوع(?!\\s*(?:\\d|ال))|(?:أ|ا)سبوعيا?ً?|كل (?:أ|ا)سبوع))(?![\\p{L}])`,
  '(?<mo>\\bonce\\s*(?:a|per|each|every)?\\s*month(?:ly)?|مرة\\s*(?:وحدة\\s*|واحدة\\s*)?(?:بالشهر|كل شهر|شهريا?ً?)|monthly)(?![\\p{L}])',
  `(?<ev>(?:كل|every|each|q)\\s*(?<h1>\\d{1,2})(?:\\s*(?:-|–|to|إلى|لـ?)\\s*(?<h2>\\d{1,2}))?\\s*(?<hu>${HOUR}|min(?:utes?)?|دقيقة|دقايق|دقائق)?(?![\\p{L}\\d]))`,
  '(?<alt>every (?:other|second) day|(?:on )?alternate days|يوم بعد يوم|يوم (?:آه|اه|أه) ويوم لأ?|كل يومين)(?![\\p{L}])',
  `(?<n12>\\d{1,2})(?:\\s*(?:-|–|to)\\s*(?<n13>\\d{1,2}))?\\s*(?:مرات|مرة|times|x|×)${DAYLY}`,
  `(?<two>(?:مرتين|two|twice)\\s*(?:أو|او|or|to|إلى|لـ?|-|–)\\s*(?<w2>ثلاث|تلات|(?:أ|ا)ربع|three|four)\\s*(?:مرات|times))${DAYLY}?`,
  `(?<w>مرتين|تلات مرات|ثلاث مرات|(?:أ|ا)ربع مرات|خمس مرات|twice|thrice|(?:two|three|four|five|six) times)${DAYLY}?`,
  `in(?:to)?\\s*(?<d1>\\d|two|three|four)(?:\\s*(?:-|–|to)\\s*(?<d2>\\d|two|three|four))?\\s*(?:(?:equally\\s*)?divided\\s*|equal\\s*)?doses`,
  '(?<bid>\\bb\\.?i\\.?d\\b\\.?|\\bbd\\b)', '(?<tid>\\bt\\.?i\\.?d\\b\\.?|\\btds\\b)', '(?<qid>\\bq\\.?i\\.?d\\b\\.?|\\bqds\\b)',
  `(?<od>\\bq\\.?d\\b\\.?|\\bod\\b|\\bhs\\b|\\bonce(?!\\s*every)(?:\\s*(?:a|per)?\\s*(?:day|daily))?|مرة(?:\\s*(?:وحدة|واحدة))?${DAYLY}|كل يوم|every day|single dose|جرعة (?:وحدة|واحدة)|مرة (?:وحدة|واحدة))(?![\\p{L}])`,
  `(?<day>(?:in|per|within|over|/|خلال|بـ?ال?ـ?)\\s*(?:any\\s*|a\\s*)?24[- ]?(?:h(?:ou)?rs?|h|ساعة)|daily|يومياً|يوميا|يوميًا|باليوم|في اليوم|(?:per|a) day)(?![\\p{L}])`,
].join('|'), 'giu');
// a key of a week or a month in words; '' for the hours of a day
export const sayLong = (k, en) => ({ 168: ['مرة بالأسبوع', 'once weekly'], 84: ['مرتين بالأسبوع', 'twice weekly'], 56: ['3 مرات بالأسبوع', '3 times a week'], 42: ['4 مرات بالأسبوع', '4 times a week'], 720: ['مرة بالشهر', 'once monthly'] }[k] || ['', ''])[en ? 1 : 0];
// → keys: hours between doses («qid» and «كل 6 ساعات» are both 6), minutes as «20m»
function freqsOf(s) {
  const out = [];
  for (const m of s.matchAll(FREQ)) {
    const g = m.groups, at = m.index, end = at + m[0].length;
    let k = [];
    if (g.ev) { const u = /^(min|دق)/i.test(g.hu || '') ? 'm' : ''; if (!g.hu && !/^q/i.test(m[0])) continue; k = [g.h1, g.h2].filter(Boolean).map((x) => +x + u); }
    else if (g.wn) k = [168 / (WORDN[(g.wn.match(/\p{L}+/u) || [''])[0].toLowerCase()] || +(g.wn.match(/\d/) || [2])[0])];
    else if (g.mo) k = [720];
    else if (g.alt) k = [48];
    else if (g.n12) k = [g.n12, g.n13].filter(Boolean).map((x) => 24 / +x);
    else if (g.two) k = [12, 24 / WORDN[g.w2.toLowerCase()]];
    else if (g.w) k = [24 / (WORDN[g.w.split(' ')[0].toLowerCase()] || 2)];
    else if (g.d1) k = [...[g.d1, g.d2].filter(Boolean).map((x) => 24 / (+x || WORDN[x.toLowerCase()])), 'D'];   // D: the amount is the whole day's
    else k = [g.bid ? 12 : g.tid ? 8 : g.qid ? 6 : g.wk ? 168 : 24];
    out.push({ at, end, k: k.map((x) => String(typeof x === 'number' ? +x.toFixed(1) : x)), soft: !!g.day || /^(once|hs)$/i.test(m[0].trim()),
      // «15 mg/kg per administration, maximum daily dose 60 mg/kg»: that «daily» is the limit's (2026-12-30)
      lim: !!g.day && /max\w*\s*$/i.test(s.slice(0, at)) && /^\s*dos/i.test(s.slice(end)) });
  }
  return out;
}

/* ---------- the drug (src/duckNames.js) and its form ---------- */
// letters alone (ER, IR…) only in capitals; «PR» is left out: per rectum, and the PR interval
const FORM = [
  ['ir', /immediate[- ]*release|\bIR\b|(?:سريع|فوري)[ةه]? (?:ال)?(?:تحرر|تحرّر|تحرير|مفعول|انطلاق)/],
  ['er', /(?:prolonged|extended|sustained|modified|controlled|slow)[- ]*release|\b(?:ER|XR|XL|SR|MR|CR)\b|(?:ممتد|مديد|بطيء|طويل)[ةه]? (?:ال)?(?:تحرر|تحرّر|تحرير|مفعول|انطلاق)/],
].map(([k, re]) => [k, new RegExp(re.source, 'giu')]);
const FORM_CAPS = { ir: /immediate[- ]*release|سريع|فوري|\bIR\b/, er: /release|ممتد|مديد|بطيء|طويل|\b(?:ER|XR|XL|SR|MR|CR)\b/ };
const LONG = { ir: 'immediate release', er: 'extended release', sr: 'sustained release', mr: 'modified release', cr: 'controlled release', xr: 'extended release', xl: 'extended release' };
const formsOf = (s) => FORM.flatMap(([k, re]) => Array.from(s.matchAll(re)).filter((m) => FORM_CAPS[k].test(m[0]) || /release/i.test(m[0]))
  .map((m) => ({ k, at: m.index, say: /[a-z]{4}/i.test(m[0]) ? m[0].toLowerCase().replace(/[-\s]+/g, ' ') : LONG[m[0].toLowerCase()] || m[0] })));
const formName = (k, list) => (list.find((x) => x.k === k) || { say: LONG[k] }).say;

/* ---------- the doses of one row of text ---------- */
// row: a line of the answer, or a row of a source («Nitrofurantoin | 50 mg qid | …»). Each amount takes the words around it, up to
// the amounts beside it
const otherDrug = (dr, from, to) => { const was = dr.filter((d) => d.at < from).pop(); return !!was && dr.some((d) => d.at > from && d.end <= to && one(d.w) !== one(was.w)); };
// what a drug is diluted in is not whose dose it is: after «in 0.45% sodium chloride injection», the third dose of acetylcysteine in the same row was sodium
// chloride's, and it was cut (exam, 2026-12-31). A row that names nothing else keeps it
const SOLVENT = /(?:(?:0\.45|0\.9|5|10)\s*%\s*)?(?:sodium chloride|dextrose|glucose|normal saline)(?:\s+(?:injection|solution|in water))*/gi;
const noSolvent = (s, dr) => {
  if (!/dilut|infus|solution|تسريب|تخفيف|محلول/i.test(s)) return dr;
  const at = Array.from(s.matchAll(SOLVENT)).filter((m) => /^\d/.test(m[0]) || /(?:\bin|\bwith|\bor|في|بـ?|أو|او)\s*$/i.test(s.slice(0, m.index))).map((m) => [m.index, m.index + m[0].length]), left = dr.filter((d) => !at.some(([i, j]) => d.at < j && d.end > i));
  return left.length && left[0] === dr[0] ? left : dr;
};
export function dosesOf(row) {
  const s = digits(row);
  const amts = Array.from(s.matchAll(AMT)).map((m) => ({ m, at: m.index, end: m.index + m[0].length }));
  const fr = freqsOf(s), dr = noSolvent(s, drugsOf(s)), fo = formsOf(s);
  // the sentence an amount is in: a new one starts after «. », «؛», «;»
  const stops = Array.from(s.matchAll(/[.؛;](?=\s|$)|\n/g)).map((m) => m.index);
  const both = ([p, q]) => !!q && p.k !== q.k && !amts.some((y) => y.at > p.at && y.at < q.at);
  return amts.map((x, i) => {
    const [, a, b, unit, per = '', conc] = x.m;
    const lo = Math.max(i ? amts[i - 1].end : 0, ...stops.filter((k) => k < x.at).map((k) => k + 1), 0);
    // «15 mg/kg/dose (to a maximum of 1 gram) every 8 hours»: the limit in brackets does not stand between a dose and how often
    const lim = s.slice(x.end).match(/^[^().؛;\n]{0,12}\([^()]*(?:max|up to|exceed|أقصى|اقصى)[^()]*\)/i), nxt = amts.find((y, j) => j > i && !(lim && y.end <= x.end + lim[0].length));
    const hi = Math.min(nxt ? nxt.at : s.length, ...stops.filter((k) => k >= x.end));
    // «5–10 mg/kg every 6–8 hours, to a max of 40 mg/kg/day»: how often is the dose's, not the day's limit's
    const day0 = /day|\bd\b|يوم|24/i.test(per), cap = day0 && /(?:\bmax\w*|up to|exceed\w*|above|over|more than|فوق|(?:أ|ا)ك[تث]ر من|(?:أ|ا)قصى|القصوى|تجاوز\S*|تزيد)[^\d\n]{0,25}$/i.test(s.slice(Math.max(0, x.at - 40), x.at));
    const after = fr.filter((f) => !f.lim && f.at >= x.end && f.at < hi), before = cap ? [] : fr.filter((f) => f.at >= lo && f.end <= x.at && !(day0 && i && (f.k.includes('D') || (f.at >= amts[i - 1].end && /[،,;]|(?<!\p{L})(?:or|أو|او)(?!\p{L})/iu.test(s.slice(f.end, x.at)))))
      // «A 500 mg twice a day or B 600 mg»: the first drug's; read as B's, B's name was cut and its dose was left to A (2026-12-30)
      && !(i && f.at >= amts[i - 1].end && dr.some((d) => d.at >= f.end && d.end <= x.at)));   // «30–40 mg/kg/day in 3 doses, milder 20 mg/kg/day»
    // «50 mg qid، ونفحص الكلى مرتين باليوم»: the first one is the dose's own
    const own = after.length ? [after[0]] : before.slice(-1);
    const [dim, k] = UNITS[unit.toLowerCase()] || UNITS[unit];
    const kg = /kg|كغ|كيلو/i.test(per), day = /day|\bd\b|يوم|24/i.test(per), rate = !day && /\bh|min|ساعة/i.test(per), m2 = /m2|m²/i.test(per);
    // the drug: «500 mg of amoxicillin», else the last one named before it in the row, else the first one after it
    const of = dr.find((d) => d.at >= x.end && /^\s*(?:of|من)?\s*(?:الـ?\s*)?$/i.test(s.slice(x.end, d.at)));
    const prev = dr.filter((d) => d.end <= x.at), from = i ? amts[i - 1].end : 0;
    const seg = prev.filter((d) => d.at >= from);
    const drugs = of ? [of] : seg.length ? seg : prev.length ? prev.slice(-1) : dr.filter((d) => d.at >= x.end).slice(0, 1);
    const clo = Math.max(lo, ...[...s.slice(0, x.at).matchAll(/[،,|]|\s(?:or|أو|او)\s/g)].map((q) => q.index + 1), 0);
    const nx = s.slice(x.end, hi).search(/[،,|]|\s(?:or|أو|او)\s/), chi = nx < 0 ? hi : x.end + nx;
    const inC = fo.filter((f) => f.at >= clo && f.at < chi), bef = fo.filter((f) => f.at < x.at && !otherDrug(dr, f.at, x.at));   // not the form of the drug before it
    const form = inC.length ? inC : both(fo.filter((f) => f.at < x.at).slice(-2)) ? [] : bef.slice(-1);   // both forms in the head of a table: which one is not known
    return { at: x.at, end: x.end, vals: [a, b].filter(Boolean).map((v) => Number((plain(v) * k).toPrecision(8))), dim, kind: (kg ? 'k' : '') + (m2 ? 's' : '') + (rate ? 'r' : ''), day, each: /\/\s*(?:dose|جرع[ةه])/i.test(s.slice(x.at, x.end + 8)), conc: !!conc,
      bound: !!of || prev.length > 0, from: of || !prev.length ? x.at : prev[prev.length - 1].end, freq: own, keys: own.flatMap((f) => f.k).concat(!own.length && day ? ['24'] : []), drugs: drugs.map((d) => d.w), form: form.length ? form[form.length - 1] : null,
      measured: (dim === 'v' && KIDNEY.test(s.slice(Math.max(0, x.at - 40), x.at))) || (!kg && MEASURED.test(s.slice(Math.max(lo, x.at - 60), x.at)) && !seg.length), raw: s.slice(x.at, x.end) };
  });
}
// «eGFR ≥45 ml/min» is how the kidneys work, not a dose
const KIDNEY = /(?:e?gfr|crcl|clearance|كلى|كرياتينين)[^.؛;\n]{0,30}$/i;
export const isDose = (d) => !d.measured && !((d.dim === 'v' || d.conc || d.dim === 'o') && !d.freq.length) && !(d.vals[0] >= 1e6 && !d.freq.length);

/* ---------- the sources ---------- */
// texts: [{ h, t, own }]; own: the student's words, where the drug may be written any way («أموكسيسيلين»)
// a dose that a source gives only to prevent the illness («daily prophylaxis: cephalexin 250-500 mg nightly», told to a woman who has it, 2026-12-30)
export const PREVENTS = /prophyla|prevent|suppressi|وقاي/i;
// …but there prevention is what is asked: a bite's antibiotic is one (a cat bite lost its dose the same day), so is a contact's or an operation's
export const toPrevent = (q) => PREVENTS.test(q) || /recurr|\bbit(?:es?|ten)\b|scratch|contact|expos|surg|operation|متكرر|بترجع|عض|خدش|خربش|مخالط|تعرض|جراح|عملي[ةه]/i.test(q);
const TREATS = /\btreat|therap|علاج/i;
function readSources(texts, treat = false) {
  return texts.map((x) => {
    // a page's text comes in pieces: «200 mg to 700 [...] mg once daily»
    const rows = (x.own ? String(x.t || '') : unitize(x.t)).replace(/(\d)\s*\[\.\.\.\]\s*(?=(?:mg|mcg|g)\b)/gi, '$1 ').split(/\n|؛|;/), title = drugsOf(String(x.h || '')).map((d) => d.w);
    let last = [];
    return { own: !!x.own, mine: !!x.mine, title, all: digits(x.t), rows: rows.map((r) => {
      const dr = drugsOf(r).map((d) => d.w);
      // a web page's table, all in one line: whose column an amount is in is not known, and «24 hours |» is how often
      const grid = /-{3}\s*\|/.test(r), sr = digits(r), every = grid && /interval|frequency/i.test(sr);
      const ds = dosesOf(r).filter((d) => { if (!treat || x.own) return true; const s = digits(r).split(/(?<=\.)\s/).reduce((o, y) => (o.at > d.at ? o : { at: o.at + y.length + 1, y }), { at: 0, y: '' }).y; return !PREVENTS.test(s) || TREATS.test(s); }).map((d, i, l) => {
        const h = every && !d.keys.length ? sr.slice(d.end, i + 1 < l.length ? l[i + 1].at : d.end + 60).match(/\|\s*(\d{1,2})\s*(?:h(?:ou)?rs?|h)\s*\|/i) : null;
        return { ...d, ...(h ? { keys: [h[1]] } : {}), ...(grid ? { form: null } : {}), drugs: grid && dr.length > 1 ? dr : d.drugs.length ? d.drugs : [...last, ...title] };
      });
      if (dr.length) last = dr;
      const s = digits(r);
      // «Cefotaxime IV | 100–150 in 2 doses» under «mg/kg»: numbers whose unit is in the table's title
      // …or in the head of its column: «Total Daily Dose Range (mg/day) … 200 to 700»
      const bare = dr.length && /\(mg(?:\/day)?\)/i.test(s) ? (s.match(/(?<![\d.,])\d+(?:\.\d+)?(?![\d.,]*\d)/g) || []).map(Number) : dr.length ? Array.from(s.matchAll(/(?<![\d.,])(\d+(?:\.\d+)?)(?![\d.,]*\d)(?=\s*(?:[-–/|]|in\b|single|b\.?i\.?d|t\.?i\.?d|q|$))/gi)).map((m) => +m[1]) : [];
      return { dr, ds, bare, head: /\(mg(?:\/day)?\)/i.test(s), fr: freqsOf(s).flatMap((f) => f.k), forms: formsOf(r) };
    }).map((r, i, l) => {
      // a slide's list: «• 5 to 10 mg/kg/dose orally», and on the next line «• every 6 to 8 hours»
      const n = l[i + 1], d = r.ds[r.ds.length - 1];
      return d && !d.keys.length && n && !n.ds.length && !n.dr.length && n.fr.length && /^[\s•\-*]*(?:every|q ?\d|once|twice|كل)/i.test(rows[i + 1]) ? { ...r, ds: [...r.ds.slice(0, -1), { ...d, keys: n.fr }] } : r;
    }) };
  });
}
const sameDrug = (a, b) => a.some((x) => near(x).some((p) => b.some((y) => near(y).some((q) => p === q || (Math.min(p.length, q.length) >= 6 && (p.startsWith(q) || q.startsWith(p)))))));

// → 'ok' · 'freq' (the amount is there, how often is not) · 'no'; with the form its source gives
// free: the drugs an amount may be of in the student's own file, or null when any will do (doseGuard)
function backing(d, drugs, src, free = drugs) {
  const hits = [];
  src.forEach((s) => s.rows.forEach((r) => {
    r.ds.forEach((y) => {
      if (y.dim !== d.dim || y.kind !== d.kind || !d.vals.every((v) => y.vals.includes(v))) return;
      // «15 mg/kg/dose every 8 hours» was told as «15 mg/kg/day»: a third of it (2026-12-30)
      if ((d.day && y.each) || (d.each && y.day)) return;
      const of = s.mine ? free : drugs;
      if (!s.own && of && of.length && !(y.drugs.length ? sameDrug(of, y.drugs) : of.some((w) => s.all.toLowerCase().includes(w.toLowerCase())))) return;
      hits.push({ keys: y.keys, day: y.day, form: y.form, own: s.own, rows: s.rows });
    });
    const table = d.dim === 'm' && drugs.length && r.bare.length && sameDrug(drugs, r.dr) && (d.kind === 'k' ? /mg\s*\/\s*kg/i.test(s.all) : !d.kind && (r.head || !r.ds.length));
    if (table && d.vals.every((v) => r.bare.includes(v))) hits.push({ keys: r.fr, form: null, own: s.own, rows: s.rows });
  }));
  // a dose of another form is another dose
  const fit = hits.filter((h) => !(d.form && h.form && d.form.k !== h.form.k));
  if (!fit.length) return { st: 'no' };
  const total = d.day || d.freq.some((f) => f.soft);
  const full = fit.filter((h) => !d.keys.length || d.keys.every((k) => h.keys.includes(k) || (total && h.keys.includes('D') && !d.keys.includes('D'))) || (d.day && h.day && !d.freq.length));   // «90 mg/kg/day», and the source also says in how many doses
  if (full.length) return { st: 'ok', hits: full };
  return { st: fit.some((h) => h.own || !h.keys.length) ? 'freq' : 'no', hits: fit };
}

/* ---------- taking a dose out of a line ---------- */
const GAP = '\u0001';
const LEAD = /(?:[،,]\s*)?(?:(?:و|أو|او|or|and)\s+)?(?:(?:و?ب?(?:ال)?جرع(?:ة|ه|ته|تها|تو|ات)(?:\s+(?:هي|هو|بتكون|المعتادة|المعتاده|العادية|اليومية|الموصى بها|القصوى))?|(?:at|in)?\s*(?:a|the)?\s*(?:usual|recommended)?\s*dos(?:e|es|age)(?:\s+(?:of|is))?|dosed at|بمقدار|بمعدل|حوالي|تقريبا?ً?|around|about)\s*[:：=]?\s*)?$/iu;
const DOSEY = /جرع|\bdos(?:e|es|age|ing)\b|أقصى|\bmax/i;
const DANGER = new RegExp(`${/ممنوع|ما بينفع|ما بتاخد|نتجنب|نتجنّب|بنتجنب|تجنب|تجنّب|خطر|avoid|contraindicat|not recommended|unsafe/.source}|${NO_FUS}`, 'i');
// «ما تتجاوزي 3 g»: without the number the sentence says something else, so it goes whole
const BOUND = /(?:(?:regimen|schedule|course|total) of|(?:أ|ا)ك[تث]ر من|(?:أ|ا)قل من|فوق|تحت|لحد|(?:ت|ي|ن)?تجاوز\p{L}*|(?:ت|ي|ن)زيد\p{L}*(?:\s+عن)?|زيادة عن|more than|less than|over|above|below|under|up to|exceed(?:ing|s)?|(?<!\p{L})(?:لـ|إلى|الى|to)|[<>≤≥])\s*(?:الـ?\s*)?(?:\**\s*[([«"]\s*)?(?:الـ?\s*)?$/iu;
const LASTS = /^\s*(?:،\s*)?(?:لمدة|ولمدة|لـ?|for|x|×)\s*\d{1,2}(?:\s*(?:-|–|to)\s*\d{1,2})?\s*(?:أيام|ايام|يوم|أسابيع|اسابيع|days?|weeks?|doses|جرعات)(?![\p{L}])/iu;
const REF = /[ \t]*\[\d{1,2}\]/g;

// what a cut may leave in a line (owner, 2026-12-22): a bracket with no pair, a last sentence that stops at «من» or «هي». '' when nothing is left
const STOPS = /(?:^|[\s،,؛;.(])(?:و|أو|او|من|عن|على|إلى|الى|في|مع|لـ|بـ|هي|هو|عدم|بعدم|تجاوز\p{L}*|حوالي|تقريباً|بمعدل|بمقدار|يعني|لحد|(?:و?ب?(?:ال)?جرع(?:ة|ه|ته|تها)(?:\s+(?:ال)?(?:قصوى|يومية|معتادة))?)|is|are|of|to|than|about|exceed|be|at|by|with|and|or|the|a)\s*(?:\[\d{1,2}\]\s*)*[.:،,]?\s*(?:\[\d{1,2}\]\s*)*$/iu;
export const CLAUSE = /(?<=[،,؛;]|(?<!\b[A-Z])\.)\s+/;   // «E. coli» is one word
export function mend(line, cut0 = true) {
  let s = String(line);
  const open = [], drop = new Set();
  Array.from(s).length === s.length && [...s].forEach((c, i) => { if (c === '(') open.push(i); else if (c === ')') { if (open.length) open.pop(); else drop.add(i); } });
  // «1) …» is a list's
  if (drop.size && /^\s*\d{1,2}\)/.test(s)) drop.delete(s.indexOf(')'));
  open.forEach((i) => drop.add(i));
  if (drop.size) s = [...s].filter((_, i) => !drop.has(i)).join('');
  s = s.replace(/\(\s*[،,.]?\s*\)/g, '');
  // «Cephalexin: أو أربع مرات يومياً»: the first half went
  if (cut0) s = s.replace(/[:：]\s*(?:أو|او|or)\s[^.؛;\n\[]*/i, ' ');
  const parts = s.split(CLAUSE);
  // «أو أقل» after what it was the other half of
  if (cut0 && /^\s*(?:أو|او|or)\s/i.test(parts[0])) parts.shift();
  while (parts.length && STOPS.test(parts[parts.length - 1])) parts.pop();
  // «أما بالنسبة لمريض الكبد» and nothing said of him
  if (/^\s*(?:(?:أما|اما|و)\s*)?(?:بالنسبة|as for|for)(?:\s+[^\s.]+){1,4}\s*(?:\[\d{1,2}\]\s*)*\.?\s*$/iu.test(parts.join(' '))) return '';
  return parts.join(' ').replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+([.،,؛;:)])/g, '$1').replace(/[،,؛;:]\s*((?:\[\d{1,2}\])*)\s*$/, '$1').trim();
}
// the answer now begins with what was its second half
const HALF = /^(\s*(?:[-•*]\s+)?\**)(?:(?:أما|اما)\s+(?=بالنسبة)|(?:أما|اما|بينما|لكن|ولكن|بس|كمان|but|however,?|while|whereas|as for)\s+)/iu;
export const hasAmount = (a) => new RegExp(AMT.source, 'iu').test(digits(a));

function cutLine(line, spans, whole = false) {
  let s = line;
  spans.slice().sort((a, b) => b[0] - a[0]).forEach(([i, j]) => { s = s.slice(0, i).replace(LEAD, (m) => (/^[،,]/.test(m) && /(?:و|أو|او|or|and)\s*$/.test(m) ? '' : m.startsWith('،') || m.startsWith(',') ? m[0] + ' ' : ' ')) + GAP + s.slice(j); });
  const head = (s.match(/^\s*(?:[-•*]\s+|\d{1,2}[.)]\s+)?/) || [''])[0];
  const refs = Array.from(new Set(line.match(/\[\d{1,2}\]/g) || [])), mine = line.includes(MINE);
  // a bracket that held the dose goes whole, unless it warns, or the sentence before it needs the number
  s = s.replace(/\s*\(([^()]{0,80})\)/g, (m, x, i) => (x.includes(GAP) && !DANGER.test(ar(x)) && !BOUND.test(s.slice(0, i)) ? '' : m));
  // the dose was the question, and it went: its sentence says nothing without it («A woman should take a starting at least one month before…», 2026-12-28)
  if (whole) s = head + s.slice(head.length).split(/(?<=[؛;]|(?<!\b[A-Z])\.)\s+/).filter((c) => !c.includes(GAP) || DANGER.test(ar(c)) || new RegExp(AMT.source, 'iu').test(digits(c))).join(' ');
  if (!s.slice(head.length).trim()) return '';
  let hung = false;   // «الجرعة الثالثة … هي [cut]، وتتعطى على مدار 16 ساعة»: how to give what went says nothing alone (exam, 2026-12-31)
  const one = (c) => {
    if (!c.includes(GAP)) return true;
    const rest = c.split(GAP).join(' ').replace(REF, ' ').split(MINE).join(' ').replace(/\*\*/g, '');
    if (c.split(GAP).slice(0, -1).some((b) => BOUND.test(b))) return false;
    if (DANGER.test(ar(rest))) return true;
    if (DOSEY.test(rest) && !/\d\s*(?:mg|mcg|g|ملغ)/i.test(rest)) return false;
    return (rest.match(/[\p{L}]{2,}/gu) || []).filter((w) => !/^(?:أو|او|مش|وليس|ليس|بس|alternatively|كمان|يعني|مثلا|مثلاً|or|and|not|to|iv|po|im|sc|orally|فموي|فموياً|بالفم|وريدي)$/i.test(w)).length > 0;
  };
  const kept = s.slice(head.length).split(CLAUSE).filter((c, i, l) => {
    if (!i || /[.؛;](?:\s*\[\d+\])*$/.test(l[i - 1])) hung = false;
    const ok = one(c);
    if (!ok) { hung = true; return false; }
    return !(hung && !DANGER.test(ar(c)) && !new RegExp(AMT.source, 'iu').test(digits(c)) && /^(?:و?(?:ب?[تي]ت?[نع]?عط[ىي]|بتاخد|بتنعطى)|(?:and\s+)?(?:given|infused|administered|over|taken)(?![\p{L}]))/iu.test(c.trim()));
  }).join(' ').split(GAP).join('');
  let x = kept.replace(/\*\*\s*\*\*/g, '').replace(/\(\s*[،,]?\s*\)/g, '').replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+([.،,؛;:)])/g, '$1').replace(/\(\s+/g, '(').replace(/([،,:])\s*(?=[.؛;،,])/g, '').replace(/[،,؛;:]\s*((?:\[\d{1,2}\])*)\s*$/, '$1').trim();
  x = mend(x);
  if (!/[\p{L}]{2,}/u.test(x.replace(REF, '').replace(/^\s*(?:alternatively|also|additionally|كمان|كذلك|أيضاً|أو)(?![\p{L}])/iu, ''))) return '';
  // «The recommended [2].»: the amount was the sentence (exam, 2026-12-29)
  if (/^(?:the|a|an|its|her|his)?\s*(?:usual|recommended|typical|standard|maximum|daily|adult|starting|initial|total|dose|dosage|الموصى به|المعتاد|المنصوح)(?:\s+(?:adult|daily|oral|starting|dose|dosage|amount|intake|is))*[\s.*]*$/iu.test(x.replace(REF, '').trim())) return '';
  // «For a patient with a CrCl of 25 mL/min [1].»: whom it is for, and no more
  if (/^(?:for|in)\s(?!.*\b(?:is|are|was|were|should|can|may|must|use|give|avoid|reduce|adjust|needs?|requires?)\b)[^،,:]*$/iu.test(x.slice(0).replace(REF, '').trim())) return '';
  // «الجواب: 40 mg»: what is left is only the label (a drug's name still says something)
  const label = line.slice(head.length).match(/^\**([^:：]{1,40}?)\**(?:[:：]|[،,](?=\s*\**\s*(?:ال)?(?:جرع|dose)))/i);
  if (label && /[\u0600-\u06FF]|answer|dose/i.test(label[1]) && !drugsOf(label[1]).length && x.replace(REF, '').split(MINE).join('').replace(/[\s*.]+$/, '').replace(/^\**/, '').trim() === label[1].trim()) return '';
  if (/[.]\s*(?:\[\d{1,2}\]\s*)*$/.test(line) && !/[.؟!:]$/.test(x)) x += '.';
  // the citation of what was left out still stands for the rest of the line
  const lost = refs.filter((r) => !x.includes(r)).join('');
  if (lost) x = /[.؟!]$/.test(x) ? x.slice(0, -1).trimEnd() + ' ' + lost + x.slice(-1) : x + ' ' + lost;
  if (mine && !x.includes(MINE)) x += ' ' + MINE;
  return head + x;
}

/* ---------- the guard ---------- */
// «15 mg/kg × 20 kg = 300 mg»: a result worked out from numbers that are in the sources or the question
function workedOut(line, have) {
  const s = digits(line), out = [];
  // «90 mg/kg/day … for a child of 15 kg, 1350 mg»: his weight times what is given for each kilo
  const kilo = (s.match(/(?<![\d.\/])\d+(?:\.\d+)?(?=\s*(?:kg|كغ|كيلو))/gi) || []).map(Number).filter((n) => have.has(n)), per = Array.from(s.matchAll(/(\d+(?:\.\d+)?)\s*(?:mg|ملغ\S*)\s*\/\s*(?:kg|كغ|كيلو)/gi)).map((x) => +x[1]).filter((n) => have.has(n));
  for (const m of s.matchAll(AMT)) {
    if (/^mg$|^ملغ/i.test(m[3]) && !/kg|كغ|كيلو/i.test(m[4] || '') && kilo.some((w) => per.some((p) => Math.abs(w * p - +plain(m[1])) < 0.5))) { out.push('m' + Number((plain(m[1]) * (UNITS[m[3].toLowerCase()] || UNITS[m[3]])[1]).toPrecision(8))); have.add(plain(m[1])); }
    const eq = s.slice(0, m.index).match(/([^=\n]*)[=≈]\s*\**\s*$/);
    if (!eq) continue;
    const ns = (eq[1].match(/\d+(?:,\d{3})*(?:\.\d+)?/g) || []).map(plain);
    if (ns.length < 2 || !/[×x*/÷+−-]/.test(eq[1]) || !ns.every((n) => have.has(n) || [24, 60, 100, 1000].includes(n))) continue;
    const [dim, k] = UNITS[m[3].toLowerCase()] || UNITS[m[3]];
    out.push(dim + Number((plain(m[1]) * k).toPrecision(8)));
    have.add(plain(m[1]));
  }
  return out;
}
// texts: every source of the answer ({ h, t }), and the student's own words ({ t, own: 1 }) · en: an English answer
export function doseGuard(a, texts, { web = false, whole = false, bare = false, treat = false } = {}) {
  const lines0 = String(a).split('\n').filter((l) => !isDoseNote(l));
  const had = String(a).split('\n').find(isCutNote) || '';
  const src = readSources(texts, treat), qDrugs = texts.filter((x) => x.own).flatMap((x) => drugsOf(String(x.t)).map((d) => d.w));
  const have = new Set(texts.flatMap((x) => (digits(`${x.h || ''} ${x.t || ''}`).match(/\d+(?:,\d{3})*(?:\.\d+)?/g) || []).map(plain)));
  // the student's file may be about a drug no list knows («Zelvorane», owner, 2026-12-23): its 40 mg was taken for the next line's
  // clarithromycin and cut. A name of his question that is in his file is that drug
  const file = src.filter((x) => x.mine).map((x) => x.all).join('\n').toLowerCase();
  const strange = file ? (texts.filter((x) => x.own).map((x) => String(x.t)).join(' ').match(/[A-Z][a-z]{4,}/g) || []).filter((w) => !drugsOf(w).length && file.includes(w.toLowerCase())) : [];
  const made = new Set(), forms = new Set();
  const nextDrugs = (i) => { const l = lines0.slice(i + 1).find((x) => drugsOf(x).length); return l ? drugsOf(l).map((d) => d.w).slice(0, 1) : []; };
  let cut = 0, last = [];
  const gone = new Set();
  let outside = false;   // under «outside the notes»
  const lines = lines0.map((l, i) => {
    if (OUT_RE.test(l)) outside = true;
    if (OUT_RE.test(l) && l.replace(/[:：*\s]+$/, '').length < 45 && !new RegExp(AMT.source, 'iu').test(digits(l))) return l;
    workedOut(l, have).forEach((k) => made.add(k));
    const s = digits(l), here = drugsOf(l).map((d) => d.w), ds = dosesOf(l);
    const spans = [], adds = [];
    const lens = (end) => { const m = s.slice(end).match(LASTS); return m ? end + m[0].length : end; };
    ds.filter(isDose).forEach((d) => {
      if (d.vals.every((v) => made.has(d.dim + v))) return;
      const drugs = d.drugs.length ? d.drugs : last.length ? last : nextDrugs(i).length ? nextDrugs(i) : qDrugs;
      const gap = s.slice(d.from, d.at);
      const loose = strange.length && (!d.bound || strange.some((w) => gap.toLowerCase().includes(w.toLowerCase())) || /[.؛;،,]/.test(gap));
      // the dose was the question: «outside the notes: 500 mg twice a day» with no source passed, since a slide gives that dose for another illness (metronidazole
      // for C. difficile, 2026-12-29). There only the student's own words back it
      const b = backing(d, drugs, bare && outside && !/\[\d/.test(l) ? src.filter((x) => x.own || x.mine) : src, loose ? null : d.bound ? d.drugs : [...drugs, ...last, ...nextDrugs(i), ...qDrugs]);
      const f = d.freq[0];
      if (b.st === 'ok') {
        const fs = b.hits.map((h) => h.form).filter(Boolean);
        if (!d.form && fs.length && new Set(fs.map((x) => x.k)).size === 1 && fs.length === b.hits.length) adds.push([f && f.at >= d.end ? f.end : d.end, ` (${fs[0].say})`]);
        else if (!d.form && !b.hits.some((h) => h.own)) {
          // the source tells two forms of it apart, and this dose is under neither (or under both)
          const all = b.hits[0].rows.filter((r) => !drugs.length || !r.dr.length || sameDrug(drugs, r.dr)).flatMap((r) => r.forms);
          if (new Set(all.map((x) => x.k)).size > 1) forms.add([formName('ir', all), formName('er', all)].join('|'));
        }
        return;
      }
      cut++;
      if (b.st === 'freq' && f) { spans.push([f.at, lens(f.end)]); return; }
      const after = f && f.at >= d.end;
      spans.push([f && !after ? f.at : d.at, lens(after ? f.end : d.end)]);
    });
    // «Nitrofurantoin كل 6 ساعات», with no amount: how often is a dose too
    if (here.length && !ds.some(isDose)) freqsOf(s).filter((f) => !f.soft).forEach((f) => {
      const d = drugsOf(s.slice(0, f.at)).map((x) => x.w).slice(-1);
      if (!d.length) return;
      const known = src.flatMap((x) => x.rows.flatMap((r) => (x.own ? r.fr : sameDrug(d, r.dr) ? r.fr : r.dr.length ? [] : sameDrug(d, x.title) ? r.fr : [])));
      if (f.k.every((k) => known.includes(k))) return;
      cut++; spans.push([f.at, lens(f.end)]);
    });
    if (here.length) last = here;
    if (!spans.length) return adds.sort((x, y) => y[0] - x[0]).reduce((t, [at, w]) => t.slice(0, at) + w + t.slice(at), l);
    // the forms go in from the end, so the places of the cuts before them stay right
    const ops = [...spans.map((x) => ({ at: x[0], x })), ...adds.map((x) => ({ at: x[0], add: x[1] }))].sort((x, y) => y.at - x.at);
    let t = l; const shift = [];
    ops.forEach((o) => { if (o.add) { t = t.slice(0, o.at) + o.add + t.slice(o.at); shift.forEach((y) => { y[0] += o.add.length; y[1] += o.add.length; }); } else shift.push([...o.x]); });
    const r = cutLine(t, shift, whole);
    if (!r) gone.add(i);
    return r;
  });
  // a title whose lines all went goes with them
  const left = lines.map((l, i) => ({ l, i })).filter((x) => !gone.has(x.i));
  const out = left.filter((x, k) => {
    if (!/[:：]\**\s*$/.test(x.l)) return true;
    const nextWas = gone.has(x.i + 1), nx = left.slice(k + 1).find((y) => y.l.trim());
    return !(nextWas && (!nx || !/^\s*[-•*\d]/.test(nx.l)));
  }).map((x) => x.l);
  if (gone.size) { const k = out.findIndex((l) => l.trim() && !/[:：]\**\s*$/.test(l)); if (k >= 0 && lines0.findIndex((l) => l.trim() && !/[:：]\**\s*$/.test(l)) !== lines0.indexOf(out[k])) out[k] = out[k].replace(HALF, '$1'); }
  const all = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const en = had ? !/[\u0600-\u06FF]/.test(had) : !/[\u0600-\u06FF]/.test(lines0.join(' ') + texts.filter((x) => x.own).map((x) => x.t).join(' '));
  const tail = [...Array.from(forms, (f) => (en ? FORM_NOTE_EN : FORM_NOTE)(...f.split('|'))), cut || had ? (en ? (web ? DOSE_NOTE_WEB_EN : DOSE_NOTE_EN) : web ? DOSE_NOTE_WEB : DOSE_NOTE) : ''].filter(Boolean);
  return { a: [all, ...tail].filter(Boolean).join('\n'), cut: cut || (had ? 1 : 0) };
}

// A child: a fixed amount stays only when the source gives it beside a child's age, weight or name. The adult column's clarithromycin 500 mg was
// given to a boy of six (2026-12-27)
const KID = /child|infant|neonat|newborn|p(?:a)?ediatric|\bkg\b|\b(?:years?|yrs?|months?|mths?)\b|طفل|اطفال|رضيع|رضع|مواليد|سنه|سنين|سنوات|شهر|شهور|اشهر/gi;
export function kidDose(a, secs, asked = '') {
  let cut = 0;
  const age = +((ar(digits(asked)).match(/(\d{1,2})\s*-?\s*(?:years?|yrs?|سن[يو]ن|سنوات|سنه)/i) || [])[1] || 0);
  const out = String(a).split('\n').map((l) => {
    const n = (l.match(/\[\d{1,2}\]/g) || []).map((x) => secs[+x.slice(1, -1) - 1]).filter(Boolean), from = n.length ? n : secs, s = digits(l), mine = drugsOf(l).map((d) => d.w);
    if (/mg\s*\/\s*kg|ملغ\s*\/\s*ك|[×=]/i.test(s)) return l;
    const spans = dosesOf(l).filter((d) => isDose(d) && d.dim === 'm' && !d.kind).filter((d) => {
      const v = (s.slice(d.at, d.end).match(/\d+(?:\.\d+)?/) || [])[0];
      return v && !from.some((x) => {
        const t = ar(digits(x.t)).replace(/adults?\s*\|\s*child(?:ren)?/gi, 'adult');   // the head of two columns is no child's row
        const inKids = KID_H.test(ar(`${x.h} ${x.en || ''}`));
        return Array.from(t.matchAll(new RegExp(`(?<![\\d.])${v.replace('.', '\\.')}(?![\\d.])`, 'g'))).some((m) => {
          const b = t.slice(Math.max(0, m.index - 160), m.index), k = Array.from(b.matchAll(KID)).pop();
          // the row of another drug (amoxicillin's 250 mg for clarithromycin) or of another age (8 to 17 years, for a boy of 6) is not his (2026-12-27)
          const last = drugsOf(t.slice(Math.max(0, m.index - 500), m.index)).pop(), r = Array.from(b.matchAll(/(\d{1,2})\s*(?:to|-|–|ل)\s*(\d{1,2})\s*(?:years?|yrs?|سن)/gi)).pop();
          if (mine.length && last && !mine.some((w) => near(w).some((n) => near(last.w).includes(n)))) return false;
          if (age && r && (age < +r[1] || age > +r[2])) return false;
          return (inKids && !/adult|بالغ/i.test(b)) || (k && !/adult|بالغ/i.test(b.slice(k.index)));
        });
      });
    }).map((d) => { const f = d.freq[0]; return [Math.min(d.at, f && f.at < d.at ? f.at : d.at), Math.max(d.end, f && f.at >= d.end ? f.end : d.end)]; });
    if (!spans.length) return l;
    cut += spans.length;
    const now = cutLine(l, spans);
    return mine.length && !drugsOf(now).length ? '' : now;   // «for 5 to 7 days [2]», of no drug
  });
  return { a: out.filter((l, i) => l || !String(a).split('\n')[i]).join('\n'), cut };
}
const KID_H = /child|infant|neonat|p(?:a)?ediatric|طفل|اطفال|رضيع|رضع/i;

/* What a dose taken out leaves behind (owner, 2026-12-27): «3. For juvenile arthritis:» with nothing under it, «If the temperature is less than 102.5°F» */
export function noHeads(a, dose = false) {
  let ls = String(a).split('\n');
  const kind = (l) => (/^\s*[-•*]\s/.test(l) ? 2 : /^\s*\d+[.)]\s/.test(l) ? 1 : 0);
  if (dose) ls = ls.filter((l) => !(kind(l) === 2 && l.length < 110 && /^\s*[-•*]\s+(?:if|when|for|إذا|لو|لما)\s/i.test(l) && !/[,،:]\s*\S/.test(l.replace(/\[\d+\]/g, '').slice(4)) && !dosesOf(l).length));
  const head = (l) => /^\s*(?:\d+[.)]|[-•*])\s.*[:：]\s*(?:\*\*)?\s*$/.test(l);
  return ls.filter((l, i) => { if (!head(l)) return true; const n = ls.slice(i + 1).find((x) => x.trim()); return !!n && (kind(n) > kind(l) || (kind(n) === kind(l) ? /^\s/.test(n) && !/^\s/.test(l) : !/[:：]\s*$/.test(n))); }).join('\n').replace(/\n{3,}/g, '\n\n');
}

/* The dose of an adult: a line on children or infants is not his («10 mg/kg» of a child's row times 80 kg came as his dose of vancomycin, 2026-12-29). And
   a table's row for a weight nobody told («100 kg: 250 mcg», for «his CrCl is 20») is not his answer either */
const ADULT = /\badults?\b|بالغ|(?<!\p{L})(?:رجل|مرا?ه|ختيار|حامل|مرضع)(?!\p{L})|(?:عمر\S*|aged?|age of)\s*(?:1[89]|[2-9]\d)(?!\d)|(?<!\d)(?:1[89]|[2-9]\d)[- ]?(?:years?|yrs?|سن[ةه])/iu;
const KIDL = /child|infant|neonat|newborn|p(?:a)?ediatric|(?<!\p{L})(?:ال|لل|ل|و|ب)*(?:طفل|اطفال|رضيع|رضع|مواليد|خدج)(?!\p{L})/iu;
export function hisOwn(a, q) {
  const s = ar(digits(q)), kid = KIDL.test(s) || /ابن[يه]|بنت[يه]|\b(?:son|daughter|baby|boy|girl)\b/i.test(s), kg = +((s.match(/(\d{2,3})(?:\.\d+)?\s*-?\s*(?:kg|kilo|كيلو|كغ|كجم)/i) || [])[1] || 0), adult = !kid && (ADULT.test(s) || kg >= 50);
  let cut = 0, w = false;
  const out = String(a).split('\n').map((l) => {
    const cs = l.split(/(?<=[.؛;](?:\s*\[\d{1,2}\])*)\s+(?!\[)/), keep = cs.filter((c) => {
      const t = ar(digits(c));
      if (!dosesOf(c).some((d) => isDose({ ...d, measured: false }))) return true;
      if (adult && KIDL.test(t) && !/adult|بالغ|كبار/i.test(t)) return false;
      const m = kg ? null : t.match(/(?:وزن\S*|weigh\w*|weight)[^\d\n<>≥≤]{0,14}(\d{2,3})\s*(?:kg|كغ|كيلو|كجم)(?!\s*(?:و[اأ]ك[تث]ر|or more|\s*(?:-|–|to)))/i);
      // «adults and children weighing greater than 40 kg: 500 mg every 12 hours» is an adult's row: it was cut, and the severe one stayed alone (exam, 2026-12-31)
      if (m && adult && +m[1] <= 50 && /adult|بالغ|كبار/i.test(t) && /greater|more|above|over|at least|[>≥]|فوق|[اأ]ك[تث]ر|[اأ]على|على ال[اأ]قل/i.test(m[0])) return true;
      if (m && +m[1] !== 70 && !new RegExp(`(?<!\\d)${m[1]}(?!\\d)`).test(s)) { w = true; return false; }
      return true;
    });
    if (keep.length === cs.length) return l;
    cut++;
    return keep.join(' ').trim();
  }).filter((l, i) => l || !String(a).split('\n')[i].trim());
  if (w) out.push(/[\u0600-\u06FF]/.test(q) ? 'الجدول بالمصدر بيعطي الجرعة حسب الوزن كمان، ووزنه مش مكتوب بسؤالك: اكتبه وبنشوف سطره.' : 'The table in the source goes by weight too, and his weight is not in your question: tell me and we will find his row.');
  return { a: out.join('\n'), cut };
}
