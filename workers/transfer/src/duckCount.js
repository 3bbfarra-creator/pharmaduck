// A dose counted in tablets, capsules, spoons or drops, with no strength (owner, 2027-01-02: «nefopam: tablet وحدة لـ 3 tablets ثلاث مرات باليوم»): two tablets
// of 30 mg and two of 60 are not the same dose. The strength of one comes from the same source; when the source has none, it is said, and a count from the web goes.
//   counted(q, a, secs) → the answer, or null when nothing was counted bare
import { digits } from './duckTrust.js';
import { ar, found as drugs } from './duckFamily.js';
import { isDoseNote } from './duckDose.js';

const SOLID = 'tablets?|tabs?|caplets?|capsules?|caps|pills?|حب[هة]|حبات|حبتين|حبتان|حبوب|قرص|قرصين|اقراص|كبسول[هة]|كبسولات|كبسولتين', WET = 'teaspoon(?:ful)?s?|tablespoon(?:ful)?s?|tsp|tbsp|spoon(?:ful)?s?|drops?|ملعق[هة]|ملعقتين|ملاعق|معلق[هة]|معلقتين|نقط[هة]|نقطتين|نقاط|قطرات|قطرتين';
const N = '(?:\\d{1,2}(?:[.,/]\\d+)?|½|نص|ربع|half|one|two|three|four|a|an|تلات|ثلاث|اربع|خمس|ست|حوالي)', MORE = '(?:وحده|واحده|واحد)';
const PAIR = /(?<!\p{L})(?:حبتين|حبتان|قرصين|كبسولتين|ملعقتين|معلقتين|نقطتين|قطرتين)(?!\p{L})/iu;
const COUNT = new RegExp(`(?<![\\p{L}\\d])(?:${N}(?:\\s*(?:-|–|to|or|او|ل|لـ)\\s*(?:\\d+|two|three|four))?\\s*(?:film-coated\\s+)?(?:${SOLID}|${WET})|(?:${SOLID}|${WET})\\s+${MORE}|(?:tablet|capsule|drop|teaspoon|tablespoon|حب[هة]|قرص|كبسول[هة]|ملعق[هة]|معلق[هة]|نقط[هة])\\s+(?:كل|مره|مرتين|\\d+ مرات|(?:تلات|ثلاث|اربع) مرات|باليوم|يوميا?|قبل|بعد|الصبح|المسا|once|twice|daily|every|\\d+ times|three times))(?!\\p{L})`, 'iu'), LIQ = new RegExp(`(?<!\\p{L})(?:${WET})(?!\\p{L})`, 'iu');
const MASS = /\d\s*(?:mg|mcg|µg|micrograms?|milligrams?|g|grams?|units?|iu|meq|mmol|ملغم?|مغ|مجم|ملجم|غرام|وحده)(?![\p{L}])/iu;
// an eye, an ear or a nose takes drops, and a pack of contraceptives a tablet a day: nobody counts their milligrams
const PLAINLY = /(?<!\p{L})(?:ال|لل|ب|بال)?(?:عين|عيون|اذن|دان|انف|منخر\S*)(?!\p{L})|منع (?:ال)?حمل|\b(?:eyes?|ears?|nose|nasal|nostrils?|ophthalmic|otic|contracepti\w*|birth control)\b/iu;
const U = '(mg|mcg|micrograms?|g)', V = '(\\d+(?:[.,/]\\d+)*)', T = '(?:tablets?|capsules?|caplets?)';
const STRONG = [new RegExp(`(?<![\\d.,/])${V}\\s*${U}\\b(?!\\s*(?:/|per|daily|a day|once|twice|every|three|in\\b))\\s+(?:(?!or\\b|and\\b|to\\b|daily|every|once|twice)[\\w-]+\\s+){0,3}?${T}\\b`, 'giu'), new RegExp(`\\b(?:each|one|1|per)\\s+(?:[\\w-]+\\s+){0,2}?${T}\\s+(?:contains?|has|of|is|=)?\\s*(?:[\\w-]+\\s+){0,4}?${V}\\s*${U}\\b`, 'giu'), new RegExp(`\\b${T}\\s+(?:of|containing)\\s+${V}\\s*${U}\\b`, 'giu'),
  new RegExp(`(?<![\\d.,/])${V}\\s*(mg|ملغم?|مغ)\\s*(?:ل?ل?حبه|بالحبه|حبوب|اقراص|كبسول\\S*)`, 'giu'), new RegExp(`(?:الحبه|حبه|قرص|كبسوله)\\s+(?:تركيز\\s+|فيها\\s+|من\\s+)?${V}\\s*(mg|ملغم?|مغ)(?![\\p{L}])`, 'giu')];
const WETS = [/(?<![\d.,/])(\d+(?:[.,]\d+)?)\s*(mg|mcg|g)\s*(?:\/|per|in(?: each)?|لكل|ب)\s*(\d+(?:\.\d+)?)?\s*(?:mls?|مل)(?!\p{L})/giu];
const strengths = (t0, wet, of = []) => { const s = new Set(); ar(digits(t0)).split(/[.;\n](?=\s|$)/).filter((t) => !of.length || of.some((w) => t.toLowerCase().includes(w))).forEach((t) => { for (const re of wet ? WETS : STRONG) for (const m of t.matchAll(re)) s.add(wet ? `${m[1]} ${m[2]}/${m[3] && m[3] !== '1' ? `${m[3]} ` : ''}mL` : `${m[1]} ${/^(?:مل|مغ)/.test(m[2]) ? 'mg' : m[2].replace(/^micrograms?$/i, 'mcg')}`); }); return [...s]; };
const bare = (s) => { const x = ar(digits(s)); return (COUNT.test(x) || PAIR.test(x)) && !MASS.test(x); };
const SPLIT = /(?<=[.؟!؛;](?:\s*\[\d+\])*)\s+/;

export const isCount = (l) => /^(?:المصدر كاتب الجرعة بعدد|التركيز بنفس المصدر|The source counts the dose in|Strength in the same source)/.test(String(l));
export function counted(q, a, secs) {
  const en = !/[\u0600-\u06FF]/.test(q);
  if (PLAINLY.test(ar(q)) || !String(a).split('\n').some((l) => !isDoseNote(l) && l.split(SPLIT).some(bare))) return null;
  let wet = false, cut = false, none = false; const refs = new Set(), found = new Set();
  const lines = String(a).split('\n'), hit = lines.flatMap((l, i) => l.split(SPLIT).map((s, k) => (bare(s) && !PLAINLY.test(ar(s)) ? { i, k, s, r: (/\[\d/.test(s) ? s : l).match(/\d+(?=\])/g) || [] } : null)).filter(Boolean));
  if (!hit.length) return null;
  hit.forEach((h) => { wet = wet || LIQ.test(ar(h.s)); });
  const dry = !wet, of = drugs(q).filter((d) => !d.cls).map((d) => d.w.toLowerCase()), all = (d) => `${d.h || ''}. ${d.s || ''}. ${d.t || ''}`;
  // it is told elsewhere in the answer: «الحبة 30 mg»
  if (strengths(a, wet).length) return null;
  const drop = new Set();
  hit.forEach((h) => {
    const mine = h.r.map((n) => secs[+n - 1]).filter(Boolean), from = mine.length ? secs.filter((d) => mine.includes(d) || (d.url && mine.some((m) => m.url === d.url))) : secs, one = new Set();
    from.forEach((d) => strengths(all(d), wet).forEach((x) => { one.add(x); }));
    // a page that names other medicines too: the ones told beside this one's name
    if (one.size > 1 && of.length) { const near = new Set(from.flatMap((d) => strengths(all(d), wet, of))); if (near.size) { one.clear(); near.forEach((x) => one.add(x)); } }
    h.r.forEach((n) => refs.add(n));
    if (one.size) { one.forEach((x) => found.add(x)); const at = secs.findIndex((d) => from.includes(d) && strengths(all(d), wet).some((x) => one.has(x))); if (at >= 0) refs.add(String(at + 1)); }
    if (one.size !== 1) { none = true; if (mine.length ? mine.every((d) => d.k === 'web') : true) { drop.add(`${h.i}.${h.k}`); cut = true; } }
  });
  const n = [...refs].slice(0, 3).map((x) => `[${x}]`).join(''), last = Math.max(...hit.map((h) => h.i));
  // the dose in mg is there beside it: the count goes, and nothing is missing
  const rest = lines.map((l, i) => l.split(SPLIT).filter((_, k) => !drop.has(`${i}.${k}`)).join(' ').trim());
  if (cut && rest.some((l) => MASS.test(ar(digits(l))) && /\[\d/.test(l))) return hit.every((h) => drop.has(`${h.i}.${h.k}`)) ? rest.filter((l, i) => l || !lines[i].trim()).join('\n').trim() : null;
  const unit = dry ? (en ? 'tablet or capsule' : 'الحبة') : (en ? 'mL' : 'الـ mL'), by = dry ? (en ? 'tablets or capsules' : 'الحبات') : (en ? 'spoons or drops' : 'الملاعق أو النقط'), l = [...found];
  const add = !none && l.length === 1 ? (en ? `Strength in the same source: **${l[0]}${dry ? ' in one tablet or capsule' : ''}** ${n}.` : `التركيز بنفس المصدر: **${dry ? `الحبة ${l[0]}` : l[0]}** ${n}.`)
    : l.length > 1 ? (en ? `The source counts the dose in ${by}, and there is more than one strength (${l.slice(0, 4).join(', ')}) ${n}${cut ? ', so I did not write a number: take the dose in mg from the label of the medicine.' : '. Check which one it means.'}` : `المصدر كاتب الجرعة بعدد ${by}، وفي أكتر من تركيز (${l.slice(0, 4).join(' و')}) ${n}${cut ? '، فما كتبتلك العدد: خد الجرعة بالـ mg من نشرة الدوا.' : '. تأكد أي واحد المقصود.'}`)
      : (en ? `The source counts the dose in ${by} and does not say how many mg are in one ${unit} ${n}${cut ? ', so I did not write the number: check the strength on the box or in the label.' : '. Check the strength on the box or in the label.'}` : `المصدر كاتب الجرعة بعدد ${by}، وما بيذكر كم mg ب${dry ? 'الحبة' : 'كل mL'} ${n}${cut ? '، فما كتبتلك العدد: شوف التركيز عالعلبة أو بنشرة الدوا.' : '. شوف التركيز عالعلبة أو بنشرة الدوا.'}`);
  // in the place of the count, before what comes after it
  return lines.flatMap((l, i) => { const p = l.split(SPLIT), x = p.some((_, k) => drop.has(`${i}.${k}`)) ? p.filter((_, k) => !drop.has(`${i}.${k}`)).join(' ').trim() : l; return [...(x.trim() || !l.trim() ? [x] : []), ...(i === last ? [add.replace(/\s+\./g, '.')] : [])]; }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
