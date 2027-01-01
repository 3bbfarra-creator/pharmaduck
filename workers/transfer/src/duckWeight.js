// A child's dose by his weight (owner, 2026-12-27): «كم جرعة … لطفل وزنه 14 كيلو؟» went to the calculator, which had no mg/kg to work with, and came
// back with «14 kg × = 210 mg» or with no dose at all; from the web it had no daily limit. The mg/kg, how often and the limit are read from the source;
// the sum is made here, in code, and a limit the source does not give is said to be missing.
import { digits } from './duckTrust.js';
import { dosesOf, sayLong } from './duckDose.js';
import { subsOf, meet } from './duckNames.js';
import { isMissNote } from './duckRow.js';

const n1 = (x) => String(+x.toFixed(x < 10 ? 2 : 1));
export function weightOf(q) {
  const s = digits(q), m = s.match(/(?<![\d.\/])(\d{1,3}(?:\.\d+)?)\s*[- ]?(kgs?|kilos?|kilograms?|كيلو\S*|كغم?|كجم|lbs?|pounds?|باوند)(?![a-z])/i) || s.match(/(?:وزن\S*|weigh\w*|weight)\s*(?:هو|is|of|:)?\s*(\d{1,3}(?:\.\d+)?)(?![\d.]*\s*(?:mg|g\b|غرام))/i);
  const w = m ? +m[1] * (/lb|pound|باوند/i.test(m[2] || '') ? 0.4536 : 1) : 0;
  return w > 0.4 && w < 200 ? w : 0;
}
const OVER = /(?:above|over|more than|greater than|فوق|(?:أ|ا)ك[تث]ر من)\s*\**$/i;   // «doses above 50 mg/kg/day are not recommended» is no dose
const MAX = /max|exceed|(?:no|not) more than|up to|limit|(?:أ|ا)قصى|القصوى|(?:ت|ي|ن)تجاوز|(?:ت|ي|ن)زيد عن|(?:أ|ا)كتر من/i;
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, 'مرتين': 2, 'تلات': 3, 'ثلاث': 3, 'أربع': 4, 'اربع': 4, 'خمس': 5, 'ست': 6 };
const W = '(\\d{1,2}|one|two|three|four|five|six|مرتين|تلات|ثلاث|(?:أ|ا)ربع|خمس|ست)';
// «maximum 3 g per day» is an amount, not 3 times (2026-12-28)
const DOSES = new RegExp(`(?<![\\d.])${W}(?![\\d.])(?!\\s*(?:[–-]\\s*\\d+\\s*)?(?:m?c?g|µg|mL|kg|units?|hours?|hrs?|h|(?:ملغ|مغ|ملي|غم|غرام|جم|جرام|مل|كغ|كيلو|وحد|ساع)\\S*)(?![a-z]))\\s*(?:\\([a-z\\d]+\\)\\s*)?(?:doses|times|مرات|جرعات)?\\s*(?:\\S+\\s+){0,2}?(?:in|per|within|a|/|خلال|كل|في|ب)\\s*(?:ال)?(?:any\\s*|a\\s*)?(?:24|day|يوم)`, 'i');
const KIDS = /child|infant|p(?:a)?ediatric|\bkg\b|\b(?:years?|months?)\b|طفل|اطفال|أطفال|سنين|سنوات/i;
const SUM = /×|\bx\b\s*\d|=/;
export const isWeightLine = (l) => /^(?:\*\*(?:لوزن|For) [\d.]+ kg:\*\*|(?:أقصى باليوم|Daily maximum)|المصدر ما ذكر أقصى كمية باليوم|The source gives no daily maximum|- (?:[\p{L}\d/-]+: )?[\d.–]+ (?:mg|units)\/kg(?:\/day)? × )/u.test(String(l).trim());
const say = (k, en) => (k.length > 1 ? (en ? `every ${k.join('–')} hours` : `كل ${k.join('–')} ساعات`) : +k[0] === 24 ? (en ? 'once daily' : 'مرة باليوم') : sayLong(k[0], en) ? sayLong(k[0], en) : en ? `every ${k[0]} hours` : `كل ${k[0]} ${+k[0] > 10 ? 'ساعة' : 'ساعات'}`);

// «12 kg (8 to 11 kg): 62.5 mg», with «12 kg to 19 kg, 125 mg» in the source (2026-12-30): a sentence on another weight's row goes, and the source's own row comes
const KG = '(?:kgs?|كغم?|كيلو\\S*|كجم)', BAND = new RegExp(`(?<![\\d.])(\\d{1,3}(?:\\.\\d+)?)\\s*${KG}?\\s*(?:to|-|–|لـ?|إلى|الى|حتى)\\s*(\\d{1,3}(?:\\.\\d+)?)\\s*${KG}(?![a-z/])`, 'gi');
export function bandGuard(a, secs, q) {
  const w = weightOf(q);
  if (!w) return a;
  const bands = (s) => Array.from(digits(s).matchAll(BAND)).map((m) => ({ at: m.index, end: m.index + m[0].length, in: w >= +m[1] && w < +m[2] + 1 })), mg = /\d\s*(?:mg|ملغ|مغ)/i;
  return String(a).split('\n').map((l) => {
    let row = '';
    const out = l.split(/(?<=[.؛;](?:\s*\[\d+\])*)\s+/).filter((c) => {
      const b = bands(c);
      if (b.length !== 1 || b[0].in || !mg.test(c)) return true;
      const subs = subsOf(l).size ? subsOf(l) : subsOf(a);
      for (const r of c.match(/\[\d{1,2}\]/g) || l.match(/\[\d{1,2}\]/g) || []) {
        const t = String((secs[+r.slice(1, -1) - 1] || {}).t || ''), ok = bands(t).find((y) => y.in && meet(subs, subsOf(t.slice(Math.max(0, y.at - 260), y.at))) && mg.test(t.slice(y.end, y.end + 30)));
        if (ok) { row = `«${t.slice(ok.at).split(/[|\n;]|\.\s/)[0].trim().slice(0, 110)}» ${r}`; break; }
      }
      return false;
    });
    return [...out, row].filter(Boolean).join(' ');
  }).join('\n').replace(/\n{3,}/g, '\n\n');
}
export const perKilo = (a) => String(a).split('\n').some((l) => dosesOf(digits(l)).some((d) => d.kind === 'k'));
export function byWeight(a, secs, q) {
  // a sum with a number missing goes whole («14 kg × = 210 mg»)
  let ls = String(a).split('\n').filter((l) => !isWeightLine(l) && !/[×*÷]\s*(?:=|$)|=\s*(?:[.،,]|$)|(?:^|[:：(])\s*[×÷=]/.test(l.replace(/\*\*|\[\d+\]/g, '').trimEnd()));
  // one written before (the answer is guarded again after a change) is made anew
  const w = weightOf(q), en = !/[\u0600-\u06FF]/.test(q);
  if (!w) return ls.join('\n');
  const seen = new Set(), out = [], used = new Set();
  let day = false, top = 0, most = 0;
  ls.forEach((l) => {
    const refs = Array.from(new Set(l.match(/\[\d{1,2}\]/g) || []));
    if (!refs.length || /^(?:انتبه|Note): /.test(l)) return;   // a warning's quote gave amoxicillin's 30 mg/kg to the one allergic to it (2026-12-30)
    const s = digits(l);
    dosesOf(s).forEach((d) => {
      if (d.kind !== 'k' || !['m', 'u'].includes(d.dim) || d.measured || MAX.test(s.slice(Math.max(0, d.at - 30), d.at)) || OVER.test(s.slice(0, d.at).trimEnd())) return;
      const ks = d.freq.length ? d.keys.filter((k) => /^\d+$/.test(k)).map(Number).sort((x, y) => x - y) : [], whole = d.day || (d.freq[0] && d.freq[0].k.includes('D')) || (!/per dose|\/\s*dose|لكل جرعة/i.test(s.slice(d.at, d.end + 40)) && (/(?:total daily|daily dose|الجرعة اليومية|المجموع اليومي)[^.]{0,60}$/i.test(s.slice(0, d.at)) || /^[^.]{0,30}(?:divided|مقس[ّ]?م)/i.test(s.slice(d.end)))),   // «total daily dose … 50 to 75 mg/kg, divided every 12 hours»: twice the dose came out (2026-12-29)
        id = d.vals.join('-') + whole + ks.join('-');
      if (seen.has(id) || out.length > 3 || (!ks.length && !whole)) return;
      seen.add(id); refs.forEach((r) => used.add(r));
      const u = d.dim === 'u' ? 'units' : 'mg', r = (f) => d.vals.map((v) => n1(v * w * f)).join('–'), split = whole && ks.length && ks[0] < 24;
      // «every 8 to 12 hours»: each has its own dose; one dose for both gave a third of the day twice a day (owner's list, 2026-12-27)
      const each = (split ? Array.from(new Set([ks[0], ks[ks.length - 1]])) : []).map((k) => `${r(k / 24)} ${u} ${say([String(k)], en)}`).join(en ? ', or ' : '، أو ');
      if (whole) day = true; else { top = Math.max(top, d.vals[d.vals.length - 1]); most = Math.max(most, 24 / ks[0]); }
      // «6 mg/kg × 20 kg» of clindamycin stood nameless under an answer on cephalexin (2026-12-30)
      const near = s.slice(0, d.at).split(/[.؛;]\s/).pop().toLowerCase(), mine = d.drugs.length > 1 ? d.drugs.filter((x) => near.includes(x.toLowerCase())) : d.drugs;
      const who = subsOf(a).size > 1 && mine.length ? `${mine.join('/')}: ` : '';
      out.push(`- ${who}${d.vals.map(n1).join('–')} ${u}/kg${whole ? '/day' : ''} × ${n1(w)} kg = ${r(1)} ${u}${whole ? (en ? '/day' : ' باليوم') : ''}${split ? ` = ${each}` : ks.length && !(whole && d.freq.every((f) => f.soft)) ? ' ' + say(ks.map(String), en) : ''} ${refs.join('')}`);
    });
  });
  if (!out.length) return ls.join('\n');
  // the limit of a day: in the answer, else in the passages it cites, beside the same drug
  const subs = subsOf(`${q}\n${a}`), from = Array.from(used).map((r) => [r, secs[+r.slice(1, -1) - 1]]).filter((x) => x[1]);
  const said = [...ls.map((l) => [(l.match(/\[\d{1,2}\]/) || [''])[0], l]), ...from.concat(secs.map((s, i) => [`[${i + 1}]`, s])).flatMap(([r, s]) => (subs.size && !meet(subs, subsOf(`${s.h || ''} ${s.t}`)) ? [] : String(s.t).split(/\n|(?<=\.)\s+/).filter((x) => KIDS.test(x) || /mg\s*\/\s*kg/i.test(x)).map((x) => [r, x])))].filter((x) => x[0] && MAX.test(x[1]));
  let cap = null, times = null;
  said.forEach(([r, l]) => {
    const s = digits(l);
    if (!cap) dosesOf(s).forEach((d) => { if (!cap && d.dim === 'm' && d.kind === 'k' && (d.day || (d.freq[0] && d.freq[0].k.join() === '24')) && MAX.test(s.slice(Math.max(0, d.at - 60), d.at + 60)) && (!top || d.vals[0] > top)) cap = { r, v: d.vals[d.vals.length - 1] }; });
    const m = !times && s.match(DOSES), n = m ? +m[1] || NUM[m[1].toLowerCase()] || NUM[m[1].replace('أ', 'ا')] : 0;
    if (n > 1 && n < 13) times = { r, n };
  });
  if (!day || top) {   // a whole-day dose for another illness does not hide the limit of the usual one
    const bits = [times ? (en ? `${times.n} doses ${times.r}` : `${times.n} مرات ${times.r}`) : '', cap ? `${n1(cap.v)} mg/kg × ${n1(w)} kg = ${n1(cap.v * w)} mg ${cap.r}` : ''].filter(Boolean);
    if (bits.length) out.push(`${en ? 'Daily maximum' : 'أقصى باليوم'}: ${bits.join(en ? ', and ' : '، و')}.`);
    if (!cap) out.push(en ? 'The source gives no daily maximum in mg/kg: do not go over the number of doses above, and check with the pharmacist.' : 'المصدر ما ذكر أقصى كمية باليوم بالـ mg/kg: ما تزيد عن عدد المرات المكتوب، وتأكد من الصيدلي.');
    else if (top && top * Math.min(most, times ? times.n : 24) > cap.v + 0.01) out[out.length - 1] += en ? ` So the highest dose is given ${Math.floor(cap.v / top + 1e-9)} times a day at most.` : ` يعني أعلى جرعة ما بتنعطى أكثر من ${Math.floor(cap.v / top + 1e-9)} مرات باليوم.`;
  }
  // a table of the first (loading) dose is not the usual one
const first = (x) => /loading dose|تحميل/i.test(`${x.h || ''} ${String(x.t).slice(0, 160)}`);
  // each piece of a line by the source written after it
  ls = ls.map((l) => (l.match(/[^\]]*\](?:\s*\[\d{1,2}\])*|[^\]]+$/g) || [l]).map((x) => { const r = x.match(/\[\d{1,2}\]/g) || []; return r.length && !/loading|تحميل|(?:ال)?(?:أ|ا)ولى/i.test(x) && dosesOf(digits(x)).some((d) => d.kind !== 'k' && !d.conc) && r.every((y) => secs[+y.slice(1, -1) - 1] && first(secs[+y.slice(1, -1) - 1])) ? `${x} ${en ? '(the first, loading dose only)' : '(هاي الجرعة الأولى بس، loading dose)'}` : x; }).join(''));
  // the model's own sum gives way to this one
  ls = ls.filter((l) => !(SUM.test(l) && /kg|كيلو|كغ/i.test(l) && /=/.test(l)) && !isMissNote(l));
  return [...ls, `**${en ? 'For' : 'لوزن'} ${n1(w)} kg:**`, ...out].join('\n');
}
