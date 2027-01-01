// The proposal's checks (owner, 2026-12-22: insipidus, rats and microplastic among the studies of a diabetes proposal; studies told with no
// result; «we» for other people's work):
//   gradeStudies()  each study against the proposal, from its title and abstract: g 2 direct, 1 near, 0 far. A model reads them; code has
//                   the last word on what is plainly another subject, and grades alone when no model answers
//   checkWriting()  a written part against the abstracts in its own request: «we», misspelt or foreign drug names, a study with no
//                   result, numbers no abstract has. What is wrong is written again once, free; what stays wrong is told to the student
import { readJson } from './duckProof.js';
import { subsOf } from './duckNames.js';
import { words } from './duckText.js';
import { numCheck } from './duckTrust.js';
import { sentsOf } from './humanize.js';

/* ---------- an abstract: its result is never the part that is cut ---------- */
const LABEL = /(?:^|[.;\s])(?:Main\s+)?(?:Results?|Findings|Outcomes|Conclusions?|Interpretation)(?:\s+and\s+\w+)?(?:\s*:|\s+(?=[A-Z]))/;
const AIM = /\b(?:aims?|aimed|seeks?|intends?|is intended|this (?:review|article|paper) (?:presents|provides))\b/i;
const FOUND = /\b(?:found|showed?|shown|reveal\w*|report(?:ed|s)|observed|demonstrat\w+|achieved|improved|increased|decreased|reduced|declined|lower(?:ed)?|higher|greater|differed|associated|correlated|predicted|had|were|was)\b/i;
export function resultOf(ab) {
  const s = String(ab || ''), m = s.match(LABEL);
  if (m && m.index > 0) return s.slice(m.index).replace(/^[.;\s]+/, '');
  const ss = sentsOf(s), at = ss.findIndex((x, k) => k >= ss.length * 0.35 && FOUND.test(x) && (/\d/.test(x) || k >= ss.length * 0.6));
  // the last sentence of a review is its aim, not its finding
  const out = at > 0 ? ss.slice(at) : [];
  while (out.length && AIM.test(out[out.length - 1])) out.pop();   // nothing left: the abstract tells no finding, so none is asked for
  return out.join(' ');
}
const cut = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);
export function shortAb(ab, n) {
  const s = String(ab || '');
  if (s.length <= n) return s;
  const r = resultOf(s) || s.slice(-Math.floor(n * 0.55)).replace(/^\S*\s+/, '');
  // cut at a sentence, or «95% CI [6.13, …» is written as if it were whole
  const lim = Math.floor(n * 0.6), whole = r.length > lim ? r.slice(0, lim).match(/^[\s\S]*[.!?](?=\s)/) : null, tail = whole ? whole[0] : cut(r, lim);
  return `${cut(s.slice(0, s.length - r.length), n - tail.length - 3)} ${tail}`;
}

/* ---------- how close a study is ---------- */
const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
// what the page sends of the proposal · core: groups of English words, the main one first: [["diabetes"],["storage"],["education"]]
export function aboutOf(b) {
  const a = b && typeof b === 'object' ? b : {};
  const core = (Array.isArray(a.core) ? a.core : []).map((g) => (Array.isArray(g) ? g : [g]).map((w) => str(w, 40).toLowerCase()).filter((w) => /^[a-z0-9][a-z0-9 -]{2,}$/.test(w)).slice(0, 10)).filter((g) => g.length).slice(0, 4);
  const stems = (l) => (Array.isArray(l) ? l : []).map((w) => str(w, 40).toLowerCase()).filter((w) => /^[a-z][a-z0-9 .'-]{2,}$/.test(w)).slice(0, 14);
  const own = (l) => stems(l).filter((w) => !BARE.test(w) && !(core[0] || []).includes(w)), x = a.asp || {}, r = a.area || {};
  const asp = { problem: own(x.problem), setting: own(x.setting), people: own(x.people) };
  const place = stems(r.place), area = [place.length ? place : stems((String(a.place || '').match(/[A-Z][a-z]{3,}/g) || []).filter((w) => !/^(?:Strip|City|Governorate|Region|North|South|East|West)$/.test(w))), stems(r.country), stems(r.region)];
  // a name so short or so common that it joins papers to nothing is no name of the thing
  const same = [RXLESS, ...(Array.isArray(a.same) ? a.same : [])].map((g) => stems(g).filter((w) => w.length > 2 && !BARE.test(w))).filter((g) => g.length > 1).slice(0, 7);
  return { same, topic: str(a.topic, 200), title: str(a.title, 300), rq: str(a.rq, 400), pop: str(a.pop, 120), place: str(a.place, 120), design: str(a.design, 20), core, asp: asp.problem.length && (asp.setting.length || asp.people.length) ? asp : null, area };
}
// words every paper on medicines has: they tie a study to nothing
const BARE = /^(?:adult|patient|people|person|participant|individual|human|public|population|use|usage|dispens|prescri|treat|medic|drug|pharmac)\w*$/;
const ANIMAL = /\b(?:rats?|mice|mouse|murine|rabbits?|zebrafish|in vitro|cell lines?|guinea pigs?|broilers?)\b/gi;
// a procedure, a device or a laboratory's work, when the proposal is about none
const CRAFT = /surg(?:ery|ical)|ablation|embolization|embolisation|\w+(?:ectomy|plasty|oscopic)\b|\bplane block|nerve block|wound infiltration|radiation therapy|radiotherapy|network pharmacology|molecular docking|traditional chinese|\bgenes?\b|transcriptom|pathogenesis|biogenesis|signall?ing pathway/i;
const HUMAN = /\b(?:patients?|participants?|adults?|children|pharmacists?|students?|respondents?|households?|caregivers?|nurses)\b/i;
export function plainlyFar(s, a) {
  const about = `${a.topic} ${a.title} ${a.rq}`, t = `${s.t} ${s.ab}`;
  if (/insipidus/i.test(t) && !/insipidus|السكري الكاذب/i.test(about) && !/mellitus|type [12]|insulin/i.test(t)) return true;
  if (CRAFT.test(s.t) && !CRAFT.test(about) && !/جراح|عملي(?:ة|ات) |إشعاع|جين/.test(about)) return true;
  if (a.design === 'lab' || new RegExp(ANIMAL.source, 'i').test(about) || /فئران|جرذان|أرانب/.test(about)) return false;
  return new RegExp(ANIMAL.source, 'i').test(s.t) || ((t.match(ANIMAL) || []).length > 1 && !HUMAN.test(t));
}
const has = (t, w) => new RegExp(`\\b${w.replace(/[^a-z0-9 -]/g, '').trim().split(/[ -]+/).join('[\\s-]+(?:(?:an?|the|medical)\\s+)?')}`, 'i').test(t);   // the start of a word: «refrigerat», «educat»
// where a study was done, next to the proposal: 3 the same place, 2 its country, 1 its region, 0 elsewhere
// a country goes by its other names too: «the Gaza Strip» alone was no Palestinian study, and stayed unticked (2026-12-24)
const placeOf = (s, a) => {
  const t = `${s.t} ${s.ab}`, k = a.area.findIndex((l) => l.some((w) => has(t, w)));
  if (k === 0 || k === 1) return 3 - k;
  const cs = a.area[1] || [], cc = cs.length ? landNames().find((x) => cs.some((w) => x.en.toLowerCase() === String(w).toLowerCase())) : null;
  return cc && cc.re.test(t) ? 2 : k < 0 ? 0 : 3 - k;
};
/* What it shares with the proposal, of the problem, the setting, the people and the region (owner, 2026-12-23: «antibiotic» alone let in
   children of New Zealand and bacteria in urine). Word by word, in the title or in one sentence of the abstract: «improper storage» is
   written so in no title, and 35 of 36 papers on storing insulin came out weak. */
// one the site's own subject always needs, whatever the AI gave
const RXLESS = ['over-the-counter', 'otc', 'non-prescription', 'without prescription', 'no prescription', 'unprescribed', 'prescription-free'];
/* One thing under many names, for any topic (owner, 2026-12-23: only «without prescription» had its names written here): the names the AI
   gave this topic (`same`: [["over-the-counter","without prescription"],…]) become one token; what is said to be missing is «less» and its
   word (non-prescription, without a valid prescription, unprescribed); and every word for «done wrong» is one word */
const MISSING = /\b(?:non[- ]?|with(?:out| no) |no |not |lack(?:ing)? of |lacking |absence of )(?:(?:an?|any|the|valid|medical|proper|doctor'?s?|physician'?s?) )*([a-z]{5,})|\bun(?!der|i[tvo]|til|ique)([a-z]{6,})|\b([a-z]{5,})[- ]free\b/gi;
const WRONG = /\b(?:improper|inappropriate|incorrect|inadequate|unsafe|unsuitable|faulty|suboptimal|irrational|poor|wrong|substandard)(?:ly)?\b/gi;
const sameRe = (w) => new RegExp(`\\b${w.replace(/[^a-z0-9 -]/g, '').trim().split(/[ -]+/).join("[\\s-]*(?:(?:an?|the|any|medical|valid|proper|doctor'?s?|physician'?s?)\\s+)*")}[a-z]*`, 'gi');
// text: the words stay beside the token; `entry` (a phrase looked for): the token takes their place
const plainRx = (t, a, entry) => {
  let x = String(t || '');
  ((a && a.same) || []).forEach((g, k) => g.forEach((w) => { x = x.replace(sameRe(w), (m) => ` idem${'abcdefgh'[k]} ${entry ? '' : m + ' '}`); }));
  return x.replace(MISSING, (m, p, q, r) => ` less${(p || q || r).toLowerCase().slice(0, 6)} ${entry ? '' : m + ' '}`).replace(WRONG, ' wrongly ').replace(/\bdrug ?(?:stores?|outlets?|retail(?:ers?| outlets?))\b|\bpharmac(?:y|ies)\b/gi, ' pharmacy ');
};
const stem1 = (w) => { const x = w.replace(/(?:ations?|ings?|ences?|ances?|ities|ity|ies|ages?|ed|es|s|e|y)$/, ''); return x.length > 3 ? x : w; };
const LINK = /^(?:and|the|for|with|from|among|of|in|at|to|by|or|an?)$/;
// the words of an entry that say something; `all` keeps «community pharmacy» whole
const wordsOf = (e, all, a) => {
  const ws = plainRx(e, a, 1).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !LINK.test(w)), own = all ? ws : ws.filter((w) => !BARE.test(w));
  return (own.length && own.every((w) => w.length < 5 || w === 'wrongly') ? ws : own).map(stem1);   // «wrongly» alone made a trial of a new drug a study of incorrect use   // «self-medication» is not «self»
};
const inOne = (t, ws) => ws.length > 0 && ws.every((w) => new RegExp(`\\b${w}`, 'i').test(t));
const partsOf = (s, a) => (s._p = s._p || { t: plainRx(s.t, a).replace(/diabetes insipidus/gi, ' '), ab: sentsOf(plainRx(s.ab, a)) });
const anyIn = (a, s, l, all, title) => { const p = partsOf(s, a), ls = l.map((e) => wordsOf(e, all, a)); return ls.some((ws) => inOne(p.t, ws) || (!title && p.ab.some((x) => inOne(x, ws)))); };
// the problem: what the AI called it, and the thing studied (core[1], unless it is the people: «older»), without the words of the disease itself
const problemOf = (a) => { const main = (a.core[0] || []).flatMap((e) => wordsOf(e, true, a)); return [...(a.asp ? a.asp.problem : []), ...(a.core[1] || []).filter((w) => !a.asp || ![...a.asp.people, ...a.asp.setting].some((p) => has(p, w)))].map((e) => plainRx(e, a, 1).split(/\s+/).filter((w) => w && !main.some((m) => w.toLowerCase().startsWith(m))).join(' ')).filter((e) => wordsOf(e, false, a).length); };
const shares = (s, a, pl) => [anyIn(a, s, problemOf(a)), anyIn(a, s, a.asp.setting, true), anyIn(a, s, a.asp.people, true)].filter(Boolean).length + (pl ? 1 : 0);
const ASKED = /cross-sectional|survey|questionnaire|interview|qualitative|simulated (?:client|patient)|knowledge|attitude|perception|prevalen/i;
const REVIEW = /systematic|scoping review|umbrella review|meta-?analys/i;
const AGES = [/\b(?:child(?:ren|hood)?|infants?|neonat\w*|newborns?|p(?:a)?ediatrics?|toddlers?|caregivers?|parents?|mothers?)\b/i, /\b(?:pregnan\w*|antenatal)\b/i, /\b(?:elderly|older (?:adults?|people|patients)|geriatric\w*)\b/i];
const otherAge = (s, a) => { const me = [a.title, a.pop, a.topic, ...a.asp.people].join(' '); return AGES.some((re) => re.test(s.t) && !re.test(me)); };
export function codeGrade(s, a) {
  if (plainlyFar(s, a)) return 0;
  const t = plainRx(`${s.t} ${s.ab}`.replace(/diabetes insipidus/gi, ' '), a), T = plainRx(s.t, a), at = (x, w) => has(x, plainRx(w, a, 1).trim());
  if (a.core.length > 1) {
    const hit = a.core.map((g) => g.some((w) => at(t, w))), n = hit.filter(Boolean).length;
    // the main thing in the title too: «temperature» alone made a urine test of C-peptide a paper on storing insulin
    return hit[0] && a.core[0].some((w) => at(T, w)) && hit[1] && a.core[1].some((w) => at(T, w)) ? 2 : n > 1 && a.core.slice(1).some((g) => g.some((w) => at(T, w))) ? 1 : 0;   // the disease alone in the title is not enough
  }
  const ws = Array.from(new Set(words(a.title).filter((w) => /[a-z]{4}/.test(w)))), b = new Set(words(t));
  const n = ws.filter((w) => b.has(w)).length;
  return n >= 5 ? 2 : n >= 3 ? 1 : 0;
}
const GRADE_SYS = `You judge how close published studies are to a student's research proposal, from title and abstract.
2 = direct: the same problem in the same disease, medicines or people.
1 = near: shares at least two of these with the proposal: the problem itself, the setting, the people, the country or region. In other words the main disease or medicines AND the problem itself (its overuse, its storage, its prescribing, adherence to it…), or the same problem with other medicines or in other people. The same class of medicines alone, or the same age group alone, is 0. Its method or finding could be used in this proposal.
0 = far: another disease or subject that only shares words (diabetes insipidus is not diabetes mellitus), animals or cells when the proposal is about people, the disease alone with nothing of the problem (its genes, a rare complication, contamination by microplastics), an operation, a device or radiation when the proposal is about how people use medicines, how one new drug works, one treatment against another when the proposal compares none, or a paper with no link a supervisor would accept.
When in doubt between 1 and 0, choose 0. Reply with JSON only, every study once: {"g":[[study number,2|1|0]]}`;
// a paper of the right medicines or the right people alone is not near: it must share the problem too
const PER = 18;
// ask(sys, prompt) → text or null
export async function gradeStudies(list, about, ask) {
  const a = about, open = list.filter((s) => !plainlyFar(s, a)), ai = new Map();
  if (a.title || a.topic) {
    const parts = [];
    for (let k = 0; k < open.length; k += PER) parts.push(open.slice(k, k + PER));
    await Promise.all(parts.map(async (p) => {
      let j = null;
      try { j = readJson(await ask(GRADE_SYS, `Proposal: ${a.title || a.topic}\nProblem area: ${a.topic}\n${a.pop ? `Population: ${a.pop}\n` : ''}${a.place ? `Place: ${a.place}\n` : ''}${a.rq ? `Question: ${a.rq}\n` : ''}\nStudies:\n${p.map((s, k) => `${k + 1}. ${s.t}. ${shortAb(s.ab, 330)}`).join('\n')}`)); } catch (e) { /* code alone */ }
      (j && Array.isArray(j.g) ? j.g : []).forEach((x) => { const s = Array.isArray(x) && p[Math.floor(+x[0]) - 1], g = Array.isArray(x) ? +x[1] : NaN; if (s && [0, 1, 2].includes(g)) ai.set(s.k, g); });
    }));
  }
  // the small models give almost no 2: a title with the thing studied, in the same disease, is direct whatever they said unless they
  // called it far; and a 1 about another disease altogether (gun storage, opioids) stays only when it is about medicines
  const both = (s) => {
    const c = codeGrade(s, a), g = ai.get(s.k), t = `${s.t} ${s.ab}`;
    if (g === undefined) return c;
    if (g && a.core.length > 1 && !a.core[0].some((w) => has(t, w)) && !/medic(?:in|at)|drug|pharmac/i.test(s.t)) return 0;
    return c === 2 && g ? 2 : g;
  };
  // 0.5 = weak: the student sees it, not ticked
  const out = list.map((s) => {
    const pl = placeOf(s, a), t = `${s.t} ${s.ab}`;
    let g = plainlyFar(s, a) ? 0 : both(s);
    if (a.asp && !plainlyFar(s, a)) {
      const T0 = plainRx(s.t, a), main = !a.core[0] || a.core[0].some((w) => has(t, w)), named = main && anyIn(a, s, problemOf(a), false, true), where = [...a.asp.setting, ...a.asp.people];
      // its title has the problem and the setting, in another country too; or it was done there on this problem
      if (named && (!a.core[0] || a.core[0].some((w) => has(T0, w))) && (anyIn(a, s, where, true, true) || pl > 1)) g = 2;
      else if (pl > 1 && main && anyIn(a, s, a.asp.problem)) g = 2;
      // the problem in its title, asked of people or in this region, is near even when the model called it far
      else if (named && (pl || (a.design !== 'lab' && ASKED.test(s.t)))) g = Math.max(g, 1);
      else if (main && REVIEW.test(s.t) && anyIn(a, s, problemOf(a)) && shares(s, a, pl) > 1) g = Math.max(g, 1);
      // one thing in common, or not a word of the thing studied anywhere: the place alone let in pharmacists on skin creams
      else if (g && !named && (shares(s, a, pl) < 2 || (a.core[0] && !a.core[0].some((w) => has(t, w)) && !anyIn(a, s, a.asp.problem)))) g = 0.5;
      // a passing word of the abstract is not the subject: «Nails in older adults» came near for drug interactions
      else if (g === 1 && !named && !(pl > 1) && ![...(a.core[0] || []), ...a.core.slice(2).flat()].some((w) => has(T0, w)) && !anyIn(a, s, a.asp.problem, false, true)) g = 0.5;
    }
    // the same medicines asked of the same people, or the problem itself told, in a country near him is near whatever the model said (pharmacy
    // students in Jordan came weak, owner, 2026-12-27); and one on another age group (children for university students) is never direct
    if (a.asp && g < 1 && pl && !plainlyFar(s, a) && ASKED.test(t) && a.core[0] && a.core[0].some((w) => has(plainRx(s.t, a), w)) && (anyIn(a, s, a.asp.people, true, true) || anyIn(a, s, a.asp.problem))) g = 1;
    if (a.asp && g > 1 && !(pl > 1) && otherAge(s, a) && !anyIn(a, s, a.asp.people, true)) g = 1;
    const { _p, ...own } = s; return { ...own, g, ...(pl ? { pl } : {}) };
  });
  return { list: out.map((s, k) => [s, k]).sort((x, y) => y[0].g - x[0].g || x[1] - y[1]).map((x) => x[0]), by: open.length && ai.size >= open.length * 0.8 ? 'ai' : 'code' };
}

/* ---------- numbers: digits, one %, a plain dot (owner, 2026-12-23: «eighty-nine point four percent», «63·4%») ---------- */
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const NW = [...ONES.slice().reverse(), ...TENS].join('|'), NUM_WORD = new RegExp(`^(?:${NW}|hundred|thousand|million)$`, 'i');
const SAID = new RegExp(`\\b((?:${NW})(?:[\\s-]+(?:${NW}|(?:hundred|thousand)(?:\\s+and(?=\\s+(?:${NW})\\b))?))*)(?:\\s+point((?:[\\s-]+(?:${ONES.slice(0, 10).join('|')}))+))?\\b(\\s*(?:per ?cent\\b|%))?`, 'gi');
function valueOf(t) {
  let all = 0, cur = 0, last = 1000;   // «five ten» is not a number: each word is smaller than the one before it
  for (const w of t.toLowerCase().split(/[\s-]+/).filter((x) => x !== 'and')) {
    if (w === 'hundred') { cur = (cur || 1) * 100; last = 100; } else if (w === 'thousand') { all += (cur || 1) * 1000; cur = 0; last = 1000; } else {
      const v = ONES.includes(w) ? ONES.indexOf(w) : 20 + TENS.indexOf(w) * 10;
      if (last < 20 || (last < 100 && v > 9)) return null;
      cur += v; last = v || 1;
    }
  }
  return all + cur;
}
const said = (t, all) => t.replace(SAID, (m, w, dec, pc) => {
  const v = dec || pc || all ? valueOf(w) : null;
  if (v === null) return m;
  const n = `${v}${dec ? '.' + dec.trim().split(/[\s-]+/).map((x) => ONES.indexOf(x.toLowerCase())).join('') : ''}${pc ? '%' : ''}`;
  return all ? `${m} ${n}` : n;
});
const dot = (t) => String(t).replace(/(\d)[·‧∙](?=\d)/g, '$1.');
export const plainNums = (t) => said(dot(t), false).replace(/(\d)\s*(?:per ?cent\b|%|٪|(?:في المئة|في المائة|بالمئة|بالمائة)(?!\p{L}))/giu, '$1%').replace(/\b(p)atron(s?)\b/gi, (_, c, e) => (c === 'P' ? 'Customer' : 'customer') + e);
// an abstract's text with the numbers it writes in words beside them, for the check only
const readNums = (t) => said(dot(t), true);

/* ---------- a written part against its abstracts ---------- */
// the studies of the request: «[S3] Title (2024). abstract»
export function studiesIn(q) { const m = new Map(); for (const x of String(q).matchAll(/^\[S(\d+)\] (.+)$/gm)) if (!m.has(+x[1]) || m.get(+x[1]).length < x[2].length) m.set(+x[1], x[2]); return m; }
const citesOf = (s) => { const out = []; for (const m of String(s).matchAll(/\[\s*S\d+[^\]]*\]|(?<![\p{L}\d])S\d{1,2}(?![\p{L}\d])/gu)) m[0].replace(/S?(\d+)\s*[–-]\s*S?(\d+)|S?(\d+)/g, (_, a, b, c) => { if (c) out.push(+c); else for (let k = +a; k <= +b && k - a < 20; k++) out.push(k); return ''; }); return out; };

const DID = 'found|observed|reported|showed|demonstrated|conducted|enrolled|recruited|assessed|measured|evaluated|examined|investigated|analy[sz]ed|included|randomi[sz]ed|identified|concluded|compared|surveyed|interviewed|developed|collected|used|performed|aimed|studied|reviewed|carried out|sought';
const WE_AR = [['وجدنا', 'وجد الباحثون'], ['لاحظنا', 'لاحظ الباحثون'], ['أجرينا', 'أجرى الباحثون'], ['توصلنا', 'توصل الباحثون'], ['استخدمنا', 'استخدم الباحثون'], ['قيّمنا', 'قيّم الباحثون'], ['قيمنا', 'قيّم الباحثون'], ['درسنا', 'درس الباحثون'], ['قمنا', 'قام الباحثون'], ['أظهرنا', 'أظهر الباحثون'], ['حللنا', 'حلل الباحثون'], ['دراستنا', 'الدراسة'], ['نتائجنا', 'النتائج']];
const PLAN = /\b(?:will|shall|plan|propos\w+|intend|going to)\b|(?<![\p{L}])س[نيت]\p{L}{3,}|سوف/iu;
// «we» is this team and its plan only: in the review, and in any sentence that cites a study, it becomes «the authors»
export function noWe(s, review) {
  if ((!review && !citesOf(s).length) || PLAN.test(s)) return s;
  let x = s.replace(new RegExp(`\\b(we)(\\s+(?:also\\s+|then\\s+|have\\s+)?(?:${DID})\\b)`, 'gi'), (_, w, v, at) => `${at === 0 ? 'The' : 'the'} authors${v}`);
  if (review) x = x.replace(/\bour (study|results|findings|sample|analysis|data|trial|survey)\b/gi, (_, w, at) => `${at === 0 ? 'The' : 'the'} ${w}`);
  WE_AR.forEach(([a, b]) => { x = x.replace(new RegExp(`(?<![\\p{L}])([وف]?)${a}(?![\\p{L}])`, 'gu'), `$1${b}`); });
  return x;
}
// this study is not done yet: «we conducted this study» in a proposal
const DONE = /\b(?:we (?:have )?(?:conducted|carried out|performed|did)|(?:this|the present|the current) study (?:was conducted|found|showed|evaluated|assessed))\b/i;

const lev = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
// the drugs and substances a sentence names (lower case: «Palestine» and «Medicine» are not drugs)
// a plain English word by its ending, where no drug's name ends so: «commercial», «operate», «written» were warned of as drugs (2026-12-23)
const PLAIN = /(?<!bit)al$|(?<!trex|fibr|dron|pro|phenid|azep|am|sul[fp]h?|cit|nitr|acet|phosph|phenol|fol|ralf|salicyl)ate$|(?:een|[dvktz]en|men|[tlmp]ain|ail|eem|dem)$|^(?:april|brazil|medline|palestine|afghanistan|gerontol)$/;
export const drugs = (s) => Array.from(subsOf(String(s).replace(/\[[^\]]*\]/g, ' ').replace(/\b[A-Z][\w-]*/g, (w, at, all) => (at === 0 || /[.:]\s*$/.test(all.slice(0, at)) ? w.toLowerCase() : /^[A-Z][a-z]+$/.test(w) ? ' ' : w)))).filter((d) => !NUM_WORD.test(d) && !PLAIN.test(d));
export function spell(s, src) {
  const have = Array.from(new Set((src.toLowerCase().match(/[a-z]{6,}/g) || []))), set = new Set(have);
  const known = have.filter((w) => subsOf(w).size);
  // «improved by 15%» is not «15 percentage points»
  if (!/percentage[- ]point/i.test(src)) s = s.replace(/(\d)[\s-]*percentage[- ]points?/gi, '$1%');
  return s.replace(/\b[a-z]{6,}\b/g, (w) => { if (set.has(w)) return w; const m = known.find((x) => Math.abs(x.length - w.length) < 2 && x[0] === w[0] && lev(x, w) === 1); return m && !(w.endsWith('s') && m === w.slice(0, -1)) ? m : w; });
}

const TELLS = /\b(?:found|show(?:s|ed|ing)?|reveal\w*|report(?:s|ed|ing)|observed|demonstrat\w+|achiev\w+|improv\w+|increas\w+|decreas\w+|reduc\w+|declin\w+|lower|higher|better|associated|correlated|predict\w+|identif\w+|conclud\w+|suggest\w*|yielded|reached|agreed|only|per ?cent|establish\w* (?:that|\d+)|developed \d+|resulted in|led to|determin(?:ed|ing) (?:that|an?)|indicat\w+|recommend\w*|advis\w+|propos\w+|confirm\w*|emphasi[sz]\w+|highlight\w*|lacks?|lacking|limit(?:s|ed|ing)?|remains?|includes?|including|support\w*|vary|varies|varied|not assessed|insufficient)\b|%|وجد|أظهر|بيّ?ن|كشف|توصل|سجّ?ل|أفاد|أشار|ارتبط|انخفض|ارتفع|زاد|تحسّ?ن|تفوق|بلغ|حقق|خلص|أدى|أدت|أسفر|خفض|لصالح|لم [يت]/iu;
// does the text about study n say what it found?
function tellsResult(text, n, src) {
  const own0 = resultOf(src), res = readNums(own0);   // «Forty eight percent» is 48 (2026-12-23)
  if (!own0) return true;
  const ss = sentsOf(text), at = ss.map((s, k) => (citesOf(s).includes(n) ? k : -1)).filter((k) => k >= 0);
  // its sentences, and the uncited ones that lead to or follow them
  const win = new Set(at);
  at.forEach((k) => { for (let i = k - 1; i >= 0 && !citesOf(ss[i]).length; i--) win.add(i); for (let i = k + 1; i < ss.length && !citesOf(ss[i]).length; i++) win.add(i); });
  const t = [...win].map((k) => ss[k]).join(' ').replace(/\[[^\]]*\]/g, ' ');
  if (!TELLS.test(t)) return false;
  if (/[\u0600-\u06FF]/.test(t)) return true;
  // English: words or numbers of the result that the title and the aim do not have
  const front = new Set(words(src.slice(0, src.length - own0.length))), own = words(res).filter((w) => w.length > 3 && !front.has(w)), b = new Set(words(t));
  const ns = new Set((res.match(/\d+(?:\.\d+)?/g) || []).filter((x) => x.length > 1));
  // a decimal is a finding wherever the abstract puts it: a result cut out of «Main Results» was called missing
  const dec = new Set(readNums(src).match(/\d+\.\d+/g) || []);
  return own.filter((w) => b.has(w)).length > 1 || (t.match(/\d+(?:\.\d+)?/g) || []).some((x) => ns.has(x) || dec.has(x));
}
// a sentence lifted word for word from an abstract: twelve words in a row
const RUN = 12;
function copied(s, src) {
  const w = String(s).replace(/\[[^\]]*\]/g, ' ').toLowerCase().match(/\p{L}+/gu) || [];
  const b = ' ' + ((src.toLowerCase().match(/\p{L}+/gu) || []).join(' ')) + ' ';
  for (let i = 0; i + RUN <= w.length; i++) { const run = w.slice(i, i + RUN).join(' '); if (b.includes(' ' + run + ' ')) return run; }
  return '';
}
// «Already studied in Gaza Strip: [S2]» in the request: a gap that says nothing is there contradicts the review itself. «Studied elsewhere
// in Palestine, not in Gaza Strip: [S5]»: those are never told as the place's own (owner, 2026-12-23: Hebron was written as Gaza)
const placeRe = (name, more = []) => new RegExp(`(?<!\\p{L})(?:${[...name.split(/[\s,،()]+/).filter((w) => w.length > 3 && !/^(?:strip|city|قطاع|مدينة)$/i.test(w)), ...more].join('|') || '(?!)'})(?!\\p{L})`, 'iu');
const localsIn = (q) => { const m = String(q).match(/^Already studied in (.+?): ((?:\[S\d+\](?:, )?)+)/m); return m ? { name: m[1], ns: citesOf(m[2]), re: placeRe(m[1], ['region(?:al)?', 'local(?:ly)?', 'there', 'محلي\\p{L}*', 'القطاع', 'المنطقة']) } : null; };
const awayIn = (q) => { const m = String(q).match(/^Studied elsewhere in (.+?), not in (.+?): ((?:\[S\d+\](?:, )?)*)/m); return m ? { land: m[1], name: m[2], ns: citesOf(m[3]) } : null; };
/* the rest of the country (owner's acceptance, 2026-12-24): «local data remain absent» under a hospital of the same country, whose study was
   told without its place. True of the city alone, when the sentence names it */
const nearNone = (s, A, P) => !!A && !!A.ns.length && !!P && ABSENT.test(s) && !P.re.test(s) && (P.landRe.test(s) || /\b(?:local(?:ly)?|national(?:ly)?|regional(?:ly)?)\b|(?<!\p{L})(?:ال)?(?:محلي|وطني)\p{L}*/iu.test(s));
/* A study is of the place its own abstract names, whatever country it was done in (owner, 2026-12-23: only the same country's studies were
   checked). The proposal's place and country come from the request; every country's name, in both languages, from the platform */
const landNames = (() => {
  let l = null;
  // the people's adjective, for the names it does not follow from: Jordan → Jordanian does
  const ADJ = { US: 'USA|U\\.S\\.|American', GB: 'UK|U\\.K\\.|British|England|English|Scotland|Wales', PS: 'Palestin\\p{L}*|West Bank|Gaza', NL: 'Dutch|Netherlands', FR: 'French', ES: 'Spanish', DE: 'German', CH: 'Swiss', DK: 'Danish', GR: 'Greek', TR: 'Turkey|Turkish|Türkiye', CN: 'Chinese', AE: 'UAE|Emirat\\p{L}*', SA: 'Saudi\\p{L}*|KSA', TH: 'Thai', PL: 'Polish', FI: 'Finnish', SE: 'Swedish', IE: 'Irish', PH: 'Filipino', IQ: 'Iraq\\p{L}*', YE: 'Yemen\\p{L}*', CD: 'Congo\\p{L}*' };
  return () => {
    if (l) return l;
    l = [];
    const en = new Intl.DisplayNames(['en'], { type: 'region' }), ar = new Intl.DisplayNames(['ar'], { type: 'region' }), A = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    A.forEach((x) => A.forEach((y) => {
      const c = x + y, e = en.of(c); if (!e || e === c || /^(?:EU|EZ|UN|XA|XB|ZZ|QO)$/.test(c)) return;
      const n = e.replace(/ \(.*| [-–] .*/g, '').replace(/[^\p{L} '-]/gu, '.');
      l.push({ c, en: c === 'PS' ? 'Palestine' : n, ar: c === 'PS' ? 'فلسطين' : ar.of(c), re: new RegExp(`(?<!\\p{L})(?:${n}(?:i|n|an|ian|ese)?|${n.replace(/.$/, '')}(?:an|ian|ese)${ADJ[c] ? '|' + ADJ[c] : ''})(?!\\p{L})`, 'u'), arRe: new RegExp(`(?<!\\p{L})[وبلف]{0,2}${c === 'PS' ? '(?:فلسطين\\p{L}*|(?:ال)?ضفة|غزة)' : ar.of(c).split(' ')[0].replace(/[^\p{L}]/gu, '')}`, 'u') });
    }));
    return l;
  };
})();
// a study's own text, without its authors: «Jordan et al.» is nobody's country
const bodyOf = (src) => String(src).replace(/ \([^()]*, (?:\d{4}|n\.d\.)\)\./, '.');
export const landsIn = (t) => landNames().filter((x) => x.re.test(t));
const landOf = (src) => { const b = bodyOf(src), t = landsIn(b.split(/\.\s/)[0]), l = t.length ? t : landsIn(b); return l.length === 1 ? l[0] : null; };
const TAIL = '(?:\\s+(?:City|Governorate|Strip|Province|Region|city|governorate|province|region))?';
export function placeIn(q) {
  const s = String(q), m = s.match(/^Place names: (.+?)(?:; country: (.+))?$/m), p = (s.match(/^Place: (.+)$/m) || [])[1], A = awayIn(s), L = localsIn(s);
  const name = (p || (A && A.name) || (L && L.name) || '').split(/[,،]/)[0].trim(); if (!name) return null;
  const words1 = (x) => String(x || '').split(/[,،]/).map((w) => w.trim()).filter((w) => w.length > 2), own = name.split(/\s+/).filter((w) => w.length > 3 && !/^(?:strip|city|governorate|province|region|north\w*|south\w*|east\w*|west\w*|قطاع|مدينة|محافظة|شمال|جنوب|شرق|غرب)$/i.test(w));
  const ns = Array.from(new Set([...(own.length ? own : [name]), ...words1(m && m[1])])), cs = [...words1(m && m[2]), ...(A && A.land !== 'the same country' ? [A.land] : []), ...words1((p || '').split(/[,،]/)[1])];
  const alt = (l) => l.map((w) => w.replace(/[^\p{L}\d ]/gu, '.')).sort((x, y) => y.length - x.length).join('|') || '(?!)', re = (l) => new RegExp(`(?<!\\p{L})[وبلف]?(?:${alt(l)})\\p{L}{0,3}(?!\\p{L})`, 'iu');
  const cc = landNames().find((x) => cs.some((w) => x.en.toLowerCase() === w.toLowerCase() || x.ar === w || (x.c === 'PS' && /^palestin/i.test(w))));
  return { name, re: re(ns), alt: alt(ns), land: cc ? cc.en : cs[0] || '', landAr: cc ? cc.ar : '', cc: cc ? cc.c : '', landRe: cc ? { test: (t) => cc.re.test(t) || cc.arRe.test(t) || re(cs).test(t) } : re(cs), landAlt: alt([...cs, ...(cc ? [cc.en, cc.ar] : [])]) };
}
const ELSE = /\b(?:elsewhere|unlike|outside|abroad|in contrast|other (?:countr\w+|settings?|parts|cities|areas|governorates|regions)|neighbou?ring|as (?:was )?(?:seen|reported|found) in|similar to)\b|(?<!\p{L})(?:بينما|خلاف|بخلاف|خارج|مقارنة|على عكس|مناطق أخرى|دول أخرى|بلد[اً]* (?:آخر|أخرى)|بلدان)/iu;
const OURS = /\b(?:this|the (?:present|current|proposed)|our) (?:\w+ )?(?:study|proposal|research|survey|review|trial|work|title)\b|(?:هذه|هذا) (?:ال)?(?:دراسة|بحث|مقترح|مراجعة)|الدراسة (?:الحالية|المقترحة)/i;
// another place that the sentence names and the study's own text has: «in Hebron», «at hospitals of Riyadh»
const sharesPlace = (s, src, P) => {
  if (landNames().some((x) => x.c !== P.cc && (x.re.test(s) || x.arRe.test(s)) && x.re.test(src))) return true;
  const caps = Array.from(s.matchAll(/\b(?:in|at|from|across|of|within|near|and)\s+(?:the\s+)?((?:\p{Lu}[\p{L}'-]+\s*)+)/gu)).flatMap((m) => m[1].trim().split(/\s+/));
  return caps.some((w) => w.length > 3 && !P.re.test(w) && !P.landRe.test(w) && !/^(?:City|Strip|University|Hospital|Ministry|Health|Medical|Center|Centre|North\w*|South\w*|East\w*|West\w*|Central|Middle|Arab|Region|Governorate)$/.test(w) && new RegExp(`\\b${w}`).test(src));
};
// the sentence gives a study to the proposal's place, or to its country, and the study's own abstract does not name it
// → { n, at: 'place' | 'land' } or null
export function misplaced(s, P, S) {
  if (!P) return null;
  const c = citesOf(s).filter((n) => S.has(n)), t = s.replace(/\[[^\]]*\]/g, ' ');
  const at = P.re.test(t) ? 'place' : P.landRe.test(t) ? 'land' : '';
  if (!at || !c.length || ABSENT.test(t) || /\bleav(?:es?|ing)\b|(?<!\p{L})(?:تترك|تاركة|تركت)/iu.test(t) || PLAN.test(t) || OURS.test(t) || ELSE.test(t)) return null;
  const src = c.map((n) => bodyOf(S.get(n))), here = (x) => P.re.test(x) || (at === 'land' && P.landRe.test(x));
  if (src.some(here) || src.some((x) => sharesPlace(t, x, P))) return null;
  return { n: c[0], at };
}
// the sentence with the study's real place, or with no place, where the wrong one stood: «in Irbid» → «in Saudi Arabia». '' when it cannot
function replaced(s, x, P, S) {
  const src = bodyOf(S.get(x.n)), ar = /[\u0600-\u06FF]/.test(s.replace(/\[[^\]]*\]/g, '')), land = P.landRe.test(src) ? { en: P.land, ar: P.landAr || 'البلد نفسه' } : landOf(src), alt = x.at === 'place' ? P.alt : P.landAlt;
  const also = x.at === 'place' ? `(?:,?\\s+(?:the\\s+)?(?:${P.landAlt}))?` : '';
  const re = ar ? new RegExp(`(?<!\\p{L})(?:(في|داخل|من)\\s+(?:(?:مدينة|محافظة|قطاع)\\s+)?|ب(?=\\p{L}))(?:ال)?(?:${alt})(?!\\p{L})(?:[،,]?\\s+(?:${P.landAlt})(?!\\p{L}))?`, 'giu') : new RegExp(`\\b(in|at|from|across|within|throughout|of)\\s+(?:the\\s+)?(?:city of\\s+)?(?:${alt})${TAIL}${also}(?![\\p{L}-])(?!\\s+\\p{Lu})`, 'giu');
  const y = s.replace(re, (m, p) => (land ? `${p || (ar ? 'في' : 'in')} ${ar ? land.ar : land.en}` : '')).replace(/^\s*[,،]\s*/, '').replace(/\s+([,.،])/g, '$1').replace(/\s{2,}/g, ' ').replace(/^\p{Ll}/u, (c) => c.toUpperCase());
  return y !== s && !misplaced(y, P, S) ? y : '';
}
const ABSENT = /\b(?:absent|(?:has|have|had|do|does|did)(?: not|n't) (?:\w+ )?(?:address|stud(?:y|ied)|investigat|examin|explor|cover|focus)\w*|absence of|no (?:[\w-]+ ){0,4}(?:study|studies|data|research|evidence|information|figures?|surveys?|investigations?)|(?:lacks?|lacking|lack of|without) (?:[\w-]+ ){0,3}(?:study|studies|data|research|evidence)|(?:not|never)(?: yet)? been (?:[\w-]+ )?(?:studied|investigated|examined|reported|measured|explored|documented|assessed)|(?:data|evidence|studies|research) (?:are|is|remains?) (?:lacking|missing|unavailable|non-?existent)|un(?:studied|explored|documented|investigated|examined|addressed|characteri[sz]ed|assessed))\b|(?:لا (?:توجد|يوجد)|غياب|انعدام) (?:أي )?(?:ال)?(?:دراس|بيانات|أبحاث|بحث|معلومات)|لم (?:تُ?|يُ?)(?:درس|بحث|تناول|جرَ?)/iu;
// a gap that finds fault with the very thing this proposal does: «patient-reported practices rather than objective assessment», in a survey
const OWN_WAY = { survey: /self-?report\w*|(?:patient|customer|client|pharmacist|participant|respondent)-?\s?report\w*|recall|questionnaires?|surveys?|what (?:people|patients|pharmacists|customers) (?:say|report)|تقارير ذاتية|الإبلاغ الذاتي|(?:ال)?استبيان\p{L}*|(?:ال)?استبان\p{L}*|إفادات/iu, retro: /retrospective\w*|(?:medical |patient )?(?:records?|charts?)(?: review)?|السجلات|الملفات|(?:ال)?استرجاعي\p{L}*/iu,
  qual: /qualitative\w*|interviews?|focus groups?|small (?:samples?|numbers?)|subjective\w*|(?:ال)?نوعي\p{L}*|(?:ال)?مقابلات|عينات? صغيرة/iu,
  trial: /(?:randomi[sz]ed |controlled |clinical )?trials?|randomi[sz]\w*|experimental|controlled (?:conditions|settings)|تجارب|تجربة|تجريبي\p{L}*|عشوائي\p{L}*/iu,
  lab: /in[- ]vitro|laborator\w+|bench\w*|experimental|مخبري\p{L}*|(?:ال)?مختبر\p{L}*/iu,
  review: /(?:published|existing|previous|secondary) (?:studies|literature|data|reports)|literature|databases?|abstracts|الأدبيات|(?:ال)?دراسات (?:ال)?منشورة|قواعد البيانات/iu,
  sim: /simulated\w*|mystery (?:shoppers?|clients?)|standardi[sz]ed patients?|observ\w+|single visits?|one visit|المريض الوهمي|(?:ال)?محاكاة|زيارة واحدة/iu };
const FAULT = /rather than|instead of|as opposed to|\b(?:lack\w*|absence|no) (?:of )?(?:objective|direct|observ\w+)|\bobjective(?:ly)? (?:assess|measur|evaluat|observ|data|evidence)\w*|direct observation|rel(?:y|ies|ied|ying) (?:\w+ )?(?:only|solely|mainly|primarily|largely|heavily)|بدلا? من|بدلًا من|موضوعي\p{L}*|الملاحظة المباشرة|اعتمد\p{L}* (?:فقط|بشكل أساسي|على)/iu;
// «rather than what happens in practice», «limited by small samples»: how each of the others is blamed
const BLAME = /rather than|instead of|as opposed to|rel(?:y|ies|ied|ying) (?:\w+ )?(?:only|solely|mainly|primarily|largely|heavily)|(?:limited|weakened|constrained) (?:by|to)|(?:cannot|(?:do|does|did|can|could|may|might)(?: not|n't)) (?:be generali[sz]\w*|generali[sz]\w*|reflect|represent|capture|show)|\bonly (?:in|on|from|through)\b|بدلا? من|بدلًا من|اعتمد\p{L}* (?:فقط|بشكل أساسي|على)|لا (?:تعكس|يعكس|تمثل|يمكن تعميم)|اقتصر\p{L}*/iu;
const designIn = (head) => { const m = String(head).match(/^Design: (.+)$/m); return !m ? '' : /simulated-patient/i.test(m[1]) ? 'sim' : /interview|qualitative/i.test(m[1]) ? 'qual' : /randomi[sz]ed|trial/i.test(m[1]) ? 'trial' : /laborator/i.test(m[1]) ? 'lab' : /systematic review/i.test(m[1]) ? 'review' : /retrospective|records/i.test(m[1]) ? 'retro' : /survey|cross-sectional|questionnaire/i.test(m[1]) ? 'survey' : ''; };
// the way of working is what the blame falls on: «rather than interviews» praises them
export const selfFault = (s, way) => {
  if (!OWN_WAY[way] || !OWN_WAY[way].test(s)) return false;
  if (way === 'survey' || way === 'retro') return FAULT.test(s);
  const m = s.match(BLAME); if (!m) return false;
  const after = s.slice(m.index + m[0].length, m.index + m[0].length + 40), inst = /^(?:rather than|instead of|as opposed to|بدل)/i.test(m[0]);
  return inst ? OWN_WAY[way].test(s.slice(0, m.index)) && !OWN_WAY[way].test(after) : true;
};
const WAYS = { survey: 'asking people', retro: 'reading records', qual: 'interviewing a small number of people', trial: 'a controlled trial', lab: 'work in the laboratory', review: 'reading published studies', sim: 'visits by simulated patients' };
/* a number is right only with the thing its abstract counts by it (owner, 2026-12-23: «58.3% prevalence», where 58.3% changed the dose and
   the prevalence is 76.4%). In code for the measures with a name; the rest are asked of a model (NUM_SYS) */
const MEASURES = [/prevalen\w*|انتشار|[يت]نتشر|شيوع|[يت]شيع/iu, /inciden(?:ce|t)\w*|حدوث/iu, /non-?adheren\w*|عدم (?:ال)?التزام/iu, /response rate|معدل الاستجابة/iu, /\bmedian\b|وسيط/iu, /\bmean\b|average|متوسط/iu, /odds ratio|\ba?OR\b|نسبة الأرجحية/u, /sensitivity|حساسية/iu, /specificity|نوعية/iu];
const clausesOf = (t) => String(t).split(/(?<=[.;؛؟!])\s+|,\s+(?=(?:and |while |whereas |but |with )?\D)|،\s*/);
const hasNum = (t, x) => new RegExp(`(?<![\\d.])${x.replace(/[^\d.]/g, '').replace(/\./g, '\\.')}(?!\\d|\\.\\d)`).test(t);
// «the rate of practising it was 58.3%» is a prevalence in other words, held only against «reported by 76.4%» (2026-12-25, told so twice)
const RATE = /(?:معدل|نسبة) (?:ال)?(?:ممارس|استخدام|استعمال|تداوي|تطبيب|صرف)|\brates? of (?:self|non-?presc|unpresc|antibiotic|use|using|practi)/iu;
export function wrongMeasure(s, src) {
  const T = readNums(src), cl = clausesOf(T);
  for (const c of clausesOf(plainNums(s).replace(/\[[^\]]*\]/g, ' '))) {
    const xs = c.match(/\d+(?:\.\d+)?%?/g) || [];
    if (xs.length !== 1 || xs[0].replace(/\D/g, '').length < 2) continue;
    const named = MEASURES.find((re) => re.test(c)), m = named || (RATE.test(c) ? MEASURES[0] : null), at = cl.filter((k) => hasNum(k, xs[0]));
    if (!m || !at.length || at.some((k) => m.test(k))) continue;
    const pc = xs[0].includes('%'), right = !named ? [] : cl.filter((k) => m.test(k)).flatMap((k) => k.match(/\d+(?:\.\d+)?%?/g) || []).filter((y) => y.includes('%') === pc && y.replace(/\D/g, '').length > 1);
    // an abstract that never says «prevalence»: «ASM was reported by 76.4%», and further on one of its forms, «including dose modification
    // (58.3%)», was told as the prevalence (2026-12-25)
    if (!right.length && m === MEASURES[0] && pc && at.every((k) => /^\W*(?:including|such as|e\.g|namely|with)\b|\bamong (?:those|them|self|users)/i.test(k))) { const f = cl.find((k) => /\breported\b/i.test(k) && /\d%/.test(k) && !hasNum(k, xs[0])); if (f) right.push(...f.match(/\d+(?:\.\d+)?%/g).slice(0, 1)); }
    if (right.length) return { x: xs[0], right: Array.from(new Set(right)).slice(0, 4), what: at[0].trim() };
  }
  return null;
}
const NUM_SYS = `You check the numbers and the wording of sentences from a student's research proposal. Each sentence comes with the words its abstract has around each number.
A number is wrong when the abstract gives it for something else than the sentence does: another measure (the share who changed a dose told as the prevalence), other people, another drug, another country, another year, or the other side of a comparison. Rounding, other words for the same thing, and a sentence that leaves a detail out are right.
Also list slips of language: a word in the wrong form or a letter missing ("a primary driven for" → "a primary driver for"), as the wrong words copied exactly and the right ones; never a change of style, of a name, a number or a meaning.
Reply with JSON only, the wrong ones alone: {"no":[[sentence number,"the number","what the abstract gives it for"]],"slip":[["wrong words","right words"]]}, or {"no":[],"slip":[]}.`;
const claimsNone = (s, L) => !!L && L.re.test(s) && ABSENT.test(s);
// a phrase of an abstract left in English inside an Arabic text (whole parts came out in English, 2026-12-23): four small-letter words
// or more in one run. Names, scales and what stands in brackets are not a phrase
const leftEn = (p) => (String(p).replace(/\([^)]*\)|\[[^\]]*\]/g, ' . ').match(/[A-Za-z][A-Za-z\s,;'’-]{14,}/g) || []).find((r) => r.split(/[\s,;]+/).filter((w) => /^[a-z]{2,}/.test(w)).length >= 4) || '';
const LEFT = /\b(?:unexamined|unexplored|unknown|unaddressed|limited|scarce|gaps?|leav(?:es?|ing)|(?:do|does|did) not (?:capture|cover|address|examine|include|reflect))\b|فجوة|تترك|تاركة|لم (?:تُ?|يُ?)(?:غط|تناول|شمل)|محدودة/iu;
const othersGap = (s, P) => (LEFT.test(s) || ABSENT.test(s)) && !P.re.test(s) && landNames().some((x) => x.c !== P.cc && (x.re.test(s) || x.arRe.test(s)));
function problemsOf(paras, S, head, want, L, P, told = [], A = null) {
  const ar = /formal Modern Standard Arabic/.test(head), way = designIn(head);
  const all = paras.join('\n'), cited = new Set(citesOf(all)), out = paras.map(() => []);
  const put = (k, x) => out[k].push(x);
  paras.forEach((p, k) => {
    const en = ar && leftEn(p);
    if (en) put(k, { w: 'lang', say: `part of it is in English ("${cut(en.trim(), 80)}"): write the whole paragraph in formal Arabic; only names, drugs, abbreviations and tools stay in English` });
    sentsOf(p).forEach((s) => {
      const c = citesOf(s).filter((n) => S.has(n));
      if (claimsNone(s, L)) put(k, { w: 'gap', n: L.ns[0], say: `this says ${L.name} was not studied, but ${L.ns.map((n) => `[S${n}]`).join(', ')} studied it: say what that study measured and what it left open for this title, and never that studies or data are absent` });
      if (nearNone(s, A, P)) put(k, { w: 'gap', n: A.ns[0], say: `this says the country's own data are absent, but ${A.ns.map((n) => `[S${n}]`).join(', ')} studied it elsewhere in ${A.land}: say what that study measured, and that ${A.name} itself was not studied` });
      if (selfFault(s, way)) put(k, { w: 'self', say: `this finds fault with the way this proposal itself works (${WAYS[way]}): "${cut(s, 140)}": say instead what the earlier studies did not ask about, whom or where they did not ask, or take it out` });
const far = misplaced(s, P, S), real = far && (P.landRe.test(bodyOf(S.get(far.n))) ? { en: P.land } : landOf(S.get(far.n)));
      if (far) put(k, { w: 'place', n: far.n, x: far.at === 'place' ? P.name : P.land, s, say: `"${cut(s, 140)}": the abstract of [S${far.n}] does not say it was done in ${far.at === 'place' ? P.name : P.land}${real ? `; it was done in ${real.en}` : ''}. Name the place its own abstract gives, or no place, and keep ${far.at === 'place' ? P.name : P.land} for the studies done there` });
      if (DONE.test(s)) put(k, { w: 'done', say: 'this proposal is a plan: write what the study will do, not that it was done' });
      if (!c.length) return;
      const src = c.map((n) => S.get(n)).join(' '), ok = new Set(subsOf(`${src} ${head}`));
      drugs(s).filter((d) => !ok.has(d) && !`${src} ${head}`.toLowerCase().includes(d)).forEach((d) => put(k, { w: 'name', x: d, n: c[0], say: `"${d}" is not in the abstract of ${c.map((n) => `[S${n}]`).join(', ')}: use the abstract's own name or leave it out` }));
      const run = copied(s, src);
      if (run) put(k, { w: 'copy', n: c[0], say: `this sentence is copied word for word from the abstract ("${run}"): say the same thing in your own words, keeping its meaning, its numbers and its [S#]` });
      const full = readNums(src), have = Array.from(new Set(full.match(/\d+(?:[.,]\d+)*%?/g) || []));
      numCheck(s.replace(/\[[^\]]*\]/g, ' '), `${full} ${head}`).forEach(({ n: x }) => put(k, { w: 'num', x, n: c[0], s, have, say: `the number ${x} is not in the abstract of ${c.map((n) => `[S${n}]`).join(', ')}, whose numbers are ${have.slice(0, 25).join(', ') || 'none'}: write the right one, or say it without a number` }));
      const m = c.length === 1 && wrongMeasure(s, src);
      if (m) put(k, { w: 'num', x: m.x, n: c[0], s, have: m.right, wrong: 1, say: `${m.x} is not that measure in [S${c[0]}]: the abstract gives it for "${cut(m.what, 140)}", and gives ${m.right.join(', ')} for what the sentence names: write the right number, or name what ${m.x} really is` });
      told.filter((y) => y.s === s).forEach((y) => put(k, { w: 'num', x: y.x, n: c[0], s, have: [], wrong: 1, say: `${y.x} in "${cut(s, 140)}" is, in the abstract, ${y.what}: name it as the abstract does, or leave the number out` }));
    });
    if (want && A && P) A.ns.filter((n) => citesOf(p).includes(n) && !sentsOf(all).some((s) => citesOf(s).includes(n) && P.landRe.test(s))).forEach((n) => put(k, { w: 'land', n, say: `[S${n}] was done in ${A.land} and the text does not say so: name ${A.land} where it is told` }));
    if (want) want.filter((n) => citesOf(p).includes(n) && !tellsResult(all, n, S.get(n))).forEach((n) => put(k, { w: 'res', n, say: `what [S${n}] found is missing: add its result from the abstract` }));
  });
  if (want && paras.length) want.filter((n) => !cited.has(n)).forEach((n) => put(paras.length - 1, { w: 'res', n, say: `[S${n}] is not mentioned: add what it did and what it found` }));
  return out;
}
// two objectives that measure one thing: both the factors of the outcome in general, or nearly the same words
const AIMS = /^\s*[\d٠-٩]+[.)-]\s/, FACTORS = /\b(?:factors?|characteristics|determinants|predictors|(?:socio-?)?demographics?)\b|عوامل|خصائص|محددات/i;
const stems = (s) => new Set((s.replace(AIMS, '').replace(/^\s*to\s+\w+/i, '').toLowerCase().match(/\p{L}{4,}/gu) || []).map((w) => w.replace(/^ال/, '').slice(0, 6)));
function sameAim(a, b) {
  if (FACTORS.test(a) && FACTORS.test(b)) return true;
  const A = stems(a), B = stems(b), n = [...A].filter((w) => B.has(w)).length;
  return n / (A.size + B.size - n || 1) >= 0.75;
}
const againOf = (l) => l.map((x, k) => (AIMS.test(x) ? l.findIndex((y, i) => i < k && AIMS.test(y) && sameAim(y, x)) : -1));
// an abbreviation the part never writes out
const COMMON = /^(?:WHO|CI|SD|OR|RR|HR|IQR|DNA|RNA|USA|UK|UAE|BMI|SPSS|ICU|HIV|AIDS|COVID|NSAIDS?|FDA|MRI|ECG|IV|II|III|AI|CYP|RCT|ANOVA|LDL|HDL|PUBMED|STOPP|START|ATC|DDD|PRISMA)$/;
const bareAbbr = (all, head) => Array.from(new Set(all.match(/(?<![\w-])[A-Z]{3,5}s?(?![\w-])/g) || [])).filter((x) => !COMMON.test(x) && !head.includes(x) && !new RegExp(`\\(\\s*${x}|${x}\\s*\\(`).test(all));
const CITE_SYS = `You check the citations of a student's research proposal. You get numbered sentences, each with the studies it cites [S#], and what those studies are.
A citation is good when the study says that thing, or its subject and findings plainly back it (a study that counted polypharmacy backs "polypharmacy is common"); in a methodology, when the study used that approach, tool or population. It is bad when the study is about something else than the sentence (a review of nutrition cited for what pharmacists do), or the sentence says of the field more than the study can show.
Also find the broken sentences: a verb, a subject or the rest of the thought is missing, so it says nothing ("dispensing at drugstores is particularly in low-income countries"). A plain or short sentence is not broken.
Reply with JSON only, the bad pairs alone: {"no":[[sentence number, study number]],"broken":[sentence number]}, or {"no":[],"broken":[]}.`;
// a sentence without some of its citations
const unCite = (s, off) => s.replace(/\s*\[\s*S\d+[^\]]*\]/g, (m) => { const l = citesOf(m).filter((n) => !off.includes(n)); return l.length ? ` [${l.map((n) => 'S' + n).join(', ')}]` : ''; });
const WRITE_SYS = `You correct paragraphs of a student's research proposal against the abstracts of the studies it cites. For each paragraph you get what is wrong. Fix exactly that, in the paragraph's own language (unless its language is what is wrong) and academic tone, and leave every other sentence as it is.
A study's result comes only from its abstract: copy its numbers and names exactly, keep its certainty, and put its [S#] right after it. "We" is only this proposal's team and its plan, never the authors of a cited study. For a citation that does not back its sentence: remove that [S#], and keep the sentence only as far as the studies left in it say it. Never add a study, a number or a drug that its abstract does not have.
Reply with JSON only: {"p":[[paragraph number,"the whole paragraph corrected"]]}`;
// a part of the review cites only the studies it was sent. Two whole proposals had «Clark [S1]» for S7 and «62% [S4]» for S14 (2026-12-23):
// the right one is the study whose author is named there, or whose abstract holds the numbers said; one that fits none is taken out
function ownCites(p, S) {
  let from = 0;
  return p.replace(/\s*\[\s*S\d+[^\]]*\]/g, (m, at) => {
    const seg = p.slice(from, at), ns = citesOf(m); from = at + m.length;
    if (ns.every((n) => S.has(n))) return m;
    const nums = (seg.replace(/\[[^\]]*\]/g, ' ').match(/\d+(?:\.\d+)?/g) || []).filter((x) => x.length > 1), one = (f) => { const l = [...S].filter(([, t]) => f(t)).map(([n]) => n); return l.length === 1 ? l[0] : 0; };
    const right = one((t) => { const a = (t.match(/\((\p{Lu}[\p{L}'’-]+)[^()]*, (?:\d{4}|n\.d\.)\)/u) || [])[1]; return !!a && seg.includes(a); }) || (nums.length ? one((t) => nums.every((x) => new RegExp(`(?<![\\d.])${x.replace('.', '\\.')}(?!\\d|\\.\\d)`).test(t))) : 0);
    const l = Array.from(new Set(ns.map((n) => (S.has(n) ? n : right)).filter(Boolean)));
    return l.length ? ` [${l.map((n) => `S${n}`).join(', ')}]` : '';
  });
}
// figures told in a paragraph after the one that cites their studies stood with no source (2026-12-24): each figure that one abstract alone
// has names its study, and only when every figure of the sentence is accounted for
function citeNums(s, S) {
  if (citesOf(s).length) return s;
  const xs = (readNums(s).match(/\d+(?:\.\d+)?/g) || []).filter((x) => x.replace('.', '').length > 1); if (!xs.length) return s;
  const has1 = xs.map((x) => [...S].filter(([, t]) => hasNum(readNums(t).replace(/(?<=\d),(?=\d{3})/g, ''), x)).map(([n]) => n)), ns = Array.from(new Set(has1.filter((l) => l.length === 1).flat())).sort((a, b) => a - b);
  return ns.length && has1.every((l) => l.some((n) => ns.includes(n))) ? s.replace(/([.!؟]?)$/, ` [${ns.map((n) => `S${n}`).join(', ')}]$1`) : s;
}
// job: 'rev' | 'front' | 'meth' · names: the key of each text · ask(sys, prompt) → text or null
// → { t, warn: { res: [{ n, i }], name: [{ x, n, i }], num: [{ x, n, i, have }] } | null }: i = the text's key, n = the study, x = what is wrong
export async function checkWriting(texts, { q, job, ask, names = [] }) {
  const S = studiesIn(q), head = String(q).split(/\n\[S\d+\] /)[0], review = job === 'rev', src = [...S.values()].join(' ');
  const at = [];   // [text, line] of each paragraph
  const rows = texts.map((t, i) => plainNums(t || '').split('\n').map((l, k) => { if (l.trim()) at.push([i, k]); return l.trim() ? sentsOf(spell(l, `${src} ${head}`)).map((s) => noWe(s, review)).join(' ') : l; }));
  // the methodology's numbers are the plan's own; only its request's lines of studies are short, so names alone are checked there
  const want = review ? [...studiesIn(String(q).split('\nStudies:').pop()).keys()] : null;
  if (review && S.size) at.forEach(([i, k]) => { rows[i][k] = ownCites(rows[i][k], S); });
  const get = () => at.map(([i, k]) => rows[i][k]);
  const real = (p) => p.map((x, k) => (job === 'meth' ? x.filter((y) => ['done', 'gap', 'lang'].includes(y.w) || (y.w === 'place' && FOUND.test(y.s))) : review ? [...x, ...bareAbbr(get().join('\n'), head).filter((a) => get()[k].includes(a)).map((a) => ({ w: 'abbr', x: a, say: `"${a}" is never written out: write its full words from the abstract, or say it without the abbreviation` }))] : x));
  // the studies of the same place belong in the introduction (what they found) and in the problem (what they leave open)
  const L = localsIn(q), A = awayIn(q), P = placeIn(q), told = [], lastOf = (i) => at.reduce((a, x, k) => (x[0] === i ? k : a), -1);
  const scan = () => {
    const out = real(problemsOf(get(), S, head, want, L, P, told, A));
    if (job === 'front' && L) [[0, 'what it found'], [1, 'what it measured and what it leaves open for this title']].forEach(([i, what]) => { const k = lastOf(i); if (k >= 0 && rows.length > 1) L.ns.slice(0, 3).filter((n) => S.has(n) && !citesOf(rows[i].join('\n')).includes(n)).forEach((n) => out[k].push({ w: 'local', n, say: `[S${n}] was done in ${L.name} and is not here: add ${what}, from its abstract` })); });
    if (job === 'front' && A) { const k = lastOf(1); if (k >= 0 && rows.length > 1) A.ns.slice(0, 2).filter((n) => S.has(n) && !citesOf(rows[1].join('\n')).includes(n)).forEach((n) => out[k].push({ w: 'local', n, say: `[S${n}] was done elsewhere in ${A.land} and is not here: add what it measured there and what it leaves open for ${A.name}, from its abstract` })); }
    if (job === 'front') againOf(get()).forEach((o, k) => { if (o >= 0) out[k].push({ w: 'dup', say: `this objective measures the same thing as "${get()[o]}": keep its number and write one that measures something else the title needs (the reasons, what is asked for most, knowledge, how it is done)` }); });
    return out;
  };
  // each number against the thing its abstract counts by it, and the slips of language, beside the check of the citations
  const nums = !S.size ? null : (async () => {
    const l = get().flatMap((p) => sentsOf(p)).map((s) => { const c = citesOf(s).filter((n) => S.has(n)), T = readNums(c.map((n) => S.get(n)).join(' ')), xs = job === 'meth' ? [] : Array.from(new Set(s.replace(/\[[^\]]*\]/g, ' ').match(/\d+(?:\.\d+)?%?/g) || [])).filter((x) => x.replace(/\D/g, '').length > 1 && !/^(?:19|20)\d\d$/.test(x)); return { s, src: c.length ? xs.map((x) => { const at = sentsOf(T).find((k) => hasNum(k, x)); return at ? `${x}: "${cut(at, 260)}"` : ''; }).filter(Boolean) : [] }; });
    if (!l.length) return null;
    const none = { l, un: l.some((x) => x.src.length) };
    try { return { ...none, j: readJson(await ask(NUM_SYS, l.map((x, i) => `${i + 1}. ${x.s}${x.src.length ? `\n   abstract: ${x.src.join(' | ')}` : ''}`).join('\n'))) }; } catch (e) { return none; }
  })();
  let unread = false;   // no model answered on the numbers: the student is told
  const hear = async () => {
    const r = await nums; if (r && !r.j) unread = r.un; if (!r || !r.j) return;
    (Array.isArray(r.j.slip) ? r.j.slip : []).forEach((y) => {
      const [a, b] = Array.isArray(y) ? y.map((x) => String(x || '').trim()) : [];
      // a few letters of one place, never a number, a cite or a name
      if (!a || !b || a === b || a.length < 4 || a.length > 80 || /[\d[\]]/.test(a + b) || lev(a.toLowerCase(), b.toLowerCase()) > 4 || drugs(a).sort().join() !== drugs(b).sort().join()) return;
      at.forEach(([i, k]) => { rows[i][k] = rows[i][k].split(a).join(b); });
      r.l.forEach((x) => { x.s = x.s.split(a).join(b); });
    });
    (Array.isArray(r.j.no) ? r.j.no : []).forEach((y) => { const x = Array.isArray(y) && r.l[Math.floor(+y[0]) - 1], n = Array.isArray(y) ? String(y[1] || '').match(/\d+(?:\.\d+)?%?/) : null; if (x && n && x.src.some((z) => z.startsWith(n[0].replace('%', '')))) told.push({ s: x.s, x: n[0], what: cut(String(y[2] || 'something else'), 160) }); });
  };
  let bad = null;
  // each citation of the front and the methodology against its study: a wrong one goes whatever the rewrite does
  const off = at.map(() => []);
  const front = !review && S.size > 0;
  if (!front) { await hear(); bad = scan(); }
  if (front) {
    const sent = get().flatMap((p, k) => sentsOf(p).filter((s) => job === 'front' ? !AIMS.test(p) : citesOf(s).some((n) => S.has(n))).map((s) => ({ k, s })));
    let j = null;
    if (sent.length) try { j = readJson(await ask(CITE_SYS, `Studies:\n${[...new Set(sent.flatMap((x) => citesOf(x.s)))].filter((n) => S.has(n)).map((n) => `[S${n}] ${cut(S.get(n), 1100)}`).join('\n')}\n\nSentences:\n${sent.map((x, i) => `${i + 1}. ${x.s}`).join('\n')}`)); } catch (e) { /* they stay as written */ }
    const was = get(); await hear(); bad = scan();
    // a slip put right since: the sentence as it reads now
    sent.forEach((x) => { if (!get()[x.k].includes(x.s)) { const i = sentsOf(was[x.k]).indexOf(x.s); x.s = sentsOf(get()[x.k])[i] || x.s; } });
    (j && Array.isArray(j.no) ? j.no : []).forEach((y) => { const x = Array.isArray(y) && sent[Math.floor(+y[0]) - 1], n = Array.isArray(y) ? +String(y[1]).replace(/^S/i, '') : 0; if (x && citesOf(x.s).includes(n)) off[x.k].push({ s: x.s, n, say: `[S${n}] does not say this: "${cut(x.s, 120)}"` }); });
    (j && Array.isArray(j.broken) ? j.broken : []).forEach((y) => { const x = sent[Math.floor(+y) - 1]; if (x) bad[x.k].push({ w: 'broken', say: `this sentence is unfinished or says nothing: "${cut(x.s, 160)}": complete it from what the paragraph and the abstracts say, or leave it out` }); });
  }
  const need = bad.map((x, k) => k).filter((k) => bad[k].length || (off[k].length && job === 'front'));
  if (need.length) {
    const ns = Array.from(new Set(need.flatMap((k) => [...citesOf(rows[at[k][0]][at[k][1]]), ...bad[k].map((x) => x.n).filter(Boolean)]))).filter((n) => S.has(n));
    let j = null;
    try { j = readJson(await ask(WRITE_SYS, `Abstracts:\n${ns.map((n) => `[S${n}] ${S.get(n)}`).join('\n')}\n\nParagraphs:\n${need.map((k, i) => `${i + 1}. (${Array.from(new Set([...bad[k], ...off[k]].map((x) => x.say))).join('; ')})\n${get()[k]}`).join('\n\n')}`)); } catch (e) { /* told to the student below */ }
    (j && Array.isArray(j.p) ? j.p : []).forEach((y) => {
      const k = Array.isArray(y) ? need[Math.floor(+y[0]) - 1] : undefined, b0 = plainNums((y && y[1]) || '').replace(/\s+/g, ' ').trim();
      if (k === undefined || b0.length < 40) return;
      const mark = (get()[k].match(AIMS) || [''])[0], b = mark && !AIMS.test(b0) ? mark + b0 : b0;
      const [i, l] = at[k], was = rows[i][l], had = new Set(citesOf(was)), now = new Set(citesOf(b));
      // no study lost, none that was not asked for
      if ([...had].some((n) => !now.has(n) && !off[k].some((x) => x.n === n)) || [...now].some((n) => !had.has(n) && !bad[k].some((x) => x.n === n))) return;
      rows[i][l] = sentsOf(b).map((s) => noWe(s, review)).join(' ');
      const again = scan();
      // better, or at least no worse once the copied words are gone
      const unCopied = bad[k].some((x) => x.w === 'copy') && !again[k].some((x) => x.w === 'copy');
      if (again.flat().length < bad.flat().length + (off[k].length ? 1 : 0) || (unCopied && again.flat().length <= bad.flat().length)) bad = again; else rows[i][l] = was;
    });
  }
  // a number still wrong: one digit away from a single number of the abstract is that number (483 for 473); else its sentence goes when
  // its studies are told without it; else the student is told
  bad.forEach((l, k) => { bad[k] = l.filter((x) => {
    if (x.w !== 'num') return true;
    if (!rows[at[k][0]][at[k][1]].includes(x.s)) return false;
    const [i, r0] = at[k], bare = x.x.replace(/[^\d.,]/g, ''), one = x.have.map((h) => h.replace('%', '')).filter((h, j, a) => a.indexOf(h) === j && h.length === bare.length && lev(h, bare) === 1 && !x.s.includes(h));
    if (!x.wrong && bare.replace(/\D/g, '').length > 2 && one.length === 1) { rows[i][r0] = rows[i][r0].replace(x.s, () => x.s.replace(bare, one[0])); return false; }
    // the abstract has one number for what the sentence names: that one
    if (x.wrong && x.have.length === 1 && x.s.split(x.x).length === 2 && !x.s.includes(x.have[0])) { rows[i][r0] = rows[i][r0].replace(x.s, () => x.s.replace(x.x, x.have[0])); return false; }
    const less = sentsOf(rows[i][r0]).filter((s) => s !== x.s).join(' '), all = get().map((p, j) => (j === k ? less : p)).join('\n');
    if (!less || !citesOf(x.s).every((n) => citesOf(all).includes(n) && (!want || !S.has(n) || tellsResult(all, n, S.get(n))))) return true;
    rows[i][r0] = less; return false;
  }); });
  at.forEach(([i, l], k) => { rows[i][l] = sentsOf(rows[i][l]).map((s) => { const x = off[k].filter((y) => y.s === s).map((y) => y.n); return x.length ? unCite(s, x) : s; }).join(' ').replace(/\bP\s*=\s*([<>≤])\s*/gi, 'P $1 '); });
  // still told as the place's own: its real place, or none; else the sentence goes when its study is told without it; else the student is told
  const lost = [];
  if (P) at.forEach(([i, l], k) => { rows[i][l] = sentsOf(rows[i][l]).map((s) => {
    const x = misplaced(s, P, S); if (!x || (job === 'meth' && !FOUND.test(s))) return s;
    const y = replaced(s, x, P, S); if (y) return y;
    if (!want || get().some((p, j) => sentsOf(p).some((o) => (j !== k || o !== s) && citesOf(o).includes(x.n)))) { if (sentsOf(rows[i][l]).length > 1) return ''; }
    lost.push({ w: 'place', x: x.at === 'place' ? P.name : P.land, n: x.n, i: names[i] || '' }); return s;
  }).filter(Boolean).join(' '); });
  // still at fault with its own way of working: the sentence goes
  if (job !== 'meth') { const way = designIn(head); at.forEach(([i, l]) => { const ss = sentsOf(rows[i][l]), keep = ss.filter((s) => !selfFault(s, way)); if (keep.length) rows[i][l] = keep.join(' '); }); }
  at.forEach(([i, l]) => { rows[i][l] = rows[i][l].replace(/\bministr(y|ies) of (?=[A-Z])/g, 'Ministr$1 of '); });
  // still «absent»: the sentence goes
  // «leaves patients in Qatar unexamined»: the gap a study names for its own country, taken as this title's (twice of two, 2026-12-24)
  if (job === 'front' && P) at.forEach(([i, l]) => { if (i !== 1) return; const ss = sentsOf(rows[i][l]), keep = ss.filter((s) => !(othersGap(s, P))); if (keep.length) rows[i][l] = keep.join(' '); });
  if (L || A) at.forEach(([i, l]) => { rows[i][l] = sentsOf(rows[i][l]).filter((s) => !claimsNone(s, L) && !nearNone(s, A, P)).join(' '); });
  if (review) at.forEach(([i, l]) => { rows[i][l] = sentsOf(rows[i][l]).map((s) => citeNums(s, S)).join(' '); });
  // an objective still the same as another goes, and the rest are counted again
  if (job === 'front') {
    const again = againOf(get());
    at.forEach(([i, l], k) => { if (again[k] >= 0) rows[i][l] = null; });
    rows.forEach((ls, i) => { let n = 0; rows[i] = ls.filter((x) => x !== null).map((x) => (again.some((o) => o >= 0) && AIMS.test(x) ? x.replace(/[\d٠-٩]+/, () => String(++n)) : x)); });
  }
  const left = bad.flatMap((l, k) => l.filter((x) => ['res', 'name', 'num'].includes(x.w)).map((x) => ({ ...x, i: names[at[k][0]] || '' })));
  left.push(...lost);
  const of = (w) => left.filter((x) => x.w === w).filter((x, k, a) => a.findIndex((y) => y.x === x.x && y.n === x.n) === k).map(({ x, n, i, have }) => ({ ...(x ? { x } : {}), n, i, ...(have ? { have: have.filter((h) => /%/.test(h) === /%/.test(x)).slice(0, 6) } : {}) }));
  return { t: rows.map((r) => r.join('\n')), warn: left.length || unread ? { res: of('res'), name: of('name'), num: of('num'), ...(lost.length ? { place: of('place') } : {}), ...(unread ? { un: 1 } : {}) } : null };
}
