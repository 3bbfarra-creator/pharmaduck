// A drug for a patient of a special group (owner, 2026-12-22: «وحدة حامل معها UTI…» was offered TMP-SMX, from a section on UTI in
// general that never speaks of pregnancy). When the question is about a pregnant or breastfeeding woman, a child, the kidneys or
// the liver, a drug the answer suggests must be in a source that speaks of the same group and does not forbid it there. What is
// not goes out, with one line that says so. A warning («ممنوع للحامل») stays: it points the safe way.
import { drugsOf, one, SAME, subsOf, meet } from './duckNames.js';
import { MINE } from './duckTrust.js';
import { mend, CLAUSE, hasAmount } from './duckDose.js';

const ar = (s) => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const word = (x) => `(?:^|[^\\p{L}])(?:و|ف)?(?:ال|لل|بال|عال|ل|ب)?(?:${x})(?![\\p{L}])`;
const GROUPS = {
  preg: [new RegExp(`${word('حامل|حوامل|حمل|حملها')}|pregnan|gestation`, 'iu'), 'للحامل', 'pregnancy'],
  lact: [/مرضع|رضاع|(?:^|\s)(?:ب)?ترضع|breast[- ]?fe|lactati|nursing (?:mother|woman|women)/iu, 'للمرضعة', 'breastfeeding'],
  child: [new RegExp(`${word('طفل|طفله|اطفال|رضيع|رضع|مولود|مواليد|اولاد')}|child|p(?:a)?ediatric|infant|neonat|newborn`, 'iu'), 'للأطفال', 'children'],
  renal: [new RegExp(`${word('كلي|كليه|كلاوي|كلوي|كلويه')}|renal|kidney|\\bckd\\b|crcl|egfr|dialysis`, 'iu'), 'لمريض الكلى', 'kidney disease'],
  liver: [/كبد|تشمع|hepati[c]|liver|cirrho/iu, 'لمريض الكبد', 'liver disease'],
};
// the kidneys and the liver are also places a drug works in: only a patient with a disease of them counts
const ILL = /مريض|مرضي|مرضا|قصور|فشل|عنده|عندها|معه|معها|patient|impair|failure|insuffic|disease|cirrho|ckd/i;
export function groupsOf(q) {
  const s = ar(q);
  return Object.keys(GROUPS).filter((k) => GROUPS[k][0].test(s) && (!['renal', 'liver'].includes(k) || ILL.test(s)));
}

const BAN = /ممنوع|غير مناسب|مش مناسب|تجنب|ما بينفع|ما بنعطي|ما بيتعطي|ما بتاخد|ما بناخد|مضاد استطباب|خطر|غير امن|مش امن|يضر|مضر|تشوه|غلط|خطا|avoid|contraindicat|not (?:be )?(?:recommended|safe|used)|should not|do not|unsafe|teratogen|harmful|risk|wrong|incorrect|❌/i;
const SAFE = /امن(?:ه|ين)?(?![\p{L}])|مناسب|بينفع|الاختيار|خط اول|الخط الاول|الافضل|\bsafe\b|first[- ](?:line|choice)|preferred|drugs? of choice|recommended|compatible|acceptable/iu;
const NOSAFE = /(?:غير|مش|مو|ليس|ما في|not|un)\s*(?:be\s+)?(?:امن\p{L}*|مناسب\p{L}*|safe|recommended|preferred|compatible)|ما بينفع/giu;
// it forbids, and does not also recommend
const bans = (s) => { const x = ar(s); return BAN.test(x) && !SAFE.test(x.replace(NOSAFE, ' ')); };

// names DRUG does not see, and a drug with its class: «الـ β-lactams آمنة للحامل» backs amoxicillin
const ABBR = /\b(?:TMP\s*[-/–]\s*SMX|SMX\s*[-/–]\s*TMP|TMP|SMX|Bactrim|Septrin)\b/gi;
const CLASS = [[/cillin|clavulan|^cef|^ceph|penem$/, /β-?\s?lactam|beta-?\s?lactam|بيتا لاكتام/i], [/cillin|clavulan/, /penicillins?|بنسلين/i], [/^cef|^ceph/, /cephalosporins?|سيفالوسبورين/i], [/floxacin/, /quinolones?|كينولون/i], [/cycline/, /tetracyclines?|تتراسيكلين/i],
  [/(?:thro|ithro)mycin/, /macrolides?|ماكروليد/i], [/pril$/, /ace\s*-?(?:inhibitors?|i)\b|مثبطات ace/i], [/sartan$/, /\barbs?\b/i], [/statin$/, /\bstatins?\b|ستاتين/i], [/profen$|fenac$|oxicam$|naproxen|indomet|coxib$|ketorolac/, /nsaids?|مضادات الالتهاب/i], [/^sulf|trimox/, /sulfa|sulfonamide|سلفا/i], [/(?:gentam|amik|tobram)/, /aminoglycosides?/i]];
const CLASS_RE = /\b(?:fluoroquinolones|quinolones|tetracyclines|macrolides|sulfonamides|aminoglycosides|cephalosporins|penicillins|statins|NSAIDs|ACE inhibitors|ARBs)\b/gi;
const idOf = (w) => { const l = w.toLowerCase(), g = SAME.find((x) => x.includes(l)); return one(g ? g[0] : l); };
const found = (s) => [
  ...Array.from(s.matchAll(ABBR)).map((m) => ({ w: m[0], id: idOf('trimoxazole'), at: m.index, end: m.index + m[0].length })),
  ...Array.from(s.matchAll(CLASS_RE)).map((m) => ({ w: m[0], id: 'class ' + one(m[0]), cls: m[0], at: m.index, end: m.index + m[0].length })),
  ...drugsOf(s).filter((d) => subsOf(d.w).size).map((d) => ({ ...d, id: idOf(d.w) })),
].sort((a, b) => a.at - b.at).filter((d, i, l) => !l.some((x, k) => k !== i && x.at <= d.at && x.end >= d.end && x.end - x.at > d.end - d.at));

// what the sources say of each drug for this group → (drug) → true when one of them allows it
function backer(groups, secs, own) {
  const res = groups.map((k) => GROUPS[k][0]);
  const has = (re, s) => re.test(ar(s));
  const rows = [];   // { g: which groups the row speaks of, s, ban }
  [...secs.map((d) => ({ h: `${d.h || ''} ${d.en || ''}`, t: d.t })), ...(own ? [{ h: '', t: own }] : [])].forEach(({ h, t }) => {
    const inTitle = res.map((re) => has(re, h));
    const units = String(t || '').split('\n').flatMap((l) => {
      const title = (l.match(/^([^:|؛]{2,60}):/) || [])[1] || '', us = l.split(/؛|;|(?<!\b[A-Z])\.(?=\s)/), head = us[0].includes('|') ? us[0] : '';
      return us.map((s, k) => ({ s, title, head: k ? head : '', table: s.includes('|') }));
    });
    let above = '';   // the last short line with no drug in it: a heading
    units.forEach((u, i) => {
      const some = found(u.s).length;
      if (!some && u.s.trim() && u.s.length < 80) above = u.s;
      if (!some && !CLASS.some(([, c]) => c.test(u.s))) return;
      const by = u.table ? [] : [units[i - 1], units[i + 1]].filter((x) => x && !x.table).map((x) => x.s);
      const g = res.map((re, k) => inTitle[k] || [u.s, u.title, above, ...by].some((x) => has(re, x)));
      const inRow = res.some((re) => has(re, u.s));
      rows.push({ g, s: u.s, ids: found(u.s).map((x) => x.id), ban: bans(u.s) || bans(u.title) || (inRow && bans(u.head)) });
    });
  });
  return (d) => res.every((_, k) => rows.some((r) => r.g[k] && !r.ban && (r.ids.includes(d.id) || (d.cls ? r.s.toLowerCase().includes(d.cls.toLowerCase().replace(/s$/, '')) : CLASS.some(([re, c]) => re.test(d.w.toLowerCase()) && c.test(r.s))))));
}

// the groups the question names and the answer never speaks of
// (the adult too, when he is asked about beside them)
const ADULT = [/بالغ|كبار|الكبير|adult/i, 'للبالغ', 'adults'], G2 = { ...GROUPS, adult: ADULT };
export const missed = (a, q) => { const g = groupsOf(q); return (g.length && ADULT[0].test(ar(q)) ? ['adult', ...g] : g).filter((k) => !G2[k][0].test(ar(a))); };
export const speaksOf = (s, groups) => groups.some((k) => GROUPS[k][0].test(ar(s)));
export const groupEn = (k) => G2[k][2];
export const groupAr = (k) => G2[k][1];
const NOTE = /^(?:في دوا ما لقينا مصدر بيحكي عنه ل.+، فما كتبناه\.|A drug with no source that speaks of .+ was left out\.)$/;
export const isGroupNote = (l) => NOTE.test(String(l).trim());
// a suggested drug that a source limits for this group («avoid in the first trimester»), when the answer does not say so: the source's own words
const LIMIT = /ممنوع|تجنب|مضاد استطباب|ما بينفع|ما بيصير|قرب الولاده|avoid|contraindicat|not (?:be )?(?:recommended|used|given)|should not|do not (?:use|give)|only if|(?:first|1st|third|3rd|last) trimester|(?:at|near) term/iu;
export function cautions(a, groups, secs, asked) {
  if (!groups.length) return [];
  const lines = String(a).split('\n'), mine = subsOf(asked), out = [], done = new Set();
  found(a).filter((d) => !d.cls && !meet(subsOf(d.w), mine)).forEach((d) => {
    if (done.has(d.id) || out.length > 2) return;
    done.add(d.id);
    if (lines.some((l) => LIMIT.test(ar(l)) && found(l).some((x) => x.id === d.id))) return;
    for (let n = 0; n < secs.length; n++) {
      const { h = '', en = '', t = '' } = secs[n];
      const s = String(t).split(/\n|(?<=[.؛;])\s+/).find((u) => {
        const ds = found(u), me = ds.findIndex((x) => x.id === d.id);
        if (me < 0 || !groups.some((k) => GROUPS[k][0].test(ar(`${h} ${en} ${u}`)) || (k === 'preg' && /trimester|\bterm\b/i.test(u)))) return false;
        // the limit is this drug's: between it and the next one
        const next = ds.slice(me + 1).find((x) => x.id !== d.id);
        return u.length < 260 && LIMIT.test(ar(u.slice(ds[me].at, next ? next.at : undefined)));
      });
      if (s) { out.push(`${/[\u0600-\u06FF]/.test(asked) ? 'انتبه' : 'Note'}: «${s.replace(/\[\d+\]/g, '').replace(/^[\s•*-]+/, '').trim()}» [${n + 1}]`); return; }
    }
  });
  return Array.from(new Set(out));
}
// allergic to penicillin: no penicillin is a way out, whatever its source was speaking of
const ALLERGY = /(?:حساسي\p{L}*|تحسس\p{L}*|بتتحسس|allerg\p{L}*|hypersensitiv\p{L}*)[^.؟?\n]{0,25}(?:بنسلين|بنسيلين|penicillin)|penicillin[- ]allerg/iu;

const PEN = /cillin|clavulan|penicillins|augmentin|tazobactam|sulbactam/i;
const PARTNER = /^\s*(?:[-/+]|مع|with|and)\s*(?:الـ?\s*)?(?:clavulan\w*|tazobactam|sulbactam)(?:\s+acid)?/i;
const FOLLOWS = /^\s*(?:[-•*]\s+)?\**(?:و)?(?:ال)?(?:جرعه|مده|لان|ليش|السبب|بياخد|بتاخد|لمده|dose|duration|because|for \d)/i;
// → { a, cut, left: how many suggested drugs stay }
export function groupGuard(a, groups, secs, own, asked) {
  const pen = ALLERGY.test(ar(asked));
  if (!groups.length && !pen) return { a, cut: 0, left: 0 };
  const allows = groups.length ? backer(groups, secs, own) : () => true, ok = (d) => !(pen && PEN.test(d.w)) && allows(d), mine = new Set(found(`${asked}\n${own}`).map((d) => d.id)), said = subsOf(`${asked}\n${own}`);   // «باراسيتامول» too
  const isMine = (d) => mine.has(d.id) || meet(subsOf(d.w), said);
  const askBan = bans(asked);
  let cut = 0, left = 0, ban = false, gone = false;
  const out = [];
  String(a).split('\n').forEach((l) => {
    // «Augmentin», or what is left of its name
    if (pen && PEN.test(l) && !bans(l) && !found(l).some((d) => !PEN.test(d.w))) { cut++; gone = true; return; }
    if (isGroupNote(l)) { cut++; return; }
    const all = found(l);
    // «الممنوع:» and the list under it
    if (/[:：]\**\s*$/.test(l) && !all.length) { ban = bans(l); gone = false; out.push(l); return; }
    if (!l.trim()) { ban = false; out.push(l); return; }
    if (!all.length) { if (!(gone && FOLLOWS.test(ar(l)))) { gone = false; out.push(l); } return; }
    let lost = false, open = false;
    const head = (l.match(/^\s*(?:[-•*]\s+|\d{1,2}[.)]\s+)?/) || [''])[0];
    const kept = l.slice(head.length).split(CLAUSE).map((c) => {
      const ds = found(c);
      const was = open; if (/[.؛;]\s*(?:\[\d+\]\s*)*$/.test(c)) open = false;
      // the rest of a sentence whose drug went goes with it
      if (!ds.length) return was ? null : c;
      open = false;
      if (ban || bans(c)) return c;
      const safe = SAFE.test(ar(c)) || (groups.length > 0 && GROUPS[groups[0]][0].test(ar(c)));
      const bad = ds.filter((d) => !(isMine(d) ? !safe : askBan && !safe) && !ok(d));
      left += ds.length - bad.length - ds.filter((d) => isMine(d) && !safe).length;
      if (!bad.length) return c;
      cut++; lost = true;
      if (bad.length === ds.length) { open = !/[.؛;]\s*(?:\[\d+\]\s*)*$/.test(c); return null; }
      // «Nitrofurantoin أو TMP-SMX»: only the one with no source
      return bad.sort((x, y) => y.at - x.at).reduce((s, d) => {
        const pre = s.slice(0, d.at).replace(/(?:\s*(?:أو|او|or|and|و|\/|\+)\s*)?(?:الـ?\s*)?$/iu, ''), post = s.slice(d.end).replace(PARTNER, '').replace(/^\s*\([^)]*\)/, '');
        return pre.replace(/^[\s*•-]+/, '').trim() ? pre + post : post.replace(/^\s*(?:أو|او|or|and|و|\/|\+)\s*/iu, '');
      }, c);
    }).filter((c) => c !== null).join(' ');
    if (!lost) { gone = false; out.push(l); return; }
    let x = mend(kept);
    if (!found(x).length && hasAmount(x)) x = '';   // the dose of the drug that went
    gone = !found(x).length;
    if (!x || /[:：]\**\s*$/.test(x)) return;
    const refs = Array.from(new Set(l.match(/\[\d{1,2}\]/g) || [])).filter((r) => !x.includes(r)).join('');
    if (refs) x += ' ' + refs;
    if (l.includes(MINE) && !x.includes(MINE)) x += ' ' + MINE;
    out.push(head + x);
  });
  if (!cut) return { a, cut, left };
  // a title with nothing left under it
  const kept = out.filter((l, i) => !(/[:：]\**\s*$/.test(l) && !out.slice(i + 1).some((x) => x.trim() && !/[:：]\**\s*$/.test(x))));
  const en = !/[\u0600-\u06FF]/.test(asked), names = [...groups.map((k) => GROUPS[k][en ? 2 : 1]), ...(pen ? [en ? 'penicillin allergy' : 'لحساسية البنسلين'] : [])].join(en ? ' and ' : ' و');
  return { a: [kept.join('\n').replace(/\n{3,}/g, '\n\n').trim(), en ? `A drug with no source that speaks of ${names} was left out.` : `في دوا ما لقينا مصدر بيحكي عنه ${names}، فما كتبناه.`].filter(Boolean).join('\n'), cut, left };
}
