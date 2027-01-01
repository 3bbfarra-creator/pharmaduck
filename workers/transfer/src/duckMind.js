// Quack's mind (owner, 2026-12-22: «شو ضايل لكواك عشان نطور من ذكاء ردوده وفهمه للطلب» → «سوي 3و4و5و6و7و8»), used by duck.js:
//   memory()   1. a chat's older turns kept as short hidden lines, by code, so «ارجع لأول نقطة» still knows what it was. The chat
//                 stores it and sends it back; the student never sees it.
//   best()     5. the search before an answer finds ~20 passages (words + meaning in the notes, words in Arabic and English in
//                 the Drive library), and a small model keeps the ones that really answer; nothing fits → none is sent.
//              7. a question made of several (`parts`, from the router) is searched part by part, then answered once.
//   checkOf()  8. the small question after an explanation, read from the end of the answer and checked against it.
//   miss*()    4. «شو ما فهم»: messages Quack did not understand, with no name, account or device, for the developers;
//                 one given its right reading joins «امتحان الفهم» (3).
import { aiSmall, jsonIn } from './duckRoute.js';
import { counted } from './duckNeurons.js';
import { vercelRank, vercelTurn } from './duckVercel.js';
import { words } from './duckText.js';
import { allergyOf, ar } from './duckFamily.js';
import { groupsOf } from './duckGroup.js';

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

/* ---------- 1. the memory ---------- */
export const MEM_MAX = 1500;
/* An allergy, a pregnancy or a disease the student told of somebody stays in his own words, kept by code (owner, 2026-12-30: the model left out
   «my mother is allergic to penicillin», and amoxicillin was then allowed). The lines stand first in the memory and are read back from it. */
const TOLD = 'قال الطالب: ', TOLD_MAX = 6;
// about somebody, not a question on a whole group («which drugs in pregnancy?»)
const SOMEONE = /(?:^|[^\p{L}])[وفل]?(?:انا|اني|عندي|معي|حامل[ةه]?\s+ب|(?:ال)?(?:مريض|حال[هة]|ست|مر[اأ]?[ةه]|زلم[ةه]|مدام|رجل|وحد[ةه]|واحد)[ةه]?|(?:ام|اب|ابو|اخ|اخو|اخت|ابن|بنت|زوج|زوجت|مرت|مرات|ست|سيد|جد|جدت|خال|خالت|عم|عمت|طفل|صاحب|صاحبت|جار|جارت|رفيق|رفيقت)(?:ي|تي|نا|ه|ها)|عند(?:ه|ها)|مع(?:ه|ها)|هي|هو)(?![\p{L}])|\b(?:i|i'm|im|my|me|he|she|his|her|patient|a (?:wo)?man)\b/iu;
const FACT = /حساسي|تحسس|allerg/iu, BORN = /(?<!\p{L})(?:ولدت|خلفت|جابت (?:ال)?(?:ولد|بنت|بيبي))(?!\p{L})|gave birth|had (?:the|her|my) baby/iu;
const NOT = "(?:ما (?:في |عند\\p{L}* |مع\\p{L}* )?(?:اي )?|مش |مو |مش عند\\p{L}* |بدون |no |not |n't (?:have |an? |any )*|isn't )";
const NO_AL = new RegExp(`(?<!\\p{L})${NOT}(?:\\p{L}+ )?(?:حساسي|[مب]?ت?تحسس|allerg)|not allergic|راحت (?:ال)?حساسي`, 'iu'), NO_PREG = new RegExp(`(?<!\\p{L})${NOT}(?:حامل|حبل|pregnan)`, 'iu');
export function toldIn(q) {
  const s = anon(q, 500), fact = (x) => allergyOf(x).any || NO_AL.test(ar(x)) || NO_PREG.test(ar(x)) || ((FACT.test(ar(x)) || BORN.test(ar(x)) || groupsOf(x).length > 0) && SOMEONE.test(ar(x)));
  if (!fact(s)) return '';
  if (s.length <= 200) return s;
  // a long message: the sentence that says it, with the one before it, which says of whom
  const p = s.split(/(?<=[.؟?!؛])\s+|\n+/), k = p.findIndex(fact);
  return (k < 0 ? s : p.slice(Math.max(0, k - 1), k + 1).join(' ')).slice(-200);
}
/* Written by code, no model (owner, 2026-12-30): the small ones made things up in it (a year, an exam's day, «that is fine» to an allergy).
   After the told lines, each question with the start of its answer; too long, the oldest lose their answers, then their ends, then go, the first one last */
const AS = 'سأل: ', ANS = ' ← الجواب: ';
const cut = (x, n) => { if (x.length <= n) return x; const p = x.slice(0, n), k = Math.max(...['. ', '؟ ', '? ', '! ', '؛ '].map((c) => p.lastIndexOf(c))); return k > 40 ? p.slice(0, k + 1) : p.slice(0, Math.max(p.lastIndexOf(' '), 1)) + ' …'; };
export function memory(old, turns) {
  const lines = String(old || '').split('\n').filter((l) => l.trim()), told = [...lines.filter((l) => l.startsWith(TOLD)), ...turns.map((x) => toldIn(x.q)).filter(Boolean).map((x) => TOLD + x)].filter((l, k, all) => all.lastIndexOf(l) === k);   // said again after a correction: the last time counts
  // too many: first the ones that are only a question's patient go, the oldest first
  while (told.length > TOLD_MAX) told.splice(Math.max(0, told.findIndex((l) => /[?؟]/.test(l))), 1);
  const said = [...lines.filter((l) => l.startsWith(AS)), ...turns.map((x) => AS + cut(anon(x.q, 500), 160) + ANS + cut(norm(String(x.a).replace(/\s*\[\d{1,2}\]|\*\*|^#+ /gm, '')), 180))];
  const over = () => [...told, ...said].join('\n').length > MEM_MAX;
  for (let k = 0; over() && k < said.length; k++) said[k] = said[k].split(ANS)[0];
  for (let k = 0; over() && k < said.length; k++) said[k] = cut(said[k], 60);
  while (over() && said.length > 1) said.splice(1, 1);
  return [...told, ...said].join('\n').slice(0, MEM_MAX);
}
/* What he told of the person his new message is about, read back from the memory and the last turns, so that every check of a drug sees it:
   «امي معها التهاب حلق، بينفع amoxicillin؟» after «امي عندها حساسية بنسلين». Only a real person of his: two «patients» are two cases */
const mineOf = (ar1, en) => new RegExp(`(?:^|[^\\p{L}])[وفلب]?(?:${ar1})(?![\\p{L}])${en ? `|\\b(?:${en})\\b` : ''}`, 'iu');
const WHO = [['انا|عندي|معي|اخد|اخذ|باخد|باخذ|بقدر اخد', "i|i'm|me|my"], ['امي|والدتي|ماما', 'mother|mom|mum'], ['ابوي|ابي|والدي|بابا', 'father|dad'], ['مرتي|زوجتي|المدام', 'wife'], ['زوجي|جوزي', 'husband'], ['اختي', 'sister'], ['اخوي|اخي', 'brother'],
  ['ابني', 'son'], ['بنتي|ابنتي', 'daughter'], ['طفلي|طفلتي|البيبي', 'baby|child'], ['ستي|جدتي|تيتا', 'grandmother|grandma'], ['سيدي|جدي', 'grandfather|grandpa'], ['خالتي|عمتي', 'aunt'], ['خالي|عمي', 'uncle'], ['صاحبي|رفيقي|صديقي|صاحبتي|رفيقتي|صديقتي', 'friend']].map(([a, e]) => mineOf(a, e));
const whoIn = (s) => { const x = ar(s), of = WHO.map((re, k) => (re.test(x) ? k : -1)).filter((k) => k >= 0); return of.length > 1 ? of.filter((k) => k) : of; };   // «my mother»: she, not he
/* He takes it back («طلعت ما عندها حساسية», «مش حامل», «ولدت»; owner, 2026-12-30): said plainly, never a doubt or a question */
const DOUBT = /[?؟]|(?<!\p{L})(?:هل|اذا|لو|يمكن|ممكن|بظن|اظن|اعتقد|بفكر|شكلها?|احتمال|ما بعرف|مش عارف\S*|مش متاكد\S*)(?!\p{L})|\b(?:if|maybe|might|think|probably|not sure|don't know)\b/iu;
const clauses = (s) => ar(s).split(/(?<=[؟?])|[،,.\n]/).filter((c) => c.trim() && !DOUBT.test(c));
const same = (a, b) => [...a].some((x) => b.has(x));
const HERS = /(?<!\p{L})[وف]?(?:الها?|الو|لها?|معها?|عليها?|بدالها?|عندها?|عمرها?|(?:ا|ن|ب|بن|بت|ت|ي|بي)*عطيها?|ت?ناسبها?|[يت]ناسبها?|[بيت]*نفعها?|هي|هو (?!ال))(?!\p{L})|\b(?:he|she|him|her)\b/iu, NEW_ONE = /مريض|patient|(?<!\p{L})(?:حاله|واحد|وحده|طفل\S*|رضيع\S*|رجل|مره|ست|حامل)(?!\p{L})|\b(?:child|infant|man|woman|boy|girl)\b/iu;
export function toldOf(q, mem, hist = []) {
  let who = whoIn(q);
  const kept = [];
  // «what suits her? is cephalexin fine?» names nobody: she is the last one he told of (owner, 2026-12-30: her severe allergy was lost one message later)
  if (!who.length && HERS.test(ar(q)) && !NEW_ONE.test(ar(q))) {
    const of = hist.map((h) => toldIn(h.q)).filter(Boolean).pop() || '';
    who = whoIn(of);
    if (of && !who.length) return of;
  }
  if (!who.length) return '';
  let last = [];
  for (const x of [...String(mem || '').split('\n').filter((l) => l.startsWith(TOLD)).map((l) => l.slice(TOLD.length)), ...hist.map((h) => toldIn(h.q)), q]) {
    if (!x) continue;
    const cs = clauses(x), noAl = cs.filter((c) => NO_AL.test(c)).join(' '), noPreg = cs.some((c) => NO_PREG.test(c) || BORN.test(c)), named = whoIn(x);
    // «لا، طلعت ما عندها حساسية» with nobody named is on the last person spoken of
    const of = named.length || !(noAl || noPreg) || /مريض|patient|(?<!\p{L})(?:حاله|واحد|وحده)(?!\p{L})/iu.test(ar(x)) ? named : last;
    if (named.length) last = named;
    if (!of.some((k) => who.includes(k))) continue;
    if (noAl) {
      const no = allergyOf(noAl.replace(new RegExp(NOT, 'giu'), ' ')), all = !no.any;
      // a line that also tells something else, or another allergy, stays
      for (let k = kept.length - 1; k >= 0; k--) { const al = allergyOf(kept[k]); if (al.any && !groupsOf(kept[k]).length && (all || (al.fams.size + al.ids.size === 1 || same(al.fams, no.fams) && al.fams.size === 1) && (same(al.fams, no.fams) || same(al.ids, no.ids)))) kept.splice(k, 1); }
    }
    if (noPreg) for (let k = kept.length - 1; k >= 0; k--) if (groupsOf(kept[k]).join() === 'preg' && !allergyOf(kept[k]).any) kept.splice(k, 1);
    // «مش حامل» still holds the word, so it is not handed on
    if (x !== q && !noPreg && !(noAl && allergyOf(noAl).any) && !kept.includes(x)) kept.push(x);
  }
  return kept.slice(-3).join(' · ');
}

/* ---------- 5 and 7. the passages that answer ---------- */
const PICK_SYS = `You choose which passages of a student's study notes help answer a question. Passages are Arabic, English or both; the question may be in the other language. Judge by meaning, in the sense the question intends, not by shared words.
Reply with JSON only: {"use":[numbers, the most useful first]}. Take only passages that hold part of the answer; when the question has several parts, cover every part. If none is about what is asked: {"use":[]}.`;
// lists of candidates, best first, by reciprocal rank: found by several searches comes first
export function fuse(lists, n) {
  const score = new Map(), doc = new Map();
  lists.forEach((l) => l.forEach((d, r) => { score.set(d.i, (score.get(d.i) || 0) + 1 / (8 + r)); if (!doc.has(d.i)) doc.set(d.i, d); }));
  return Array.from(score.entries()).sort((a, z) => z[1] - a[1]).slice(0, n).map(([i]) => doc.get(i));
}
// what the small model reads of a passage: its first words, then the lines that share words with the question. It read the first 420
// letters only, and a fact at the end of its section was never seen (2026-12-24)
export function peek(t, qw, max) {
  if (t.length <= max) return t;
  const bits = t.split(/\n+|(?<=[.؛;])\s+/).filter(Boolean), keep = new Set();
  let len = 0;
  bits.map((b, i) => [new Set(words(b).filter((w) => qw.has(w))).size, i]).sort((a, z) => z[0] - a[0] || a[1] - z[1])
    .forEach(([, i]) => { if (len + bits[i].length + 1 <= max) { keep.add(i); len += bits[i].length + 1; } });
  return keep.size ? bits.filter((_, i) => keep.has(i)).join(' ') : t.slice(0, max);
}
// → the positions in `cands` to answer from, or null when the small model could not say
/* The reranker picks for a question with nothing before it (owner, 2026-12-26: «شغّله بس إذا طلع بدقة الحالي أو أحسن بكل لغة لحالها»). `by`:
   'en'  asked with the question alone; its score alone was worse than the small model, so it is joined with the place the search gave.
   'ar'  weak at the dialect, so it is asked once with the question as the router told it in English (`mean`), by its score alone. On 74 questions
         the answer was in what it picked 60 times of 84, for 1.7 neurons; with the question and each English line 57, for 5 (owner, 2026-12-26).
         No `mean`: that older way. No English line either: the small model.
   NONE: the lowest best score of a question the notes answer was 0.09, of one they don't 0.01 */
const RANK = '@cf/baai/bge-reranker-base', NONE = 0.01, AR = /[\u0600-\u06FF]/;
// half of the place the search gave it, half of its score
const mixed = (v, cands, max) => { const seen = [0, 0]; return cands.map((d, k) => [1 / (8 + seen[d.k ? 1 : 0]++) + 1 / (8 + v.filter((x) => x > v[k]).length), k]).sort((a, b) => b[0] - a[0]).slice(0, max).map((x) => x[1]); };
async function ranked(env, qs, texts, cands, max, alone) {
  let tm;
  const rs = await Promise.race([Promise.all(qs.map((q) => counted(env, 'best', RANK, { query: q.slice(0, 1200), contexts: texts.map((text) => ({ text })), top_k: texts.length }))), new Promise((_, no) => { tm = setTimeout(no, 1500, new Error('slow')); })]).finally(() => clearTimeout(tm));
  const v = Array(texts.length).fill(0);
  rs.forEach((r) => {
    if (!r || !Array.isArray(r.response) || !r.response.length) throw new Error('no scores');
    r.response.forEach((x) => { v[x.id] = Math.max(v[x.id], +x.score || 0); });
  });
  if (Math.max(...v) < NONE) return [];
  return alone ? v.map((x, k) => [x, k]).sort((a, b) => b[0] - a[0]).slice(0, max).map((x) => x[1]) : mixed(v, cands, max);
}
export async function best(env, q, parts, cands, max, by = '', mean = '') {
  if (!cands.length) return [];
  const qw = new Set(words([q, ...parts].join(' ')));
  const texts = cands.map((d) => { const head = norm(`${d.s} · ${d.c || ''} · ${d.h}${d.en ? ` (${d.en})` : ''}: `); return `${head} ${norm(peek(String(d.t), qw, Math.max(200, 420 - head.length)))}`; });
  const told = by === 'ar' && mean && !AR.test(mean) ? mean : '', qs = told ? [told] : by === 'ar' ? [q, ...parts] : [q], who = (w) => { if (env.U) (env.U.by ||= {}).best = w; };
  if (by === 'en' || told || (by && parts.some((x) => !AR.test(x)))) {
    // Cloudflare out, or down to what is kept for the search: Vercel's reranker with one request, the question as the router told it in English
    if (vercelTurn(env)) try { const v = await vercelRank(env, 'best', (told || q).slice(0, 1200), texts, 1500); who('vercel'); return mixed(v, cands, max); } catch (e) { /* Cloudflare's, if it still answers */ }
    if (env.AI && !env.CF_OFF) try { const r = await ranked(env, qs, texts, cands, max, by === 'ar'); who('cf'); return r; } catch (e) { /* the small model below */ }
  }
  const text = `Question: ${q.slice(0, 1200)}${parts.length > 1 ? `\nIts parts:\n${parts.map((p) => '- ' + p).join('\n')}` : ''}\n\nPassages:\n`
    + texts.map((x, k) => `${k + 1}. ${x}`).join('\n') + `\n\nAt most ${max} numbers.`;
  try {
    const r = await aiSmall(env, PICK_SYS, text, { job: 'best', max: 120, ms: 5000, tries: 1, read: (a) => {
      const j = jsonIn(a);
      if (!j || !Array.isArray(j.use)) return null;
      return Array.from(new Set(j.use.map((x) => Math.floor(+x) - 1))).filter((k) => k >= 0 && k < cands.length).slice(0, max);
    } });
    return r.out;
  } catch (e) { return null; }
}

/* ---------- 8. did he understand? ---------- */
export const CHECK_ASK = 'بعد الشرح كله، زيد سطر أخير لحاله بيبدأ بـ [تأكد] وبعده JSON بسطر واحد: {"q":"سؤال قصير بيتأكد إنه فهم الفكرة الأساسية (فهم مش حفظ كلمة)","o":["الخيار الصح","خيار غلط","خيار غلط"],"a":0,"why":"ليش الصح صح، بجملة من الشرح اللي كتبته"}. جواب السؤال لازم يكون واضح من شرحك نفسه، وخيار واحد بس صح. نفس لغة الشرح. إذا الرسالة مش طلب شرح، ما تكتب هالسطر.';
// «[tأكد]» reached a student with its JSON (2026-12-24): a misspelt tag, or none, is known by the question's JSON after it
const TAIL = /\n?[ \t>*]*(?:\[\s*(?:تأكد|تاكد)\s*\]\**[:：]?|(?:\[[^\[\]\n]{1,12}\]\**[:：]?)?\s*(?=(?:```(?:json)?\s*)?\{\s*"q"\s*:))\s*([\s\S]*)$/;
export const cutCheck = (a) => { const m = String(a).match(TAIL); return m ? { a: a.slice(0, m.index).trim(), raw: m[1] } : { a, raw: '' }; };
// the question only when it is whole and its reason is in the answer the student reads (`words`: duckText.js)
export function checkOf(raw, a, words) {
  const j = raw ? jsonIn(raw) : null;
  if (!j || typeof j.q !== 'string' || !Array.isArray(j.o)) return null;
  const one = (x, n) => norm(x).replace(/\s*\[\d{1,2}\]/g, '').slice(0, n).trim();
  const o = j.o.map((x) => one(x, 160)), k = Math.floor(+j.a), q = one(j.q, 300), why = one(j.why, 400);
  if (q.length < 6 || !why || o.length < 2 || o.length > 4 || o.some((x) => !x) || new Set(o.map((x) => x.toLowerCase())).size < o.length || !(k >= 0 && k < o.length)) return null;
  const have = new Set(words(a)), ws = Array.from(new Set(words(`${o[k]} ${why}`)));
  if (!ws.length || ws.filter((w) => have.has(w)).length / ws.length < 0.45) return null;
  // the right one is not always the first: moved by the question's own letters, so a kept answer stays the same
  const to = Array.from(q).reduce((s, c) => (s * 31 + c.codePointAt(0)) % 9973, 7) % o.length;
  const right = o.splice(k, 1)[0]; o.splice(to, 0, right);
  return { q, o, a: to, why };
}

/* ---------- 4. «شو ما فهم» ---------- */
// what: 'lost' the router could not read it · 'guess' it guessed and nobody confirmed · 'again' the student said it was
// misunderstood or asked the same again · 'off' the reviewer found the answer took it in another sense
const KEEP_DAYS = 45;
let missReady = false;
async function ensureMiss(env) {
  if (missReady) return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS duck_miss (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, q TEXT NOT NULL UNIQUE, prev TEXT, what TEXT NOT NULL, did TEXT, n INTEGER NOT NULL DEFAULT 1, want TEXT, state TEXT NOT NULL DEFAULT 'new')").run();
  missReady = true;
}
// nothing that says who: addresses, links, handles and long numbers (a phone, a university number) are taken out
export const anon = (s, n = 400) => norm(s).replace(/\S+@\S+/g, '…').replace(/https?:\/\/\S+/gi, '…').replace(/@\w+/g, '…').replace(/[+٠-٩\d][٠-٩\d\s-]{5,}[٠-٩\d]/g, '…')
  .replace(/((?:اسمي|أنا اسمي|انا اسمي|my name is|الاسم)\s*[:：]?\s*)\S+(\s+\S+)?/gi, '$1…').slice(0, n);
export async function missed(env, now, { q, prev = '', what, did = '' }) {
  try {
    await ensureMiss(env);
    const t = anon(q);
    if (t.length < 2) return;
    await env.DB.prepare('INSERT INTO duck_miss (at, q, prev, what, did) VALUES (?, ?, ?, ?, ?) ON CONFLICT (q) DO UPDATE SET n = n + 1, at = excluded.at')
      .bind(now, t, anon(prev), what, String(did).slice(0, 200)).run();
  } catch (e) { /* the chat goes on */ }
}
export async function missList(env, body, now, DOS) {
  await ensureMiss(env);
  const id = Math.floor(+body.mid);
  if (id) {
    if (body.drop) await env.DB.prepare('DELETE FROM duck_miss WHERE id = ?').bind(id).run();
    else if (body.want === 'say' || Object.hasOwn(DOS, body.want)) await env.DB.prepare("UPDATE duck_miss SET want = ?, state = 'exam' WHERE id = ?").bind(body.want, id).run();
    else return [400, { error: 'bad' }];
    return [200, { ok: true }];
  }
  await env.DB.prepare("DELETE FROM duck_miss WHERE state = 'new' AND at < ?").bind(now - KEEP_DAYS * 864e5).run();
  const r = await env.DB.prepare("SELECT id, at, q, prev, what, did, n, want, state FROM duck_miss ORDER BY (state = 'new') DESC, at DESC LIMIT 200").all();
  return [200, { rows: r.results || [], dos: Object.keys(DOS) }];
}
