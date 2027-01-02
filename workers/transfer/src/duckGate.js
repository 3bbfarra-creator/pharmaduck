// The last gate (owner, 2027-01-01): every drug an answer offers is held against the patient's card, after all that wrote, reviewed and changed it.
// It stops only what the code already knows to be wrong for him (BARS: one line a rule); what it does not know stays as it was written
// («لا تسوي خيار اسأل الصيدلي», his words). The whole table of drugs comes here: the shape of a line is in quack-publish/patient-table.md.
//   barOf(d, who, al) → the rule that stops this drug for this patient, or null · gate(q, about, a, src, chk) → { a, src, chk } or null, nothing to stop
import { allergyOf, ar, found, inFam, isAllergen } from './duckFamily.js';
import { groupsOf, isBanLine, rolesOf } from './duckGroup.js';
import { ageMonths, badKidney, harmful, nearTerm, secOf, valvePreg } from './duckKeep.js';
import { hasAmount } from './duckDose.js';
import { digits } from './duckTrust.js';

const has = (g) => (w) => w.g.includes(g), late = (w) => w.g.includes('preg') && (w.wk >= 20 || w.mo >= 6 || nearTerm(w.s));
const nsaid = (d) => inFam('nsaid', d.w) && !/aspirin/i.test(d.w), re = (x) => (d) => x.test(d.w);
// a blood thinner he takes, by its name or by what it does; a stent or a valve has aspirin beside it on purpose, so aspirin is stopped only without them
export const THIN = /(?:اخ[دذ]\S*|ماشي\S* علي|(?<!\p{L})علي(?!\p{L})|ستعمل\S*|ستخدم\S*|(?<!\p{L})مع(?!\p{L})|\b(?:takes?|taking|is on|on|with)\b)\s+(?:[^\s.؟?]+\s+){0,3}?(?:[^\s.؟?]*(?:warfarin|xaban|dabigatran|enoxaparin|heparin)|(?:ال)?(?:مميع|مسيل|سيوله)(?!\s+(?:ال|لل)?بلغم)|(?:an?\s+)?(?:blood thinner|anticoagulant))/iu, HEART = /دعام|شبكي|صمام|stent|valve|\bacs\b|\bpci\b/i;
// said of somebody in general, in words the lists of patients do not have (2027-01-02)
const kidneys = (s) => badKidney(s) || /فشل\s+(?:ب?ال)?كل(?:وي|ي|يه|ى)|(?:kidney|renal) failure/iu.test(ar(s)), HEARTF = /(?:قصور|فشل|ضعف)\s+(?:(?:ب|في\s+)?(?:ال)?عضله?\s+)?(?:ب?ال)?قلب|heart failure/iu, LASTM = /(?:اخر|الثلث)\s+(?:3|تلات\S*|ثلاث\S*|الاخير|الثالث|التالت)\s*(?:شهور|اشهر|شهر)?|(?:third|last|3rd)\s+trimester/iu;
// [which drug, for whom, the source's id in duckKeep.js ('' = his own word or the site's notes), why in Arabic, why in English]
export const BARS = [
  [(d, w) => !!harmful(`${d.w} ${w.p}`) && !/statin$/i.test(d.w) && !(/warfarin/i.test(d.w) && valvePreg(`warfarin ${w.s}`)), has('preg'), (d, w) => harmful(`${d.w} ${w.p}`).src, 'بيضر الجنين بالحمل', 'it harms the baby in pregnancy'],
  [(d, w) => /statin$/i.test(d.w) && !/nystatin/i.test(d.w) && !!harmful(`${d.w} ${w.p}`), has('preg'), 'w-statp', 'أغلب الحوامل بيوقفوا الـ statins', 'most pregnant patients stop statins'],
  [nsaid, late, 'w-nsp', 'بعد الأسبوع 20 من الحمل، الـ NSAIDs بتضر كلى الجنين وقلبه', 'past week 20 of pregnancy, NSAIDs harm the baby\'s kidneys and heart'],
  [re(/nitrofur|macrobid/i), (w) => w.g.includes('preg') && nearTerm(w.s), 'w-utip', 'ممنوع قريب الولادة', 'it is contraindicated near the birth'],
  [nsaid, (w) => kidneys(w.s), 'w-beers2', 'مع ضعف الكلى الشديد، الـ NSAIDs بتزيد الكلى سوء', 'in severe kidney disease, NSAIDs make the kidneys worse'],
  [re(/^metformin/i), (w) => kidneys(w.s), '', 'مع ضعف الكلى الشديد بيتراكم وممكن يعمل lactic acidosis', 'in severe kidney disease it accumulates and may cause lactic acidosis'],
  [(d) => nsaid(d) || /glitazone$/i.test(d.w), has('hf'), (d) => (nsaid(d) ? 'w-hfn' : ''), 'مع قصور القلب بيحبس السوائل وبيزيده سوء', 'in heart failure it holds fluid back and makes it worse'],
  [re(/nitrofur|dapsone|primaquine|tafenoquine|rasburicase|pegloticase|methylene blue/i), has('g6pd'), '', 'مع نقص G6PD بيكسّر كريات الدم', 'in G6PD deficiency it breaks the red cells down'],
  [re(/^(?:aspirin|acetylsalicylic)/i), (w) => (w.g.includes('child') || (w.m != null && w.m < 192)) && !/kawasaki|كاواساكي/i.test(w.s), '', 'عند الأطفال ممكن يعمل Reye\'s syndrome', 'in children it may cause Reye\'s syndrome'],
  [nsaid, (w) => THIN.test(ar(w.s)), '', 'مع مميّع الدم بيزيد خطر النزيف كتير', 'with a blood thinner it raises the risk of bleeding a lot'],
  [re(/^(?:aspirin|acetylsalicylic)/i), (w) => THIN.test(ar(w.s)) && !HEART.test(ar(w.s)), '', 'مع مميّع الدم بيزيد خطر النزيف كتير', 'with a blood thinner it raises the risk of bleeding a lot'],
  [re(/^codeine/i), (w) => w.m != null && w.m < 144 && /كحه|سعال|cough/i.test(w.s), 'w-cough', 'للكحة ممنوع تحت عمر 12 سنة', 'for a cough it is not used under 12 years'],
];
const whoOf = (about) => { const s = ar(digits(about)), n = (x) => { const m = s.match(x); return m ? +m[1] : 0; }, M = ['اول', 'ثاني', 'ثالث', 'رابع', 'خامس', 'سادس', 'سابع', 'ثامن', 'تاسع'], k = M.findIndex((w) => new RegExp(`شهر\\S*\\s*(?:ال)?${w.replace('ث', '[ثت]')}`).test(s));
  return { s: about, p: 'حامل', g: [...new Set([...groupsOf(about), ...(HEARTF.test(s) ? ['hf'] : [])])], m: ageMonths(about), wk: (LASTM.test(s) ? 30 : 0) || n(/(?:اسبوع|week)\S*\s*(\d{1,2})/i) || n(/(\d{1,2})\s*(?:weeks?|اسبوع|اسابيع)/i), mo: k >= 0 ? k + 1 : n(/شهر\S*\s*(?:ال)?(\d)(?!\d)/) }; };
// a question with no patient told, in general («بنفع نعطي ايبوبروفين لحد بياخد مميع؟», the owner's own, 2027-01-01): the gate reads it too when it asks
// whether a drug is given, and not why, how it works, or which of two
const WHYQ = /(?<!\p{L})(?:متي|ليش|ليه|لماذا|اليه|الي[هة]|كيف ب?[يت]|اشرح|قارن|مقارن\S*|(?:ال)?فرق|شو يعني|تعريف|تصنيف)(?!\p{L})|\b(?:why|when|explain|compar\w*|difference|versus|vs|mechanism|define|classif\w*)\b/iu;
const GIVEQ = /(?<!\p{L})(?:ب?[يتن]?نفع(?:وا?|ش)?|[بيتنا]*(?:قدر|اخد|اخذ|عطي|ستخدم|ستعمل|وصف|صرف)\S*|ممكن|عادي|بصير|[بيت]*صير|مسموح|امن\S?|ممنوع|يجوز|بضر|[بيت]*ضر|خطر|ينفع)(?!\p{L})|\b(?:can|could|may|safe|give|given|take|use|allowed|okay|ok|contraindicated)\b/iu;
export const openQ = (q) => String(q).length < 260 && GIVEQ.test(ar(q)) && !WHYQ.test(ar(q));
export function barOf(d, who, al = allergyOf(who.s)) {
  if (d.cls) return null;
  if (al.any && isAllergen(al, d)) return { d, src: '', ar: `بسبب ${al.name(false)[0].replace(/^ل/, '')}${al.severe ? ' الشديدة' : ''}`, en: `because of the ${al.severe ? 'severe ' : ''}${al.name(true)[0]}` };
  const b = BARS.find(([x, w]) => w(who) && x(d, who));
  return b ? { d, src: typeof b[2] === 'function' ? b[2](d, who) : b[2], ar: b[3], en: b[4] } : null;
}
// said of another time or another patient: «بعد الولادة بيرجع», «لو مش حامل»
const OTHER = /بعد (?:ال)?ولاد|(?:مش|غير) (?:ال)?حامل|after (?:delivery|birth)|postpartum|not pregnant|non-pregnant/i;
const TOLD = /^\s*(?:[-•*]\s+)?\**(?:انتبه|Note|تذكير)\s*:|^⚠️|^⛔/, YES = /^\s*\**(?:نعم|اه|ايوا|اكيد|طبعا|yes|sure|ب?[يتن]?نفع|ممكن|عادي|مسموح|ب[يتن]?قدر\S*|بصير|[يت]مكن\S*|it (?:can|may) be|(?:he|she|you|they) (?:can|may)(?! not))(?!\p{L})/iu,
  IFTAKES = /(?:اذا|لو|if)\s+[^.؟?\n]{0,30}?(?:ب[يت]اخ[دذ]\S*|ماشي\S* علي|takes|is (?:on|taking))\s*(?:ال\S?\s*)?$/iu, ASKS = /(?<!\p{L})(?:ب?[يتن]?نفع(?:وا?|ش)?|[بيتن]*(?:قدر|اخد|عطي|ستخدم|ستعمل|مشي|كمل)\S*|ممكن|عادي|بصير|قديش|جرع\S*|كم)(?!\p{L})|\b(?:can|may|should|safe|dose|okay|how much|give|take)\b/iu;
const SENT = /(?<=(?<!\b[A-Z])[.؟!؛;](?:\s*\[\d+\])*)\s+/;
export function gate(q, about, a0, src = [], chk = null) {
  const a = String(a0 || ''), who = whoOf(`${about || ''} ${q}`), al = allergyOf(who.s);
  if (!a || !(who.g.length || al.any || kidneys(who.s) || who.m != null || THIN.test(ar(who.s)))) return null;
  const hit = new Map(), says = new Set(), en = !/[\u0600-\u06FF]/.test(q), add = (b) => { if (!hit.has(b.d.id)) hit.set(b.d.id, b); };
  const read = (l) => { const ds = found(l), r = rolesOf(l, ds); return ds.map((d, i) => { const his = IFTAKES.test(ar(l.slice(0, d.at))); return { d, r: his ? 'ban' : r[i], his, b: his ? null : barOf(d, who, al) }; }); };
  const ls = a.split('\n'), rows = ls.map(read);
  rows.flat().forEach((x) => { if (x.b && x.r === 'ban') says.add(x.d.id); });
  // what he asks about by name: «بنفع ibuprofen؟» answered «نعم، 400 mg كل 6 ساعات», with no name in it
  const asks = ASKS.test(ar(q)) ? found(q).filter((d, i, t) => !/(?:(?:حساسي|تحسس)\S*|allerg\w*|anaphyla\w*|صار مع\S+|بد[اي]?ل\S*|بديل\S*|instead of|alternative\w*|(?<!\p{L})و?(?:ب[يت]اخ[دذ]|اخ[دذ]ت?|ماشي\S*|بيستعمل|بتستعمل)|\b(?:took|takes|is on|on))[^،,.؟?]*$/iu.test(ar(q).slice(0, d.at)) && t.length < 3).map((d) => barOf(d, who, al)).filter(Boolean) : [];
  // «بنفع ibuprofen؟» on rivaroxaban opened «نعم، في تداخل…» (live, 2027-01-01): forbidden further down, and a yes to whoever reads the first word. Unless it opens on a no, the stop stands first
  const open = ar(ls.find((l) => l.trim() && !/^⚠️/.test(l)) || '');
  if (/^⛔/.test(open) || (!YES.test(open) && asks.every((b) => says.has(b.d.id)))) asks.length = 0; else asks.forEach((b) => says.delete(b.d.id));
  const mine = asks;
  const keep = []; let gone = false;
  ls.forEach((l, k) => {
    const bad = (x) => x.b && x.r !== 'ban' && !OTHER.test(ar(l)) && (says.has(x.d.id) ? x.r === 'offer' && hasAmount(l) : x.r === 'offer' || hasAmount(l)), named = rows[k].some((x) => !x.d.cls);
    if (TOLD.test(l)) { gone = false; keep.push([l, k]); return; }
    if (!named && ((gone && hasAmount(l)) || (mine.length && l.trim() && !/طبيب|دكتور|doctor|طوارئ|emergency/i.test(ar(l))))) return;   // its dose, and how it is taken, under its name
    if (mine.length && YES.test(ar(l)) && !rows[k].some((x) => !x.b && x.r === 'offer')) { const rest = l.split(SENT).slice(1).filter((s) => !hasAmount(s) && !read(s).some(bad)).join(' '); if (rest) keep.push([rest, k]); return; }
    gone = false;
    if (mine.length && YES.test(ar(l))) l = l.replace(/^(\s*\**)[^\s،,.:!]+[\s،,.:!]*/u, '$1');
    if (!rows[k].some(bad)) { keep.push([l, k]); return; }
    rows[k].filter(bad).forEach((x) => add(x.b));
    const head = (l.match(/^\s*(?:[-•*]\s+|\d{1,2}[.)]\s+)?/) || [''])[0];
    const left = l.slice(head.length).split(SENT).map((s) => {
      const r = read(s), b = r.filter((x) => x.b && x.r !== 'ban'), ok = r.filter((x) => !x.b && !x.d.cls && x.r !== 'ban');
      if (!b.length) return !r.length && hasAmount(s) && !ok.length ? '' : s;
      if (!ok.length) return r.some((x) => x.r === 'ban') ? s.split(/(?<=[،,])\s+/).filter((c) => !read(c).some((x) => x.b && x.r !== 'ban')).join(' ') : '';
      // «paracetamol أو ibuprofen»: the other one stays
      const cs = s.split(/(?<=[،,])\s+/), left = cs.length > 1 ? cs.filter((c) => { const y = read(c).filter((x) => !x.d.cls); return !y.length || y.some((x) => !x.b || x.r === 'ban'); }).join(' ') : s;
      return b.reduce((t, x) => t.replace(new RegExp(`(?:\\s*(?:[،,/]|(?<!\\p{L})(?:أو|او|or|and)(?!\\p{L}))\\s*(?:(?:أو|او|or|and)\\s+)?|(?<!\\p{L})و)?(?:الـ?\\s*)?\\**${x.d.w.replace(/[^\p{L}\d]/gu, '.')}\\**(?:\\s*\\([^)]*\\))?(?:\\s*\\d+(?:[.-]\\d+)?\\s*(?:mg|ملغ)(?:\\s*كل\\s*\\d+\\S*(?:\\s*ساع\\S+)?)?)?`, 'giu'), ''), left).replace(/(^|[:：]\s*)(?:[،,/]|أو|or)\s+/u, '$1').replace(/[،,]\s*$/, '');
    }).filter((s) => /[\p{L}]/u.test(s.replace(/\[\d+\]/g, ''))).join(' ').trim();
    if (left) keep.push([head + left, k]); else gone = true;
  });
  mine.forEach(add);
  const bs = [...hit.values()].filter((b) => !says.has(b.d.id));
  if (!bs.length && keep.length === ls.length && keep.every(([l], k) => l === ls[k])) return null;
  const out = [...src], nOf = (i) => { const sec = i && secOf(i); if (!sec) return ''; const at = out.find((d) => d.i === i); if (at) return ` [${at.n}]`; out.push({ n: out.length + 1, i, k: sec.k || 'web', h: sec.h, s: sec.s, r: '', c: '', ...(sec.url ? { url: sec.url } : {}) }); return ` [${out.length}]`; };
  const name = (d) => (/trimoxazole/i.test(d.w) ? 'Co-trimoxazole' : d.w[0].toUpperCase() + d.w.slice(1));
  const top = bs.map((b) => [en ? `⛔ ${name(b.d)} is not given here: ${b.en}${nOf(b.src)}.` : `⛔ الـ ${name(b.d)} ما بينعطى هون: ${b.ar}${nOf(b.src)}.`, b.src ? 'ok' : '']);
  const body = keep.filter(([l], i) => l.trim() || (i && keep[i - 1][0].trim())), first = body.findIndex(([l]) => l.trim() && !/^⚠️/.test(l)), at = first < 0 ? body.length : first, old = (chk && chk.lines) || [];
  const all = [...body.slice(0, at).map(([l, k]) => [l, old[k] || '']), ...top, ...body.slice(at).map(([l, k]) => [l, old[k] || ''])];
  return { a: all.map(([l]) => l).join('\n').trim(), src: out, chk: chk ? { ...chk, lines: all.map(([, c]) => c) } : chk, cut: bs.map((b) => b.d.w) };
}
