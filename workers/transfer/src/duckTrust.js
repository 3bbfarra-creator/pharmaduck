// Quack's trust checks (owner, 2026-12-21: «كيف ممكن نخليه مضمون لحد عالي» → «سوي الخطوات ال8»). Everything here is code,
// not AI, except verify(), which asks a second model. Used by src/duck.js:
//   lineCheck()  1. every line of an answer by what backs it: a cited section that says it (ok), a cited one that doesn't
//                   share its words (weak), the «من برّا شرح الموقع:» part (out), or nothing (none); citations to sections
//                   that were never sent are dropped
//   numCheck()   2. every number (a dose, a value, a time) that is not in the sources the AI was given
//   riskyOf()    5. a dose, a calculation, an interaction, a patient: these go to the stronger model first and are verified
//   VERIFY_*     8. a second model, from another provider, reads the sources and the answer and names the wrong lines
//   semantic()   4. search by meaning (Workers AI bge-m3, Arabic and English), merged with the browser's word search
//   reports      7. «بلّغ عن غلط»: duck_report; a developer's correction goes in duck_fix and is answered before the cache
import { words } from './duckText.js';

export async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 40);
}
const digits = (s) => String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g, '.');

/* ---------- 1. what backs each line ---------- */
export const OUT_RE = /^\s*[-•*]?\s*\**\s*(من برّ?ا شرح الموقع|من برا الشرح|outside (the )?site'?s? notes)/i;
export const NONE_RE = /^\s*\**\s*(⚠️?\s*)?(مش موجود بشرح الموقع|not in the site'?s? notes)/i;
// lines that only frame the answer: «الجواب: b», «✅ صح», «الخلاصة:», a heading, the sources line
const FRAME_RE = /^\s*(\**\s*)?(الجواب\s*[:：]|✅|❌|الخلاصة\s*[:：]?\s*$|يعني بالمختصر|من الشرح\s*[:：]|answer\s*:|المصادر)/i;
// «[1, 3]» and «[1،3]» → «[1][3]»
export const tidyRefs = (a) => String(a).replace(/\[(\d{1,2}(?:\s*[,،]\s*\d{1,2})+)\]/g, (_, x) => x.split(/\s*[,،]\s*/).map((n) => `[${n}]`).join(''));

export function lineCheck(a0, secs) {
  let cut = 0;
  const n = secs.length;
  const a = tidyRefs(a0).replace(/\[(\d{1,2})\]/g, (m, k) => (+k >= 1 && +k <= n ? m : (cut++, '')));
  const bag = secs.map((d) => new Set(words(`${d.h} ${d.en || ''} ${d.t}`)));
  let out = false, any = 0, ok = 0, bad = 0, none = false;
  const lines = a.split('\n').map((l, i) => {
    if (i < 3 && NONE_RE.test(l)) { none = true; return 'out'; }
    if (OUT_RE.test(l)) { out = true; return 'out'; }
    const refs = Array.from(l.matchAll(/\[(\d{1,2})\]/g)).map((m) => +m[1] - 1);
    const ws = Array.from(new Set(words(l.replace(/\[\d{1,2}\]/g, ''))));
    if (!refs.length && (ws.length < 4 || FRAME_RE.test(l))) return '';
    any++;
    if (refs.length) {
      const have = new Set(); refs.forEach((k) => bag[k] && bag[k].forEach((w) => have.add(w)));
      const share = ws.filter((w) => have.has(w)).length / Math.max(1, ws.length);
      // a cited line that hardly shares a word with what it cites: the citation does not back it
      if (ws.length >= 6 && share < 0.2) { bad++; return 'weak'; }
      ok++; return 'ok';
    }
    if (out) return 'out';
    bad++; return 'none';
  });
  const outs = lines.filter((x) => x === 'out').length;
  const v = none || !n ? 'none' : !any ? 'site' : ok && !outs && bad / any <= 0.2 ? 'site' : ok ? 'mixed' : 'out';
  return { a, lines, v, cut };
}

/* ---------- 2. numbers that are not in the sources ---------- */
const UNIT = '(?:mg\\/kg\\/day|mg\\/kg\\/dose|mg\\/kg|mcg\\/kg\\/min|mcg\\/kg|mg\\/m2|mg\\/dl|mg\\/l|mcg\\/ml|ng\\/ml|mmol\\/l|meq\\/l|ml\\/min|ml\\/h|mg|mcg|µg|μg|ng|kg|g|ml|l|meq|mmol|iu|units?|%|hours?|hrs?|hr|h|min|minutes?|days?|weeks?|years?|yrs?|ساع[ةه]|ساعات|يوم|أيام|ايام|دقيق[ةه]|دقايق|ملغ|ملغم|ملجم|غرام|كغ|كيلو|مل|سنة|سنين|أسبوع|اسبوع)';
const NUM_RE = new RegExp(`(\\d+(?:,\\d{3})*(?:\\.\\d+)?)(\\s*${UNIT}(?![\\p{L}]))?`, 'giu');
const plain = (x) => x.replace(/,(?=\d{3}\b)/g, '');
// what needs checking: a decimal, a number over 10, or any number with a unit; not «[1]» marks, list numbers or numbered steps
function numsOf(line) {
  const l = digits(line).replace(/\[\d{1,2}\]/g, ' ');
  const out = [];
  for (const m of l.matchAll(NUM_RE)) {
    const v = plain(m[1]);
    const lead = l.slice(0, m.index);
    if (/^\s*([-•*]\s*)?$/.test(lead) && /^[.)\-:]/.test(l.slice(m.index + m[1].length))) continue;
    if (!m[2] && !/\./.test(v) && +v <= 10) continue;
    out.push({ v, raw: (m[1] + (m[2] || '')).trim() });
  }
  return out;
}
const srcNums = (txt) => new Set(Array.from(digits(txt).matchAll(/\d+(?:,\d{3})*(?:\.\d+)?/g)).flatMap((m) => {
  const v = plain(m[0]); const f = String(+v);
  return [v, f, v.startsWith('0.') ? v.slice(1) : v];
}));
// → [{ k: line index, n: the text as written }] for numbers the sources never say (a sum the answer worked out is also listed:
// the chat says «تأكد منه», not «غلط»)
export function numCheck(a, srcText) {
  const have = srcNums(srcText);
  const out = [], seen = new Set();
  String(a).split('\n').forEach((l, k) => {
    if (OUT_RE.test(l)) return;
    numsOf(l).forEach(({ v, raw }) => {
      if (have.has(v) || have.has(String(+v)) || seen.has(k + ':' + raw)) return;
      seen.add(k + ':' + raw);
      // as written in the answer (Arabic digits kept), so the chat can find it
      const shown = (() => { const at = digits(l).indexOf(raw); return at >= 0 ? l.slice(at, at + raw.length) : raw; })();
      out.push({ k, n: shown });
    });
  });
  return out.slice(0, 30);
}

/* ---------- 5. what goes to the stronger model and is verified ---------- */
const RISKY_MODES = new Set(['calc', 'calcx', 'ddi', 'soap', 'pgrade']);
const RISKY_RE = /جرع|dose|dosing|mg\/kg|crcl|clearance|creatinine|كرياتينين|حامل|حمل|pregnan|lactat|رضاع|breastfeed|تداخل|interact|contraindicat|ممنوع|أطفال|اطفال|طفل|pediatric|paediatric|child|infant|neonat|renal|hepatic|كلى|كلوي|كبد|overdose|جرعة زائدة|toxic dose|antidote|ترياق|maximum|max dose|أقصى/i;
export const riskyOf = (mode, q) => RISKY_MODES.has(mode) || (!mode && RISKY_RE.test(String(q || '')));

/* ---------- 8. a second model reads the answer against the sources ---------- */
export const VERIFY_SYS = [
  'إنت مراجع علمي صارم لأجوبة مساعد دراسة لطلاب الجامعة. ما تكتب جواب جديد.',
  'ردّك JSON بس، كائن واحد بالشكل: {"bad":[{"n":رقم السطر,"why":"السبب بجملة قصيرة","fix":"السطر نفسه مصحّح كامل، بنفس لغته وشكله وأرقام مقاطعه","quote":"جملة منسوخة حرفياً من المصادر بتثبت التصحيح"}]} بدون أي كلام قبله أو بعده وبدون ```.',
  'أول إشي: هل الجواب عن نفس الإشي اللي سأله الطالب؟ إذا فهم السؤال أو كلمة فيه بمعنى تاني (كلمة إلها معنيين)، زيد بالكائن "off":"شو قصد الطالب فعلاً، بجملة كاملة واضحة". إذا الجواب عن السؤال نفسه، ما تكتب off.',
  'quote لازم يكون نسخ حرفي من نص المصادر (مش ترجمة ولا إعادة صياغة). إذا التصحيح مش من المصادر، خلي quote فاضي "".',
  'حط بـ bad بس السطر اللي فيه غلط علمي أكيد: معلومة بتناقض المصادر، رقم أو جرعة أو وحدة غلط، دواء غلط، أو استنتاج غلط.',
  'سطر صح، أو مش متأكد منه، أو ناقص بس مش غلط: ما تحطه. إذا كله صح: {"bad":[]}.',
  'المصادر هي المرجع الأول؛ إذا السطر من برّا المصادر احكم عليه من المعلومات الثابتة بكتب المادة.',
].join('\n');
export function verifyPrompt(q, a, secs, extra = '') {
  const ctx = secs.map((d, k) => `[${k + 1}] ${d.s} · ${d.h}\n${d.t}`).join('\n\n');
  const num = String(a).split('\n').map((l, k) => (l.trim() ? `${k + 1}: ${l}` : '')).filter(Boolean).join('\n');
  return `المصادر:\n${ctx || '(ما في)'}\n${extra ? '\n' + extra + '\n' : ''}\nسؤال الطالب:\n${q}\n\nالجواب (كل سطر برقمه):\n${num}`;
}
// → [{ k: line index, why }]
export function verifyOf(txt, a) {
  const raw = String(txt || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '');
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  let j; try { j = JSON.parse(m[0]); } catch (e) { return null; }
  const n = String(a).split('\n').length;
  const bad = (Array.isArray(j.bad) ? j.bad : []).map((x) => ({ k: Math.floor(+x.n) - 1, why: String(x.why || '').replace(/\s+/g, ' ').slice(0, 200),
    fix: String(x.fix || '').replace(/\s+/g, ' ').trim().slice(0, 600), quote: String(x.quote || '').replace(/\s+/g, ' ').trim().slice(0, 400) }))
    .filter((x) => x.k >= 0 && x.k < n).slice(0, 12);
  // the answer is about something else than what was asked: what the student meant (duck.js answers again by it)
  if (typeof j.off === 'string' && j.off.trim().length > 7) bad.off = j.off.replace(/\s+/g, ' ').trim().slice(0, 300);
  return bad;
}

/* ---------- 4. search by meaning ---------- */
// The notes' sections (apps/web/tools/build-duck-index.mjs) have a hash each in /duck/vh.json, by id; their vectors are kept in
// duck_vec by that hash, so a section that did not change is never embedded again. /duck/embed (run by the deploy until
// it says left: 0) embeds the missing ones, EMB_BATCH at a time. Vectors are kept as int8 (normalised × 127): 1 KB each.
export const EMB = '@cf/baai/bge-m3';
const EMB_BATCH = 40;
const VH_TTL = 10 * 60 * 1000;
let vh = null, vhAt = 0;
let mem = null, memAt = 0;   // hash → Int8Array, read from duck_vec (again after a minute while some are missing)
async function hashes(origin) {
  if (vh && Date.now() - vhAt < VH_TTL) return vh;
  // no edge cache: right after a deploy the site may still answer with its page, which must not be kept
  const r = await fetch(`${origin}/duck/vh.json?t=${Math.floor(Date.now() / VH_TTL)}`);
  const j = r.ok && /json/.test(r.headers.get('content-type') || '') ? await r.json().catch(() => null) : null;
  if (!Array.isArray(j)) return vh || [];
  vh = j; vhAt = Date.now();
  return vh;
}
const b64 = (u8) => { let s = ''; for (let k = 0; k < u8.length; k += 0x8000) s += String.fromCharCode(...u8.subarray(k, k + 0x8000)); return btoa(s); };
const unb64 = (s) => { const b = atob(s); const u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); return new Int8Array(u.buffer); };
function quant(v) {
  const norm = Math.sqrt(v.reduce((a, x) => a + x * x, 0)) || 1;
  return Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round((x / norm) * 127))));
}
async function vectors(env, all = 0) {
  if (mem && (mem.size >= all || Date.now() - memAt < 60000)) return mem;
  const m = new Map();
  try {
    const r = await env.DB.prepare('SELECT h, v FROM duck_vec').all();
    (r.results || []).forEach((x) => m.set(x.h, unb64(x.v)));
  } catch (e) { /* no table yet */ }
  mem = m; memAt = Date.now();
  return m;
}
async function embed(env, texts) {
  const out = await env.AI.run(EMB, { text: texts });
  return (out && out.data) || [];
}
export async function embedMissing(env, origin, SHARD) {
  if (!env.AI) return { left: -1 };
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_vec (h TEXT PRIMARY KEY, v TEXT NOT NULL)').run();
  const hs = await hashes(origin);
  // which are stored is read from the table each time: another isolate may have stored some since
  const stored = new Set(((await env.DB.prepare('SELECT h FROM duck_vec').all()).results || []).map((x) => x.h));
  const have = mem || new Map();
  const miss = hs.map((h, i) => [h, i]).filter(([h]) => h && !stored.has(h));
  const take = miss.slice(0, EMB_BATCH);
  if (take.length) {
    const shards = {};
    for (const [, i] of take) { const s = Math.floor(i / SHARD); if (!shards[s]) { const r = await fetch(`${origin}/duck/s/${s}.json`); shards[s] = r.ok ? await r.json() : []; } }
    const docs = take.map(([, i]) => (shards[Math.floor(i / SHARD)] || []).find((d) => d.i === i)).filter(Boolean);
    const vs = await embed(env, docs.map((d) => `${d.s} · ${d.c || ''} · ${d.h}${d.en ? ' (' + d.en + ')' : ''}\n${d.t}`.slice(0, 2000)));
    const st = env.DB.prepare('INSERT OR REPLACE INTO duck_vec (h, v) VALUES (?, ?)');
    const rows = [];
    docs.forEach((d, k) => { if (vs[k]) { const q = quant(vs[k]); have.set(hs[d.i], q); rows.push(st.bind(hs[d.i], b64(new Uint8Array(q.buffer)))); } });
    if (rows.length) await env.DB.batch(rows);
  }
  return { done: hs.length - miss.length + take.length, left: Math.max(0, miss.length - take.length), all: hs.length };
}
// → [{ i, s }] the best sections by meaning, s the cosine
export async function semantic(env, origin, q, n = 6) {
  if (!env.AI) return [];
  const hs = await hashes(origin);
  const have = await vectors(env, hs.length);
  if (!have.size) return [];
  const [v] = await embed(env, [q.slice(0, 1500)]);
  if (!v) return [];
  const norm = Math.sqrt(v.reduce((a, x) => a + x * x, 0)) || 1;
  const qv = Float32Array.from(v, (x) => x / norm / 127);
  const out = [];
  hs.forEach((h, i) => {
    const d = have.get(h);
    if (!d) return;
    let s = 0;
    for (let k = 0; k < d.length; k++) s += qv[k] * d[k];
    out.push({ i, s });
  });
  out.sort((a, z) => z.s - a.s);
  const top = out.length ? out[0].s : 0;
  // bge-m3: a related section is ~0.55 and up, an unrelated one ~0.3–0.45
  return out.filter((x) => x.s >= Math.max(0.5, top - 0.08)).slice(0, n);
}
// the browser's word-search ids and the meaning search, by reciprocal rank: a section both found comes first
export function mergeIds(lex, sem, n) {
  const score = new Map();
  lex.forEach((i, r) => score.set(i, (score.get(i) || 0) + 1 / (8 + r)));
  sem.forEach((x, r) => score.set(x.i, (score.get(x.i) || 0) + 1 / (8 + r)));
  return Array.from(score.entries()).sort((a, z) => z[1] - a[1]).slice(0, n).map(([i]) => i);
}

/* ---------- 7. «بلّغ عن غلط» and the corrections ---------- */
export async function ensureTrust(env) {
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_report (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, k TEXT NOT NULL, q TEXT NOT NULL, a TEXT NOT NULL, by TEXT, mode TEXT, note TEXT, who TEXT, state TEXT NOT NULL DEFAULT \'new\')'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_fix (k TEXT PRIMARY KEY, q TEXT NOT NULL, mode TEXT, a TEXT NOT NULL, at INTEGER NOT NULL, who TEXT)'),
  ]);
}
// the same question in other words of no weight («شو هو»، «؟») finds the same correction
export const fixKey = (q, mode) => sha(words(q).join(' ') + '|' + (mode || ''));
let fixReady = false;
export async function fixOf(env, q, mode) {
  try {
    if (!fixReady) { await ensureTrust(env); fixReady = true; }
    return await env.DB.prepare('SELECT a, at FROM duck_fix WHERE k = ?').bind(await fixKey(q, mode)).first();
  } catch (e) { return null; }
}

/* The student gets one answer, not two models arguing (owner, 2026-12-21: «والطالب شو هيعتمد؟ صح هيك بصير خربطة»).
   The site's notes decide: a line the second model calls wrong is replaced by its correction only when the model quotes the
   sources word for word and code finds that quote there (fixed). With no quote that checks out, neither model is believed
   and the line is left out (doubt). The student sees only the final answer, with no mark of the review (owner,
   2026-12-21: «The student doesn't have to see the marked ones… only give the correct explanation or answer»). */
const flat = (s) => digits(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}.%/]+/gu, ' ').trim();
export function applyVer(a, bad, srcText) {
  const src = flat(srcText);
  const lines = String(a).split('\n');
  const fixed = [], doubt = [];
  bad.forEach((b) => {
    const was = lines[b.k];
    if (was === undefined) return;
    const q = flat(b.quote);
    if (b.fix && q.length >= 12 && src.includes(q)) {
      const lead = (was.match(/^\s*[-•*]\s+/) || [''])[0];
      lines[b.k] = lead && !/^\s*[-•*]\s+/.test(b.fix) ? lead + b.fix : b.fix;
      fixed.push({ k: b.k, was: was.replace(/^\s*[-•*]\s+/, '').slice(0, 400) });
    } else doubt.push({ k: b.k });
  });
  const drop = new Set(doubt.map((x) => x.k));
  return { a: lines.filter((_, k) => !drop.has(k)).join('\n'), fixed, doubt };
}
