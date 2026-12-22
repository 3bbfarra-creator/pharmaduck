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
const FOUND = /\b(?:found|showed?|shown|reveal\w*|report(?:ed|s)|observed|demonstrat\w+|achieved|improved|increased|decreased|reduced|declined|lower(?:ed)?|higher|greater|differed|associated|correlated|predicted|had|were|was)\b/i;
export function resultOf(ab) {
  const s = String(ab || ''), m = s.match(LABEL);
  if (m && m.index > 0) return s.slice(m.index).replace(/^[.;\s]+/, '');
  const ss = sentsOf(s), at = ss.findIndex((x, k) => k >= ss.length * 0.35 && FOUND.test(x) && (/\d/.test(x) || k >= ss.length * 0.6));
  return at > 0 ? ss.slice(at).join(' ') : '';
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
  return { topic: str(a.topic, 200), title: str(a.title, 300), rq: str(a.rq, 400), pop: str(a.pop, 120), design: str(a.design, 20), core };
}
const ANIMAL = /\b(?:rats?|mice|mouse|murine|rabbits?|zebrafish|in vitro|cell lines?|guinea pigs?|broilers?)\b/gi;
const HUMAN = /\b(?:patients?|participants?|adults?|children|pharmacists?|students?|respondents?|households?|caregivers?|nurses)\b/i;
export function plainlyFar(s, a) {
  const about = `${a.topic} ${a.title} ${a.rq}`, t = `${s.t} ${s.ab}`;
  if (/insipidus/i.test(t) && !/insipidus|السكري الكاذب/i.test(about) && !/mellitus|type [12]|insulin/i.test(t)) return true;
  if (a.design === 'lab' || new RegExp(ANIMAL.source, 'i').test(about) || /فئران|جرذان|أرانب/.test(about)) return false;
  return new RegExp(ANIMAL.source, 'i').test(s.t) || ((t.match(ANIMAL) || []).length > 1 && !HUMAN.test(t));
}
const has = (t, w) => new RegExp(`\\b${w.replace(/[^a-z0-9 -]/g, '')}`, 'i').test(t);   // the start of a word: «refrigerat», «educat»
export function codeGrade(s, a) {
  if (plainlyFar(s, a)) return 0;
  const t = `${s.t} ${s.ab}`.replace(/diabetes insipidus/gi, ' ');
  if (a.core.length > 1) {
    const hit = a.core.map((g) => g.some((w) => has(t, w))), n = hit.filter(Boolean).length;
    return hit[0] && hit[1] && a.core[1].some((w) => has(s.t, w)) ? 2 : n > 1 && a.core.slice(1).some((g) => g.some((w) => has(s.t, w))) ? 1 : 0;   // the disease alone in the title is not enough
  }
  const ws = Array.from(new Set(words(a.title).filter((w) => /[a-z]{4}/.test(w)))), b = new Set(words(t));
  const n = ws.filter((w) => b.has(w)).length;
  return n >= 5 ? 2 : n >= 3 ? 1 : 0;
}
const GRADE_SYS = `You judge how close published studies are to a student's research proposal, from title and abstract.
2 = direct: the same problem in the same disease, medicines or people.
1 = near: shares the main disease or medicines AND something of the problem, intervention, setting or outcome; or the same problem with other medicines. Its method or finding could be used in this proposal.
0 = far: another disease or subject that only shares words (diabetes insipidus is not diabetes mellitus), animals or cells when the proposal is about people, the disease alone with nothing of the problem (its genes, a rare complication, contamination by microplastics), or a paper with no link a supervisor would accept.
When in doubt between 1 and 0, choose 0. Reply with JSON only, every study once: {"g":[[study number,2|1|0]]}`;
const PER = 18;
// ask(sys, prompt) → text or null
export async function gradeStudies(list, about, ask) {
  const a = about, open = list.filter((s) => !plainlyFar(s, a)), ai = new Map();
  if (a.title || a.topic) {
    const parts = [];
    for (let k = 0; k < open.length; k += PER) parts.push(open.slice(k, k + PER));
    await Promise.all(parts.map(async (p) => {
      let j = null;
      try { j = readJson(await ask(GRADE_SYS, `Proposal: ${a.title || a.topic}\nProblem area: ${a.topic}\n${a.pop ? `Population: ${a.pop}\n` : ''}${a.rq ? `Question: ${a.rq}\n` : ''}\nStudies:\n${p.map((s, k) => `${k + 1}. ${s.t}. ${shortAb(s.ab, 330)}`).join('\n')}`)); } catch (e) { /* code alone */ }
      (j && Array.isArray(j.g) ? j.g : []).forEach((x) => { const s = Array.isArray(x) && p[Math.floor(+x[0]) - 1], g = Array.isArray(x) ? +x[1] : NaN; if (s && [0, 1, 2].includes(g)) ai.set(s.k, g); });
    }));
  }
  // the small models give almost no 2: a title with the thing studied, in the same disease, is direct whatever they said unless they
  // called it far; and a 1 about another disease altogether (gun storage, opioids) stays only when it is about medicines
  const both = (s) => {
    const c = codeGrade(s, a), g = ai.get(s.k), t = `${s.t} ${s.ab}`;
    if (g === undefined) return c;
    if (g && a.core.length > 1 && !a.core[0].some((w) => has(t, w)) && !/medic(?:in|at)|drug|pharmac/i.test(s.t)) return 0;
    return c === 2 ? Math.min(2, g + 1) : g;
  };
  const out = list.map((s) => ({ ...s, g: plainlyFar(s, a) ? 0 : both(s) }));
  return { list: out.map((s, k) => [s, k]).sort((x, y) => y[0].g - x[0].g || x[1] - y[1]).map((x) => x[0]), by: open.length && ai.size >= open.length * 0.8 ? 'ai' : 'code' };
}

/* ---------- a written part against its abstracts ---------- */
// the studies of the request: «[S3] Title (2024). abstract»
export function studiesIn(q) { const m = new Map(); for (const x of String(q).matchAll(/^\[S(\d+)\] (.+)$/gm)) if (!m.has(+x[1]) || m.get(+x[1]).length < x[2].length) m.set(+x[1], x[2]); return m; }
const citesOf = (s) => { const out = []; for (const m of String(s).matchAll(/\[\s*S\d+[^\]]*\]/g)) m[0].replace(/S?(\d+)\s*[–-]\s*S?(\d+)|S?(\d+)/g, (_, a, b, c) => { if (c) out.push(+c); else for (let k = +a; k <= +b && k - a < 20; k++) out.push(k); return ''; }); return out; };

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
const drugs = (s) => Array.from(subsOf(String(s).replace(/\[[^\]]*\]/g, ' ').replace(/\b[A-Z][\w-]*/g, (w, at, all) => (at === 0 || /[.:]\s*$/.test(all.slice(0, at)) ? w.toLowerCase() : /^[A-Z][a-z]+$/.test(w) ? ' ' : w))));
export function spell(s, src) {
  const have = Array.from(new Set((src.toLowerCase().match(/[a-z]{6,}/g) || []))), set = new Set(have);
  const known = have.filter((w) => subsOf(w).size);
  // «improved by 15%» is not «15 percentage points»
  if (!/percentage[- ]point/i.test(src)) s = s.replace(/(\d)[\s-]*percentage[- ]points?/gi, '$1%');
  return s.replace(/\b[a-z]{6,}\b/g, (w) => { if (set.has(w)) return w; const m = known.find((x) => Math.abs(x.length - w.length) < 2 && x[0] === w[0] && lev(x, w) === 1); return m && !(w.endsWith('s') && m === w.slice(0, -1)) ? m : w; });
}

const TELLS = /\b(?:found|show(?:s|ed|ing)?|reveal\w*|report(?:s|ed|ing)|observed|demonstrat\w+|achiev\w+|improv\w+|increas\w+|decreas\w+|reduc\w+|declin\w+|lower|higher|better|associated|correlated|predict\w+|identif\w+|conclud\w+|suggest\w*|yielded|reached|agreed|only|per ?cent|establish\w* (?:that|\d+)|developed \d+|resulted in|led to|determin(?:ed|ing) (?:that|an?))\b|%|وجد|أظهر|بيّ?ن|كشف|توصل|سجّ?ل|أفاد|أشار|ارتبط|انخفض|ارتفع|زاد|تحسّ?ن|تفوق|بلغ|حقق|خلص|أدى|أدت|أسفر|خفض|لم [يت]/iu;
// does the text about study n say what it found?
function tellsResult(text, n, src) {
  const res = resultOf(src);
  if (!res) return true;
  const ss = sentsOf(text), at = ss.map((s, k) => (citesOf(s).includes(n) ? k : -1)).filter((k) => k >= 0);
  // its sentences, and the uncited ones that lead to or follow them
  const win = new Set(at);
  at.forEach((k) => { for (let i = k - 1; i >= 0 && !citesOf(ss[i]).length; i--) win.add(i); for (let i = k + 1; i < ss.length && !citesOf(ss[i]).length; i++) win.add(i); });
  const t = [...win].map((k) => ss[k]).join(' ').replace(/\[[^\]]*\]/g, ' ');
  if (!TELLS.test(t)) return false;
  if (/[\u0600-\u06FF]/.test(t)) return true;
  // English: words or numbers of the result that the title and the aim do not have
  const front = new Set(words(src.slice(0, src.length - res.length))), own = words(res).filter((w) => w.length > 3 && !front.has(w)), b = new Set(words(t));
  const ns = new Set((res.match(/\d+(?:\.\d+)?/g) || []).filter((x) => x.length > 1));
  return own.filter((w) => b.has(w)).length > 1 || (t.match(/\d+(?:\.\d+)?/g) || []).some((x) => ns.has(x));
}
function problemsOf(paras, S, head, want) {
  const all = paras.join('\n'), cited = new Set(citesOf(all)), out = paras.map(() => []);
  const put = (k, x) => out[k].push(x);
  paras.forEach((p, k) => {
    sentsOf(p).forEach((s) => {
      const c = citesOf(s).filter((n) => S.has(n));
      if (DONE.test(s)) put(k, { w: 'done', say: 'this proposal is a plan: write what the study will do, not that it was done' });
      if (!c.length) return;
      const src = c.map((n) => S.get(n)).join(' '), ok = new Set(subsOf(`${src} ${head}`));
      drugs(s).filter((d) => !ok.has(d) && !`${src} ${head}`.toLowerCase().includes(d)).forEach((d) => put(k, { w: 'name', x: d, n: c[0], say: `"${d}" is not in the abstract of ${c.map((n) => `[S${n}]`).join(', ')}: use the abstract's own name or leave it out` }));
      numCheck(s.replace(/\[[^\]]*\]/g, ' '), `${src} ${head}`).forEach(({ n: x }) => put(k, { w: 'num', x, n: c[0], say: `the number ${x} is not in the abstract of ${c.map((n) => `[S${n}]`).join(', ')}` }));
    });
    if (want) want.filter((n) => citesOf(p).includes(n) && !tellsResult(all, n, S.get(n))).forEach((n) => put(k, { w: 'res', n, say: `what [S${n}] found is missing: add its result from the abstract` }));
  });
  if (want && paras.length) want.filter((n) => !cited.has(n)).forEach((n) => put(paras.length - 1, { w: 'res', n, say: `[S${n}] is not mentioned: add what it did and what it found` }));
  return out;
}
const WRITE_SYS = `You correct paragraphs of a student's research proposal against the abstracts of the studies it cites. For each paragraph you get what is wrong. Fix exactly that, in the paragraph's own language and academic tone, and leave every other sentence as it is.
A study's result comes only from its abstract: copy its numbers and names exactly, keep its certainty, and put its [S#] right after it. "We" is only this proposal's team and its plan, never the authors of a cited study. Never add a study, a number or a drug that its abstract does not have.
Reply with JSON only: {"p":[[paragraph number,"the whole paragraph corrected"]]}`;
// job: 'rev' | 'front' | 'meth' · ask(sys, prompt) → text or null · → { t, warn: { res, name, num } | null }
export async function checkWriting(texts, { q, job, ask }) {
  const S = studiesIn(q), head = String(q).split(/\n\[S\d+\] /)[0], review = job === 'rev', src = [...S.values()].join(' ');
  const at = [];   // [text, line] of each paragraph
  const rows = texts.map((t, i) => String(t || '').split('\n').map((l, k) => { if (l.trim()) at.push([i, k]); return l.trim() ? sentsOf(spell(l, `${src} ${head}`)).map((s) => noWe(s, review)).join(' ') : l; }));
  // the methodology's numbers are the plan's own; only its request's lines of studies are short, so names alone are checked there
  const want = review ? [...S.keys()] : null;
  const get = () => at.map(([i, k]) => rows[i][k]);
  const real = (p) => p.map((x) => (job === 'meth' ? x.filter((y) => y.w === 'done') : x));
  let bad = real(problemsOf(get(), S, head, want));
  const need = bad.map((x, k) => k).filter((k) => bad[k].length);
  if (need.length) {
    const ns = Array.from(new Set(need.flatMap((k) => [...citesOf(rows[at[k][0]][at[k][1]]), ...bad[k].map((x) => x.n).filter(Boolean)]))).filter((n) => S.has(n));
    let j = null;
    try { j = readJson(await ask(WRITE_SYS, `Abstracts:\n${ns.map((n) => `[S${n}] ${S.get(n)}`).join('\n')}\n\nParagraphs:\n${need.map((k, i) => `${i + 1}. (${Array.from(new Set(bad[k].map((x) => x.say))).join('; ')})\n${get()[k]}`).join('\n\n')}`)); } catch (e) { /* told to the student below */ }
    (j && Array.isArray(j.p) ? j.p : []).forEach((y) => {
      const k = Array.isArray(y) ? need[Math.floor(+y[0]) - 1] : undefined, b = String((y && y[1]) || '').replace(/\s+/g, ' ').trim();
      if (k === undefined || b.length < 40) return;
      const [i, l] = at[k], was = rows[i][l], had = new Set(citesOf(was)), now = new Set(citesOf(b));
      // no study lost, none that was not asked for
      if ([...had].some((n) => !now.has(n)) || [...now].some((n) => !had.has(n) && !bad[k].some((x) => x.n === n))) return;
      rows[i][l] = sentsOf(b).map((s) => noWe(s, review)).join(' ');
      const again = real(problemsOf(get(), S, head, want));
      if (again.flat().length < bad.flat().length) bad = again; else rows[i][l] = was;
    });
  }
  const left = bad.flat(), of = (w, f) => Array.from(new Set(left.filter((x) => x.w === w).map(f)));
  const warn = { res: of('res', (x) => x.n), name: of('name', (x) => x.x), num: of('num', (x) => x.x) };
  return { t: rows.map((r) => r.join('\n')), warn: left.some((x) => x.w !== 'done') ? warn : null };
}
