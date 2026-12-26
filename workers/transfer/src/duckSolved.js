// The site's bank and the old exams, solved ahead (owner, 2026-12-24): a student who sends one of them gets its answer at once, with no search and
// no model. Only a question whose answer was found twice (solved blind, then compared) or checked in a reference is in workers/transfer/solved/*.json
// (tox-hold.json and the like are not read), and never one with a dose or a patient. build-duck-index.mjs cuts them into public/duck/q/<00–63>.json: { key: [answer, why, subject, question, options, 1 = it has a drawing] }.
// The answer (ansOf): an option; a list of options, when more than one is right; or { t }, written out: an open question (no options), or one whose right answer is not among them.
import { fold } from './duckText.js';
import { optionsOf, pageOf } from './duckParts.js';

export const SUBJ = { pharma: ['الفارما', '/challenge'], org: ['العضوية', '/organic/1'], med: ['الكيمياء الدوائية', '/medchem/1'], tox: ['السموم', '/toxicology'], dd: ['تصميم الأدوية', '/drug-design'],
  biot: ['التكنولوجيا الحيوية', ''],
  gen: ['الوراثة الجزيئية', '/genetics'], phys: ['فسيولوجيا الأمراض', '/pathophys'], rx: ['العلاج الدوائي', '/pharmacotherapy'],
  patho: ['علم الأمراض', '/pathology'], mic: ['المايكرو', '/micro'], bio1: ['الكيمياء الحيوية 1', '/biochem/1'], bio2: ['الكيمياء الحيوية 2', '/biochem/2'], bot: ['النبات الطبي', '/botany'],
  ceu1: ['الصيدلانيات 1', '/pharmaceutics/1'], ceu2: ['الصيدلانيات 2', '/pharmaceutics/2'], ceu3: ['الصيدلانيات 3', '/pharmaceutics/3'], res: ['البحث العلمي', '/research'],
  // no challenge on the site, so no page to open
  cog: ['العقاقير', ''], pk: ['حركية الدواء', ''], phyto: ['العلاج بالأدوية الطبيعية', ''], anat: ['التشريح ووظائف الأعضاء', ''], pphy: ['الصيدلة الفيزيائية', ''],
  inst: ['التحليل الآلي', ''], stat: ['الإحصاء الحيوي', ''], mgt: ['الإدارة الصيدلانية', ''], intro: ['مقدمة في الصيدلة', ''], care: ['الرعاية الصيدلانية', ''], law: ['أخلاقيات وتشريعات صيدلانية', ''], hosp: ['صيدلة المستشفيات', ''], tech: ['التقنية الصيدلانية', ''], qc: ['ضبط وضمان الجودة', ''], train: ['التدريب الصيدلاني', ''], edu: ['التثقيف الصحي', ''], aid: ['الإسعاف والطوارئ', ''], clin: ['الصيدلة السريرية', ''], nutr: ['التغذية العلاجية', ''], cos: ['مستحضرات التجميل', ''], biol: ['الأحياء العامة', ''], chem: ['الكيمياء العامة', ''], physx: ['الفيزياء الطبية', ''], math: ['الرياضيات التطبيقية', ''], term: ['المصطلحات الطبية', ''], imm: ['علم المناعة', ''], food: ['الصحة والتغذية', ''], islam: ['الدراسات الإسلامية', ''], pal: ['الدراسات الفلسطينية', ''], eng: ['اللغة الإنجليزية', ''], comm: ['مهارات الاتصال والقيادة', ''], hdev: ['التنمية البشرية', ''], arab: ['اللغة العربية', ''], comp: ['مهارات الحاسوب', ''], digi: ['الثقافة الرقمية', ''], abx: ['المضادات الحيوية السريرية', ''], derm: ['الأمراض الجلدية', ''], self: ['العناية الذاتية', ''], peds: ['طب الأطفال', ''] };
export const bare = (s) => fold(String(s)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// the same words and the same options, in any order. Options that differ only by a sign («D(+)», «D(−)») are not told apart: no key
export async function keyOf(stem, opts) {
  const o = opts.map(bare).sort(), s = bare(stem).replace(/^true or false /, '');
  if (s.length < 8 || o.some((x) => !x) || new Set(o).size < o.length) return null;
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${s}|${o.join('|')}`)));
  return Array.from(h.slice(0, 8), (x) => x.toString(16).padStart(2, '0')).join('');
}
export const ansOf = (x) => (Array.isArray(x.a) ? x.a.map((i) => x.o[i]) : x.t ? { t: x.t } : x.o[x.a]);
export const sayOf = (a) => [].concat(a.t || a).map(bare).sort().join('|');
export const shardOf = (k) => parseInt(k.slice(0, 2), 16) % 64;

/* A letter read wrong in a picture (owner, 2026-12-25): the same question still, when every word is the same but for a few that no dictionary has.
   «hypertonic» for «hypotonic», a missing «not», another number or another option are another question: a word that exists is never taken for another */
const LITTLE = new Set('the a an of is are was were be that which what following one'.split(' ').map(fold));
export const wordsOf = (s) => bare(s).split(' ').map(fold).filter((w) => w && !LITTLE.has(w));
const once = (w) => w.replace(/(.)\1+/g, '$1');
const oneOff = (a, b) => {   // one letter changed, added, dropped, or two swapped
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j += 1;
  const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j);
  return x.length + y.length === 1 || (x.length === 1 && y.length === 1) || (x.length === 2 && x === y[1] + y[0]);
};
// how many words of `sent` were read wrong, or -1: it is another text. real(w): the word is in the notes or the bank
export function misread(sent, kept, real) {
  const a = wordsOf(sent), b = wordsOf(kept);
  if (a.join('') === b.join('')) return 0;
  if (a.length !== b.length) return -1;
  let n = 0;
  for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) {
    if (!/^\p{L}{4,}$/u.test(a[k]) || !/^\p{L}{4,}$/u.test(b[k]) || real(a[k]) || !(oneOff(a[k], b[k]) || once(a[k]) === once(b[k]))) return -1;
    n += 1;
  }
  return n;
}
// where a question is looked for when its own key is not there: by its first half, its second half, and its options; one of them was read right
export async function piecesOf(stem, opts) {
  const w = wordsOf(stem), h = w.length >> 1, o = opts.map((x) => wordsOf(x).join(' ')).sort().join('|');
  if (w.length < 4 || !opts.length) return [];   // an open question: only as it is written
  return Promise.all([w.slice(0, h).join(' '), w.slice(h).join(' '), ...(o === 'false|true' ? [] : [o])].map(async (x, k) => {
    const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${Math.min(k, 2)}|${x}`)));
    return Array.from(d.slice(0, 5), (y) => y.toString(16).padStart(2, '0')).join('');
  }));
}
export const pieceShard = (p) => parseInt(p.slice(0, 2), 16) % 8;
// nr: { find(piece) → keys, real() → is it a word }
async function nearly(stem, o, get, nr) {
  const at = new Map();
  for (const l of await Promise.all((await piecesOf(stem, o)).map(nr.find))) for (const k of l) at.set(k, (at.get(k) || 0) + 1);
  const keys = Array.from(at).sort((a, z) => z[1] - a[1]).slice(0, 6).map((x) => x[0]), hits = [];
  if (!keys.length) return null;
  const real = await nr.real();
  for (const key of keys) {
    const hit = await get(key);
    if (!hit || !hit[4] || hit[4].length !== o.length) continue;
    const n = misread(stem, hit[3], real);
    if (n < 0) continue;
    // each option is one of the kept ones, and no two are the same one
    const m = o.map((x) => hit[4].map((y) => misread(x, y, real)).reduce((a, v, i) => (v >= 0 && (a[0] < 0 || v < a[0]) ? [v, i] : a), [-1, -1]));
    if (m.some((x) => x[0] < 0) || new Set(m.map((x) => x[1])).size < o.length || m.reduce((a, x) => a + x[0], n) > 3) continue;
    hits.push({ key, hit, o: o.map((x, i) => hit[4][m[i][1]]) });   // the options as they are written, not as they were read
  }
  return hits.length && new Set(hits.map((x) => sayOf(x.hit[0]))).size === 1 ? hits[0] : null;
}
// how the answer is said: the option with its letter, all the right ones, or the words of an open answer
function rightOf(ans, o) {
  if (ans.t) return { l: '', t: ans.t, ...(o.length ? { none: 1 } : { open: 1 }) };
  if (!Array.isArray(ans)) return o.find((x) => bare(x.t) === bare(ans));
  const l = o.filter((x) => ans.some((y) => bare(y) === bare(x.t)));
  return l.length === ans.length ? { l: '', t: l.map((x) => (x.l ? `${x.l}. ` : '') + x.t).join(' + '), many: 1 } : null;
}

const NOISE = /question\s*\d+\s*(?=\n|answer)|not yet\s+answered|marked out of [\d.]+|flag question|select one\s*:?|clear my choice|^\s*(?:question|السؤال|سؤال|q)?\s*\d{1,3}\s*(?:[.):](?!\d)|[\-–](?=\s))/gim;
const L2 = '(?:[abأب12]\\s*[).:-]\\s*)?', T = '(?:true|صح)', F = '(?:false|غلط|خطأ)', two = (x, y) => `${L2}${x}[\\s/)|.]*(?:or|أو)?\\s*${L2}${y}`;
const TF = new RegExp(`[\\s(]*(?:${two(T, F)}|${two(F, T)})[\\s).?؟:]*`, 'i');
async function one(text, get, mark, nr) {
  // a drawing is described on a line of its own (duck.js SEE): such a question is only one that was solved with its drawing
  const fig = /\[رسمة\]/.test(text), s = String(text).replace(/^.*\[رسمة\].*$/gm, '').replace(NOISE, '\n'), clean = s.split(mark).join(' ');
  let o = optionsOf(clean);
  const tf = !o.length && clean.match(TF);
  if (tf) o = [{ l: '', t: 'True' }, { l: '', t: 'False' }];
  if (!o.length && clean.length > 700) return null;
  // what stands before the question («حل هاد السؤال») is on a line of its own
  const lines = (tf ? clean.replace(new RegExp(TF, 'gi'), '\n') : clean.slice(0, o.length ? o[0].at : undefined)).split('\n').map((l) => l.trim()).filter(Boolean);
  for (let k = 0; k < Math.min(lines.length, o.length ? 5 : 3); k++) {
    // a mark at the end («؟») is folded into the last word, so a question is looked up with it and without it
    const stem = lines.slice(k).join(' '), ends = stem.replace(/[^\p{L}\p{N}]+$/u, '');
    for (const q of ends === stem ? [stem] : [stem, ends]) {
      const key = await keyOf(q, o.map((x) => x.t)), hit = key && (await get(key));
      if (hit) return fig && !hit[5] ? null : { key, right: rightOf(hit[0], o), why: hit[1], s: hit[2], o };
    }
  }
  for (let k = 0; nr && o.length && k < Math.min(lines.length, 3); k++) {
    const stem = lines.slice(k).join(' '), r = (await keyOf(stem, o.map((x) => x.t))) && (await nearly(stem, o.map((x) => x.t), get, nr));
    if (r) return fig && !r.hit[5] ? null : { key: r.key, right: rightOf(r.hit[0], o.map((x, i) => ({ ...x, t: r.o[i] }))), why: r.hit[1], s: r.hit[2], o };
  }
  return null;
}
// a message, or the text of a picture: its questions, or null when one of them is not there. get(key) → a row
// some: what is there of a page, each with `left`, the questions that are not (their text, as a message, and their places)
export async function solvedIn(text, get, mark = '[اختيار الطالب]', nr = null, some = false) {
  const pg = pageOf(text), l = [], no = [];
  for (const [k, x] of (pg.items.length ? pg.items : [{ n: 0, raw: text }]).entries()) {
    const r = await one(x.raw, get, mark, nr);
    if (r && r.right) l.push({ ...r, n: x.n }); else if (some && pg.items.length) no.push(k); else return null;
  }
  if (no.length) Object.assign(l, { left: { at: no, n: no.map((k) => pg.items[k].n), q: [pg.head, ...no.map((k) => `${pg.items[k].n}. ${pg.items[k].raw}`)].filter(Boolean).join('\n') } });
  return l.length ? l : null;
}
