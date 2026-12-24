// A question asked before in other words (owner, 2026-12-23): «كيف بيشتغل warfarin؟» gets the answer kept for «شو آلية عمل الـ warfarin؟».
// duck_sim: the terms of every kept or prepared question. A new one is held against the few that share a term with it: by meaning (bge-m3),
// and in code by what a vector does not see: the drugs, the terms, the numbers, what is asked, and most/least/not. All of it → `sure`, its answer
// is given at once; close in meaning only → a suggestion. Never a dose or a patient (riskyOf): the caller sees to it.
import { words } from './duckText.js';
import { subsOf } from './duckNames.js';
import { counted } from './duckNeurons.js';
import { EMB, digits } from './duckTrust.js';

const MAX_W = 5, PER_W = 12, HI = 0.8, LO = 0.7, WAIT = 1500;
// what is asked of the thing, not the thing itself
const ASKS = [/آلي[ةه]|الي[ةه] عمل|بيشتغل|بتشتغل|يعمل كيف|كيف بي?عمل|mechanism|\bmoa\b|how (?:does|do)\b.*\bwork/i, /ليش|سبب|أسباب|اسباب|\bwhy\b|\bcaus/i, /فرق|قارن|مقارن|differ|compar|\bvs\b|versus/i, /[أا]عراض\s*(?:ال)?جانب|[آا]ثار\s*(?:ال)?جانب|side effect|adverse|سمي[ةه]|toxic/i,
  /[أا]عراض(?!\s*(?:ال)?جانب)|علامات|symptom|\bsigns?\b/i, /تشخيص|شخّ?ص|فحص|diagnos/i, /علاج|نعالج|treat|manag|therap/i, /استخدام|استعمال|بنستخدم|indicat|\bused? (?:for|in)\b/i, /[أا]نواع|تصنيف|اذكر|عدد(?:لي)?\s|\btypes?\b|class/i, /تركيب|structure/i, /امتصاص|توزيع|[أا]يض|metabol|absor|distribut|excret|half.?life/i, /مثال|[أا]مثل[ةه]|example/i, /خطوات|مراحل|steps|stages/i];
const SIGNS = [/[أا]كت?ثر|[أا]على|\bmost\b|highest|more than/i, /[أا]قل|[أا]دنى|\bleast\b|lowest|less than/i, /(?:^|\s)(?:مش|ما|لا|ليس|غير|بدون|[إا]لا)\s|\bnot\b|except|without/i, /زياد|بيزيد|يرفع|بيرفع|increas|activat|agonist/i, /نقص|بينقص|بيقلل|بينزل|decreas|inhibit|بيثبط|تثبيط|antagonist/i, /(?:^|\s)قبل\s|before/i, /(?:^|\s)بعد\s|after/i, /\bacute\b|حاد/i, /chronic|مزمن/i];
const PLAIN = /^(?:mechanism|action|moa|work|effect|side|adverse|difference|differ|compare|comparison|versus|type|class|cause|symptom|sign|use|used|indication|treatment|treat|therapy|drug|disease|example|explain|define|definition|mean|meaning|about|happen|give|tell|me|can|when|that|this|it|its|their|there|has|have|from|structure|step|stage)$/;
// Arabic words that ask or join and name nothing; what is left once these and the words of ASKS are out is part of the thing asked about
// (prepared questions, 2026-12-23: «الـ SAR للبنسلينات» and «الـ SAR للكينولونات» share every English term)
const JOIN = new Set(words('شو ايش إيش ايه إيه ما ماذا هو هي هاد هاي هذا هذه كيف متى إيمتى وين أين مين أي اللي الذي التي يعني معنى عن من في على مع بين إلى عند عشان لأن أو و ثم كل بعض اشرح اشرحلي احكيلي فسر فسرلي بدي ممكن لو سمحت دواء أدوية الدواء الأدوية عمل بيعمل بتعمل ال لل بال وال كال بصير بيصير صار أهم أساسي الأساسي أساسية تاع تبع تبعت بتاع ناحية حيث'));
const ASKW = ASKS.map((re) => new RegExp(`[\\u0600-\\u06FF]*(?:${re.source})[\\u0600-\\u06FF]*`, 'gi'));
const bare = (w) => w.replace(/^(?:وال|بال|لل|ال|كال)(?=.{3})/, '');
const on = (l, s) => l.map((re) => +re.test(s)).join('');
export function termsOf(q) {
  const s = String(q), subs = subsOf(s), lat = words(s.replace(/[\u0600-\u06FF]+/g, ' ')).filter((w) => /[a-z]/.test(w) && w.length > 1 && !PLAIN.test(w));
  const named = (w) => { const x = Array.from(subsOf(w)); return x.length > 0 && x.every((y) => subs.has(y)); };   // already there under its one name
  const ar = Array.from(new Set(words(ASKW.reduce((x, re) => x.replace(re, ' '), s).replace(/[A-Za-z]+/g, ' ')).filter((w) => /[\u0600-\u06FF]{2}/.test(w) && !JOIN.has(w) && !named(w)).map(bare))).sort();
  const en = Array.from(new Set([...subs, ...lat.filter((w) => !named(w))])).sort();
  return { subs, all: en.length ? en : ar, ar: ar.join('|'),
    // «A مع B» is not «B مع A», unless the two are compared
    seq: ASKS[2].test(s) ? '' : words(s).map((w) => (subsOf(w).size ? [...subsOf(w)].join() : lat.includes(w) ? w : '')).filter(Boolean).join('|'), nums: (digits(s).match(/\d+(?:\.\d+)?/g) || []).sort().join(), asks: on(ASKS, s), signs: on(SIGNS, s), en: !/[\u0600-\u06FF]/.test(s) };
}
// the same thing asked of the same thing, as far as code can tell
export const sameAsk = (a, b) => a.all.length > 0 && a.all.join('|') === b.all.join('|') && a.ar === b.ar && a.seq === b.seq && a.nums === b.nums && a.asks === b.asks && a.signs === b.signs && a.en === b.en;

export const simRows = (env, k, q) => termsOf(q).all.slice(0, MAX_W).map((w) => env.DB.prepare('INSERT OR IGNORE INTO duck_sim (w, k, q) VALUES (?, ?, ?)').bind(w, k, q));
let made = false;
export async function simTable(env) {
  if (made) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_sim (w TEXT NOT NULL, k TEXT NOT NULL, q TEXT NOT NULL, PRIMARY KEY (w, k)) WITHOUT ROWID').run();
  made = true;
}
export async function simAdd(env, k, q) { try { await simTable(env); const l = simRows(env, k, q); if (l.length) await env.DB.batch(l); } catch (e) { /* found by its own words only */ } }
export const simDrop = async (env, k, q) => { try { const l = termsOf(q).all.slice(0, MAX_W).map((w) => env.DB.prepare('DELETE FROM duck_sim WHERE w = ? AND k = ?').bind(w, k)); if (l.length) await env.DB.batch(l); } catch (e) { /* next time */ } };
// the prepared questions of before this table, SIM_N at a time (called by the deploy, with the sections' vectors) → 1 while there may be more
const SIM_N = 60;
export async function simFill(env) {
  try {
    await simTable(env);
    const r = await env.DB.prepare('SELECT k, q FROM duck_ready WHERE v IS NOT NULL AND k NOT IN (SELECT k FROM duck_sim) LIMIT ' + SIM_N).all();
    const l = r.results || [], rows = l.flatMap((x) => simRows(env, x.k, x.q));
    if (rows.length) await env.DB.batch(rows);
    return rows.length && l.length === SIM_N ? 1 : 0;
  } catch (e) { return 0; }   // no prepared answers yet
}

const cos = (a, b) => { let d = 0, x = 0, y = 0; for (let k = 0; k < a.length; k++) { d += a[k] * b[k]; x += a[k] * a[k]; y += b[k] * b[k]; } return d / (Math.sqrt(x * y) || 1); };
// → [{ k, q, s, sure }], the closest first. Nothing within WAIT, or no term in the question: []
export async function similar(env, q) {
  const t = termsOf(q);
  if (!t.all.length || !env.AI) return [];
  const find = async () => {
    await simTable(env);
    const rs = await env.DB.batch(t.all.slice(0, MAX_W).map((w) => env.DB.prepare('SELECT k, q FROM duck_sim WHERE w = ? LIMIT ' + PER_W * 3).bind(w)));
    const at = new Map();
    rs.forEach((r) => (r.results || []).forEach((x) => at.set(x.k, { ...x, n: ((at.get(x.k) || {}).n || 0) + 1 })));
    const c = Array.from(at.values()).map((x) => ({ ...x, ok: sameAsk(t, termsOf(x.q)) })).sort((a, z) => z.ok - a.ok || z.n - a.n).slice(0, PER_W * 2);
    if (!c.length) return [];
    // the day's free vectors used up: what code finds the same is still answered (1833 prepared questions, 2026-12-23: 5 pairs, all truly one question)
    const v = ((await counted(env, 'same', EMB, { text: [q, ...c.map((x) => x.q)] }).catch(() => null)) || {}).data || [];
    if (!v[0]) return c.filter((x) => x.ok).slice(0, 4).map((x) => ({ k: x.k, q: x.q, s: 0, sure: true }));
    return c.map((x, i) => ({ k: x.k, q: x.q, s: v[i + 1] ? cos(v[0], v[i + 1]) : 0, ok: x.ok })).filter((x) => x.s >= LO).map(({ ok, ...x }) => ({ ...x, sure: ok && x.s >= HI })).sort((a, z) => z.sure - a.sure || z.s - a.s).slice(0, 4);
  };
  let tm;
  try { return await Promise.race([find(), new Promise((ok) => { tm = setTimeout(() => ok([]), WAIT); })]); } catch (e) { return []; } finally { clearTimeout(tm); }
}
