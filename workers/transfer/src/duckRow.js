// A dose as its source gives it, for this patient (owner, 2026-12-27): piperacillin/tazobactam at CrCl 15 was written «every 12 hours», the row of
// CrCl under 10; the guard cut that, and «4.5 g» stayed with no «how often». Here, in code: the unit of a number is read from its table's title or
// from the same leaflet, the row is the one of the patient's own kidney function, and a repeated dose that has no «how often» takes it from its source,
// or is said to miss it. Nothing is written from memory.
import { digits } from './duckTrust.js';
import { dosesOf, isDose, sayLong } from './duckDose.js';
import { subsOf, meet } from './duckNames.js';
import { ar } from './duckFamily.js';
import { illsOf } from './duckGroup.js';

const U = 'grams?|g|mg|milligrams?|mcg|micrograms?|units?';
// «every 6 (six) hours», «8hrly» → «every 6 hours»
export const hourly = (t) => String(t || '').replace(/\b(every\s+\d{1,2})\s*\([a-z -]+\)\s*(?=h)/gi, '$1 ').replace(/(?<![\d.])(\d{1,2})\s*-?\s*(?:hrly|hourly)\b/gi, 'every $1 hours');
const BARE = /(?<![\d.,/–-])(\d+(?:\.\d+)?)((?:\s*[-–]\s*\d+(?:\.\d+)?)?)(?=\s+(?:every|q)\s*\d{1,2}\s*h|\s*(?:b\.?i\.?d|t\.?i\.?d|q\.?i\.?d)\b)/gi;
// «2.25 every 8 hours» under «(As total grams …)», or of a leaflet that says «2.25 g» elsewhere: only when it gives one unit for it
export function unitize(t0) {
  const t = hourly(t0);
  return t.replace(BARE, (m, n, n2, at) => {
    const title = Array.from(t.slice(Math.max(0, at - 1500), at).matchAll(new RegExp(`\\((?:[^()\\d]{0,40}\\b)?(mg\\s*/\\s*kg|${U})\\b[^()\\d]{0,80}\\)`, 'gi'))).pop();
    const same = new Set(Array.from(t.matchAll(new RegExp(`(?<![\\d.,])${n.replace('.', '\\.')}\\s*((?:${U})(?:\\s*/\\s*kg)?)\\b`, 'gi'))).map((x) => x[1].toLowerCase().replace(/\s/g, '').replace(/^grams?$/, 'g')));
    const u = title ? title[1].replace(/^grams?$/i, 'g') : same.size === 1 && (n.includes('.') || +n > 9) ? Array.from(same)[0] : '';   // «take 1 every 8 hours» is a tablet
    return u ? `${n}${n2} ${u}` : m;
  });
}

/* ---------- the kidneys ---------- */
const KID = '(?:cr\\s?cl|cl\\s?cr|creatinine clearance|e?gfr|clearance|تصفية)';
const HUNDRED = (n) => n > 0 && n < 200;
// the patient's own number: «CrCl عنده 20», «eGFR of 25»
export function crOf(q) {
  const m = digits(q).match(new RegExp(`${KID}([^\\d\\n.؟?]{0,30})(\\d{1,3})(?!\\d|\\s*(?:-|–|to)\\s*\\d)`, 'i'));
  return m && HUNDRED(+m[2]) ? +m[2] - (/<|less|under|below|أقل|اقل|تحت/i.test(m[1]) ? 1 : 0) : 0;
}
const BAND = /(?:(>|≥|<|≤|greater than|more than|less than|below|above|under|over|(?:أ|ا)ك[تث]ر من|(?:أ|ا)قل من)\s*(?:or equal to\s*)?(\d{1,3})(?![\d.,]*\d)|(?<![\d.,])(\d{1,3})\s*(?:-|–|—|to|إلى|الى|and|و|لـ?)\s*(?:<\s*)?(\d{1,3})(?![\d.,]*\d))\s*[*†]?\s*(m[lL]\s*\/\s*min(?:ute)?|مل\s*\/\s*(?:دقيقة|د))?/gi;
const limits = (m) => (m[1] ? (/>|≥|greater|more|above|over|ك[تث]ر/i.test(m[1]) ? [+m[2], 999] : [0, +m[2] - (/≤/.test(m[1]) ? 0 : 0.5)]) : [+m[3], +m[4]]);
// a table's cell that is a range and no more: «20 to 40 mL/min», «>10 to 25», «≥30 and <60»
export const bandCell = (c0) => {
  const c = digits(c0).replace(/\s*\/\s*1\.73\s*m\s*(?:2|²)/g, ''), l = Array.from(c.matchAll(BAND));
  const two = c.match(/^\D*?(?:>|≥)\s*(\d{1,3})\s*(?:-|–|to|and|,)?\s*(<|≤|up to)?\s*(\d{1,3})(?!\d)/i);
  if (two && +two[3] > +two[1] && c.length < 40) return [+two[1] + (/≥/.test(c) ? 0 : 0.5), +two[3] - (two[2] === '<' ? 0.5 : 0)];
  return l.length === 1 && c.length < 40 && c.replace(l[0][0], '').replace(/[^\p{L}\d]/gu, '').length < 14 ? limits(l[0]) : null;
};
// → [{ lo, hi, t }]: each range of kidney function in a source with the doses it gives there
export function bandsOf(text) {
  const out = [], t = unitize(digits(text)).replace(/\s*\/\s*1\.73\s*m(?:2|²)/g, '');
  // a table in a web page's text: a row of ranges, then a row of doses with as many cells
  const groups = []; let g = [];
  t.split('|').map((c) => c.trim()).forEach((c) => { if (!c || /^-+$/.test(c) || c.startsWith('[...]')) { if (g.length) groups.push(g); g = []; } else g.push(c); }); if (g.length) groups.push(g);
  const skip = new Set();
  groups.forEach((h, i) => {
    const b = h.map(bandCell);
    if (b.filter(Boolean).length < 2 || !new RegExp(KID + '|ml\\s*/\\s*min', 'i').test(t)) return;
    skip.add(h.join('|'));
    const row = groups.slice(i + 1, i + 3).find((r) => r.length === h.length && r.filter((c) => dosesOf(c).some(isDose)).length > 1);
    if (row) b.forEach((x, k) => { if (x) out.push({ lo: x[0], hi: x[1], t: row[k] }); });
  });
  // a sentence, or a row of a table told as one: the doses after a range are its own; when the first dose comes before the first range, the ones before it are
  t.split(/\n|(?<=[.;؛])\s+(?=[\p{Lu}\p{Lo}•-])|\|\s*\||\[\.\.\.\]|\(\d\.\d+[^)]*\)|\s-\s(?=\p{Lu})/u).forEach((s) => {
    if (skip.has(s.split('|').map((c) => c.trim()).filter(Boolean).join('|'))) return;
    const l = Array.from(s.matchAll(BAND)).filter((m) => m[5] || new RegExp(`${KID}[^.;]{0,60}$`, 'i').test(s.slice(0, m.index)));
    if (!l.length) return;
    const ds = dosesOf(s).filter((d) => isDose(d) && ['m', 'u'].includes(d.dim) && !l.some((m) => d.at >= m.index && d.at < m.index + m[0].length));
    if (!ds.length) return;
    const before = l.length > 1 && ds[0].at < l[0].index;
    l.forEach((m, k) => {
      const [lo, hi] = limits(m), from = l.length === 1 ? 0 : before ? (k ? l[k - 1].index + l[k - 1][0].length : 0) : m.index + m[0].length, to = l.length === 1 ? s.length : before ? m.index : k + 1 < l.length ? l[k + 1].index : s.length;
      if (ds.some((d) => d.at >= from && d.at < to)) out.push({ lo, hi, t: s.slice(from, to), at: from, end: to });
    });
  });
  return out;
}

/* ---------- how often ---------- */
const say = (k, en) => (k === '24' ? (en ? 'once daily' : 'مرة باليوم') : sayLong(k, en) ? sayLong(k, en) : en ? `every ${k} hours` : `كل ${k} ${+k > 10 ? 'ساعة' : 'ساعات'}`);
const keysOf = (l) => { const s = new Set(l.map((d) => d.keys.filter((k) => /^\d+$/.test(k)).join('-'))); return s.size === 1 && Array.from(s)[0] ? Array.from(s)[0] : ''; };
const sayAll = (k, en) => { const l = k.split('-'); return l.length > 1 ? (en ? `every ${l.join('–')} hours` : `كل ${l.join('–')} ساعات`) : say(l[0], en); };
// given once, or a limit, or the whole day's
const ONCE = /loading|\bstat\b|single|one[- ]time|\bonce\b|bolus|initial(?:ly)?|max|up to|exceed|per day|\/\s*day|total|daily|a day|الكلي[ةه]|[إا]جمالي|بالمجموع|infusion|puff|\bprn\b|as needed|dialysis|times? (?:a|per|daily)|divided|تحميل|تسريب|تنقيط|على مد(?:ى|ار)|خلال (?:ال\S*\s+)?(?:\d|ساع|نص)|over (?:the (?:next|following) )?(?:\d|an? hour|one|four)|تتجاوز|يتجاوز|جرعة (?:وحدة|واحدة|مفردة|أولى)|[أا]قصى|القصوى|باليوم|يومي|بخ|غسيل|عند اللزوم|(?:مرات|مرتين|مرة)|كل \d/i;
// a rapid drug of an emergency is given again in minutes, if at all: «a second dose of 12 mg» of adenosine had «every 12 hours» put after it here (2026-12-30)
const RAPID = /adenosine|[أا]د[يى]نوز[يى]ن|naloxone|نالوكسون|glucagon|[جغ]لوك[اا]?[جغ]ون|epinephrine|adrenalin|[أا]درينالين|[أا]بينفرين|atropine|[أا]تروبين|amiodarone|flumazenil|lipid emulsion/i;
const AGAIN = ['ناقص بالمصدر: بعد كم دقيقة بتتكرر الجرعة إذا ما استجاب.', 'Missing in the source: after how many minutes the dose is repeated if there is no response.'];
const MISS = ['ناقص بالمصدر: كل كم ساعة بتنعطى هالجرعة.', 'Missing in the source: how often this dose is given.'];
export const isMissNote = (l) => [...MISS, ...AGAIN].includes(String(l).trim());
const same = (x, d) => x.dim === d.dim && x.kind === d.kind && d.vals.every((v) => x.vals.includes(v));

// before the guard: the row of another range of kidney function gives way to the patient's own, and a missing «how often» is filled in
export function matchRow(a, secs, asked) {
  const cr = crOf(asked), en = !/[\u0600-\u06FF]/.test(a), src = secs.map((x) => ({ x, t: unitize(digits(x.t)) }));
  return String(a).split('\n').map((l0) => {
    const l = digits(l0), ds = dosesOf(l).filter((d) => isDose(d) && ['m', 'u'].includes(d.dim) && !d.day);
    if (!ds.length || l.length !== l0.length) return l0;
    const refs = Array.from(l.matchAll(/\[(\d{1,2})\]/g)).map((m) => src[+m[1] - 1]).filter(Boolean), from = refs.length ? refs : src, mine = cr ? bandsOf(l) : [];
    const subs = subsOf(`${l} ${asked}`), of = from.filter((s) => !subs.size || meet(subs, subsOf(`${s.x.h || ''} ${s.t}`)));
    const ops = [];
    ds.forEach((d) => {
      const f = d.freq[0], own = mine.find((b) => b.at !== undefined && d.at >= b.at && d.at < b.end);
      if (cr && !(own && (cr < own.lo || cr > own.hi))) {   // a line that lists the other ranges as well keeps each with its own dose
        const bs = of.flatMap((s) => bandsOf(s.t).map((b) => ({ ...b, ds: dosesOf(b.t).filter(isDose) }))), hit = bs.filter((b) => b.ds.some((x) => same(x, d))), here = hit.filter((b) => cr >= b.lo && cr <= b.hi);
        const k = keysOf(here.flatMap((b) => b.ds.filter((x) => same(x, d))));
        if (here.length && k && (!f || !d.keys.some((x) => k.split('-').includes(x)))) { ops.push(f ? [f.at, f.end, sayAll(k, en)] : [d.end, d.end, ' ' + sayAll(k, en)]); return; }
        if (hit.length && !here.length) {
          const right = bs.filter((b) => cr >= b.lo && cr <= b.hi && b.ds.length === 1), r = right[0] && right[0].ds[0];
          if (r && new Set(right.map((b) => b.ds[0].raw)).size === 1 && keysOf([r])) ops.push([d.at, d.end, r.raw], f ? [f.at, f.end, sayAll(keysOf([r]), en)] : [d.end, d.end, ' ' + sayAll(keysOf([r]), en)]);
          else ops.push([d.at, f && f.at >= d.end ? f.end : d.end, '\u0002']);
          return;
        }
        if (hit.length) return;
      }
      if (f || cr || ONCE.test(l) || RAPID.test(`${l} ${asked}`)) return;
      const k = keysOf(of.flatMap((s) => s.t.split('\n').flatMap((r) => dosesOf(r))).filter((x) => same(x, d) && x.keys.length && (!subs.size || !x.drugs.length || meet(subs, subsOf(x.drugs.join(' '))))));
      if (k) ops.push([d.end, d.end, ' ' + sayAll(k, en)]);
    });
    return ops.sort((p, q) => q[0] - p[0] || q[1] - p[1]).reduce((s, [i, j, w]) => s.slice(0, i) + w + s.slice(j), l0);
  }).filter((l) => !l.includes('\u0002')).join('\n');
}
// does an answer give a dose, or say what becomes of it? «CrCl 15 mL/min» is an amount and no dose
export const givesDose = (a) => String(a).split('\n').some((l) => dosesOf(digits(l)).some((d) => isDose(d) && (['m', 'u'].includes(d.dim) || d.freq.length)) || (/\[\d/.test(l) && /(?:reduc|lower|decreas|adjust|بنقلل|نقلل|تقليل|بتقل|خف[ّ]?ض|تخفيض|بتنزل)[^.\n]{0,40}\d\s*%|\d\s*%[^.\n]{0,30}(?:of the (?:usual|normal|full|dose)|من (?:ال)?جرع|reduc|less|أقل|اقل)|\bhalf\b|(?<!\p{L})نص(?:ف)?(?!\p{L})|no (?:dos\w+ |renal )*(?:adjust|chang|reduc)|(?:ما|بدون) \S*\s?(?:تعديل|تغيير)|\b(?:tablet|puff|drop)s?\b|بخ\S*|حب[ةه]/iu.test(l)));
// after it: a dose of another infection is not the answer («amoxicillin 250 mg for pneumonia», for his otitis), and what still has no «how often» says so
export function afterRow(a, asked, dose) {
  const mine = illsOf(asked), en = !/[\u0600-\u06FF]/.test(asked);
  let cut = 0, miss = false;
  const ls = String(a).split('\n').filter((l) => {
    const ds = dosesOf(digits(l)).filter((d) => isDose(d) && ['m', 'u'].includes(d.dim));
    if (!ds.length) return true;
    const of = illsOf(l);
    if (dose && mine.length && of.length && !of.some((k) => mine.includes(k))) { cut++; return false; }
    return true;
  });
  ls.forEach((l, i) => { const s = digits(l), ds = dosesOf(s).filter((d) => isDose(d) && ['m', 'u'].includes(d.dim) && !d.kind.includes('r')); if (ds.length && ds.every((d) => !d.freq.length && !d.day) && !ONCE.test(ar(s)) && !ONCE.test(s) && !ONCE.test(ls.slice(0, i).reverse().find((x) => /[:：]\**\s*$/.test(x)) || '') && !(ls[i + 1] && dosesOf(digits(ls[i + 1])).length === 0 && ONCE.test(ls[i + 1]))) miss = true; });
  if (dose && miss) { const fast = RAPID.test(asked), l = fast ? AGAIN : MISS; if (!fast || !/(?:min(?:ute)?s?|دق[اي]\S*)(?!\p{L})/iu.test(a)) ls.push(l[en ? 1 : 0]); }
  return { a: ls.join('\n'), cut, miss: dose && miss };
}
