// «/حالة» (owner, 2026-12-27): a heart-failure patient on four drugs with a high potassium came back with «العلاج المقترح:» empty and two vague notes.
// Read here, in code: every drug he takes has a decision, a critical value has a step in the plan, the labs are under O, and no title stands alone.
import { digits } from './duckTrust.js';
import { drugsOf, subsOf, meet } from './duckNames.js';

const HAVE_AL = /(?:حساسي\S*|تحسس\S*|allerg\w*)[^،,.\n]{0,40}$/i;
const title = (w) => (/^[a-z]/.test(w) ? w[0].toUpperCase() + w.slice(1) : w);
// the drugs of the question, but for the ones he is allergic to
export const medsOf = (q) => { const seen = new Set(); return drugsOf(q).filter((d) => { const k = Array.from(subsOf(d.w))[0]; if (!k || seen.has(k) || HAVE_AL.test(String(q).slice(0, d.at))) return false; seen.add(k); return true; }).map((d) => title(d.w)); };
const DECIDE = /كم[ّ]?ل|[ينب]ست?مر|استمر|وق[ّ]?ف|[إاأ]يقاف|نوقف|عد[ّ]?ل|تعديل|قل[ّ]?ل|تقليل|راقب|مراقبة|بد[ّ]?ل|استبد|تبديل|ممنوع|نتجنب|تجنب|ما (?:بينفع|بنعطي)|continu|stop|hold|withh|discontinu|reduc|adjust|monitor|switch|avoid|contraindicat|replac|increase (?:the )?(?:dose|monitor)/i;
const LABS = [
  ['K', /\bK\+?(?![a-z])|potassium|بوتاسيوم|hyperkal|hypokal/i, (x) => x >= 5.5 || x < 3, 'potassium'],
  ['Na', /\bNa\+?(?![a-z])|sodium level|صوديوم|hyponat|hypernat/i, (x) => x < 125 || x > 155, 'sodium'],
  ['eGFR', /e?gfr|cr\s?cl|clearance|تصفية|كلى|كلوي|(?<!ad)renal|kidney/i, (x) => x < 30, 'renal impairment'],
  ['INR', /\binr\b/i, (x) => x > 4.5, 'INR'],
  ['glucose', /glucose|blood sugar|(?<!\p{L})[وفب]?(?:ال)?سكر(?:ه|ها)?(?: (?:ال)?دم)?(?!\p{L})|hypoglyc|hyperglyc/iu, (x) => (x >= 15 && x < 70) || x > 300, 'glucose'],
  ['SpO2', /spo2|o2 sat|saturation|أكسجين|اكسجين/i, (x) => x < 90, 'oxygen saturation'],
  ['Hb', /\bh(?:b|gb)\b|hemoglobin|haemoglobin|هيموغلوبين/i, (x) => x < 7, 'hemoglobin'],
  ['QTc', /\bqtc?\b/i, (x) => x > 500, 'QT prolongation'],
];
// a value of the question that cannot wait: which line of the plan it needs, no more; what to do is the sources' to say
export const criticalOf = (q) => LABS.flatMap(([n, re, bad, en]) => { const s = digits(q).replace(/(?:عمر\S*|\baged?)\s*\d+|\d+[- ]?(?:سن[ةه]|years?|yrs?|يوم|شهر)/gi, ' '), m = s.match(new RegExp(`(?:${re.source})[^\\d\\n،,;.]{0,18}(\\d{1,4}(?:\\.\\d+)?)`, re.flags)); return m && bad(+m[1]) ? [{ n, re, v: m[1], en: (HILO[n] || [])[+m[1] > HILO_AT[n] ? 1 : 0] || en }] : []; });
const HILO_AT = { K: 4, Na: 140, glucose: 150 }, HILO = { K: ['hypokalemia', 'hyperkalemia'], Na: ['hyponatremia', 'hypernatremia'], glucose: ['hypoglycemia', 'hyperglycemia'] };
// what the sources are searched for: what each critical value needs, and his drugs in his diseases
export const soapParts = (q, ill = '') => { const m = medsOf(q); return [...criticalOf(q).map((v) => `${v.en} treatment and drugs to stop`).slice(0, 2), ...[0, 3].map((i) => m.slice(i, i + 3).join(' ')).filter(Boolean).map((x) => `${x} ${ill} contraindication caution`.replace(/\s+/g, ' '))].slice(0, 4); };

const HEAD = /^\s*(?:#+\s*)?(?:[-•*]\s+)?\**\s*(S|O|A|P)\**\s*(?:[(:：—–.-]|\b(?=subjective|objective|assessment|plan)|$)/i;
const blockAt = (a) => { const o = { S: [], O: [], A: [], P: [] }; let k = ''; String(a).split('\n').forEach((l) => { const m = l.match(HEAD); if (m) k = m[1].toUpperCase(); if (k && l.trim()) o[k].push(l); }); return o; };
// → what an answer still misses, in words for the next writer
export function soapMiss(q, a) {
  const ls = String(a).split('\n'), b = blockAt(a), plan = b.P.join('\n');
  // the decision is the drug's own when it is the first one its sentence names: «stop ciprofloxacin, since it interacts with warfarin» decides nothing on warfarin (exam, 2026-12-29)
  const own = (l, w) => l.split(/(?<=[.؛;])\s+/).some((c) => { const d = drugsOf(c)[0]; return d && meet(subsOf(d.w), subsOf(w)) && DECIDE.test(c); }) || (/^[^:：]{2,60}[:：]/.test(l) && meet(subsOf(l.split(/[:：]/)[0]), subsOf(w)) && DECIDE.test(l));
  // «he never takes methotrexate with an NSAID», under teaching, decides nothing on the methotrexate he is poisoned by (2026-12-29)
  const teach = /^[\s\-•*]*(?:تثقيف|نصائح|patient education|education|counsel)/i;
  const meds = medsOf(q).filter((w) => !ls.some((l, i) => !teach.test(l) && own(l + ' ' + (/[:：]\**\s*$/.test(l) ? ls[i + 1] || '' : ''), w))), vals = criticalOf(q).filter((v) => !v.re.test(plan.replace(HEAD, '')) && !(v.n === 'glucose' && /سكر|glucagon|غلوكاجون|جلوكاجون|dextrose|دكستروز/i.test(plan)));
  return { meds, vals, heads: ['S', 'O', 'A', 'P'].filter((k) => b[k].length < 2 && !(b[k][0] || '').replace(HEAD, '').replace(/[^\p{L}]/gu, '').slice(24)) };
}
export const soapAsk = (q) => { const m = medsOf(q), v = criticalOf(q); return (String(q).match(/[\u0600-\u06FF]{2,}/g) || []).length < 2 ? [
  'Write the whole note in English. The titles exactly so, each on its own line: **S – Subjective**, **O – Objective**, **A – Assessment**, **P – Plan**. Labs and vital signs go under O. Every label inside is in English too. No title without content, and no "[user\'s case]" marks.',
  m.length ? `The patient takes: ${m.join(', ')}. Under P write one line for each: stop, continue, adjust or monitor, with the reason and the source number.` : '',
  v.length ? `A value that cannot wait: ${v.map((x) => `${x.n} = ${x.v}`).join(', ')}. The first step under P is about it.` : '',
  'Suggest a new drug only when the passages say it for a patient like this one.'].filter(Boolean).join('\n') : [
  'العناوين زي هيك بالزبط، كل واحد بسطر لحاله: **S – Subjective**، **O – Objective**، **A – Assessment**، **P – Plan**. التحاليل والعلامات الحيوية (K, eGFR, BP…) بـ O، مش بـ S. ما تترك عنوان بدون محتوى.',
  m.length ? `المريض بياخد: ${m.join('، ')}. بالـ P اكتب سطر لكل واحد منهم: «وقّف» أو «كمّل» أو «عدّل» أو «راقب»، مع السبب ورقم المصدر.` : '',
  v.length ? `قيمة ما بتستنى: ${v.map((x) => `${x.n} = ${x.v}`).join('، ')}. أول خطوة بالـ P بتكون عنها.` : '',
  'دوا جديد ما تقترحه إلا إذا المقاطع بتحكيه لمريض زي هاد.'].filter(Boolean).join('\n'); };

// the note written twice in one reply (2026-12-28): a title that goes back in the order starts another copy; the fuller one is kept
export function onceSoap(q, a) {
  const sets = [[]]; let at = -1;
  String(a).split('\n').forEach((l) => { const m = l.match(HEAD), k = m ? 'SOAP'.indexOf(m[1].toUpperCase()) : -1; if (k >= 0) { if (k < at) sets.push([]); at = k; } sets[sets.length - 1].push(l); });
  const t = sets.map((x) => x.join('\n').trim()), heads = (x) => Object.values(blockAt(x)).filter((y) => y.length).length;
  if (t.length < 2 || t.some((x) => heads(x) < 3)) return a;
  const n = (x) => { const m = soapMiss(q, x); return m.meds.length + m.vals.length + m.heads.length; };
  return t.reduce((x, y) => (n(y) < n(x) || (n(y) === n(x) && y.length > x.length) ? y : x));
}

const LABLINE = new RegExp(`(?:${LABS.map((x) => x[1].source).join('|')}|\\bB\\.?P\\b|\\bHR\\b|blood pressure|heart rate|creatinine|\\bscr\\b|hba1c|كرياتينين|ضغط(?:ه|ها)?|نبض|حرارة|تحاليل|temp)`, 'i');
// lost: the drugs an earlier writing named and the checks took out
export function soapEnd(q, a, lost = []) {
  const en = !/[\u0600-\u06FF]/.test(q);
  // «Hydrochlorothiazide من الخيارات لمريض الكلى» under «stop it»: a line for «which drug?», no part of a note
  let ls = onceSoap(q, a).replace(/[ \t]*\[(?:user'?s?|patient'?s?|the) case\]/gi, '').split('\n').filter((l) => !/^[\s\-•*]*[^.:]{2,90}(?:من الخيارات|من أدوية الاختيار|(?:is an option|are options) in)[^.]*\.?\s*$/.test(l));
  // «- K 5.8» under S goes to O
  const at = {}; ls.forEach((l, i) => { const m = l.match(HEAD); if (m && at[m[1].toUpperCase()] === undefined) at[m[1].toUpperCase()] = i; });
  if (at.S !== undefined && at.O > at.S) {
    const move = ls.slice(at.S + 1, at.O).filter((l) => LABLINE.test(l) && /\d/.test(digits(l)) && !drugsOf(l).length && !/عمر|سن[ةه]|year/i.test(l));
    if (move.length) { const s = ls.slice(at.S + 1, at.O).filter((l) => !move.includes(l)); ls = [...ls.slice(0, at.S + 1), ...s, ls[at.O], ...move, ...ls.slice(at.O + 1)]; }
  }
  const miss = soapMiss(q, ls.join('\n')), add = [];
  miss.vals.forEach((v) => add.push(en ? `- ${v.n} ${v.v}: a critical value. The sources found give no step for it, so it goes to the doctor at once.` : `- ${v.n} ${v.v}: قيمة حرجة، وما لقينا خطوة إلها بمصادرنا، فلازم توصل للطبيب فوراً.`));
  miss.meds.forEach((w) => add.push(en ? `- ${w}: no sourced decision found for this patient. Review it with the doctor before the next dose.` : `- ${w}: ما لقينا قرار مؤكد إله بمصدر لهالمريض، فراجعه مع الطبيب قبل الجرعة الجاية.`));
  // «glucagon not confirmed» stood under the warning that gives it for a low sugar (exam, 2026-12-29)
  const low = criticalOf(q).some((v) => v.n === 'glucose' && +v.v < 70), mine = subsOf(q), gone = lost.filter((w) => !(low && /glucagon|glucose|dextrose/i.test(w)) && !meet(subsOf(w), mine) && !meet(subsOf(w), subsOf(ls.join('\n'))));
  if (gone.length) add.push(en ? `- Not confirmed by a source for this patient, so not suggested: ${gone.join(', ')}.` : `- ما قدرنا نأكده بمصدر لهالمريض، فما اقترحناه: ${gone.join('، ')}.`);
  ls = ls.filter((l) => !/^[\s\-•*]*(?:stop|continue|adjust|monitor|وق[ّ]?ف|كم[ّ]?ل|عد[ّ]?ل|راقب)[^:：]{0,20}[:：]\**\s*(?:none|nothing|لا (?:يوجد|شي)|ما في)\b/i.test(l));
  // no S at all: what the student told is the S
  const bare = (k) => ls.filter((l) => !((l.match(HEAD) || [])[1] && l.match(HEAD)[1].toUpperCase() === k));   // its title may stand with nothing under it
  if (miss.heads.includes('S')) ls = ['**S – Subjective**', `- ${String(q).replace(/^[^:：\n]{0,30}\bsoap\b[^:：\n]{0,12}[:：]\s*/i, '').replace(/\s+/g, ' ').trim().slice(0, 300)}`, ...bare('S')];
  // no A at all: the critical value is the problem, by its name
  const crit = criticalOf(q);
  if (miss.heads.includes('A') && crit.length) { ls = bare('A'); const p = ls.findIndex((l) => (l.match(HEAD) || [])[1] && l.match(HEAD)[1].toUpperCase() === 'P'), a1 = ['**A – Assessment**', ...crit.map((v) => (en ? `- Main problem: ${v.en} (${v.n} ${v.v}).` : `- المشكلة الأساسية: ${v.en} (${v.n} ${v.v}).`))]; ls = p < 0 ? [...ls, ...a1] : [...ls.slice(0, p), ...a1, ...ls.slice(p)]; }
  if (add.length) { const p = ls.findIndex((l) => (l.match(HEAD) || [])[1] && l.match(HEAD)[1].toUpperCase() === 'P'); ls = p < 0 ? [...ls, '**P – Plan**', ...add] : [...ls.slice(0, p + 1), ...add, ...ls.slice(p + 1)]; }
  // a title with nothing under it
  const isH = (l) => /[:：]\**\s*$|^\s*#+\s|^\s*\*\*[^*]+\*\*\s*$/.test(l) || (HEAD.test(l) && l.replace(HEAD, '').length < 30);
  const deep = (l) => (HEAD.test(l) ? 0 : (l.match(/^\s*/)[0].length || 0) + 1);
  return ls.filter((l, i) => { if (!l.trim() || !isH(l)) return true; const nx = ls.slice(i + 1).find((x) => x.trim()); return !!nx && !(isH(nx) && deep(nx) <= deep(l)); }).filter((l) => !/^(?:في دوا ما (?:لقينا مصدر|بينفع)|A drug (?:with no source|that does not suit))/.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
export const isSoapNote = (l) => /قيمة حرجة، وما لقينا|a critical value\. The sources|ما لقينا قرار مؤكد إله|no sourced decision found|ما قدرنا نأكده بمصدر|Not confirmed by a source/.test(l) || HEAD.test(l) && l.replace(HEAD, '').length < 30;
