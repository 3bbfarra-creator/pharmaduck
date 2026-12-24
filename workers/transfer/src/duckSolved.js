// The site's bank and the old exams, solved ahead (owner, 2026-12-24): a student who sends one of them gets its answer at once, with no search and
// no model. Only a question whose answer was found twice (solved blind, then compared) or checked in a reference is in workers/transfer/solved/*.json
// (tox-hold.json and the like are not read), and never one with a dose or a patient. build-duck-index.mjs cuts them into public/duck/q/<00–63>.json: { key: [right option, why, subject] }.
import { fold } from './duckText.js';
import { optionsOf, pageOf } from './duckParts.js';

export const SUBJ = { pharma: ['الفارما', '/challenge'], org: ['العضوية', '/organic/1'], med: ['الكيمياء الدوائية', '/medchem/1'], tox: ['السموم', '/toxicology'], dd: ['تصميم الأدوية', '/drug-design'],
  gen: ['الوراثة الجزيئية', '/genetics'], phys: ['فسيولوجيا الأمراض', '/pathophys'], rx: ['العلاج الدوائي', '/pharmacotherapy'],
  patho: ['علم الأمراض', '/pathology'], mic: ['المايكرو', '/micro'], bio1: ['الكيمياء الحيوية 1', '/biochem/1'], bio2: ['الكيمياء الحيوية 2', '/biochem/2'], bot: ['النبات الطبي', '/botany'],
  ceu1: ['الصيدلانيات 1', '/pharmaceutics/1'], ceu2: ['الصيدلانيات 2', '/pharmaceutics/2'], ceu3: ['الصيدلانيات 3', '/pharmaceutics/3'], res: ['البحث العلمي', '/research'] };
export const bare = (s) => fold(String(s)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// the same words and the same options, in any order. Options that differ only by a sign («D(+)», «D(−)») are not told apart: no key
export async function keyOf(stem, opts) {
  const o = opts.map(bare).sort(), s = bare(stem).replace(/^true or false /, '');
  if (s.length < 8 || o.some((x) => !x) || new Set(o).size < o.length) return null;
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${s}|${o.join('|')}`)));
  return Array.from(h.slice(0, 8), (x) => x.toString(16).padStart(2, '0')).join('');
}
export const shardOf = (k) => parseInt(k.slice(0, 2), 16) % 64;

const NOISE = /question\s*\d+\s*(?=\n|answer)|not yet\s+answered|marked out of [\d.]+|flag question|select one\s*:?|clear my choice|^\s*(?:question|السؤال|سؤال|q)?\s*\d{1,3}\s*(?:[.):](?!\d)|[\-–](?=\s))/gim;
const L2 = '(?:[abأب12]\\s*[).:-]\\s*)?', T = '(?:true|صح)', F = '(?:false|غلط|خطأ)', two = (x, y) => `${L2}${x}[\\s/)|.]*(?:or|أو)?\\s*${L2}${y}`;
const TF = new RegExp(`[\\s(]*(?:${two(T, F)}|${two(F, T)})[\\s).?؟:]*`, 'i');
async function one(text, get, mark) {
  const s = String(text).replace(NOISE, '\n'), clean = s.split(mark).join(' ');
  let o = optionsOf(clean);
  const tf = !o.length && clean.match(TF);
  if (tf) o = [{ l: '', t: 'True' }, { l: '', t: 'False' }];
  if (!o.length) return null;
  // what stands before the question («حل هاد السؤال») is on a line of its own
  const lines = (tf ? clean.replace(new RegExp(TF, 'gi'), '\n') : clean.slice(0, o[0].at)).split('\n').map((l) => l.trim()).filter(Boolean);
  for (let k = 0; k < Math.min(lines.length, 5); k++) {
    const key = await keyOf(lines.slice(k).join(' '), o.map((x) => x.t)), hit = key && (await get(key));
    if (hit) return { key, right: o.find((x) => bare(x.t) === bare(hit[0])), why: hit[1], s: hit[2], o };
  }
  return null;
}
// a message, or the text of a picture: every question of it, or null when one of them is not there. get(key) → a row
export async function solvedIn(text, get, mark = '[اختيار الطالب]') {
  const pg = pageOf(text).items, l = [];
  for (const x of pg.length ? pg : [{ n: 0, raw: text }]) { const r = await one(x.raw, get, mark); if (!r || !r.right) return null; l.push({ ...r, n: x.n }); }
  return l;
}
